/**
 * K-Pantry 사진 PNG → WebP. DB(레시피 대표 · 조리 단계 · 재료)가 가리키는 사진만 처리한다.
 *   원본 폭 그대로 한 장 + 표시 크기용 작은 폭(lib/kpantry/image.ts 의 SMALLER) → {버킷}/v1/{이름}-{폭}.webp
 *   올린 파일을 전부 다시 받아 확인한 뒤에만 DB 주소를 바꾼다. 원본 PNG 는 지우지 않는다.
 * 새 레시피 · 재료 사진을 넣은 뒤 다시 돌리면 새것만 처리한다. 사진을 바꿀 때는 파일 이름도 바꾼다(캐시 1년).
 *
 * 실행: npx tsx scripts/optimize-pantry-images.ts [--dry-run]
 * 되돌리기: npx tsx scripts/optimize-pantry-images.ts --restore scripts/backups/pantry-images-….json
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })
import * as fs from 'fs'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'
import { SMALLER } from '../lib/kpantry/image'

const DRY = process.argv.includes('--dry-run')
const QUALITY = 86
// 주소 앞부분에도 /storage/v1/ 이 있으므로 버킷 이름 뒤의 v1 폴더만 본다
const DONE = /\/public\/pantry-[a-z-]+\/v1\//
const COLUMNS = [['pantry_recipes', 'hero_image_url'], ['pantry_ingredients', 'image_url'], ['pantry_recipe_steps', 'image_url']] as const
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } })

async function pool<T>(items: T[], n: number, f: (x: T) => Promise<void>) {
  const q = [...items]
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()!) }))
}
type Row = { table: string; column: string; id: string; url: string }

async function setUrls(rows: Row[]) {
  await pool(rows, 8, async r => {
    const { data, error } = await sb.from(r.table).update({ [r.column]: r.url }).eq('id', r.id).select('id')
    if (error || data.length !== 1) throw new Error(`${r.table} ${r.id}: ${error?.message ?? '행 없음'}`)
  })
}

async function psnr(a: Buffer, b: Buffer) {
  const [x, y] = await Promise.all([a, b].map(i => sharp(i).removeAlpha().toColourspace('srgb').raw().toBuffer()))
  let s = 0
  for (let i = 0; i < x.length; i++) s += (x[i] - y[i]) ** 2
  return 10 * Math.log10(255 ** 2 / (s / x.length || 1e-9))
}

async function main() {
  const at = process.argv.indexOf('--restore')
  if (at > 0) { const rows = JSON.parse(fs.readFileSync(process.argv[at + 1], 'utf8')) as Row[]; await setUrls(rows); console.log('되돌림', rows.length); return }

  const rows: Row[] = []
  for (const [table, column] of COLUMNS) {
    const { data, error } = await sb.from(table).select(`id, ${column}`).like(column, '%/public/pantry-%').limit(5000)
    if (error) throw error
    for (const r of data as unknown as Record<string, string>[]) if (!DONE.test(r[column])) rows.push({ table, column, id: r.id, url: r[column] })
  }
  const urls = [...new Set(rows.map(r => r.url))]
  const next = new Map<string, string>()
  const checks: string[] = []
  const quality: { url: string; db: number }[] = []
  let before = 0, full = 0, small = 0
  await pool(urls, 8, async url => {
    const [bucket, file] = url.split('/public/')[1].split('/')
    const res = await fetch(url)
    if (!res.ok) throw new Error(`원본을 받지 못함 ${res.status} ${url}`)
    const src = Buffer.from(await res.arrayBuffer())
    before += src.length
    const width = (await sharp(src).metadata()).width!
    const name = file.replace(/\.[^.]+$/, '')
    for (const w of [width, ...(SMALLER[bucket] ?? []).filter(s => s < width)]) {
      const out = await sharp(src).resize({ width: w }).webp({ quality: QUALITY, smartSubsample: true, effort: 6 }).toBuffer()
      if (w === width) { full += out.length; quality.push({ url, db: await psnr(src, out) }) } else small += out.length
      const path = `v1/${name}-${w}.webp`
      const pub = sb.storage.from(bucket).getPublicUrl(path).data.publicUrl
      if (w === width) next.set(url, pub)
      checks.push(pub)
      if (DRY) continue
      const { error } = await sb.storage.from(bucket).upload(path, out, { contentType: 'image/webp', cacheControl: '31536000', upsert: true })
      if (error) throw new Error(`${path}: ${error.message}`)
    }
  })
  if (new Set(next.values()).size !== urls.length) throw new Error('이름이 겹치는 파일이 있다')
  const kb = (n: number) => `${Math.round(n / 1024)}KB`
  quality.sort((a, b) => a.db - b.db)
  if (!urls.length) { console.log('새로 변환할 사진이 없다'); return }
  console.log(`사진 ${urls.length}장: PNG ${kb(before)} → WebP 같은 크기 ${kb(full)} (${Math.round((1 - full / before) * 100)}% 감소), 작은 크기 합 ${kb(small)}`)
  if (quality.length) console.log(`화질 PSNR: 최저 ${quality[0].db.toFixed(1)}dB, 중앙 ${quality[quality.length >> 1].db.toFixed(1)}dB`, quality.slice(0, 3).map(q => q.url.split('/').pop()))
  if (DRY) return

  const broken: string[] = []
  await pool(checks, 12, async u => { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok || r.headers.get('content-type') !== 'image/webp') broken.push(u) })
  if (broken.length) throw new Error(`올린 파일 ${broken.length}개가 열리지 않아 DB 를 바꾸지 않았다: ${broken[0]}`)
  fs.mkdirSync('scripts/backups', { recursive: true })
  const backup = `scripts/backups/pantry-images-${Date.now()}.json`
  fs.writeFileSync(backup, JSON.stringify(rows, null, 1))
  await setUrls(rows.map(r => ({ ...r, url: next.get(r.url)! })))
  console.log(`파일 ${checks.length}개 확인, DB ${rows.length}행 교체, 백업 ${backup}`)
}
main().catch(e => { console.error('[중단]', e.message ?? e); process.exit(1) })
