/**
 * K-Pantry 사진(재료 · 레시피)의 표시 크기별 WebP.
 *
 * DB 의 주소가 '…/{버킷}/v1/{이름}-{원본폭}.webp' 꼴이면 같은 폴더에 더 작은 폭(아래 SMALLER)도 함께 올라가 있다
 * (scripts/optimize-pantry-images.ts 가 만든다). 그 밖의 주소(새로 넣은 PNG, 외부 사진)는 있는 그대로 쓴다 —
 * 그래서 변환을 아직 안 돌린 사진도 깨지지 않는다.
 */
export const SMALLER: Record<string, readonly number[]> = {
  'pantry-ingredients': [120],
  'pantry-recipe-images': [160, 360],
}

const OPTIMIZED = /\/(pantry-[a-z-]+)\/v1\/[^/]+-(\d+)\.webp$/

/**
 * <img {...pantryImg(url, 40)} /> — displayPx 는 화면에 놓이는 가장 넓은 폭(CSS px).
 * 브라우저가 화면 배율(1x · 2x · 3x)에 맞는 파일을 고른다. src 는 srcSet 을 모르는 곳을 위한 원본 폭.
 */
export function pantryImg(url: string, displayPx: number): { src: string; srcSet?: string; sizes?: string } {
  const m = url.match(OPTIMIZED)
  if (!m) return { src: url }
  const full = Number(m[2])
  const widths = [...(SMALLER[m[1]] ?? []).filter(w => w < full), full]
  if (widths.length < 2) return { src: url }
  const at = (w: number) => url.replace(/-\d+\.webp$/, `-${w}.webp`)
  // sizes 를 srcSet 보다 먼저 쓴다 — 순서가 바뀌면 일부 브라우저가 화면 폭 기준으로 한 번 더 받는다
  return { sizes: `${displayPx}px`, srcSet: widths.map(w => `${at(w)} ${w}w`).join(', '), src: url }
}
