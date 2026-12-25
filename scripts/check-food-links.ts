/**
 * 연결 점검(읽기 전용) — lib/blog/foodLinks 의 slug 오타 · 없는 글, 추천 글이 모든 글에 골고루 가는지.
 * 실행: npx tsx scripts/check-food-links.ts [--print]   (--print 는 글마다 고른 추천을 전부 보여 준다)
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })

async function main() {
  const { createPublicSupabase } = await import('../lib/kpantry/publicSupabase')
  const { FOOD_LINKS, articlesForIngredient, articlesForRecipe } = await import('../lib/blog/foodLinks')
  const { buildRelated } = await import('../lib/blog/relatedPosts')
  const { groupKeyOf } = await import('../lib/blog/sections')
  const sb = createPublicSupabase()
  const [posts, recipes, ings] = await Promise.all([
    sb.from('blog_posts').select('slug, app, title, description, category, tags').eq('locale', 'en').eq('is_paused', false).in('app', ['k-patto', 'k-pantry', 'kpantry']),
    sb.from('pantry_recipes').select('slug, pantry_recipe_ingredients(type, pantry_ingredients(slug))'),
    sb.from('pantry_ingredients').select('slug').not('slug', 'is', null),
  ])
  for (const x of [posts, recipes, ings]) if (x.error) throw x.error
  const P = new Set(posts.data!.map(p => p.slug)), R = new Set(recipes.data!.map(r => r.slug)), I = new Set(ings.data!.map(i => i.slug))
  const bad: string[] = []
  const usedR = new Set<string>(), usedI = new Set<string>()
  for (const [a, l] of Object.entries(FOOD_LINKS)) {
    if (!P.has(a)) bad.push(`글 없음 ${a}`)
    for (const r of l.r ?? []) { usedR.add(r); if (!R.has(r)) bad.push(`레시피 없음 ${a} → ${r}`) }
    for (const i of l.i ?? []) { usedI.add(i); if (!I.has(i)) bad.push(`재료 없음 ${a} → ${i}`) }
  }
  console.log('오류', bad)
  console.log('직접 다루는 글이 없는 레시피', [...R].filter(r => !usedR.has(r)).join(', '))
  console.log('직접 다루는 글이 없는 재료', [...I].filter(i => !usedI.has(i)).join(', '))
  console.log('연결표에 없는 Food 글', posts.data!.filter(p => groupKeyOf(p.app, p.category) === 'food' && !FOOD_LINKS[p.slug]).map(p => p.slug).join(', '))

  const t = Date.now()
  const map = buildRelated(posts.data!)
  const inbound = new Map([...P].map(s => [s, 0]))
  for (const list of map.values()) for (const p of list) inbound.set(p.slug, inbound.get(p.slug)! + 1)
  const v = [...inbound.values()]
  console.log(`추천: 글 ${map.size}편, ${Date.now() - t}ms, 받은 추천 최소 ${Math.min(...v)} 최대 ${Math.max(...v)}, 5개 미만인 글 ${[...map.values()].filter(l => l.length < 5).length}`)
  if (process.argv.includes('--print')) {
    for (const [s, list] of map) console.log(s, '→', list.map(p => p.slug).join(' | '))
    for (const r of recipes.data as any[]) console.log('R', r.slug, '→', articlesForRecipe(r.slug, r.pantry_recipe_ingredients.filter((x: any) => x.type === 'essential').map((x: any) => x.pantry_ingredients?.slug).filter(Boolean)).join(' | '))
    for (const i of I) console.log('I', i, '→', articlesForIngredient(i).slice(0, 3).join(' | '))
  }
  if (bad.length) process.exit(1)
}
main().catch(e => { console.error(e); process.exit(1) })
