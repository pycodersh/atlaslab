import { BLOG_GROUPS, groupKeyOf, tabLabel } from './sections'
import { isCrossListed, subcategoriesFor, subcategoriesOf } from './subcategories'

export type ArticleHome = { tab: string; href: string; label: string; sub: { href: string; label: string } | null }

/**
 * 글이 실린 목록들(대표 그룹이 맨 앞) — 글 히어로의 뒤로가기와 분류 이름이 목록 화면의 탭 · 칩과 같은 이름 · 같은 주소를 쓴다.
 * DB category('Korean Culture' 등)를 그대로 보여 주면 목록의 이름('Life in Korea')과 어긋난다.
 * SECONDARY_TAGS 로 다른 탭에도 실린 글은 그 탭도 들어간다. 주제 그룹에 들지 않는 글(patto 등)은 빈 배열.
 */
export function articleHomes(
  post: { app: string; slug: string; title: string; category: string | null },
): ArticleHome[] {
  const home = groupKeyOf(post.app, post.category)
  if (!home) return []
  const tabs = [home, ...BLOG_GROUPS.map(g => g.key).filter(k => k !== home && isCrossListed(post.slug, k))]
  return tabs.map(tab => {
    const href = `/blog?tab=${tab}`
    const key = subcategoriesOf(tab, home, post)[0]
    const sub = subcategoriesFor(tab).find(s => s.key === key)
    return { tab, href, label: tabLabel(tab), sub: sub ? { href: `${href}&sub=${sub.key}`, label: sub.label } : null }
  })
}
