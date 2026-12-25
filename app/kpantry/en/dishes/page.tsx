import DishGrid from '@/components/kpantry/dishes/DishGrid'
import HomeLink from '@/components/kpantry/layout/HomeLink'
import { orderDishes } from '@/lib/kpantry/dishes'
import { createPublicSupabase } from '@/lib/kpantry/publicSupabase'

// 목록을 서버에서 굽는다 — 첫 화면에 인기 요리가 바로 보인다. 한 시간마다 다시 읽는다
export const dynamic = 'force-static'
export const revalidate = 3600

export default async function DishesPage() {
  const { data, error } = await createPublicSupabase()
    .from('pantry_recipes')
    .select('id, slug, name_en, name_ko, description, category, cooking_time_min, difficulty, hero_image_url, is_popular')
  if (error) throw error

  return (
    <div style={{ backgroundColor: 'var(--kp-bg)', minHeight: '100vh', paddingBottom: 32 }}>
      <div style={{ padding: '16px 16px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <HomeLink />
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, fontWeight: 700, lineHeight: 1.2, color: '#1A1A1A', margin: 0 }}>
            I Want to Cook
          </h1>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#6B6B6B', margin: '2px 0 0' }}>
            Pick a dish to open its recipe.
          </p>
        </div>
      </div>
      <DishGrid dishes={orderDishes(data)} />
    </div>
  )
}
