import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  BOOK_PATTERNS,
  bookExampleAudio,
  parsePatternSlug,
  patternSlug,
} from '@/lib/kpatto/book-patterns'
import { TRAVEL_SCENARIOS, TRAVEL_SLUGS, findTravel } from '@/lib/travel-audio'
import { PatternPlayer } from './PatternPlayer'
import { TravelPlayer } from './TravelPlayer'

// 책의 300패턴과 여행 회화 교안 트랙만 — 그 밖의 주소는 404
export const dynamicParams = false

export function generateStaticParams() {
  return [...BOOK_PATTERNS.map(p => patternSlug(p.no)), ...TRAVEL_SLUGS].map(slug => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/audio/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const travel = findTravel(slug)
  if (travel) {
    const { scenario, track, direct } = travel
    return {
      title: `${direct ? `${scenario.tracks[track].no} ` : ''}${scenario.title} — Korea Travel Audio`,
      description: 'Listen to the Korea Travel Conversation Guide, line by line, at the speed you choose.',
      robots: { index: false, follow: true },
    }
  }
  const n = parsePatternSlug(slug)
  if (!n) return {}
  const p = BOOK_PATTERNS[n - 1]
  return {
    title: `#${String(n).padStart(3, '0')} ${p.pattern} — K-PATTO Audio`,
    description: `${p.english} Listen to three example sentences with native Korean audio.`,
    // 책 부록 페이지 — 색인 제외
    robots: { index: false, follow: true },
  }
}

export default async function AudioPatternPage({ params }: PageProps<'/audio/[slug]'>) {
  const { slug } = await params
  const travel = findTravel(slug)
  if (travel) {
    const link = (i: number) => {
      const s = TRAVEL_SCENARIOS[i]
      return s ? { href: `/audio/${s.slug}`, label: s.short } : null
    }
    return (
      <TravelPlayer
        key={slug}
        scenario={travel.scenario}
        initialTrack={travel.track}
        autoPlay={travel.direct}
        prev={link(travel.index - 1)}
        next={link(travel.index + 1)}
      />
    )
  }
  const n = parsePatternSlug(slug)
  if (!n) notFound()
  const p = BOOK_PATTERNS[n - 1]

  return (
    <PatternPlayer
      no={n}
      total={BOOK_PATTERNS.length}
      pattern={p.pattern}
      english={p.english}
      examples={p.examples.map((e, i) => ({ ...e, src: bookExampleAudio(p.slug, i) }))}
      prevHref={n > 1 ? `/audio/${patternSlug(n - 1)}` : null}
      nextHref={n < BOOK_PATTERNS.length ? `/audio/${patternSlug(n + 1)}` : null}
    />
  )
}
