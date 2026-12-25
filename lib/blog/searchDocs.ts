import type { SearchDoc } from '@/components/HomeSearch'
import { HUB_ORDER, TOOLS, toolHref } from '@/app/tools/toolList'
import { AXIS_LABELS, groupKeyOf, tabLabel } from '@/lib/blog/sections'

type Row = { slug: string; title: string; app: string; locale: string; category: string | null; tags: string[] | null }

/** 검색 색인 — 여행 도구 + 주제 섹션에 드는 글. 홈 검색창과 헤더 메뉴 검색(/search-index.json)이 같은 목록을 쓴다 */
export function buildSearchDocs(posts: Row[]): SearchDoc[] {
  const tools = HUB_ORDER.map(id => {
    const t = TOOLS.find(x => x.id === id)!
    return { title: t.title, href: toolHref(id), group: AXIS_LABELS.tools, tags: [t.desc] }
  })
  const articles = posts.flatMap(p => {
    const g = groupKeyOf(p.app, p.category)
    return g ? [{ title: p.title, href: `/blog/${p.locale}/${p.app}/${p.slug}`, group: tabLabel(g), tags: p.tags ?? [] }] : []
  })
  return [...tools, ...articles]
}
