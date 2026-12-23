/**
 * 2026-12-23 새 가이드 8편으로 가는 링크를 기존 글에 한 문장씩 넣는다(원고 파일 + DB 본문만, 다른 칼럼은 그대로).
 * 기준 줄(at 으로 시작하는 줄)이 정확히 하나여야 하고, 그 줄 끝에 문장을 붙인다(own 이면 아래에 새 문단).
 * 이미 링크가 있으면 건너뛴다. 쓰기 전 본문은 scripts/backups/ 에 남긴다.
 *
 * 실행: npx tsx scripts/add-backlinks-2026-12-guides.ts [--dry-run]
 */
import * as dotenv from 'dotenv'
import * as fs from 'fs'
dotenv.config({ path: '.env.local', quiet: true })
import matter from 'gray-matter'
import { createClient } from '@supabase/supabase-js'

const DRY = process.argv.includes('--dry-run')
const P = '/blog/en/k-pantry/', K = '/blog/en/k-patto/'
const OLD_KIMCHI = P + 'why-old-kimchi-makes-better-kimchi-jjigae', SSAMJANG = P + 'gochujang-vs-gochugaru-vs-ssamjang'
const STOCK = P + 'anchovy-stock-substitutes-korean-soups', WATER = P + 'why-korean-restaurants-serve-cold-water'
const SUBWAY = K + 'korean-subway-unspoken-rules', FIGHTING = K + 'why-koreans-say-fighting-konglish'
const DIALECTS = K + 'korean-dialects-in-k-dramas', STORE = K + 'how-to-use-korean-convenience-store'

const EDITS: { slug: string; at: string; add: string; own?: boolean }[] = [
  { slug: 'guide-to-sikhye-and-sujeonggwa', at: '- **Bori-cha (보리차):**', add: `; here's [why Korean restaurants serve cold water and barley tea](${WATER}), even in winter` },
  { slug: 'why-korean-marinades-use-asian-pear', at: 'More pantry guides:', add: ` For more kitchen science, read [why old kimchi makes better kimchi jjigae](${OLD_KIMCHI}).` },
  { slug: 'what-is-perilla-leaf-substitute', at: 'More food guides:', add: ` Not sure what to spread inside the wrap? Compare [gochujang, gochugaru and ssamjang](${SSAMJANG}).` },
  { slug: 'busan-dialect-vs-seoul-korean', at: 'Jeju is the outlier:', add: `To hear how Busan speech compares with the southwest, see [Jeolla vs. Gyeongsang vs. Seoul accents in K-dramas](${DIALECTS}).`, own: true },
  { slug: 'hongdae-street-food-guide', at: '**More food streets:**', add: `Taking Line 2 there? Read the [unspoken subway rules](${SUBWAY}) first, including the one about hot snacks on the train.`, own: true },
  { slug: 'how-to-buy-store-and-use-kimchi', at: 'Sour kimchi is a treasure for cooking.', add: ` Here's [the fermentation science behind old kimchi in stew](${OLD_KIMCHI}), with fixes for when yours is too fresh.` },
  { slug: 'kimchi-jjigae-vs-doenjang-jjigae', at: 'See our guides to [anchovy stock]', add: ` If your kimchi is young, read [why old kimchi tastes better in jjigae](${OLD_KIMCHI}) first.` },
  { slug: 'gochujang-vs-gochugaru-vs-doenjang', at: 'More pantry guides:', add: ` Eating Korean barbecue? See [how ssamjang compares with gochujang and gochugaru](${SSAMJANG}).` },
  { slug: 'gochujang-substitutes', at: 'More pantry guides:', add: ` Wondering whether ssamjang would do? See [gochujang vs. gochugaru vs. ssamjang](${SSAMJANG}).` },
  { slug: 'korean-anchovy-stock-guide', at: 'More pantry guides:', add: ` Can't find dried anchovies? Try the [best anchovy stock substitutes](${STOCK}).` },
  { slug: 'doenjang-vs-miso-substitute', at: 'More pantry guides:', add: ` Missing the stock as well? Here are [anchovy stock substitutes for each soup](${STOCK}).` },
  { slug: 'is-korean-food-vegetarian-friendly', at: 'More food guides:', add: ` Cooking at home? Use a [vegan substitute for anchovy stock](${STOCK}).` },
  { slug: 'korean-eoljuga-iced-americano-winter', at: 'For the full café routine,', add: ` The cold habit goes beyond coffee: here's [why Korean restaurants serve cold water in winter](${WATER}).` },
  { slug: 'korean-restaurant-drop-yo-water', at: 'For the whole meal,', add: ` Curious why that water is always cold, or why it's brown? See [the story behind Korean restaurant water](${WATER}).` },
  { slug: 'korean-subway-etiquette-guide', at: 'More transit guides:', add: ` For the manners locals never explain, read [7 unspoken subway rules](${SUBWAY}).` },
  { slug: 'climate-card-vs-t-money-seoul', at: 'More transit help:', add: ` Before your first ride, learn the [7 unspoken subway rules tourists miss](${SUBWAY}).` },
  { slug: 'konglish-words-when-english-becomes-korean', at: 'More language guides:', add: ` For the story behind the cheer, with audio, see [why Koreans say "Fighting!"](${FIGHTING}).` },
  { slug: 'korean-internet-slang-guide', at: 'More language and culture:', add: ` You'll also see 화이팅 in every chat: here's [what "Fighting!" really means](${FIGHTING}).` },
  { slug: 'k-drama-cliches-decoded', at: 'More on how Korean culture shows up on screen:', add: ` To place a character by their speech, learn to [spot Korean dialects in K-dramas](${DIALECTS}).` },
  { slug: 'what-k-drama-titles-teach-you-about-korean', at: 'Next time you finish a drama,', add: ` Then listen for accents: here's [how to spot Jeolla, Gyeongsang and Seoul speech](${DIALECTS}).` },
  { slug: 'korean-convenience-store-dining-guide', at: 'More budget food:', add: ` First visit? Follow our [step-by-step guide to using a Korean convenience store](${STORE}).` },
  { slug: 'korean-convenience-store-combo-meals', at: 'For more, see [eating at', add: ` For triangle gimbap wrappers, ice cups and checkout Korean, see [how to use a Korean convenience store](${STORE}).` },
  { slug: 'one-plus-one-convenience-store-korea', at: '**More convenience store guides:**', add: ` · [your first visit, step by step](${STORE})` },
  { slug: 'korean-convenience-store-phrases', at: '- **The deals:**', add: `\n- **Your first visit:** [How to use CU, GS25 and 7-Eleven like a local](${STORE})` },
]

