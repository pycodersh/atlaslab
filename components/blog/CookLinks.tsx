import Link from 'next/link'
import type { CookLinkData } from '@/lib/blog/articleLinks'
import { pantryImg } from '@/lib/kpantry/image'

/** 글 하단 — 이 글에 나온 음식의 K-Pantry 레시피와 재료 가이드 링크(서버 렌더링) */
export function CookLinks({ recipes, ingredients }: CookLinkData) {
  return (
    <section className="art-cook" aria-label="Recipes and ingredients for this guide">
      <style>{`
        .art-cook { border-top: 1px solid #E5E1DC; padding: 28px 0 32px; font-family: "DM Sans", Inter, system-ui, sans-serif; }
        .art-cook-label { font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #C8102E; margin: 0 0 16px; }
        .art-cook-list { list-style: none; margin: 0; padding: 0; }
        .art-cook-list a { display: flex; align-items: center; gap: 14px; padding: 8px 0; text-decoration: none; }
        .art-cook-list img { width: 64px; height: 48px; object-fit: cover; border-radius: 6px; flex: 0 0 auto; }
        .art-cook-name { font-size: 15px; font-weight: 600; color: #111; line-height: 1.35; }
        .art-cook-list a:hover .art-cook-name, .art-cook-ing a:hover { color: #C8102E; }
        .art-cook-min { display: block; font-size: 12px; font-weight: 400; color: #6B6B6B; margin-top: 2px; }
        .art-cook-ing { font-size: 14px; line-height: 1.9; color: #6B6B6B; margin: 0; }
        .art-cook-list + .art-cook-ing { margin-top: 12px; }
        .art-cook-ing a { color: #111; text-decoration: underline; text-underline-offset: 3px; }
      `}</style>
      <p className="art-cook-label">{recipes.length ? 'Cook it at home' : 'Ingredient guides'}</p>
      {recipes.length > 0 && (
        <ul className="art-cook-list">
          {recipes.map(r => (
            <li key={r.href}>
              <Link href={r.href} prefetch={false}>
                {r.image && <img {...pantryImg(r.image, 64)} alt="" loading="lazy" decoding="async" width={64} height={48} />}
                <span className="art-cook-name">
                  {r.name} recipe
                  {r.minutes ? <span className="art-cook-min">{r.minutes} min</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {ingredients.length > 0 && (
        <p className="art-cook-ing">
          {recipes.length > 0 && 'Where to buy: '}
          {ingredients.map((i, n) => (
            <span key={i.href}>{n > 0 && ' · '}<Link href={i.href} prefetch={false}>{i.name}</Link></span>
          ))}
        </p>
      )}
    </section>
  )
}
