import type { CSSProperties, ImgHTMLAttributes } from 'react'
import sizes from '@/lib/blog/image-sizes.generated.json'

const SIZES = sizes as unknown as Record<string, [number, number] | undefined>

/**
 * 본문 사진 — 원본 크기(scripts/make-blog-image-sizes.ts 가 만든 표)를 붙여 사진이 뜨기 전에 자리를 비워 둔다.
 * 사파리는 위쪽 사진이 늦게 떠서 글이 밀릴 때 화면을 바로잡아 주지 않아, 목차로 이동한 자리가 어긋난다.
 * --ar 은 원본 비율을 유지하는 사진(.post-figure-auto)이 쓴다(lib/blog/proseCss). 표에 없는 사진은 그대로 나온다.
 */
export function ArticleImage({ style, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const size = typeof props.src === 'string' ? SIZES[props.src] : undefined
  if (!size) return <img {...props} style={style} />
  const [w, h] = size
  return <img width={w} height={h} {...props} style={{ '--ar': `${w} / ${h}`, ...style } as CSSProperties} />
}