const lf = (s: string) => s.replace(/\r\n/g, '\n')

async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } })
  const { compile } = await import('@mdx-js/mdx')
  const gfm = (await import('remark-gfm')).default
  const jobs = []
  // 먼저 전부 검사하고, 하나라도 어긋나면 아무것도 쓰지 않는다
  for (const e of EDITS) {
    const file = `content/blog/${e.slug}.mdx`
    const src = lf(fs.readFileSync(file, 'utf8'))
    const href = e.add.match(/\]\(([^)]+)\)/)![1]
    if (src.includes(href)) { console.log('건너뜀(이미 있음)', e.slug); continue }
    const lines = src.split('\n')
    const hits = lines.flatMap((l, i) => (l.startsWith(e.at) ? [i] : []))
    if (hits.length !== 1) throw new Error(`${e.slug}: 기준 줄 ${hits.length}개`)
    lines[hits[0]] += e.own ? `\n\n${e.add}` : e.add
    const next = lines.join('\n')
    const body = matter(next).content.trim()
    await compile(body, { remarkPlugins: [gfm] })
    const { data, error } = await sb.from('blog_posts').select('id, content').eq('slug', e.slug).eq('locale', 'en').eq('is_paused', false)
    if (error || data.length !== 1) throw new Error(`${e.slug}: DB 행 ${data?.length} ${error?.message ?? ''}`)
    if (lf(data[0].content).trim() !== matter(src).content.trim()) throw new Error(`${e.slug}: DB 와 원고가 다르다`)
    jobs.push({ e, file, next, body, row: data[0] })
    console.log('OK', e.slug, '→', href.split('/').pop())
  }
  if (DRY || !jobs.length) return
  fs.mkdirSync('scripts/backups', { recursive: true })
  fs.writeFileSync(`scripts/backups/backlinks-${Date.now()}.json`, JSON.stringify(jobs.map(j => ({ slug: j.e.slug, ...j.row })), null, 1))
  for (const j of jobs) {
    const { data, error } = await sb.from('blog_posts').update({ content: j.body }).eq('id', j.row.id).select('id')
    if (error || data.length !== 1) throw new Error(`${j.e.slug}: 갱신 실패 ${error?.message ?? ''}`)
    fs.writeFileSync(j.file, j.next)
  }
  console.log('갱신', jobs.length)
}
main().catch(e => { console.error('[중단]', e.message ?? e); process.exit(1) })
