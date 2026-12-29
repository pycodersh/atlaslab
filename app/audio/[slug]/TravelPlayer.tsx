'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { PLAYBACK_RATES, getPlaybackRate, setPlaybackRate, type PlaybackRate } from '@/lib/kpatto/audio'
import type { TravelScenario } from '@/lib/travel-audio'

type NavLink = { href: string; label: string } | null
type Props = {
  scenario: TravelScenario
  initialTrack: number
  /** 책의 트랙 버튼으로 왔으면 바로 재생을 시도한다. QR(시나리오 주소)로 왔으면 고르게 둔다 */
  autoPlay: boolean
  prev: NavLink
  next: NavLink
}

// 책(PDF)·패턴 플레이어와 같은 색
const INK = '#121212'
const MUTED = '#6B6B6B'
const RULE = '#E5E1DC'
const RED = '#C8102E'
const RED_DARK = '#A30D25'
const SAND = '#F4EDE0'
const CREAM = '#FBF8F3'
const KO_FONT = '"Pretendard Variable", Pretendard, "DM Sans", system-ui, sans-serif'
const BODY_FONT = '"DM Sans", "Pretendard Variable", Pretendard, system-ui, sans-serif'

const noSubscribe = () => () => {}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const rateLabel = (r: PlaybackRate) => (r === 1 ? '1.0x' : r === 0.75 ? '0.75x Slow' : `${r}x`)

/** *별표* 구간을 책처럼 빨갛게 */
function Starred({ ko }: { ko: string }) {
  return <>{ko.split('*').map((part, i) => (i % 2 ? <b key={i} style={{ color: RED, fontWeight: 800 }}>{part}</b> : part))}</>
}

