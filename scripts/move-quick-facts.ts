/**
 * 호텔 글의 'Quick Facts & Transit' 표를 글 끝에서 첫 절 앞으로 옮긴다(원고 content/stays/*.mdx + DB 본문).
 * 표 뒤의 Plan your days · Traveler Tip · 예약 버튼은 글 끝에 그대로 둔다. 이미 옮긴 글은 건너뛴다.
 *
 * 실행: npx tsx scripts/move-quick-facts.ts [--dry-run]
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })
import * as fs from 'fs'
import matter from 'gray-matter'
import { createClient } from '@supabase/supabase-js'

const DRY = process.argv.includes('--dry-run')
const DIR = 'content/stays'
const RULE = '---\n\n'
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } })

function move(src: string): string | null {
  const first = src.search(/^## /m)
  const at = src.search(/^## Quick Facts & Transit$/m)
  if (at < 0) throw new Error('Quick Facts 절이 없다')
  if (at === first) return null
  // 절 제목부터 표의 마지막 줄까지
  const block = src.slice(at).match(/^## Quick Facts & Transit\n\n[\s\S]*?(?:^\|.*\n)+/m)?.[0]
  if (!block) throw new Error('표를 찾지 못했다')
  const out = src.slice(0, first) + block + '\n' + RULE + src.slice(first, at) + src.slice(at + block.length).replace(/^\n+/, '')
  // 잃거나 바뀐 줄이 없어야 한다 — 늘어나는 것은 구분선 하나뿐
  const lines = (s: string) => s.split('\n').filter(l => l.trim()).sort()
  if (JSON.stringify(lines(out)) !== JSON.stringify([...lines(src), '---'].sort())) throw new Error('줄이 달라졌다')
  return out
}

async function main() {
  const { compile } = await import('@mdx-js/mdx')
  const { default: remarkGfm } = await import('remark-gfm')
  const jobs: { slug: string; file: string; raw: string; body: string; id: string; old: string }[] = []
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.mdx'))) {
    const file = `${DIR}/${f}`
    const src = fs.readFileSync(file, 'utf8')
    const slug = String(matter(src).data.slug ?? f.replace(/\.mdx$/, ''))
    const { data, error } = await sb.from('blog_posts').select('id, content').eq('slug', slug).eq('locale', 'en').single()
    if (error) throw new Error(`${slug}: ${error.message}`)
    if (matter(src).content.trim() !== data.content.trim()) throw new Error(`${slug}: 원고와 DB 본문이 다르다`)
    const raw = move(src)
    if (!raw) { console.log('건너뜀', slug); continue }
    const body = matter(raw).content.trim()
    await compile(body, { remarkPlugins: [remarkGfm] })
    jobs.push({ slug, file, raw, body, id: data.id, old: data.content })
  }
  console.log(`${jobs.length}편 준비됨`)
  if (DRY || !jobs.length) return
  fs.mkdirSync('scripts/backups', { recursive: true })
  const backup = `scripts/backups/quick-facts-${Date.now()}.json`
  fs.writeFileSync(backup, JSON.stringify(jobs.map(j => ({ id: j.id, slug: j.slug, content: j.old })), null, 1))
  for (const j of jobs) {
    const { data, error } = await sb.from('blog_posts').update({ content: j.body }).eq('id', j.id).select('id')
    if (error || data.length !== 1) throw new Error(`${j.slug}: ${error?.message ?? '행 없음'}`)
    fs.writeFileSync(j.file, j.raw)
  }
  console.log(`${jobs.length}편 옮김, 백업 ${backup}`)
}
main().catch(e => { console.error('[중단]', e.message ?? e); process.exit(1) })
