'use client'
import Link from 'next/link'
import { Bookmark, Clock, Lock, UtensilsCrossed } from 'lucide-react'
import { META_ICON, PLACEHOLDER_ICON } from '@/components/kpantry/ui/icon'
import { canOpenRecipe } from '@/lib/kpantry/access'
import type { Dish } from '@/lib/kpantry/dishes'
import { pantryImg } from '@/lib/kpantry/image'

const DIFFICULTY_LABEL: Record<string, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

const CSS = `
.kp-rh2 { font-family: Inter, sans-serif; font-size: 14px; font-weight: 700; color: #1C1917; margin: 18px 16px 10px; }
.kp-rgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; list-style: none; margin: 0; padding: 0 16px; }
.kp-rgrid > li { position: relative; min-width: 0; }
@media (min-width: 560px) { .kp-rgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; } }
@media (min-width: 768px) { .kp-rgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.kp-rcard { display: flex; flex-direction: column; height: 100%; background: #FFFFFF; border: 1px solid #E7E5E4; border-radius: 14px; overflow: hidden; text-decoration: none; transition: border-color .15s; }
.kp-rcard:hover { border-color: #A8A29E; }
.kp-rcard:focus-visible, .kp-rsave:focus-visible { outline: 2px solid #C8102E; outline-offset: 2px; }
.kp-rphoto { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 4 / 3; background: var(--kp-surface-muted); }
.kp-rphoto img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.kp-rlock { position: absolute; top: 7px; left: 7px; display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 999px; background: rgba(255,255,255,.94); }
.kp-rbody { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px 12px; font-family: Inter, sans-serif; }
.kp-rname { font-size: 14px; font-weight: 700; line-height: 1.3; color: #1C1917; }
.kp-rko { font-size: 12px; line-height: 1.3; color: #78716C; }
.kp-rdesc { font-size: 12px; line-height: 1.4; color: #57534E; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.kp-rmeta { font-size: 12px; color: #78716C; margin-top: 2px; }
.kp-rfree { position: absolute; top: 10px; left: 8px; padding: 4px 9px; border-radius: 999px; background: #ECFDF3; color: #15803D; font-family: Inter, sans-serif; font-size: 11px; font-weight: 600; line-height: 16px; }
.kp-rsave { position: absolute; top: 0; right: 0; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0; border: 0; background: none; cursor: pointer; }
.kp-rsave span { display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 999px; background: rgba(255,255,255,.94); }
`

interface Props {
  groups: { title: string | null; items: Dish[] }[]
  /** 잠금 · Free 표시를 그릴지 — 결제가 켜져 있고 Pro 가 아닌 게 확인됐을 때만 */
  showLocks: boolean
  savedIds: Set<string>
  onToggleSave: (id: string) => void
  onLocked: (name: string) => void
}

/** 레시피 사진 격자 — 폰 2열, 560px 부터 3열, PC(앱 폭 768)에서 4열. 저장 버튼은 링크 밖에 겹쳐 둔다 */
export default function RecipeGrid({ groups, showLocks, savedIds, onToggleSave, onLocked }: Props) {
  return (
    <>
      <style>{CSS}</style>
      {groups.map((g, gi) => (
        <section key={gi} aria-label={g.title ?? 'Recipes'} style={g.title ? undefined : { paddingTop: 14 }}>
          {g.title && <h2 className="kp-rh2">{g.title}</h2>}
          <ul className="kp-rgrid">
            {g.items.map((d, i) => {
              const locked = showLocks && !canOpenRecipe(d.slug, false)
              const saved = savedIds.has(d.id)
              return (
                <li key={d.id}>
                  <Link
                    href={`/kpantry/en/recipes/${d.slug}`}
                    prefetch={false}
                    className="kp-rcard"
                    aria-label={locked ? `${d.name_en} — locked, unlock with Lifetime Access` : undefined}
                    onClick={locked ? e => { e.preventDefault(); onLocked(d.name_en) } : undefined}
                  >
                    <span className="kp-rphoto">
                      {d.hero_image_url
                        ? <img {...pantryImg(d.hero_image_url, 180)} alt="" loading={gi === 0 && i < 4 ? 'eager' : 'lazy'} />
                        : <UtensilsCrossed size={28} {...PLACEHOLDER_ICON} />}
                      {locked && <span className="kp-rlock"><Lock size={14} strokeWidth={2.25} color="#1C1917" aria-hidden="true" /></span>}
                      {showLocks && !locked && <span className="kp-rfree">Free</span>}
                    </span>
                    <span className="kp-rbody">
                      <span className="kp-rname">{d.name_en}</span>
                      {d.name_ko && <span className="kp-rko notranslate" lang="ko" translate="no">{d.name_ko}</span>}
                      {d.description && <span className="kp-rdesc">{d.description}</span>}
                      <span className="kp-rmeta">
                        {d.cooking_time_min != null && <><Clock {...META_ICON} />{d.cooking_time_min} min</>}
                        {DIFFICULTY_LABEL[d.difficulty ?? ''] && ` · ${DIFFICULTY_LABEL[d.difficulty ?? '']}`}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="kp-rsave"
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${d.name_en} from saved` : `Save ${d.name_en}`}
                    onClick={() => onToggleSave(d.id)}
                  >
                    <span><Bookmark size={16} strokeWidth={2} color={saved ? '#C8102E' : '#57534E'} fill={saved ? '#C8102E' : 'none'} /></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
