'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ChevronRight, Lock } from 'lucide-react'
import { usePreferences } from '@/contexts/PreferencesContext'
import { KPATTO_TAB_BAR_HEIGHT } from '@/components/kpatto/KPattoTabBar'
import { KPattoHeader } from '@/components/kpatto/KPattoHeader'
import { KPattoPaywall } from '@/components/kpatto/KPattoPaywall'
import { ALL_STORIES } from '@/data/kpatto/sample-episode'
import { useKPattoSubscription } from '@/lib/kpatto/subscription'
import { createClient } from '@/lib/supabase/client'
import { FREE_EPISODES } from '@/lib/kpatto/config'
import { getEpisodeProgressMap, type EpProgressMap } from '@/lib/kpatto/episode-progress'

import { KP } from '@/lib/kpatto/theme'
type EpItem = { id: string; episode: number; title: string; title_en: string | null; theme: string; thumbnail_url: string }

const T1     = '#111111'
const T2     = '#999999'
const ACCENT = KP.primary
const GREEN  = '#22C55E'
const MAX_VIEWS = 5

// ── 상태 배지 ────────────────────────────────────────────────────────────────

// 진행 중(프로그레스 바)이거나 학습 완료(체크)일 때만 보여 준다. 시작 전에는 아무것도 그리지 않는다.
function EpisodeStatus({ count }: { count: number }) {
  const displayCount = Math.min(count, MAX_VIEWS)
  if (displayCount >= MAX_VIEWS) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: GREEN, fontWeight: 700 }}>
        <Check size={14} strokeWidth={3} /> Completed
      </span>
    )
  }
  if (displayCount > 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, maxWidth: 96, height: 6, borderRadius: 9999, background: '#E5E7EB', overflow: 'hidden' }}>
          <div style={{ width: `${(displayCount / MAX_VIEWS) * 100}%`, height: '100%', borderRadius: 9999, background: ACCENT }} />
        </div>
        <span style={{ fontSize: 12, color: ACCENT, fontWeight: 600 }}>{displayCount}/{MAX_VIEWS}</span>
      </div>
    )
  }
  return null
}

// ── 완료 체크 오버레이 (썸네일 우상단) ─────────────────────────────────────

