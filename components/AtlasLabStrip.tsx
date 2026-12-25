import Link from 'next/link'

/**
 * 앱 화면(K-PATTO · K-Pantry) 맨 위의 '← Atlas Lab' 한 줄 — 본 사이트로 돌아가는 길.
 * 고정하지 않아 스크롤하면 앱 헤더만 남는다. 홈 화면에 설치해 앱으로 열었을 때는 감춘다.
 */
export function AtlasLabStrip() {
  return (
    <div className="al-strip notranslate" translate="no">
      <style>{`
        .al-strip { padding: 0 20px; }
        .al-strip a { display: inline-flex; align-items: center; gap: 6px; height: 40px; font-family: "DM Sans", Inter, system-ui, sans-serif;
          font-size: 13px; font-weight: 500; line-height: 1; color: #57534E; text-decoration: none; white-space: nowrap; }
        .al-strip a:hover { color: #C8102E; }
        .al-strip a:focus-visible { outline: 2px solid #C8102E; outline-offset: 2px; border-radius: 4px; }
        @media (display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui) { .al-strip { display: none; } }
      `}</style>
      <Link href="/"><span aria-hidden="true">←</span>Atlas Lab</Link>
    </div>
  )
}
