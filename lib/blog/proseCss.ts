/**
 * 블로그 본문(.blog-prose) 스타일 — 글 상세 라우트 두 곳의 단일 출처.
 *
 * /blog/[locale]/[app]/[slug] 와 /blog/[locale]/patto/[slug] 가 같은 문자열을
 * 쓴다. 예전에는 두 파일에 같은 CSS 가 복사돼 있어 한쪽만 고쳐질 위험이 있었다.
 *
 * bodyFont 는 locale 에 따라 달라져서(한국어는 맑은 고딕 계열) 인자로 받는다.
 */

const SERIF = '"Playfair Display", Georgia, serif'
const BODY = '"DM Sans", "Inter", system-ui, sans-serif'

/**
 * 글 본문 글꼴 — 블로그 INSIGHTS 와 같은 Pretendard.
 * 영문과 한글 예문이 한 문단에 섞여도 굵기·자간 인상이 흔들리지 않는다.
 * (DM Sans 는 한글 글리프가 없어 한글만 다른 글꼴로 떨어지고 있었다.)
 * 폰트 파일은 app/layout.tsx 의 jsDelivr 링크로 받는다.
 */
export const PROSE_FONT =
  '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, "Malgun Gothic", sans-serif'

export function proseCss(bodyFont: string): string {
  return `
        .blog-prose { padding-top: 36px; padding-bottom: 8px; font-family: ${bodyFont}; }

        /* ── 타이포 스케일 — blog.atlaslabstudios.com(INSIGHTS) 규격에 맞춘다.
           그쪽 본문을 1280px 에서 실측한 값: p 16px/1.85, h2 26px(여백 56/18),
           blockquote 좌측 3px 실선·투명 배경, 본문 폭 680px.
           여기서는 본문 줄간격만 1.7 로 조금 좁혀 더 조밀하게 간다.
           px 로 적는 이유: 이 CSS 는 style 태그로 주입돼 rem 기준(루트 폰트)이
           페이지마다 달라질 여지가 있어, 실제 크기를 고정한다.
           모든 글이 같은 한 곳(.blog-prose)을 보므로 카테고리와 무관하게 같다. */
        /* h2 는 위쪽 레드 선으로 구간을 연다 — 블로그 INSIGHTS 실측값 그대로
           (border-top 2px #C8102E · 선과 글자 사이 14px · 여백 56/18px).
           예전의 아래쪽 얇은 회색선은 없앴다. */
        .blog-prose h2 {
          font-family: ${SERIF}; font-size: 22px; font-weight: 700;
          color: #111; margin: 44px 0 16px;
          padding-top: 14px; border-top: 2px solid #C8102E;
          letter-spacing: -0.01em; line-height: 1.4;
        }
        /* 글이 곧바로 h2 로 시작하면 위 여백을 빼서 제목 영역과 벌어지지 않게 한다 */
        .blog-prose > h2:first-child { margin-top: 0; }
        /* 제목 앵커(#bulguksa-temple 등, lib/blog/rehypeHeadingIds)로 들어왔을 때 고정 헤더에 가리지 않게 */
        .blog-prose h2, .blog-prose h3 { scroll-margin-top: 88px; }
        /* 접이식 목차(components/blog/ArticleToc) — 닫힌 상태는 한 줄(48px) */
        .blog-prose .art-toc { margin: 0 0 24px; border: 1px solid #E5E1DC; border-radius: 6px; background: #fff; font-family: ${BODY}; }
        .blog-prose .art-toc summary {
          display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 0 16px;
          font-size: 15px; font-weight: 600; color: #111; cursor: pointer; list-style: none;
        }
        .blog-prose .art-toc summary::-webkit-details-marker { display: none; }
        .blog-prose .art-toc summary:focus-visible { outline: 2px solid #C8102E; outline-offset: 2px; border-radius: 6px; }
        .blog-prose .art-toc svg { flex: none; color: #78716C; transition: transform .2s; }
        .blog-prose .art-toc details[open] svg { transform: rotate(180deg); }
        .blog-prose .art-toc ul { list-style: none; margin: 0; padding: 4px 16px 8px; border-top: 1px solid #F0EEEB; }
        .blog-prose .art-toc li { margin: 0; font-size: 15px; line-height: 1.4; }
        .blog-prose .art-toc li + li { border-top: 1px solid #F0EEEB; }
        .blog-prose .art-toc a { display: block; padding: 11px 0; color: #334155; text-decoration: none; }
        .blog-prose .art-toc a:hover { color: #C8102E; }
        .blog-prose > .art-toc + h2 { margin-top: 0; }
        @media (prefers-reduced-motion: reduce) { .blog-prose .art-toc svg { transition: none; } }
        .blog-prose h3 {
          font-family: ${BODY}; font-size: 19px; font-weight: 600;
          color: #222; margin: 28px 0 10px; line-height: 1.35;
        }

        /* 본문 — 크기는 모바일·PC 동일(16px). 색은 slate-700 으로 대비를 준다.
           줄간격 1.85 · 문단 아래 24px 은 블로그 INSIGHTS 실측값 그대로다.
           크기가 같아도 이 둘이 좁으면 빽빽해 보인다(1.7/20px 이 그랬다). */
        .blog-prose p {
          font-size: 16px; line-height: 1.85; color: #334155; margin: 0 0 24px;
        }

        @media (min-width: 768px) {
          .blog-prose h2 { font-size: 26px; margin: 56px 0 18px; }
          .blog-prose h3 { font-size: 20px; margin: 32px 0 10px; }
        }
        .blog-prose strong { font-weight: 700; color: #111; }
        .blog-prose em { font-style: italic; color: #555; }

        /* 목록 — ★ list-style-type 을 직접 켜야 점이 보인다.
           Tailwind Preflight 에 "ol, ul, menu { list-style: none }" 이 있어서,
           여기서 disc/decimal 을 다시 지정하기 전까지는 ::marker 자체가
           만들어지지 않았다(그래서 마커 색 규칙도 아무 일을 하지 않았다). */
        .blog-prose ul, .blog-prose ol {
          margin: 16px 0; padding-left: 20px;   /* ml-5 */
          list-style-position: outside;
        }
        .blog-prose ul { list-style-type: disc; }
        .blog-prose ol { list-style-type: decimal; }
        .blog-prose li {
          /* 블로그 INSIGHTS 실측값 그대로 — 17px / 32.3px / 아래 10px.
             (17 × 1.9 = 32.3px) 본문보다 한 단 크고 진해 목록이 구분된다. */
          font-size: 17px; line-height: 1.9; color: #1E293B; margin-bottom: 10px;
        }
        .blog-prose li:last-child { margin-bottom: 0; }
        .blog-prose li::marker { color: #1E293B; }

        /* 한국어 예시·회화 콜아웃.
           블로그 INSIGHTS 와 같은 모양으로 맞춘다 — 배경 없이 좌측 3px 실선,
           슬레이트 계열(#1E293B). 예전의 레드 보더 + 베이지 배경은 걷어냈다. */
        .blog-prose blockquote {
          background: transparent;
          border-left: 3px solid #1E293B;
          padding: 4px 0 4px 24px;
          margin: 24px 0;
        }
        .blog-prose blockquote p {
          margin: 0;
          font-size: 16px; line-height: 1.8;
          /* 원문은 "> 줄1 / > 줄2" 여러 줄인데 마크다운이 한 문단으로 합쳐서
             대화가 한 줄로 이어져 버린다. pre-line 으로 줄바꿈만 되살린다. */
          white-space: pre-line;
          font-style: normal;
          font-weight: 500;
          color: #333;
        }
        .blog-prose blockquote p + p { margin-top: 10px; }
        /* 화자 라벨(**You:**)과 강조된 조사는 조금 더 진하게 */
        .blog-prose blockquote strong { font-weight: 600; color: #111; }
        /* 이탤릭으로 적힌 번역 줄은 본문보다 흐리게 */
        .blog-prose blockquote em { font-style: italic; font-weight: 400; color: #666; }
        @media (min-width: 768px) {
          .blog-prose blockquote p { font-size: 17px; line-height: 1.75; }
        }

        /* 경고·공지 콜아웃 — components/blog/Blockquote.tsx 가 머리말을 보고
           클래스를 붙인다("**Critical Warning:** …" 처럼 머리말 + 콜론).
           예문 인용구는 위의 단정한 기본 스타일 그대로 둔다. */
        .blog-prose blockquote.is-callout-warn {
          background: #FFF1F2;                 /* rose-50 */
          border-left-color: #F43F5E;          /* rose-500 */
          padding: 14px 18px 14px 20px;
          border-radius: 0 4px 4px 0;
        }
        .blog-prose blockquote.is-callout-warn p { color: #1F2937; }
        /* 머리말(**Critical Warning:**)은 로즈 계열로 한 번 더 집어준다 */
        .blog-prose blockquote.is-callout-warn strong { color: #9F1239; }
        .blog-prose code {
          font-size: 13px; background: #F0EADF; color: #C8102E;
          border-radius: 4px; padding: 2px 6px;
          font-family: "Courier New", monospace;
        }
        .blog-prose pre {
          background: #1a1a1a; border-radius: 8px;
          padding: 20px; overflow-x: auto; margin: 0 0 24px;
        }
        .blog-prose pre code { background: none; padding: 0; color: rgba(255,255,255,0.85); }
        .blog-prose a { color: #C8102E; text-decoration: underline; text-underline-offset: 3px; }
        .blog-prose a:hover { color: #A30D25; }
        /* 공식 예매처 외부 링크(새 창) — 본문과 구분되는 블루, 모바일 터치 여유 */
        .blog-prose a.transit-link { color: #1a73e8; text-decoration: underline; font-weight: 500; padding: 2px 1px; }
        .blog-prose a.transit-link:hover { color: #0d47a1; }
        .blog-prose hr { border: none; border-top: 1px solid #E5E1DC; margin: 32px 0; }
        /* 본문 폭보다 작은 이미지는 원본 크기로 두되(키우면 흐려진다) 가운데 정렬한다.
           폭이 꽉 차는 이미지는 어차피 100% 라 달라지지 않는다. */
        .blog-prose img { margin-left: auto; margin-right: auto; }

        /* 본문 사진 — 한 줄에 한 장, 좌우 경계가 본문 글과 정확히 같다(MDX 의 <figure className="post-figure">).
           원본 비율이 3:2·4:3·16:9 로 제각각이라 16:9 한 가지로 통일하고 object-fit:cover 로 자른다
           (늘어나 왜곡되지 않는다). 높이가 미리 정해져 로딩 중에도 글이 밀리지 않는다. */
        .blog-prose .post-figure { margin: 32px 0; padding: 0; }
        .blog-prose .post-figure img {
          display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover;
          margin: 0; padding: 0; border: 0; box-shadow: none; border-radius: 2px;
        }
        .blog-prose .post-figure figcaption {
          text-align: center; font-size: 14px; line-height: 1.5;
          color: #7A7670; margin-top: 10px;
        }
        /* 원본 비율 유지판(MDX 의 className="post-figure post-figure-auto") — 16:9 로 자르지 않는다.
           폭은 그대로 본문 100%, 높이는 원본 비율대로 auto. 세로·파노라마 사진에 쓴다. */
        .blog-prose .post-figure-auto img { aspect-ratio: var(--ar, auto); object-fit: fill; height: auto; }
        /* 세로로 긴 사진(콜라주·옷 사진)은 본문 폭으로 키우면 한 화면을 넘어서 폭을 줄여 가운데 둔다. */
        .blog-prose .post-figure-narrow { max-width: 520px; margin-left: auto; margin-right: auto; }

        /* 사진 묶음 — 같은 주제 사진 여러 장을 2열 격자로(MDX 의 <div className="post-gallery"> 안에 post-figure 들).
           모바일에서도 2열로 둬서 한 장씩 내려 보는 스크롤을 줄인다. 4:3 으로 맞춰 칸 높이를 고르게 한다. */
        .blog-prose .post-gallery { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 28px 0; }
        .blog-prose .post-gallery .post-figure { margin: 0; }
        .blog-prose .post-gallery .post-figure img { aspect-ratio: 4 / 3; }
        .blog-prose .post-gallery .post-figure figcaption { font-size: 12.5px; line-height: 1.4; margin-top: 6px; }
        /* 원본 비율 묶음(className="post-gallery post-gallery-auto") — 세로 콜라주처럼 4:3 으로 자르면 내용이 잘리는 사진.
           같은 비율끼리 묶어야 칸 높이가 맞는다. */
        .blog-prose .post-gallery-auto .post-figure img { aspect-ratio: var(--ar, auto); object-fit: fill; height: auto; }
        @media (max-width: 560px) {
          .blog-prose .post-gallery { gap: 8px; }
          .blog-prose .post-gallery .post-figure figcaption { font-size: 11.5px; }
        }

        /* 요약 + 예약 카드 — 글 맨 위(고지 바로 아래)에서 핵심 3줄과 버튼 두 개.
           MDX 의 <div className="quick-card"> 안에 quick-card__title · quick-card__list · quick-card__btns.
           버튼은 넓은 화면에서 나란히, 좁은 화면에서 위아래로. 두 번째 버튼은 아웃라인(cta-btn cta-btn-outline). */
        .blog-prose .quick-card {
          border: 1.5px solid #111; border-radius: 4px; background: #fff;
          padding: 18px 20px 20px; margin: 0 0 32px;
        }
        .blog-prose .quick-card__title {
          font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
          color: #C8102E; margin: 0 0 12px;
        }
        /* 핵심 3줄 — 이모지 없이 작은 점 불릿으로(편집 지면 톤) */
        .blog-prose .quick-card__list { list-style: disc; margin: 0 0 20px; padding-left: 20px; display: grid; gap: 8px; }
        .blog-prose .quick-card__list li { margin: 0; padding-left: 2px; font-size: 15.5px; line-height: 1.55; color: #1F2937; }
        .blog-prose .quick-card__list li::marker { color: #C8102E; }
        /* 버튼 줄 — 넓으면 나란히, 좁으면 줄바꿈. 두 버튼 사이 12px, 카드 밑 글과는 카드 바깥 여백(32px)이 띄운다 */
        .blog-prose .quick-card__btns { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 0; }
        /* 기준 폭 290px: 두 버튼이 한 줄에 다 안 들어가면(라벨이 두 줄로 접히기 전에) 위아래로 넘어간다 */
        .blog-prose .quick-card__btns a.cta-btn {
          flex: 1 1 290px; display: block; text-align: center; margin: 0; box-sizing: border-box; white-space: nowrap;
        }
        .blog-prose a.cta-btn.cta-btn-outline { background: #fff; color: #111; border: 1.5px solid #111; padding: 10.5px 20px; }
        .blog-prose a.cta-btn.cta-btn-outline:hover { background: #111; color: #fff; box-shadow: none; }
        @media (max-width: 640px) {
          .blog-prose .quick-card { padding: 16px 16px 18px; }
          .blog-prose .quick-card__list li { font-size: 15px; }
          /* 폰: 위아래로 쌓고 폭 전체, 좌우 여백 같게 */
          .blog-prose .quick-card__btns { flex-direction: column; align-items: stretch; }
          .blog-prose .quick-card__btns a.cta-btn {
            flex: 0 0 auto; width: 100%; padding-left: 12px; padding-right: 12px;
            font-size: 14px; white-space: normal;   /* 아주 좁은 폰에서는 줄바꿈 허용(넘치지 않게) */
          }
        }

        /* ── Food · Life 시각 블록(components/blog/ArticleBlocks.tsx) ──────────────── */
        /* Key Takeaways — quick-card 모양을 그대로 쓰고, 안의 마크다운 불릿만 같은 점 불릿으로 */
        .blog-prose .key-takeaways__body ul { list-style: disc; margin: 0; padding-left: 20px; display: grid; gap: 8px; }
        .blog-prose .key-takeaways__body li { margin: 0; padding-left: 2px; font-size: 15.5px; line-height: 1.55; color: #1F2937; }
        .blog-prose .key-takeaways__body li::marker { color: #C8102E; }
        .blog-prose .key-takeaways__body p { margin: 0; }

        /* 대화 말풍선 — 상대는 왼쪽 회색, 독자(me)는 오른쪽 흰 바탕 + 검은 테두리(웹툰 말풍선 결) */
        .blog-prose .dlg { margin: 32px 0; padding: 18px 16px 20px; background: #F7F5F2; border-radius: 6px; }
        .blog-prose .dlg__title {
          font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
          color: #C8102E; margin: 0 0 14px;
        }
        .blog-prose .dlg__lines { display: grid; gap: 14px; }
        .blog-prose .dlg__line { display: flex; flex-direction: column; align-items: flex-start; max-width: 86%; }
        .blog-prose .dlg__line.is-me { align-items: flex-end; margin-left: auto; }
        .blog-prose .dlg__who { font-size: 11.5px; font-weight: 600; color: #7A7670; margin: 0 6px 4px; }
        .blog-prose .dlg__bubble {
          background: #fff; border: 1.5px solid #111; border-radius: 18px 18px 18px 4px;
          padding: 10px 14px 11px;
        }
        .blog-prose .dlg__line.is-me .dlg__bubble { background: #111; border-color: #111; border-radius: 18px 18px 4px 18px; }
        .blog-prose .dlg__bubble p { margin: 0; }
        .blog-prose .dlg__ko { font-size: 17px; font-weight: 600; line-height: 1.45; color: #111; }
        .blog-prose .dlg__rom { font-size: 13px; line-height: 1.45; color: #7A7670; font-style: italic; margin-top: 2px !important; }
        .blog-prose .dlg__en { font-size: 14.5px; line-height: 1.5; color: #374151; margin-top: 4px !important; }
        .blog-prose .dlg__line.is-me .dlg__ko { color: #fff; }
        .blog-prose .dlg__line.is-me .dlg__rom { color: #B8B4AE; }
        .blog-prose .dlg__line.is-me .dlg__en { color: #E5E1DC; }
        @media (max-width: 640px) { .blog-prose .dlg__line { max-width: 94%; } .blog-prose .dlg__ko { font-size: 16px; } }

        /* Do · Don't — 넓으면 2열, 폰은 1열. 머리띠 색으로만 구분(초록 · 브랜드 레드) */
        .blog-prose .dodont { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 28px 0; }
        .blog-prose .dodont__col { background: #fff; border: 1px solid #E5E1DC; border-top: 3px solid; border-radius: 4px; padding: 14px 16px 16px; }
        .blog-prose .dodont__col.is-do { border-top-color: #15803D; }
        .blog-prose .dodont__col.is-dont { border-top-color: #C8102E; }
        .blog-prose .dodont__head { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 8px; }
        .blog-prose .is-do .dodont__head { color: #15803D; }
        .blog-prose .is-dont .dodont__head { color: #C8102E; }
        .blog-prose .dodont__col ul { margin: 0; padding-left: 18px; display: grid; gap: 6px; }
        .blog-prose .dodont__col li { margin: 0; font-size: 15px; line-height: 1.55; }
        .blog-prose .dodont__col p { margin: 0; font-size: 15px; }
        @media (max-width: 640px) { .blog-prose .dodont { grid-template-columns: 1fr; } }

        /* 콜아웃 — tip(레드 줄) · warn(로즈 틴트) · info(회색) */
        .blog-prose .callout { border-left: 3px solid #C8102E; background: #F7F5F2; border-radius: 2px; padding: 14px 18px; margin: 28px 0; }
        .blog-prose .callout.is-warn { background: #FFF1F2; border-left-color: #9F1239; }
        .blog-prose .callout.is-info { border-left-color: #6B6B6B; }
        .blog-prose .callout__title { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #C8102E; margin: 0 0 6px; }
        .blog-prose .callout.is-warn .callout__title { color: #9F1239; }
        .blog-prose .callout.is-info .callout__title { color: #444; }
        .blog-prose .callout p { margin: 0 0 8px; font-size: 15.5px; color: #1F2937; }
        .blog-prose .callout p:last-child { margin-bottom: 0; }
        .blog-prose .callout ul { margin: 4px 0 0; }


        /* 요약 인포그래픽(GrammarCheatCard) — 본문과 같은 밝은 에디토리얼 톤: 아이보리 카드 · 피할 말(옅은 레드) · 대안(옅은 크림) */
        .blog-prose .gcc { background: #FBFBFA; color: #171717; border: 1px solid #E5E1DC; border-radius: 8px; box-shadow: 0 1px 2px rgba(0,0,0,.04); padding: 22px 22px 16px; margin: 36px 0; }
        .blog-prose .gcc p { margin: 0; color: inherit; }
        .blog-prose .gcc__badge { display: inline-block; background: #C8102E; color: #fff !important; font-size: 10.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; padding: 3px 8px; border-radius: 2px; }
        .blog-prose .gcc__title { font-size: 21px; font-weight: 700; line-height: 1.3; color: #171717 !important; margin: 10px 0 18px !important; }
        .blog-prose .gcc__avoid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .blog-prose .gcc__box { border: 1px solid; border-radius: 6px; padding: 14px 16px 15px; }
        .blog-prose .gcc__box.is-avoid { background: #FDF4F5; border-color: #F1D5D9; }
        .blog-prose .gcc__box.is-instead { background: #F7F3EC; border-color: #E8DFD0; margin-top: 10px; }
        .blog-prose .gcc__tag { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 6px !important; }
        .blog-prose .is-avoid .gcc__tag { color: #9F1239 !important; }
        .blog-prose .is-instead .gcc__tag { color: #7A5C33 !important; margin-bottom: 10px !important; }
        .blog-prose .gcc__word { font-size: 22px; font-weight: 700; line-height: 1.3; color: #171717 !important; margin-bottom: 6px !important; }
        .blog-prose .gcc__rom { font-size: 13px; font-weight: 500; color: #737373; }
        .blog-prose .gcc__text { font-size: 14.5px; line-height: 1.6; color: #525252 !important; }
        .blog-prose .gcc__warn { font-size: 13.5px; line-height: 1.5; font-weight: 600; color: #9F1239 !important; margin-top: 8px !important; }
        .blog-prose .gcc__step { font-size: 15px; font-weight: 700; color: #171717 !important; margin: 4px 0 !important; }
        .blog-prose .gcc__step ~ .gcc__step { margin-top: 16px !important; }
        .blog-prose .gcc__example { margin-top: 10px !important; padding: 10px 12px; background: #fff; border: 1px solid #E8DFD0; border-radius: 4px; font-size: 17px; font-weight: 700; color: #171717 !important; }
        .blog-prose .gcc__en { display: block; font-size: 13px; font-weight: 400; color: #737373; margin-top: 2px; }
        .blog-prose .gcc__list { list-style: none; margin: 6px 0 0; padding: 0; background: #fff; border: 1px solid #E8DFD0; border-radius: 4px; }
        .blog-prose .gcc__list li { margin: 0; display: grid; grid-template-columns: 150px 1fr; column-gap: 12px; row-gap: 1px; align-items: baseline; padding: 10px 12px; border-top: 1px solid #F0EAE0; }
        .blog-prose .gcc__list li:first-child { border-top: 0; }
        .blog-prose .gcc__list li::before { content: none; }
        .blog-prose .gcc__where { grid-row: span 2; font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: #737373; }
        .blog-prose .gcc__say { font-size: 16px; color: #171717; }
        .blog-prose .gcc__say b { font-weight: 700; color: #171717; }
        .blog-prose .gcc__note { font-size: 13.5px; color: #525252; }
        .blog-prose .gcc__foot { margin-top: 14px !important; text-align: right; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: #A3A3A3 !important; }
        /* 조립형(RuleCard) — 피할 말 상자 둘만 나란히, 나머지(뱃지 · 제목 · 대안 · 풋터)는 한 줄 전체 */
        .blog-prose .gcc.is-flat { display: grid; grid-template-columns: 1fr 1fr; column-gap: 10px; }
        .blog-prose .gcc.is-flat > * { grid-column: 1 / -1; }
        .blog-prose .gcc.is-flat > .gcc__box.is-avoid { grid-column: auto; }
        .blog-prose .gcc.is-flat > .gcc__badge { justify-self: start; }
        .blog-prose .gcc__tag + .gcc__example { margin-top: 0 !important; }
        .blog-prose .is-instead > .gcc__text + .gcc__example { margin-top: 12px !important; }
        /* RuleCard 색 역할(2026-11-17) — 레드 = 정답 · 핵심, 회색 = 피할 것. 영상 v2 와 같은 규칙. '너 vs 당신' 전용 카드(.gcc 단독)는 그대로 둔다 */
        .blog-prose .gcc.is-flat .gcc__box.is-avoid { background: #FFFFFF; border-color: #E5E1DC; }
        .blog-prose .gcc.is-flat .is-avoid .gcc__tag { color: #6B6B6B !important; }
        .blog-prose .gcc.is-flat .is-avoid .gcc__word { margin-bottom: 2px !important; }
        .blog-prose .gcc.is-flat .is-avoid .gcc__word s { color: #6B6B6B; text-decoration: line-through; text-decoration-color: #C8102E; text-decoration-thickness: 1.5px; }
        .blog-prose .gcc.is-flat .gcc__rom { display: block; font-family: 'DM Sans', system-ui, sans-serif; font-size: 13px; font-weight: 400; line-height: 1.45; color: #6B6B6B !important; }
        .blog-prose .gcc.is-flat .is-avoid > .gcc__rom { margin-bottom: 8px !important; }
        .blog-prose .gcc.is-flat .is-avoid .gcc__text { color: #6B6B6B !important; }
        .blog-prose .gcc.is-flat .gcc__warn { color: #111111 !important; font-weight: 400; }
        .blog-prose .gcc.is-flat .gcc__text, .blog-prose .gcc.is-flat .gcc__warn, .blog-prose .gcc.is-flat .gcc__word, .blog-prose .gcc.is-flat .gcc__en { word-break: keep-all; overflow-wrap: anywhere; }
        .blog-prose .gcc.is-flat .gcc__fix { color: #C8102E; font-weight: 700; }
        .blog-prose .gcc.is-flat .gcc__box.is-instead { background: #F7F5F2; border-color: #E5E1DC; }
        .blog-prose .gcc.is-flat .is-instead .gcc__tag { color: #6B6B6B !important; }
        .blog-prose .gcc.is-flat .gcc__examples { margin-top: 12px; background: #FFFFFF; border: 1px solid #E5E1DC; border-radius: 4px; }
        .blog-prose .gcc.is-flat .gcc__example { display: flex; align-items: center; gap: 12px; margin: 0 !important; padding: 13px 14px; background: none; border: 0; border-radius: 0; font-size: inherit; font-weight: 400; }
        .blog-prose .gcc.is-flat .gcc__example + .gcc__example { border-top: 1px solid #E5E1DC; }
        .blog-prose .gcc.is-flat .gcc__exText { flex: 1; min-width: 0; margin: 0 !important; }
        .blog-prose .gcc.is-flat .gcc__exKo { display: block; font-size: 17px; font-weight: 700; line-height: 1.4; color: #111111; word-break: keep-all; overflow-wrap: anywhere; }
        .blog-prose .gcc.is-flat .gcc__example .gcc__rom { margin-top: 1px; }
        .blog-prose .gcc.is-flat .gcc__example .gcc__en { margin-top: 2px; color: #6B6B6B; }
        .blog-prose .gcc__play { flex: none; width: 28px; height: 28px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #E5E1DC; border-radius: 999px; background: #FFFFFF; cursor: pointer; transition: border-color 150ms ease; }
        .blog-prose .gcc__play:hover { border-color: #111111; }
        .blog-prose .gcc__play:focus-visible { outline: 2px solid #C8102E; outline-offset: 2px; }
        .blog-prose .gcc__play.is-playing { border-color: #C8102E; }
        .blog-prose .gcc__eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 10px; }
        .blog-prose .gcc__eq i { display: block; width: 2px; height: 4px; border-radius: 1px; background: #C8102E; animation: gcc-eq 0.9s ease-in-out infinite; }
        .blog-prose .gcc__eq i:nth-child(2) { animation-delay: -0.3s; }
        .blog-prose .gcc__eq i:nth-child(3) { animation-delay: -0.6s; }
        @keyframes gcc-eq { 0%, 100% { height: 3px; } 50% { height: 10px; } }
        @media (prefers-reduced-motion: reduce) { .blog-prose .gcc__eq i { animation: none; height: 8px; } }
        @media (max-width: 560px) {
          .blog-prose .gcc { padding: 18px 16px 14px; }
          .blog-prose .gcc__title { font-size: 19px; }
          .blog-prose .gcc__avoid { grid-template-columns: 1fr; }
          .blog-prose .gcc.is-flat { grid-template-columns: 1fr; }
          .blog-prose .gcc.is-flat > .is-avoid + .is-avoid { margin-top: 10px; }
          .blog-prose .gcc__list li { grid-template-columns: 1fr; }
          .blog-prose .gcc__where { grid-row: auto; }
        }

        /* 제휴 링크 고지 — 글 맨 위에 조용하게 */
        .blog-prose .post-disclosure {
          font-size: 13px; line-height: 1.55; color: #7A7670;
          background: #F7F5F2; border-radius: 2px; padding: 10px 14px; margin: 0 0 28px;
        }
        .blog-prose .post-disclosure strong { color: #5C5852; font-weight: 600; }

        /* 팁 박스 + 예약 버튼(MDX 의 <div className="tip-box"> 안에 글과 <a className="cta-btn">).
           제휴 링크는 rel="sponsored" 로 표시한다. 좁은 화면에서는 버튼이 가로 전체를 쓴다. */
        .blog-prose .tip-box {
          background: #F7F5F2; border-left: 3px solid #C8102E; border-radius: 2px;
          padding: 18px 20px 20px; margin: 28px 0;
        }
        .blog-prose .tip-box p { margin: 0 0 14px; color: #1F2937; }
        .blog-prose .tip-box p:last-child { margin-bottom: 0; }
        .blog-prose .tip-box strong { color: #111; }
        .blog-prose a.cta-btn {
          display: inline-block; background: #C8102E; color: #fff; text-decoration: none;
          font-weight: 600; font-size: 15px; line-height: 1.3; letter-spacing: 0.01em;
          padding: 12px 22px; border-radius: 6px;
          transition: background-color .15s ease, transform .15s ease, box-shadow .15s ease;
        }
        .blog-prose a.cta-btn:hover {
          background: #A30D25; color: #fff; transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(200, 16, 46, 0.25);
        }
        .blog-prose a.cta-btn:active { transform: translateY(0); box-shadow: none; }
        .blog-prose a.cta-btn:focus-visible { outline: 2px solid #111; outline-offset: 3px; }
        /* 팁 박스 안의 버튼: 데스크톱·모바일 모두 한 줄에 하나씩, 팁 박스 폭을 꽉 채우고 사이 간격 12px */
        .blog-prose .tip-box a.cta-btn {
          display: block; width: 100%; box-sizing: border-box; text-align: center; margin: 0;
        }
        .blog-prose .tip-box a.cta-btn + a.cta-btn { margin-top: 12px; }
        @media (max-width: 560px) {
          .blog-prose a.cta-btn { display: block; text-align: center; }
        }
        @media (prefers-reduced-motion: reduce) {
          .blog-prose a.cta-btn { transition: none; }
          .blog-prose a.cta-btn:hover { transform: none; }
        }

        /* 표 — 본문보다 한 단 작게 유지한다(열이 많아 본문 크기로는 넘친다) */
        .blog-prose table {
          width: 100%; border-collapse: collapse; margin: 24px 0;
          font-size: 13px; display: block; overflow-x: auto;
        }
        /* 낱말 가운데를 자르지 않는다.
           - 한국어: keep-all 로 띄어쓰기에서만 꺾는다(기본값이면 '예약하셨어 / 요?' 처럼 음절마다 꺾인다).
           - overflow-wrap 은 anywhere 가 아니라 break-word: anywhere 는 열의 최소 폭을 한 글자로 줄여
             '이비인후 / 과', 'Romanizatio / n' 처럼 낱말을 자른다(2026-11-05 실측: 폰 375px 에서 202편 3,745낱말).
           - 영어는 hyphens:auto 로 음절에서 하이픈을 붙여 꺾는다.
           폰에서는 글자 13px · 칸 여백 7px 로 폭을 내서 2~3열 표는 모두 화면 안에 들어오고,
           4열 이상 비교표만 가로로 밀린다(table 이 overflow-x:auto 라 표 안에서만 스크롤된다) */
        .blog-prose th, .blog-prose td {
          padding: 9px 7px; text-align: left; border: 1px solid #E5E1DC;
          word-break: keep-all; overflow-wrap: break-word;
          -webkit-hyphens: auto; hyphens: auto;
        }
        /* 표 글자색은 상속에 맡기지 않고 직접 박는다 — 배경이 크림·베이지라 글자가 밝아지면 안 보인다.
           강제 다크 모드(삼성 인터넷·Chrome 웹 콘텐츠 다크 모드)가 상속 글자색만 밝게 바꾸는 일을 막으려고
           표만 color-scheme: only light 로 둔다(배경도 글자도 원래 색 그대로).
           th = neutral-900 semibold, td = neutral-800, 표 안 링크 = red-700 + hover 밑줄. 모든 글에 공통. */
        .blog-prose table { color-scheme: only light; }
        .blog-prose th {
          background: #F0EADF; font-weight: 600;
          font-size: 13px; letter-spacing: 0.02em; color: #171717;
        }
        .blog-prose td { color: #262626; }
        .blog-prose th *, .blog-prose td * { color: inherit; }
        .blog-prose th strong, .blog-prose td strong { color: #171717; }
        .blog-prose table a, .blog-prose th a, .blog-prose td a {
          color: #B91C1C; font-weight: 500; text-decoration: none;
        }
        .blog-prose table a:hover { color: #B91C1C; text-decoration: underline; text-underline-offset: 3px; }
        .blog-prose tr:nth-child(even) td { background: #F5F3F0; }
        @media (min-width: 768px) {
          .blog-prose table { font-size: 16px; }
          .blog-prose th { font-size: 15px; }
          .blog-prose th, .blog-prose td { padding: 11px 16px; -webkit-hyphens: manual; hyphens: manual; }
        }

        .blog-prose * { font-family: inherit; }
        /* ::marker 는 font-family: inherit 대상이 아니므로 위 규칙이 색을 덮지 않는다 */
`
}
