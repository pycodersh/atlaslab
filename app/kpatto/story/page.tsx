import type { Metadata } from 'next'
import { StoryList } from '@/components/kpatto/StoryList'
import { DEFAULT_OPEN_GRAPH, DEFAULT_TWITTER, SITE_URL } from '@/lib/seo/site'

// 화면은 클라이언트 컴포넌트라 메타데이터를 낼 수 없어 서버 페이지로 감쌌다.
// layout 이 아니라 여기 두는 이유: layout 에 두면 색인 제외인 /kpatto/story/[id] 까지 이 주소를 canonical 로 물려받는다.
const URL = `${SITE_URL}/kpatto/story`
const TITLE = 'Learn Korean Through Webtoon Stories | K-PATTO'
const DESC = 'Learn real Korean through a 100-episode webtoon. 300+ essential expressions with native audio. First 10 episodes free.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { ...DEFAULT_OPEN_GRAPH, title: TITLE, description: DESC, url: URL },
  twitter: { ...DEFAULT_TWITTER, title: TITLE, description: DESC },
}

export default function KPattoStoryListPage() {
  return <StoryList />
}