export function TravelPlayer({ scenario, initialTrack, autoPlay, prev, next }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const lineRefs = useRef<(HTMLLIElement | null)[]>([])
  const [ti, setTi] = useState(initialTrack)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState<'blocked' | 'error' | null>(null)
  // 저장된 배속은 브라우저에서만 읽는다(서버 렌더는 1.0x)
  const savedRate = useSyncExternalStore<PlaybackRate>(noSubscribe, getPlaybackRate, () => 1)
  const [pickedRate, setPickedRate] = useState<PlaybackRate | null>(null)
  const rate = pickedRate ?? savedRate
  const track = scenario.tracks[ti]
  const duration = track.duration

  // 다음 줄이 시작될 때까지는 지금 줄이 켜져 있다 — 따라 말하는 쉼에도 어느 줄인지 보이게
  let active = -1
  if (playing || time > 0) track.lines.forEach((l, i) => { if (time >= l.start - 0.1) active = i })

  const play = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.playbackRate = getPlaybackRate()
    a.play().then(
      () => setNotice(null),
      (err: unknown) => {
        const name = err instanceof DOMException ? err.name : ''
        // 트랙을 바꾸면 앞 재생이 AbortError 로 끝난다 — 오류가 아니다
        if (name === 'NotAllowedError') setNotice('blocked')
        else if (name !== 'AbortError') setNotice('error')
      },
    )
  }, [])

  useEffect(() => {
    const a = audioRef.current
    if (autoPlay) play()
    return () => a?.pause()
  }, [autoPlay, play])

  useEffect(() => {
    if (playing && active >= 0) lineRefs.current[active]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [active, playing])

  const changeRate = (r: PlaybackRate) => {
    setPlaybackRate(r)
    setPickedRate(r)
    if (audioRef.current) audioRef.current.playbackRate = r
  }

  const seek = (t: number) => {
    if (audioRef.current) audioRef.current.currentTime = t
    setTime(t)
  }

  const selectTrack = (i: number) => {
    const a = audioRef.current
    if (!a) return
    if (i !== ti) {
      // iOS 는 탭으로 한 번 풀린 같은 audio 요소라야 이어서 재생해 준다 — src 만 바꾼다
      a.pause()
      a.src = scenario.tracks[i].src
      setTi(i)
      setTime(0)
      window.history.replaceState(null, '', `/audio/${scenario.tracks[i].slug}`)
    }
    play()
  }

  return (
    <main style={{ minHeight: '100dvh', background: '#fff', color: INK, fontFamily: BODY_FONT }}>
      <audio
        ref={audioRef}
        src={scenario.tracks[initialTrack].src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setTime(0) }}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        // 새 음원을 읽으면 브라우저가 배속을 1로 되돌린다
        onLoadedMetadata={e => { e.currentTarget.playbackRate = getPlaybackRate() }}
        onError={() => { setPlaying(false); setNotice('error') }}
      />
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '20px 20px 0' }}>
        <header style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          paddingBottom: 14, borderBottom: `1px solid ${RULE}`,
          fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
        }}>
          <Link href="/kpatto" style={{ color: INK, textDecoration: 'none', letterSpacing: '0.28em' }}>K-PATTO</Link>
          <span style={{ color: MUTED }}>Travel Audio</span>
        </header>

        <section style={{ borderTop: `3px solid ${RED}`, marginTop: 20, paddingTop: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: RED }}>
            {scenario.tracks.length > 1 ? `Scenario ${scenario.no}` : 'Bonus'}
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.025em', margin: '6px 0 2px' }}>
            {scenario.title}
          </h1>
          <p lang="ko" style={{ fontFamily: KO_FONT, fontSize: 15, fontWeight: 700, color: '#4A3F37', margin: 0 }}>{scenario.ko}</p>
        </section>

        {scenario.tracks.length > 1 && (
          <ul aria-label="Tracks" style={{ listStyle: 'none', margin: '18px 0 0', padding: 0, borderTop: `1px solid ${RULE}` }}>
            {scenario.tracks.map((t, i) => {
              const on = i === ti
              return (
                <li key={t.slug} style={{ borderBottom: `1px solid ${RULE}` }}>
                  <button
                    type="button"
                    aria-current={on ? 'true' : undefined}
                    onClick={() => (on && playing ? audioRef.current?.pause() : selectTrack(i))}
                    style={{
                      width: '100%', minHeight: 48, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 8px',
                      background: on ? CREAM : 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left',
                      fontFamily: 'inherit', color: INK, WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    <span style={{
                      width: 30, height: 30, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: `1.5px solid ${RED}`, background: on ? RED : '#fff', color: on ? '#fff' : RED,
                    }}>
                      {on && playing ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" style={{ marginLeft: 1 }} />}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: RED, width: 28, flexShrink: 0 }}>{t.no}</span>
                    <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 700 : 500 }}>{t.label}</span>
                    <span style={{ fontSize: 12, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{clock(t.duration)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <h2 style={{ fontSize: 17, fontWeight: 700, margin: '24px 0 10px' }}>
          <span style={{ color: RED, marginRight: 8 }}>{track.no}</span>{track.label}
        </h2>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
          {track.lines.map((l, i) => {
            const on = i === active
            const you = l.who === 'You'
            const [head, mean] = (l.group ?? '').split('|')
            return (
              <li key={`${track.slug}-${i}`} ref={el => { lineRefs.current[i] = el }}>
                {l.group && (
                  <div style={{ margin: `${i ? 14 : 4}px 0 6px`, fontWeight: 700, fontSize: mean ? 17 : 12, fontFamily: mean ? KO_FONT : BODY_FONT, color: mean ? INK : RED }}>
                    {head}{mean && <span style={{ fontFamily: BODY_FONT, fontSize: 13, fontWeight: 600, color: '#4A3F37', marginLeft: 8 }}>{mean}</span>}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => { seek(l.start); play() }}
                  style={{
                    width: '100%', display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                    background: you ? SAND : '#fff', border: `1px solid ${you ? SAND : RULE}`,
                    boxShadow: on ? `0 0 0 2px ${RED}` : 'none', fontFamily: 'inherit', color: INK, WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <span style={{ width: 42, flexShrink: 0, paddingTop: 5, fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: you ? RED : '#7A7268' }}>{l.who}</span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span lang="ko" style={{ display: 'block', fontFamily: KO_FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.35, wordBreak: 'keep-all' }}><Starred ko={l.ko} /></span>
                    {l.roman && <span style={{ display: 'block', fontSize: 13, color: '#8A5A3C', marginTop: 2 }}>{l.roman}</span>}
                    <span style={{ display: 'block', fontSize: 14, color: MUTED, marginTop: 1 }}>{l.en}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <nav aria-label="Scenarios" style={{ display: 'flex', gap: 10, margin: '26px 0 24px' }}>
          {[prev, next].map((n, i) => n ? (
            <Link key={n.href} href={n.href} style={{
              flex: 1, minHeight: 44, borderRadius: 999, border: `1px solid ${RULE}`, color: INK, textDecoration: 'none',
              fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
            }}>
              {i === 0 && <ChevronLeft size={16} />}{n.label}{i === 1 && <ChevronRight size={16} />}
            </Link>
          ) : <span key={i} style={{ flex: 1 }} />)}
        </nav>
      </div>

      <div style={{ position: 'sticky', bottom: 0, background: '#fff', borderTop: `1px solid ${RULE}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div role="group" aria-label="Player" style={{ maxWidth: 480, margin: '0 auto', padding: '10px 20px 12px' }}>
          {notice && (
            <p role="status" style={{ fontSize: 13, color: notice === 'error' ? RED_DARK : MUTED, textAlign: 'center', margin: '0 0 8px' }}>
              {notice === 'blocked' ? 'Your browser paused autoplay. Tap play to listen.' : 'The audio could not load. Check your connection and tap play.'}
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => {
                const a = audioRef.current
                if (playing) { a?.pause(); return }
                if (a?.error) a.load()
                play()
              }}
              style={{
                width: 52, height: 52, borderRadius: '50%', border: 'none', flexShrink: 0, cursor: 'pointer', color: '#fff',
                background: playing ? RED_DARK : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent',
              }}
            >
              {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: 3 }} />}
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <input
                type="range" min={0} max={duration} step={0.1} value={Math.min(time, duration)}
                aria-label="Position" aria-valuetext={`${clock(time)} of ${clock(duration)}`}
                onChange={e => seek(Number(e.target.value))}
                style={{ width: '100%', accentColor: RED, margin: 0, height: 22, display: 'block' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>
                <span>{clock(time)}</span><span>{track.no}</span><span>{clock(duration)}</span>
              </div>
            </div>
          </div>
          {/* 배속 단계·표기·저장은 K-PATTO 에피소드 플레이어와 같다(lib/kpatto/audio.ts) */}
          <div role="group" aria-label="Playback speed" style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {PLAYBACK_RATES.map(r => (
              <button
                key={r} type="button" aria-pressed={rate === r} onClick={() => changeRate(r)}
                style={{
                  flex: 1, height: 40, borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums', border: `1px solid ${rate === r ? RED : RULE}`,
                  background: rate === r ? RED : '#fff', color: rate === r ? '#fff' : '#5A524B', WebkitTapHighlightColor: 'transparent',
                }}
              >
                {rateLabel(r)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
