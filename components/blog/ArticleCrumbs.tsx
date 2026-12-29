'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import type { ArticleHome } from '@/lib/blog/articleHome'
import { lastList } from '@/lib/blog/lastList'

const subscribe = () => () => {}

/**
 * 글 히어로 위쪽의 뒤로가기 + 분류 이름. 정적 HTML 에는 대표 목록이 실리고,
 * 글이 다른 목록에도 실렸고 방금 그 목록에서 왔다면 그쪽으로 바꾼다. 이름은 자동 번역에서 뺀다(목록 탭과 같게).
 */
export function ArticleCrumbs({ homes }: { homes: ArticleHome[] }) {
  const last = useSyncExternalStore(subscribe, lastList, () => null)
  const home = homes.find(h => h.tab === last) ?? homes[0]
  const kicker = home.sub ?? home
  return (
    <>
      <Link href={home.href} className="art-back notranslate" translate="no">← {home.label}</Link>
      <p className="art-kicker notranslate" translate="no"><Link href={kicker.href}>{kicker.label}</Link></p>
    </>
  )
}