function CompletedBadge() {
  return (
    <div style={{
      position: 'absolute', top: 5, right: 5,
      width: 22, height: 22, borderRadius: '50%',
      background: GREEN,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
    }}>
      <svg viewBox="0 0 12 12" width="12" height="12">
        <polyline
          points="2,6.5 4.5,9 10,3"
          fill="none" stroke="#FFFFFF"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}


// ── 메인 ─────────────────────────────────────────────────────────────────────

export function StoryList() {
  usePreferences()
  const { isPro } = useKPattoSubscription()
  // 잠긴 화를 누르면 앱 안 결제 대신 판매 랜딩·키 입력 안내 시트를 띄운다
  const [paywallOpen, setPaywallOpen] = useState(false)

  const [progressMap, setProgressMap]   = useState<EpProgressMap>(new Map())
  const [nextEpNum,   setNextEpNum]     = useState<number>(0)   // 0 = 아직 모름
  const [dbEpisodes,  setDbEpisodes]    = useState<EpItem[]>([])

  const hasScrolled     = useRef(false)
  const [lastViewedEp, setLastViewedEp] = useState<number | null>(null)

  // ── 완료 진행도 로드 ──────────────────────────────────────────────────────
  useEffect(() => {
    getEpisodeProgressMap().then(map => {
      setProgressMap(map)
      const maxDone = map.size > 0 ? Math.max(...map.keys()) : 0
      setNextEpNum(Math.min(maxDone + 1, 100))
    })
  }, [])

  // ── sessionStorage에서 마지막 시청 에피소드 읽기 ───────────────────────
  useEffect(() => {
    const saved = sessionStorage.getItem('kpatto-last-viewed-ep')
    if (saved) {
      const n = parseInt(saved, 10)
      if (!isNaN(n) && n > 0) setLastViewedEp(n)
    }
  }, [])

  // ── 스크롤 복원: 콜백 ref 방식 ────────────────────────────────────────────
  // useEffect + ref.current 방식은 ALL_STORIES(30화) 초기 렌더에서 EP31+ 카드가
  // DOM에 없어 ref가 null → dbEpisodes 로드 후 deps 변경 없으면 effect 재실행 안 됨.
  // 콜백 ref는 대상 카드가 DOM에 마운트되는 순간 직접 호출되므로 이 문제를 해결함.
  //
  // lastViewedEp가 있으면 nextEp 경로는 deps 분기 자체로 배제됨.
  const scrollTargetCallback = useCallback((node: HTMLDivElement | null) => {
    if (!node || hasScrolled.current) return
    hasScrolled.current = true
    if (lastViewedEp !== null) {
      // 복원: 즉시 스크롤 (상단 정렬) — RAF 없이 직접 호출
      // RAF는 페이지가 백그라운드이면 실행 안 되므로 setTimeout(0)으로 한 틱만 양보
      setTimeout(() => node.scrollIntoView({ behavior: 'instant', block: 'start' }), 0)
    } else {
      // nextEp: 350ms 후 부드럽게 스크롤 (중앙 정렬)
      setTimeout(() => {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 350)
    }
  }, [lastViewedEp])

  // ── DB에서 에피소드 메타 로드 ─────────────────────────────────────────────
  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('kp_episodes')
      .select('episode_num, title, title_en, theme')
      .order('episode_num')
      .then(({ data }) => {
        if (!data) return
        setDbEpisodes(data.map(r => {
          const epNum = r.episode_num as number
          const epId  = `kp-ep-${String(epNum).padStart(3, '0')}`
          const staticStory = ALL_STORIES.find(s => s.id === epId)
          return {
            id:            epId,
            episode:       epNum,
            title:         r.title as string,
            title_en:      (r.title_en as string | null) ?? null,
            theme:         (r.theme ?? '') as string,
            thumbnail_url: staticStory?.thumbnail_url
              ?? `/kpatto/ep-${String(epNum).padStart(3, '0')}/ep${epNum}_c1.png`,
          }
        }))
      })
  }, [])

  const episodes = dbEpisodes.length > 0
    ? dbEpisodes
    : ALL_STORIES.map(s => ({ ...s, title_en: s.title_en ?? null, thumbnail_url: s.thumbnail_url ?? '/kpatto/banners/ep1.png' }))

  return (
    <div style={{ minHeight: '100vh', background: '#FFFFFF', paddingBottom: `calc(${KPATTO_TAB_BAR_HEIGHT + 16}px + env(safe-area-inset-bottom, 0px))` }}>
      <KPattoHeader />

      {/* 페이지 제목 — 에피소드 제목들은 목록이라 heading 이 없었다 */}
      <div style={{ padding: '20px 16px 0' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.25, color: T1, margin: 0 }}>Learn Korean Through Webtoon Stories</h1>
        <p style={{ fontSize: 13, lineHeight: 1.5, color: '#6B6B6B', margin: '6px 0 0' }}>100 slice-of-life episodes with native audio. The first {FREE_EPISODES} are free.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 16px 0' }}>

        {episodes.map((story) => {
          const prog   = progressMap.get(story.episode)
          const count  = prog?.completed_count ?? 0
          const isMastered = count >= MAX_VIEWS
          const isNext = story.episode === nextEpNum
          const locked = story.episode > FREE_EPISODES && !isPro

          const isScrollTarget = lastViewedEp !== null
            ? story.episode === lastViewedEp
            : story.episode === nextEpNum

          return (
            <div
              key={story.id}
              ref={isScrollTarget ? scrollTargetCallback : undefined}
              onClick={locked ? () => setPaywallOpen(true) : undefined}
              style={{
                cursor: locked ? 'pointer' : undefined,
                display: 'flex', alignItems: 'stretch',
                borderRadius: 16,
                border: isNext
                  ? `2px solid ${ACCENT}`
                  : '1px solid #E0E0E0',
                boxShadow: isNext
                  ? `0 0 0 3px ${ACCENT}22, 0 2px 8px rgba(0,0,0,0.10)`
                  : '0 1px 4px rgba(0,0,0,0.08)',
                background: locked ? '#FAFAFA' : '#FFFFFF',
                overflow: 'hidden',
                minHeight: 108,
                opacity: locked ? 0.75 : 1,
              }}
            >
              {/* Thumbnail */}
              <div style={{ padding: '10px 0 10px 10px', flexShrink: 0 }}>
                {/* 정사각 고정 — 화면 너비가 바뀌어도 찌그러지지 않고, 이미지는 cover 로 채운다 */}
                <div style={{ position: 'relative', width: 88, aspectRatio: '1 / 1', flexShrink: 0, borderRadius: 12, overflow: 'hidden', background: '#F7F7F7' }}>
                  <Image
                    src={story.thumbnail_url}
                    alt={story.title}
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'center center', filter: locked ? 'grayscale(0.4)' : 'none' }}
                    sizes="88px"
                  />
                  {locked && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(0,0,0,0.18)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Lock size={20} color="#FFFFFF" strokeWidth={2} />
                    </div>
                  )}
                  {/* 학습 완료 체크 (잠금 아닌 경우에만) */}
                  {isMastered && !locked && <CompletedBadge />}
                </div>
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0, padding: '12px 8px 12px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
                {/* EP 번호 + 제목 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: T1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                    <span style={{ color: locked ? T2 : ACCENT }}>EP {String(story.episode).padStart(2, '0')}</span>
                    <span style={{ color: T2, fontWeight: 400 }}> · </span>
                    {story.title}
                  </div>
                </div>
                {/* 영어 제목 */}
                {story.title_en && (
                  <div style={{ fontSize: 11, color: T2, fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {story.title_en}
                  </div>
                )}
                {/* 진행 상태 — 잠금이면 Pro only, 아니면 진행 중/완료일 때만 */}
                {(locked || count > 0) && (
                  <div style={{ marginTop: 2 }}>
                    {locked
                      ? <span style={{ fontSize: 12, color: ACCENT, fontWeight: 600 }}>Pro only</span>
                      : <EpisodeStatus count={count} />
                    }
                  </div>
                )}
              </div>

              {/* Chevron */}
              {/* 잠긴 화는 서버에서 404 이므로 에피소드 URL 대신 안내 시트를 연다(행 전체 클릭과 같다) */}
              {locked ? (
                <button
                  type="button"
                  aria-label={`Unlock ${story.title}`}
                  style={{ display: 'flex', alignItems: 'center', padding: '0 12px', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}
                >
                  <ChevronRight size={20} color="#999999" />
                </button>
              ) : (
                <Link
                  href={`/kpatto/story/${story.id}`}
                  onClick={() => sessionStorage.setItem('kpatto-last-viewed-ep', String(story.episode))}
                  style={{ display: 'flex', alignItems: 'center', padding: '0 12px', textDecoration: 'none', flexShrink: 0 }}
                  aria-label={`View ${story.title}`}
                >
                  <ChevronRight size={20} color="#999999" />
                </Link>
              )}
            </div>
          )
        })}

        <div style={{ height: 4 }} />
      </div>

      {paywallOpen && <KPattoPaywall onDismiss={() => setPaywallOpen(false)} />}
    </div>
  )
}
