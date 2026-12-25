/**
 * 블로그 본문 사진의 원본 크기표 → lib/blog/image-sizes.generated.json ({ 주소: [폭, 높이] }).
 * components/blog/ArticleImage 가 읽어 사진 자리를 미리 비워 둔다 — 사진이 늦게 떠도 글이 밀리지 않고 목차 이동 위치가 맞는다.
 * 이미 표에 있는 사진은 다시 받지 않는다. 본문 사진을 새로 넣으면 실행한다(안 돌려도 깨지지는 않고 자리만 안 비워진다).
 *
 * 실행: npx tsx scripts/make-blog-image-sizes.ts
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })
import * as fs from 'fs'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'

const OUT = 'lib/blog/image-sizes.generated.json'
const CONCURRENCY = 8

async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
  const { data, error } = await sb.from('blog_posts').select('content').limit(1000)
  if (error) throw error
  const urls = new Set<string>()
  for (const { content } of data) {
    for (const m of content.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"|!\[[^\]]*\]\(([^)\s]+)/g)) urls.add(m[1] ?? m[2])
  }
  const old: Record<string, [number, number]> = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {}
  const sizes: Record<string, [number, number]> = {}
  const failed: string[] = []
  const queue = [...urls]
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      if (old[url]) { sizes[url] = old[url]; continue }
      try {
        const buf = url.startsWith('/')
          ? fs.readFileSync(`public${url}`)
          : await fetch(url).then(async r => { if (!r.ok) throw new Error(String(r.status)); return Buffer.from(await r.arrayBuffer()) })
        // autoOrient — EXIF 로 눕혀 저장된 사진도 화면에 보이는 방향의 폭 · 높이
        const { autoOrient } = await sharp(buf).metadata()
        sizes[url] = [autoOrient.width, autoOrient.height]
      } catch (e) { failed.push(`${url} — ${(e as Error).message}`) }
    }
  }))
  fs.writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n')
  console.log(`사진 ${urls.size}장 중 ${Object.keys(sizes).length}장 기록${failed.length ? `, 실패 ${failed.length}:\n${failed.join('\n')}` : ''}`)
}
main().catch(e => { console.error('[중단]', e.message ?? e); process.exit(1) })
