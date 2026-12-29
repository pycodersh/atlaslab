import data from './tracks.json'

/**
 * Korea Travel Conversation Guide(PDF)의 오디오 41트랙.
 * 책의 버튼은 /audio/travel-01-airport-dialogue-1 처럼 트랙으로, QR 은 /audio/travel-01-airport 처럼 시나리오로 온다.
 * tracks.json 은 drafts/korea-travel-guide/_build/export_player.py 로 만든다 — 손으로 고치지 말 것.
 */
export type TravelLine = {
  who: string
  /** *별표* 구간은 빨강 강조 */
  ko: string
  roman: string
  en: string
  start: number
  end: number
  /** 이 줄 앞에 붙는 묶음 제목. 패턴은 '한글|뜻' */
  group?: string
}
export type TravelTrack = { slug: string; no: string; label: string; src: string; duration: number; lines: TravelLine[] }
export type TravelScenario = { slug: string; no: number; title: string; short: string; ko: string; tracks: TravelTrack[] }

export const TRAVEL_SCENARIOS: TravelScenario[] = data

export const TRAVEL_SLUGS = [...new Set(TRAVEL_SCENARIOS.flatMap(s => [s.slug, ...s.tracks.map(t => t.slug)]))]

/** 주소 → 시나리오와 트랙 번호. 시나리오 주소(QR)면 첫 트랙이고 direct 는 false */
export function findTravel(slug: string) {
  for (const [index, scenario] of TRAVEL_SCENARIOS.entries()) {
    const track = scenario.tracks.findIndex(t => t.slug === slug)
    if (track >= 0) return { index, scenario, track, direct: true }
    if (scenario.slug === slug) return { index, scenario, track: 0, direct: false }
  }
  return null
}
