import { createPublicSupabase } from '@/lib/kpantry/publicSupabase'
import { GUIDE_BASE } from '@/lib/kpantry/buyInfo'
import { TOPIC_APPS } from './sections'
import { buildRelated, type RelatedSource } from './relatedPosts'
import { FOOD_LINKS } from './foodLinks'

/**
 * 글 ↔ 글 · 레시피 · 재료 링크에 쓰는 서버 조회(빌드 · ISR 때만 돈다).
 * 글 목록과 레시피 이름은 페이지 수백 장이 같은 값을 쓰므로 프로세스마다 잠깐(10분) 들고 있는다 —
 * 페이지마다 다시 읽으면 빌드가 느려지고, 끝까지 들고 있으면 새 글이 ISR 에 반영되지 않는다.
 */
const TTL = 10 * 60_000
const memo = new Map<string, { at: number; value: Promise<unknown> }>()
function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value as Promise<T>
  const value = load()
  memo.set(key, { at: Date.now(), value })
  value.catch(() => memo.delete(key))
  return value
}

type Post = RelatedSource & { published_at: string }

function publishedPosts(locale: string): Promise<Post[]> {
  return cached(`posts:${locale}`, async () => {
    const { data, error } = await createPublicSupabase()
      .from('blog_posts')
      .select('slug, app, title, description, category, tags, published_at')
      .eq('locale', locale)
      .eq('is_paused', false)
      .lte('published_at', new Date().toISOString())
    if (error) throw error
    return (data ?? []) as Post[]
  })
}

const isTopicApp = (app: string) => TOPIC_APPS.some(a => a === app)

/** 글 하단 추천 — K-Patto · K-Pantry 글은 한데 묶어 고르고, 그 밖의 앱(patto)은 같은 앱 안에서 고른다 */
export async function relatedPostsFor(locale: string, app: string, slug: string): Promise<Post[]> {
  const pool = isTopicApp(app) ? 'topic' : app
  const map = await cached(`related:${locale}:${pool}`, async () => {
    const posts = await publishedPosts(locale)
    return buildRelated(posts.filter(p => (pool === 'topic' ? isTopicApp(p.app) : p.app === app)))
  })
  return map.get(slug) ?? []
}

export type ArticleLink = { slug: string; title: string; href: string }

/** slug 목록 → 살아 있는 영어 글만, 받은 순서대로 */
export async function getArticles(slugs: readonly string[]): Promise<ArticleLink[]> {
  const bySlug = new Map((await publishedPosts('en')).map(p => [p.slug, p]))
  return slugs.flatMap(s => {
    const p = bySlug.get(s)
    return p ? [{ slug: s, title: p.title, href: `/blog/en/${p.app}/${s}` }] : []
  })
}

export type CookLinkData = {
  recipes: { href: string; name: string; image: string | null; minutes: number | null }[]
  ingredients: { href: string; name: string }[]
}

/** 글 → 레시피(최대 3) · 재료 가이드(최대 4). 본문에 이미 링크한 것은 뺀다 */
export async function cookLinksFor(slug: string, content: string): Promise<CookLinkData | null> {
  const links = FOOD_LINKS[slug]
  if (!links) return null
  const names = await cached('pantry', async () => {
    const sb = createPublicSupabase()
    const [r, i] = await Promise.all([
      sb.from('pantry_recipes').select('slug, name_en, hero_image_url, cooking_time_min'),
      sb.from('pantry_ingredients').select('slug, name').not('slug', 'is', null),
    ])
    if (r.error) throw r.error
    if (i.error) throw i.error
    return { recipes: new Map(r.data.map(x => [x.slug, x])), ingredients: new Map(i.data.map(x => [x.slug, x.name as string])) }
  })
  const inBody = (href: string) => new RegExp(`${href}(?![a-z0-9-])`).test(content)
  const recipes = (links.r ?? []).flatMap(s => {
    const r = names.recipes.get(s)
    const href = `/kpantry/en/recipes/${s}`
    return r && !inBody(href) ? [{ href, name: r.name_en as string, image: r.hero_image_url as string | null, minutes: r.cooking_time_min as number | null }] : []
  }).slice(0, 3)
  const ingredients = (links.i ?? []).flatMap(s => {
    const name = names.ingredients.get(s)
    const href = `${GUIDE_BASE}/${s}`
    return name && !inBody(href) ? [{ href, name }] : []
  }).slice(0, 4)
  return recipes.length || ingredients.length ? { recipes, ingredients } : null
}
