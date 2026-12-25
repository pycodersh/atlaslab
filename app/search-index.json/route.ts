import { buildSearchDocs } from '@/lib/blog/searchDocs'
import { createPublicSupabase } from '@/lib/kpantry/publicSupabase'

/** 헤더 메뉴 검색의 색인 — 메뉴를 처음 열 때만 받는다. 홈과 같은 주기로 다시 만든다 */
export const dynamic = 'force-static'
export const revalidate = 3600

export async function GET() {
  const { data, error } = await createPublicSupabase()
    .from('blog_posts')
    .select('slug, title, app, locale, category, tags')
    .eq('is_paused', false)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
  // 실패를 빈 목록으로 굳히지 않는다 — 던지면 앞서 만든 색인이 그대로 남는다
  if (error) throw new Error(`search-index: ${error.message}`)
  return Response.json(buildSearchDocs(data))
}
