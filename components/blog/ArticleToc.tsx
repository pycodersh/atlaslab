/**
 * 접이식 목차 — 긴 글의 본문 맨 위에 rehypeToc(lib/blog/rehypeHeadingIds)가 끼워 넣는다.
 * 브라우저 기본 <details> 라 스크립트 없이 동작하고, 화면 폭과 무관하게 닫힌 채 시작한다. 스타일은 proseCss 의 .art-toc.
 */
export function ArticleToc({ items, label }: { items: string; label: string }) {
  const list = JSON.parse(items) as { id: string; text: string }[]
  return (
    <nav className="art-toc" aria-label={label}>
      <details>
        <summary>
          <span>{label}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ul>
          {list.map(h => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}
        </ul>
      </details>
    </nav>
  )
}
