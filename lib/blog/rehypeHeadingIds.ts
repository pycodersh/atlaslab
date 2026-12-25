/**
 * 블로그 본문 h2 · h3 에 앵커 id 를 붙이는 rehype 플러그인(외부 패키지 없이).
 *
 *   "## Bulguksa Temple"            → id="bulguksa-temple"
 *   "### Day 1: Palaces & hanok"    → id="day-1-palaces-hanok"
 *   같은 글에 같은 제목이 또 나오면   → "-2", "-3" 을 붙인다.
 *
 * 위젯(data/regionalHotspots.ts 의 guide.anchor)이 명소 절로 바로 가려고 쓴다.
 * 그래서 새 명소 가이드는 명소 절 제목을 명소 이름 그대로 짧게 쓴다 — 제목을 바꾸면 앵커도 바뀐다.
 * MDX 에서는 {#id} 같은 명시 문법을 쓸 수 없다(중괄호가 JS 식이 된다). 그래서 제목 글자에서만 만든다.
 * 화면은 달라지지 않는다. 이미 id 가 있는 제목은 건드리지 않는다.
 */
type Node = { type: string; tagName?: string; name?: string; attributes?: { name?: string; value?: unknown }[]; value?: string; properties?: Record<string, unknown>; children?: Node[] }

const textOf = (n: Node): string => n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(textOf).join('')

export function headingSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')   // é → e
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9가-힣\s-]/g, '')            // 영문 · 숫자 · 한글만 남긴다
    .trim()
    .replace(/[\s-]+/g, '-')
}

export function rehypeHeadingIds() {
  return (tree: Node) => {
    const used = new Map<string, number>()
    const walk = (n: Node) => {
      if (n.type === 'element' && (n.tagName === 'h2' || n.tagName === 'h3')) {
        n.properties ??= {}
        if (!n.properties.id) {
          const base = headingSlug(textOf(n)) || 'section'
          const k = (used.get(base) ?? 0) + 1
          used.set(base, k)
          n.properties.id = k === 1 ? base : `${base}-${k}`
        }
      }
      n.children?.forEach(walk)
    }
    walk(tree)
  }
}

/** 목차를 붙이는 최소 절(h2) 수 · 읽는 시간(분) — 짧은 글에는 목차가 오히려 자리만 차지한다 */
const TOC_MIN_HEADINGS = 4
export const TOC_MIN_MINUTES = 5

/**
 * 본문 앞쪽에 <ArticleToc> 를 끼워 넣는 rehype 플러그인. rehypeHeadingIds 뒤에 둔다 —
 * 거기서 붙은 id 를 그대로 읽으므로 링크와 앵커가 어긋나지 않는다.
 * 제휴 고지(post-disclosure)와 글 맨 앞 영상은 목차보다 먼저 나온다.
 */
const staysOnTop = (n: Node) =>
  (n.type === 'text' && !n.value?.trim())
  || /Video$|^YouTube$|^Instagram$/.test(n.name ?? '')
  || !!n.attributes?.some(a => a.name === 'className' && String(a.value).includes('post-disclosure'))

export function rehypeToc({ label }: { label: string }) {
  return (tree: Node) => {
    const items = (tree.children ?? [])
      .filter(n => n.type === 'element' && n.tagName === 'h2' && n.properties?.id)
      .map(n => ({ id: String(n.properties!.id), text: textOf(n).trim() }))
    if (items.length < TOC_MIN_HEADINGS) return
    const attr = (name: string, value: string) => ({ type: 'mdxJsxAttribute', name, value })
    const at = tree.children!.findIndex(n => !staysOnTop(n))
    tree.children!.splice(at, 0, {
      type: 'mdxJsxFlowElement', name: 'ArticleToc', children: [],
      attributes: [attr('items', JSON.stringify(items)), attr('label', label)],
    } as Node)
  }
}

/** 원고에 HTML 로 쓴 <img> 를 <ArticleImage> 로 바꾼다 — MDX 는 직접 쓴 태그를 components 로 갈아 끼우지 않는다 */
export function rehypeArticleImages() {
  return (tree: Node) => {
    const walk = (n: Node) => {
      if ((n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement') && n.name === 'img') n.name = 'ArticleImage'
      n.children?.forEach(walk)
    }
    walk(tree)
  }
}
