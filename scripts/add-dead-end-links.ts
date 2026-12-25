/**
 * 본문에 사이트 안 링크가 없던 글 22편(2026-12-25)에 근처 코스 · 교통 · 한국어 표현 글 링크를 한 문단씩 넣는다.
 * 호텔 글은 'Traveler Tip' 바로 위, 나머지는 글 끝(본문 끝 CTA 가 있으면 그 위). 원고가 있으면 원고도 같이 고친다.
 * 이미 넣은 글은 건너뛰고, 하나라도 검사에 걸리면 아무것도 쓰지 않는다. 쓰기 전 본문은 scripts/backups/ 에 남긴다.
 *
 * 실행: npx tsx scripts/add-dead-end-links.ts [--dry-run]
 */
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', quiet: true })
import * as fs from 'fs'
import matter from 'gray-matter'
import { createClient } from '@supabase/supabase-js'

const DRY = process.argv.includes('--dry-run')

/** [[slug|글자]] 는 글의 app 을 DB 에서 찾아 링크로 바꾼다 */
const TEXT: Record<string, string> = {
  // ── 강남 · 잠실 ──
  'grand-intercontinental-seoul-parnas-review': "**Plan your days:** COEX is one stop on our [[seoul-gangnam-coex-starfield-lotte-world-tower-seokchon|one-day Gangnam and Jamsil course]]. For Line 2, see [[seoul-subway-transfer-transit-card-guide|how Seoul subway transfers and transit cards work]], and for coffee in the mall, learn to [[korean-cafe-kiosk-ordering-guide|order at a Korean cafe kiosk]].",
  'park-hyatt-seoul-review': "**Plan your days:** Follow our [[seoul-gangnam-coex-starfield-lotte-world-tower-seokchon|Apgujeong, Starfield Library and Seokchon Lake course]], which passes COEX across the street. Before you get on Line 2, read the [[korean-subway-unspoken-rules|unspoken subway rules]], and before dinner, [[how-to-order-at-a-korean-restaurant|how to order at a Korean restaurant]].",
  'josun-palace-seoul-gangnam-review': "**Plan your days:** For a full day nearby, use our [[seoul-gangnam-coex-starfield-lotte-world-tower-seokchon|Gangnam and Jamsil course]]. Most trips from here start with a short taxi ride, so compare [[seoul-taxi-cheapest-kakao-uber|Kakao T and Uber in Seoul]], and learn [[k-beauty-store-korean-vocabulary|the Korean you'll need in a K-beauty store]].",
  'andaz-seoul-gangnam-review': "**Plan your days:** Our [[seoul-gangnam-coex-starfield-lotte-world-tower-seokchon|one-day Gangnam course]] starts in Apgujeong. Line 3 also takes you toward the [[seoul-palaces-bukchon-walk-gyeongbokgung-changdeokgung|Gyeongbokgung and Bukchon walk]]. Shopping on Garosu-gil? Learn [[buying-clothes-in-korean|how to ask for sizes and fitting rooms in Korean]].",
  'signiel-seoul-review': "**Plan your days:** The tower and Seokchon Lake are the last stops on our [[seoul-gangnam-coex-starfield-lotte-world-tower-seokchon|Gangnam and Jamsil course]]. For the ride in from the airport, compare the options in our [[incheon-airport-survival-guide|Incheon Airport arrival guide]], and practise [[how-to-order-at-a-korean-cafe|ordering at a Korean cafe]] before you explore the mall.",
  'jw-marriott-hotel-seoul-review': "**Plan your days:** The bus terminal makes day trips easy, so check [[ktx-vs-express-bus-korea-day-trips|KTX vs express bus]] before you book. Line 3 runs toward the [[seoul-palaces-bukchon-walk-gyeongbokgung-changdeokgung|Gyeongbokgung and Bukchon walk]], and for dinner at Famille Station, here's [[how-to-order-at-a-korean-restaurant|how to order at a Korean restaurant]].",
  // ── 도심 · 남산 · 이태원 ──
  'westin-josun-seoul-review': "**Plan your days:** Start with our [[seoul-n-seoul-tower-myeongdong-namdaemun-ddp|central Seoul course through Namdaemun, Myeongdong and N Seoul Tower]], then check the [[myeongdong-street-food-guide|Myeongdong street food guide]] for prices and ordering. Arriving by AREX? Our [[incheon-airport-survival-guide|Incheon Airport guide]] covers the way into the city.",
  'the-shilla-seoul-review': "**Plan your days:** N Seoul Tower and DDP are both on our [[seoul-n-seoul-tower-myeongdong-namdaemun-ddp|one-day central Seoul course]]. The hotel sits uphill, so it helps to know [[taxi-where-to-go-korea|what to say to a Seoul taxi driver]] and [[hotel-check-in-korea|the Korean for checking in]].",
  'banyan-tree-club-spa-seoul-review': "**Plan your days:** You're already on Namsan, so pick up our [[seoul-n-seoul-tower-myeongdong-namdaemun-ddp|N Seoul Tower, Myeongdong and DDP course]]. You'll use taxis more than the subway here: see [[seoul-taxi-cheapest-kakao-uber|which taxi app is cheaper]] and [[taxi-where-to-go-korea|how to tell the driver where to go]].",
  'mondrian-seoul-itaewon-review': "**Plan your days:** Hannam-dong is the last stop on our [[seoul-yeouido-hangang-park-national-museum-hannam|Yeouido, National Museum and Hannam-dong course]]. For late nights out, compare [[seoul-taxi-cheapest-kakao-uber|Kakao T and Uber]], and for the cafes in between, learn [[how-to-order-at-a-korean-cafe|how to order at a Korean cafe]].",
  // ── 여의도 · 마포 ──
  'conrad-seoul-review': "**Plan your days:** Our [[seoul-yeouido-hangang-park-national-museum-hannam|one-day Yeouido and Yongsan course]] begins in this neighborhood. For an evening by the water, read the [[han-river-parks-seoul-guide|Han River ramyeon and picnic guide]], and before Lines 5 and 9, [[seoul-subway-transfer-transit-card-guide|how subway transfers work]].",
  'fairmont-ambassador-seoul-review': "**Plan your days:** The Hyundai Seoul next door is the first stop on our [[seoul-yeouido-hangang-park-national-museum-hannam|Yeouido and Yongsan course]]. For the river, see the [[han-river-parks-seoul-guide|Han River picnic guide]] and the [[han-river-picnic-korean-phrases|Korean phrases for a picnic night]].",
  'hotel-naru-seoul-mgallery-review': "**Plan your days:** You're between two good walks: [[seoul-hongdae-yeonnam-mangwon-market-walk|Hongdae, Yeonnam-dong and Mangwon Market]], and [[seoul-yeouido-hangang-park-national-museum-hannam|Yeouido and the National Museum]]. For Mapo's grill restaurants, learn [[how-to-order-at-a-korean-restaurant|how to order at a Korean restaurant]].",
  // ── 홍대 ──
  'l7-hongdae-by-lotte-review': "**Plan your days:** Walk our [[seoul-hongdae-yeonnam-mangwon-market-walk|Hongdae, Yeonnam-dong and Mangwon Market course]] straight from the hotel, with the [[hongdae-street-food-guide|Hongdae street food guide]] for snacks. Choosing a transit card at the station? Compare [[climate-card-vs-t-money-seoul|T-Money, WOWPASS and the Climate Card]].",
  'ryse-autograph-collection-seoul-review': "**Plan your days:** Our [[seoul-hongdae-yeonnam-mangwon-market-walk|western Seoul walk]] covers Yeonnam-dong, the busking streets and Mangwon Market. Bring the [[ordering-korean-street-food|Korean for ordering street food]], and if your room isn't ready, here's [[hotel-luggage-storage-korea|how to ask the front desk to hold your bags]].",
  // ── 부산 · 제주 ──
  'paradise-hotel-busan-review': "**Plan your days:** Haeundae is the middle stop on our [[busan-east-coast-haeundae-gwangalli-haedong-yonggungsa|one-day Busan east coast course]]. Coming from Seoul, see [[how-to-book-ktx-tickets-foreigner|how to book the KTX as a foreigner]], and tune your ear with [[busan-dialect-vs-seoul-korean|Busan dialect vs Seoul Korean]].",
  'signiel-busan-review': "**Plan your days:** Pair a beach day from our [[busan-east-coast-haeundae-gwangalli-haedong-yonggungsa|Busan east coast course]] with a second day in [[busan-old-town-gamcheon-jagalchi-huinnyeoul|Gamcheon, Jagalchi Market and Huinnyeoul]]. For the train down, here's [[how-to-book-ktx-tickets-foreigner|how to book the KTX as a foreigner]].",
  'parnas-hotel-jeju-review': "**Plan your days:** Our [[jeju-osulloc-soesokkak-dongmun-market|Osulloc, Soesokkak and Dongmun Market course]] runs from the south coast to Jeju City. Not renting a car? Read [[jeju-island-without-a-car|how to get around Jeju by bus and taxi]]. For dinner, see [[jeju-black-pork-vs-samgyeopsal|whether Jeju black pork is worth the price]].",
  // ── 인천 ──
  'paradise-city-incheon-ultimate-guide': "**Read next:** New to Korean spas? Learn [[korean-bathhouse-jjimjilbang-guide|jjimjilbang rules and how a visit works]] before CIMER. Landing first? Start with the [[incheon-airport-survival-guide|Incheon Airport arrival guide]] and [[hotel-airport-shuttle-korea|the Korean for finding a hotel shuttle]].",
  'mohegan-inspire-resort-guide': "**Read next:** Coming for a concert at INSPIRE Arena? See [[how-foreigners-buy-kpop-concert-tickets-korea|how foreigners buy K-pop concert tickets]] and [[kpop-lightsticks-explained|how K-pop lightsticks work]]. For the trip in and out, use the [[incheon-airport-survival-guide|Incheon Airport arrival guide]].",
  // ── 표현 글 ──
  'korean-capitalist-cat-slang': "More everyday slang: [[korean-eoljuga-iced-americano-winter|얼죽아, the iced-coffee-in-winter crowd]], [[korean-not-spicy-at-all-maepjjiri|맵찔이, for people who can't handle spice]], and [[korean-internet-slang-guide|Korean texting shortcuts]]. Heading to a cat cafe? Here's [[how-to-order-at-a-korean-cafe|how to order at a Korean cafe]].",
  'korean-baseball-game-chimaek-phrases': "More for game day: [[chimaek-korean-fried-chicken-beer-guide|how to order Korean fried chicken and beer]], [[why-koreans-say-fighting-konglish|why Koreans shout \"Fighting!\"]], and the [[korean-subway-unspoken-rules|unspoken subway rules]] for the ride to the ballpark.",
}
const lf = (s: string) => s.replace(/\r\n/g, '\n')

