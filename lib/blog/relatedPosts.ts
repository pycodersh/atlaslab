/**
 * 글 하단 추천 글 — 같은 주제의 글을 고른다(예전에는 같은 앱의 최신 글 5개라 모든 글이 같은 5편을 가리켰다).
 *
 * 1. 제목 · 설명 · 태그 · slug 의 낱말이 얼마나 겹치는지(TF-IDF 코사인)로 점수를 매기고,
 *    같은 그룹(Phrases · Basics · Explore Korea · Food · Life) · 같은 칩이면 더한다.
 * 2. 앞 4칸은 점수 순. 마지막 한 칸은 다른 글에서 추천을 거의 못 받은 글에 먼저 내준다(가장 가까운 글들이 받아 준다).
 *    그래야 추천이 인기 주제에만 몰리지 않고 모든 글이 어딘가에서 연결된다.
 *
 * 입력이 같으면 결과도 같다(무작위 없음).
 */
import { groupKeyOf } from './sections'
import { allTagsOf } from './subcategories'

export type RelatedSource = {
  slug: string
  app: string
  title: string
  description: string | null
  category: string | null
  tags: string[] | null
}

const SLOTS = 5
const MIN_INBOUND = 2
/** 어느 글에나 나와 주제를 가르지 못하는 말 */
const STOP = new Set(('a an and are as at be before by can do does for from get guide how in into is it its korea korean koreans like local more most of on or ' +
  'real say so than that the their them this to up use what when where which who why will with without you your vs not no don t s re one two').split(' '))

function words(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9가-힣]+/)
    .map(w => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
    .filter(w => w.length > 1 && !STOP.has(w))
}

export function buildRelated<T extends RelatedSource>(posts: readonly T[]): Map<string, T[]> {
  const sorted = [...posts].sort((a, b) => a.slug.localeCompare(b.slug))
  const n = sorted.length
  const counts = sorted.map(p => {
    const c = new Map<string, number>()
    const add = (text: string, weight: number) => words(text).forEach(w => c.set(w, (c.get(w) ?? 0) + weight))
    add(p.title, 3); add(p.slug, 2); add((p.tags ?? []).join(' '), 2); add(p.description ?? '', 1)
    return c
  })
  const df = new Map<string, number>()
  for (const c of counts) for (const w of c.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  const vectors = counts.map(c => {
    const v = new Map([...c].map(([w, k]) => [w, (1 + Math.log(k)) * Math.log(n / df.get(w)!)] as const))
    const norm = Math.hypot(...v.values()) || 1
    return new Map([...v].map(([w, x]) => [w, x / norm] as const))
  })
  const group = sorted.map(p => groupKeyOf(p.app, p.category))
  // 'group/sub' 꼴만 — 그룹 점수는 위에서 따로 더한다
  const subs = sorted.map((p, i) => allTagsOf(group[i], p).filter(t => t.includes('/')))

  const score = (a: number, b: number) => {
    let s = 0
    for (const [w, x] of vectors[a]) s += x * (vectors[b].get(w) ?? 0)
    if (group[a] && group[a] === group[b]) s += 0.08
    if (subs[a].some(x => subs[b].includes(x))) s += 0.05
    return s
  }
  const ranked = sorted.map((_, a) =>
    sorted.map((_, b) => ({ b, s: a === b ? -1 : score(a, b) }))
      .filter(x => x.b !== a)
      .sort((x, y) => y.s - x.s || x.b - y.b))

  const picks = ranked.map(r => r.slice(0, SLOTS - 1).map(x => x.b))
  const inbound = new Array<number>(n).fill(0)
  picks.forEach(p => p.forEach(b => { inbound[b]++ }))

  // 추천을 덜 받은 글부터, 그 글과 가장 가까우면서 마지막 칸이 비어 있는 글에 넣는다
  const need = sorted.map((_, i) => i).filter(i => inbound[i] < MIN_INBOUND).sort((a, b) => inbound[a] - inbound[b] || a - b)
  for (const target of need) {
    for (const { b: host } of ranked[target]) {
      if (inbound[target] >= MIN_INBOUND) break
      if (picks[host].length >= SLOTS || picks[host].includes(target)) continue
      picks[host].push(target)
      inbound[target]++
    }
  }
  // 남은 칸은 다음 순위로
  picks.forEach((p, a) => {
    for (const { b } of ranked[a]) {
      if (p.length >= SLOTS) break
      if (!p.includes(b)) p.push(b)
    }
  })
  return new Map(sorted.map((p, a) => [p.slug, picks[a].map(b => sorted[b])]))
}
