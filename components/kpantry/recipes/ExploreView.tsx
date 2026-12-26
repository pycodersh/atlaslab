'use client'
import { Flame, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import CategoryTabs from './CategoryTabs'
import RecipeGrid from './RecipeGrid'
import { getRecipes, toggleSaveRecipe } from '@/lib/kpantry/recipes'
import { getSavedRecipeIds } from '@/lib/kpantry/saved'
import { createClient } from '@/lib/kpantry/supabase'
import AuthModal from '@/components/kpantry/auth/AuthModal'
import HomeLink from '@/components/kpantry/layout/HomeLink'
import PageBanner from '@/components/kpantry/layout/PageBanner'
import UnlockModal from '@/components/kpantry/paywall/UnlockModal'
import { FREE_RECIPE_SLUGS, RECIPE_LOCK_ENABLED, TOTAL_RECIPES } from '@/lib/kpantry/access'
import { useUnlocked } from '@/lib/kpantry/useUnlocked'
import { FAMILIAR_COUNT, orderDishes, type Dish } from '@/lib/kpantry/dishes'

type Sort = 'popular' | 'name'

// 입력 글자는 16px — 그보다 작으면 아이폰이 누를 때 화면을 확대한다
const SEARCH_CSS = `
.kp-rsearch { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 14px; background: #FFFFFF; border: 1px solid var(--kp-rule); border-radius: 12px; }
.kp-rsearch:focus-within { border-color: #A8A29E; }
.kp-rsearch input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-family: Inter, sans-serif; font-size: 16px; color: #1A1A1A; }
.kp-rsearch input::placeholder { color: #78716C; font-size: 14px; }
`

/**
 * Recipes 탭 — 레시피 103개 카탈로그. 배너·인기·카테고리 카드·최근 추가 섹션은 홈·탭과 겹쳐서 없앴다.
 * 전체를 한 번 받아 두고 탭·정렬은 화면에서 거른다 — 탭을 눌러도 다시 불러오지 않아 바로 바뀐다.
 * 인기순은 lib/kpantry/dishes 의 orderDishes(외국인에게 익숙한 순 → is_popular → 이름순).
 * 옛 요리 고르기 화면(/kpantry/en/dishes)을 여기로 합쳤다 — 그 주소는 next.config 가 이리로 보낸다.
 *
 * URL: ?filter=popular — is_popular 레시피만(홈 'Popular Korean Dishes' 의 View all), 칩의 ✕ 로 해제.
 *      ?sort=name|popular — 처음 정렬.
 */
export default function ExploreView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const popularOnly = searchParams.get('filter') === 'popular'
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<Sort>(searchParams.get('sort') === 'name' ? 'name' : 'popular')
  const [query, setQuery] = useState('')
  const [recipes, setRecipes] = useState<Dish[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [showAuth, setShowAuth] = useState(false)
  // 잠긴 레시피를 눌렀을 때 그 이름 — null 이면 모달 닫힘
  const [unlockFor, setUnlockFor] = useState<string | null>(null)
  const { isUnlocked, markUnlocked } = useUnlocked()
  // 확인 중(null)엔 잠금을 그리지 않는다 — Pro 사용자에게 자물쇠가 깜빡이지 않게
  const showLocks = RECIPE_LOCK_ENABLED && isUnlocked === false

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient()
        const [data, { data: { user } }] = await Promise.all([getRecipes(), supabase.auth.getUser()])
        setRecipes(data ?? [])
        if (user) {
          setUserId(user.id)
          setSavedIds(new Set(await getSavedRecipeIds(user.id).catch(() => [])))
        }
      } catch (e) {
        console.error('[ExploreView] load error:', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // 인기 필터가 켜져 있으면 탭 숫자(All)도 그 안에서 센다
  const base = useMemo(() => (popularOnly ? recipes.filter(r => r.is_popular) : recipes), [recipes, popularOnly])

  const q = query.trim().toLowerCase()
  const list = useMemo(() => {
    const rows = base.filter(r =>
      (category === 'all' || r.category === category)
      && (!q || [r.name_en, r.name_ko, r.description].some(t => t?.toLowerCase().includes(q))))
    return sort === 'name' ? rows.sort((a, b) => a.name_en.localeCompare(b.name_en)) : orderDishes(rows)
  }, [base, category, sort, q])

  // 아무것도 거르지 않은 인기순 첫 화면에서만 인기 요리와 나머지를 제목으로 나눈다
  const groups = category === 'all' && sort === 'popular' && !q && !popularOnly
    ? [{ title: 'Popular Korean dishes', items: list.slice(0, FAMILIAR_COUNT) }, { title: 'More recipes', items: list.slice(FAMILIAR_COUNT) }]
    : [{ title: null, items: list }]

  const clearPopular = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('filter')
    const qs = params.toString()
    router.replace(`/kpantry/en/recipes${qs ? `?${qs}` : ''}`, { scroll: false })
  }

  const handleToggleSave = async (recipeId: string) => {
    if (!userId) {
      setShowAuth(true)
      return
    }
    const wasSaved = savedIds.has(recipeId)
    const flip = (on: boolean) => setSavedIds(prev => {
      const next = new Set(prev)
      if (on) next.add(recipeId)
      else next.delete(recipeId)
      return next
    })
    flip(!wasSaved)
    try {
      await toggleSaveRecipe(recipeId, userId, wasSaved)
    } catch {
      flip(wasSaved)
    }
  }

  return (
    <div>
      <PageBanner src="/kpantry/banner-recipes.jpg" back={<HomeLink />} />
      {/* 제목은 배너 페이드 구간에 20px 겹친다 — 배너가 본문을 많이 밀어내지 않게 */}
      <div style={{ position: 'relative', marginTop: -20, padding: '0 20px 16px' }}>
        <h1 style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 28,
          fontWeight: 700,
          color: '#1A1A1A',
          margin: 0,
        }}>
          Recipes
        </h1>
        <p style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 13,
          color: '#6B6B6B',
          margin: '2px 0 0',
        }}>
          {showLocks
            ? `${FREE_RECIPE_SLUGS.size} free recipes · unlock all ${TOTAL_RECIPES} with Lifetime Access`
            : 'Discover Korean recipes'}
        </p>
      </div>

      <div style={{ padding: '0 16px 4px' }}>
        <style>{SEARCH_CSS}</style>
        <label className="kp-rsearch">
          <Search size={17} strokeWidth={2} color="#78716C" aria-hidden="true" />
          <input type="search" placeholder="Search recipes, e.g. bulgogi" aria-label="Search recipes"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      </div>

      {/* 탭·개수·정렬은 위에 붙여 둔다 — 목록을 내려도 다른 카테고리로 바로 옮길 수 있다 */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backgroundColor: 'var(--kp-bg)',
        padding: '12px 0 0',
        borderBottom: '1px solid rgba(231, 229, 228, 0.6)',
      }}>
        <CategoryTabs selected={category} onChange={setCategory} counts={{ all: base.length }} />
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          padding: '12px 16px 10px',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap' }}>
              {loading ? '' : `${list.length} Recipe${list.length === 1 ? '' : 's'}`}
            </span>
            {popularOnly && (
              <button
                type="button"
                onClick={clearPopular}
                aria-label="Show all recipes"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 6px 3px 8px',
                  border: 'none',
                  borderRadius: 999,
                  backgroundColor: 'var(--kp-accent-soft)',
                  color: 'var(--kp-accent)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Flame size={11} strokeWidth={2.25} aria-hidden="true" />
                Popular only
                <X size={12} strokeWidth={2.25} aria-hidden="true" />
              </button>
            )}
          </span>
          <div role="group" aria-label="Sort" style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
            {(['popular', 'name'] as const).map(s => (
              <button
                key={s}
                type="button"
                aria-pressed={sort === s}
                onClick={() => setSort(s)}
                style={{
                  padding: '4px 8px',
                  border: 'none',
                  borderRadius: 8,
                  background: sort === s ? 'var(--kp-surface-muted)' : 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 12,
                  fontWeight: sort === s ? 600 : 400,
                  color: sort === s ? '#1A1A1A' : '#78716C',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {s === 'popular' ? 'Popular' : 'A–Z'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <p style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'Inter, sans-serif', color: '#9E9E9E' }}>
          Loading recipes...
        </p>
      ) : list.length === 0 ? (
        <p style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#6B6B6B' }}>
          No recipes found. Try another name or category.
        </p>
      ) : (
        <RecipeGrid
          groups={groups}
          showLocks={showLocks}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onLocked={setUnlockFor}
        />
      )}

      {unlockFor && (
        <UnlockModal
          recipeName={unlockFor}
          onClose={() => setUnlockFor(null)}
          onUnlocked={() => { markUnlocked(); setUnlockFor(null) }}
        />
      )}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={() => { setShowAuth(false); window.location.reload() }}
        />
      )}
    </div>
  )
}