function insert(body: string, text: string, slug: string): string {
  const tip = body.split('\n> **Traveler Tip**:')
  if (slug.endsWith('-review')) {
    if (tip.length !== 2) throw new Error(`${slug}: Traveler Tip ${tip.length - 1}개`)
    return `${tip[0].trimEnd()}\n\n${text}\n\n> **Traveler Tip**:${tip[1]}`
  }
  const cta = '<KpattoCta variant="end" />'
  if (body.trimEnd().endsWith(cta)) return `${body.trimEnd().slice(0, -cta.length).trimEnd()}\n\n${text}\n\n${cta}`
  return `${body.trimEnd()}\n\n${text}`
}

async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } })
  const { data: posts, error } = await sb.from('blog_posts').select('id, slug, app, content').eq('locale', 'en').eq('is_paused', false).lte('published_at', new Date().toISOString())
  if (error) throw error
  const bySlug = new Map(posts.map(p => [p.slug, p]))
  const { compile } = await import('@mdx-js/mdx')
  const gfm = (await import('remark-gfm')).default
  const jobs: { slug: string; id: string; old: string; body: string; file: string | null; src: string }[] = []
  for (const [slug, raw] of Object.entries(TEXT)) {
    const row = bySlug.get(slug)
    if (!row) throw new Error(`${slug}: 글이 없다`)
    const text = raw.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, s, label) => {
      const t = bySlug.get(s)
      if (!t) throw new Error(`${slug} → ${s}: 링크할 글이 없다`)
      return `[${label}](/blog/en/${t.app}/${s})`
    })
    const old = lf(row.content).trim()
    if (old.includes(text)) { console.log('건너뜀', slug); continue }
    const body = insert(old, text, slug).trim()
    await compile(body, { remarkPlugins: [gfm] })
    const file = ['stays', 'blog'].map(d => `content/${d}/${slug}.mdx`).find(f => fs.existsSync(f)) ?? null
    let src = ''
    if (file) {
      const full = lf(fs.readFileSync(file, 'utf8'))
      if (matter(full).content.trim() !== old) throw new Error(`${slug}: DB 와 원고가 다르다`)
      src = full.replace(old, () => body)
    }
    jobs.push({ slug, id: row.id, old: row.content, body, file, src })
    console.log('OK', slug, (text.match(/\]\(/g) ?? []).length, file ?? '(원고 없음 — DB 만)')
  }
  if (DRY || !jobs.length) return
  fs.mkdirSync('scripts/backups', { recursive: true })
  fs.writeFileSync(`scripts/backups/dead-end-${Date.now()}.json`, JSON.stringify(jobs.map(j => ({ slug: j.slug, id: j.id, content: j.old })), null, 1))
  for (const j of jobs) {
    const { data, error: e } = await sb.from('blog_posts').update({ content: j.body }).eq('id', j.id).select('id')
    if (e || data.length !== 1) throw new Error(`${j.slug}: 갱신 실패 ${e?.message ?? ''}`)
    if (j.file) fs.writeFileSync(j.file, j.src)
  }
  console.log('갱신', jobs.length)
}
main().catch(e => { console.error('[중단]', e.message ?? e); process.exit(1) })
