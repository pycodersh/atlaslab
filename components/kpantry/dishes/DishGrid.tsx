'use client'
import Link from 'next/link'
import { Clock, Lock, Search, UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { META_ICON, PLACEHOLDER_ICON } from '@/components/kpantry/ui/icon'
import { UNDERLINE_TABS_CSS } from '@/components/kpantry/ui/underlineTabs'
import { canOpenRecipe, RECIPE_LOCK_ENABLED } from '@/lib/kpantry/access'
import { FAMILIAR_COUNT, type Dish } from '@/lib/kpantry/dishes'
import { pantryImg } from '@/lib/kpantry/image'
import { useUnlocked } from '@/lib/kpantry/useUnlocked'

/** 탭 하나가 DB category 여러 개를 묶을 수 있다 — 모든 레시피가 All 밖의 탭 하나에는 들어간다 */
const TABS: { key: string; label: string; categories: string[] | null }[] = [
  { key: 'all', label: 'All', categories: null },
  { key: 'rice', label: 'Rice & Noodles', categories: ['rice', 'noodles'] },
  { key: 'stews', label: 'Soups & Stews', categories: ['stews'] },
  { key: 'meat', label: 'Meat', categories: ['meat'] },
  { key: 'street_food', label: 'Street Food', categories: ['street_food'] },
  { key: 'sides', label: 'Sides & Vegetables', categories: ['side_dishes', 'vegetables'] },
]

const DIFFICULTY_LABEL: Record<string, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

const CSS = `
${UNDERLINE_TABS_CSS}
.kp-dsearch { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 14px; background: #FFFFFF; border: 1px solid var(--kp-rule); border-radius: 12px; }
.kp-dsearch:focus-within { border-color: #A8A29E; }
.kp-dsearch input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-family: Inter, sans-serif; font-size: 16px; color: #1A1A1A; }
.kp-dsearch input::placeholder { color: #78716C; font-size: 14px; }
.kp-dh2 { font-family: Inter, sans-serif; font-size: 14px; font-weight: 700; color: #1C1917; margin: 20px 16px 10px; }
.kp-dgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; list-style: none; margin: 0; padding: 0 16px; }
@media (min-width: 560px) { .kp-dgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; } }
@media (min-width: 768px) { .kp-dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.kp-dcard { display: flex; flex-direction: column; height: 100%; background: #FFFFFF; border: 1px solid #E7E5E4; border-radius: 14px; overflow: hidden; text-decoration: none; transition: border-color .15s; }
.kp-dcard:hover { border-color: #A8A29E; }
.kp-dcard:focus-visible { outline: 2px solid #C8102E; outline-offset: 2px; }
.kp-dphoto { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 4 / 3; background: var(--kp-surface-muted); }
.kp-dphoto img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.kp-dlock { position: absolute; top: 8px; right: 8px; display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 999px; background: rgba(255,255,255,.94); }
.kp-dbody { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px 12px; font-family: Inter, sans-serif; }
.kp-dname { font-size: 14px; font-weight: 700; line-height: 1.3; color: #1C1917; }
.kp-ddesc { font-size: 12px; line-height: 1.4; color: #57534E; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.kp-dmeta { font-size: 12px; color: #78716C; margin-top: 2px; }
`

/**
 * 요리 고르기 격자 — 폰 2열, 560px 부터 3열, PC(앱 폭 768)에서 4열. 카드를 누르면 바로 레시피로 간다.
 * dishes 는 이미 인기순(lib/kpantry/dishes 의 orderDishes)이라 거르기만 한다.
 */
export default function DishGrid({ dishes }: { dishes: Dish[] }) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const { isUnlocked } = useUnlocked()
  // 확인 중(null)엔 자물쇠를 그리지 않는다 — Pro 사용자에게 깜빡이지 않게
  const showLocks = RECIPE_LOCK_ENABLED && isUnlocked === false

  const q = query.trim().toLowerCase()
  const list = useMemo(() => {
    const categories = TABS.find(t => t.key === tab)?.categories
    return dishes.filter(d =>
      (!categories || categories.includes(d.category))
      && (!q || [d.name_en, d.name_ko, d.description].some(s => s?.toLowerCase().includes(q))))
  }, [dishes, tab, q])

  // 아무것도 거르지 않은 첫 화면에서만 인기 요리와 나머지를 제목으로 나눈다
  const groups = tab === 'all' && !q
    ? [{ title: 'Popular Korean dishes', items: list.slice(0, FAMILIAR_COUNT) }, { title: 'More dishes', items: list.slice(FAMILIAR_COUNT) }]
    : [{ title: `${list.length} ${list.length === 1 ? 'dish' : 'dishes'}`, items: list }]

  return (
    <>
      <style>{CSS}</style>
      <div style={{ padding: '0 16px 16px' }}>
        <label className="kp-dsearch">
          <Search size={17} strokeWidth={2} color="#78716C" aria-hidden="true" />
          <input type="search" placeholder="Search dishes, e.g. bulgogi" aria-label="Search dishes"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      </div>

      <div role="tablist" aria-label="Dish categories" className="kp-utabs"
        style={{ display: 'flex', gap: 22, overflowX: 'auto', padding: '0 16px', borderBottom: '1px solid #E7E5E4' }}>
        {TABS.map(t => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className="kp-utab" onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#6B6B6B' }}>
          No dishes found. Try another name or category.
        </p>
      ) : groups.map((g, gi) => (
        <section key={gi} aria-label={g.title}>
          <h2 className="kp-dh2">{g.title}</h2>
          <ul className="kp-dgrid">
            {g.items.map((d, i) => {
              const locked = showLocks && !canOpenRecipe(d.slug, false)
              return (
                <li key={d.id}>
                  <Link href={`/kpantry/en/recipes/${d.slug}`} prefetch={false} className="kp-dcard">
                    <span className="kp-dphoto">
                      {d.hero_image_url
                        ? <img {...pantryImg(d.hero_image_url, 180)} alt="" loading={gi === 0 && i < 4 ? 'eager' : 'lazy'} />
                        : <UtensilsCrossed size={28} {...PLACEHOLDER_ICON} />}
                      {locked && <span className="kp-dlock"><Lock size={13} strokeWidth={2.25} color="#1C1917" aria-label="Locked" /></span>}
                    </span>
                    <span className="kp-dbody">
                      <span className="kp-dname">{d.name_en}</span>
                      {d.description && <span className="kp-ddesc">{d.description}</span>}
                      <span className="kp-dmeta">
                        {d.cooking_time_min != null && <><Clock {...META_ICON} />{d.cooking_time_min} min</>}
                        {DIFFICULTY_LABEL[d.difficulty ?? ''] && ` · ${DIFFICULTY_LABEL[d.difficulty ?? '']}`}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
