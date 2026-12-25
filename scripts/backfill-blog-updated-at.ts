/**
 * blog_posts.updated_at 만들기 + 과거 수정일 채우기(한 번만).
 * 과거 값은 git 이력에서 원고(content/blog · content/stays)의 본문이 마지막으로 바뀐 커밋 시각이다.
 * 머리말(표지 · 태그)만 바뀐 커밋과 첫 커밋은 세지 않고, 발행 뒤에 바뀐 것만 넣는다. 원고 파일이 없는 글은 비워 둔다.
 *
 * 실행: npx tsx scripts/backfill-blog-updated-at.ts [--dry-run]
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })
import { execFileSync } from 'child_process'
import { readFileSync } from 'fs'
import matter from 'gray-matter'
import { Client } from 'pg'

const DRY = process.argv.includes('--dry-run')
const git = (args: string[], input?: string) => execFileSync('git', args, { input, maxBuffer: 1 << 30 })

function lastBodyChange(): Map<string, string> {
  // 최신 → 과거 순서로 (커밋 시각, 파일, blob) 을 모은다
  const raw = git(['-c', 'core.quotepath=false', 'log', '--no-renames', '--no-abbrev', '--format=@%cI', '--raw', '--', 'content/blog', 'content/stays']).toString()
  const history = new Map<string, { at: string; blob: string }[]>()
  let at = ''
  for (const line of raw.split('\n')) {
    if (line.startsWith('@')) { at = line.slice(1); continue }
    const m = line.match(/^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [AM]\t(.+)\.mdx$/)
    if (!m) continue
    const slug = m[2].split('/').pop()!
    history.set(slug, [...(history.get(slug) ?? []), { at, blob: m[1] }])
  }
  const blobs = [...new Set([...history.values()].flat().map(h => h.blob))]
  const out = git(['cat-file', '--batch'], blobs.join('\n') + '\n')
  const body = new Map<string, string>()
  for (let pos = 0; pos < out.length;) {
    const nl = out.indexOf(10, pos)
    const [sha, , size] = out.subarray(pos, nl).toString().split(' ')
    const text = out.subarray(nl + 1, nl + 1 + Number(size)).toString().replace(/\r\n/g, '\n')
    let content = text
    try { content = matter(text).content } catch { /* 옛 원고의 깨진 머리말 — 통째로 비교한다 */ }
    body.set(sha, content.trim())
    pos = nl + 1 + Number(size) + 1
  }
  const result = new Map<string, string>()
  for (const [slug, list] of history) {
    const i = list.findIndex((h, k) => k + 1 < list.length && body.get(h.blob) !== body.get(list[k + 1].blob))
    if (i >= 0) result.set(slug, list[i].at)
  }
  return result
}

async function main() {
  const changed = lastBodyChange()
  const password = process.env.PG_PASSWORD ?? process.env.PG_DIRECT_URL?.match(/:\/\/[^:]+:([^@/\s]+)/)?.[1]
  // .env 의 PG_HOST(aws-0)는 이 프로젝트를 모른다고 답한다 — aws-1 풀러로 붙는다
  const db = new Client({ host: 'aws-1-ap-northeast-2.pooler.supabase.com', port: 5432, database: 'postgres', user: 'postgres.eecvvgkihtcgfikaimao', password, ssl: { rejectUnauthorized: false } })
  await db.connect()
  try {
    await db.query('BEGIN')
    await db.query(readFileSync('supabase/migrations/20261225_blog_posts_updated_at.sql', 'utf8'))
    let n = 0
    for (const [slug, at] of changed) {
      const r = await db.query(`UPDATE blog_posts SET updated_at = $2 WHERE slug = $1 AND locale = 'en' AND updated_at IS NULL AND published_at < $2::timestamptz`, [slug, at])
      n += r.rowCount ?? 0
    }
    const { rows } = await db.query(`SELECT count(*)::int total, count(updated_at)::int filled, min(updated_at) lo, max(updated_at) hi FROM blog_posts`)
    console.log('채운 글', n, rows[0])
    await db.query(DRY ? 'ROLLBACK' : 'COMMIT')
    console.log(DRY ? '되돌림(dry-run)' : '적용')
  } catch (e) { await db.query('ROLLBACK'); throw e } finally { await db.end() }
}
main().catch(e => { console.error('[중단]', e.message); process.exit(1) })
