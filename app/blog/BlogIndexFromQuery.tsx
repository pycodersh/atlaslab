'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useSearchParams } from 'next/navigation'
import { BlogClientPage } from './BlogClientPage'
import { blogIndexView, type BlogCard } from '@/lib/blog/indexView'
import { legacyTabTarget } from '@/lib/blog/sections'

const subscribe = () => () => {}

/** /blog 는 정적 페이지라 쿼리(tab · sub · lang · page)는 브라우저에서 읽어 적용한다 */
export function BlogIndexFromQuery({ cards }: { cards: BlogCard[] }) {
  const sp = useSearchParams()
  // 정적 HTML 은 쿼리 없이 구워진다. 첫 렌더(하이드레이션)를 그 HTML 과 똑같이 맞춘 뒤 곧바로 쿼리를 적용한다 —
  // 처음부터 쿼리를 쓰면 서버 HTML 과 글자가 달라 React 가 화면을 통째로 다시 그린다(오류 #418)
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const get = (k: string) => (ready ? sp.get(k) : null)
  const q = { page: get('page'), tab: get('tab'), lang: get('lang'), sub: get('sub'), region: get('region'), view: get('view') }

  // 예전 탭 주소(stay-in-korea, 통합 Korean 보기)는 현재 구조로 옮긴다
  const legacy = q.tab ? legacyTabTarget(q.tab, q.sub ?? undefined) : null
  const legacyTab = legacy?.tab
  const legacySub = legacy?.sub
  useEffect(() => {
    if (!legacyTab) return
    const next = new URLSearchParams({ tab: legacyTab })
    if (legacySub) next.set('sub', legacySub)
    if (q.lang === 'ko') next.set('lang', 'ko')
    if (q.page && q.page !== '1') next.set('page', q.page)
    window.history.replaceState(null, '', `/blog?${next.toString()}`)   // router 대신 — BlogClientPage 의 goRegion 참고
  }, [legacyTab, legacySub, q.lang, q.page])

  const view = blogIndexView(cards, q)

  // Explore Korea: 고른 지역이 지금 서브 칩(Hotels · Places)에서 0편이면 화면은 All 로 그렸다 — 주소에서도 region 을 뗀다
  const staleRegion = !legacyTab && !!q.region && view.activeTab === 'explore-korea' && !view.activeRegion
  useEffect(() => {
    if (!staleRegion) return
    const next = new URLSearchParams(window.location.search)
    next.delete('region')
    window.history.replaceState(null, '', `/blog?${next.toString()}`)
  }, [staleRegion])

  useEffect(() => {
    if (ready) document.title = `${view.pageTitle} — Atlas Lab`
  }, [ready, view.pageTitle])

  return <BlogClientPage {...view} pending={!ready || !!legacyTab} />
}
