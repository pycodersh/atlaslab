import type { CSSProperties } from 'react'
import Link from 'next/link'
import type { ArticleLink } from '@/lib/blog/articleLinks'

/** 레시피 · 재료 상세 → 관련 글(서버 렌더링). 글이 없으면 자리도 만들지 않는다 */
export default function ReadMore({ articles, style, headingStyle }: {
  articles: ArticleLink[]
  style?: CSSProperties
  /** 놓이는 화면의 소제목 모양에 맞출 때 */
  headingStyle?: CSSProperties
}) {
  if (!articles.length) return null
  return (
    <section style={style}>
      <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 700, color: '#1A1A1A', margin: '0 0 4px', ...headingStyle }}>Read more</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {articles.map((a, n) => (
          <li key={a.slug} style={{ borderTop: n ? '1px solid var(--kp-rule)' : undefined }}>
            <Link href={a.href} prefetch={false} style={{
              display: 'block', padding: '12px 0', fontFamily: 'Inter, sans-serif', fontSize: 14,
              fontWeight: 500, lineHeight: 1.45, color: '#1C1917', textDecoration: 'none',
            }}>
              {a.title} <span aria-hidden="true" style={{ color: 'var(--kp-accent)' }}>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
