import { createPublicSupabase } from '@/lib/kpantry/publicSupabase'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { rehypeArticleImages, rehypeHeadingIds, rehypeToc, TOC_MIN_MINUTES } from '@/lib/blog/rehypeHeadingIds'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { blogMdxComponents } from '@/components/blog/mdxComponents'
import type { Metadata } from 'next'
import { proseCss, PROSE_FONT } from '@/lib/blog/proseCss'
import { ArticleAppBanner } from '@/components/blog/ArticleAppBanner'
import { COOK_AT_HOME_SLUGS } from '@/lib/blog/appCta'
import { groupKeyOf, topicSectionKey, TOPIC_APPS } from '@/lib/blog/sections'
import { articleHomes } from '@/lib/blog/articleHome'
import { ArticleCrumbs } from '@/components/blog/ArticleCrumbs'
import { KlookBanner } from '@/components/affiliate/KlookBanner'
import { ItalkiBanner } from '@/components/blog/ItalkiBanner'
import { SaveActions } from '@/components/SaveActions'
import { BlogThumb } from '@/components/blog/BlogThumb'
import { thumbnailForPost, cardThumbnailForPost } from '@/lib/blog/thumbnail'
import { DEFAULT_OPEN_GRAPH, DEFAULT_TWITTER, articleTitle, ogImageForPost } from '@/lib/seo/site'
import { readMinutes } from '@/lib/blog/readTime'
import { ArticleJsonLd } from '@/components/blog/ArticleJsonLd'
import { ArticleStickyCta } from '@/components/blog/ArticleStickyCta'
import { relatedPostsFor, cookLinksFor } from '@/lib/blog/articleLinks'
import { CookLinks } from '@/components/blog/CookLinks'

/** Klook 배너를 붙이는 주제 그룹(lib/blog/sections) — 여행 Explore Korea · 음식 Food · 생활 Life */
const KLOOK_GROUPS = new Set<string>(['explore-korea', 'food', 'life'])
/** italki 배너를 붙이는 주제 그룹 — 한국어 학습 Phrases · Basics + 생활 Life (여행 · 음식 큐레이션에는 넣지 않는다).
 *  DB category 는 'Real-Life Korean' · 'Korean Culture' 같은 값이라 문자열로 맞추지 않고 그룹 key 로 거른다 */
const ITALKI_GROUPS = new Set<string>(['phrases', 'basics', 'life'])

/** 제휴(외부) 배너는 글당 최대 2개 — 자체 앱 CTA(ArticleAppBanner)는 세지 않는다.
 *  해당하는 배너가 더 많아지면 앞에 있는 것부터 고른다(지금은 Life 글이 Klook · italki 둘 다 받는다) */
const MAX_SPONSOR_BANNERS = 2
const SPONSOR_BANNERS = [
  ['klook', KLOOK_GROUPS],
  ['italki', ITALKI_GROUPS],
] as const
function sponsorsFor(groupKey: string): Set<string> {
  return new Set(
    SPONSOR_BANNERS.filter(([, groups]) => groups.has(groupKey)).slice(0, MAX_SPONSOR_BANNERS).map(([key]) => key),
  )
}

// 글은 빌드 때 전부 정적 HTML 로 굽는다(요청마다 서버 함수가 돌지 않게 — 무료 플랜 Fluid Active CPU 한도).
// 빌드 뒤에 발행된 글은 첫 방문 때 한 번 렌더링해 캐시하고(dynamicParams 기본값 true),
// 이미 구운 글은 하루에 한 번만 다시 굽는다 — 본문 수정이 반영되는 데 최대 하루 걸린다.
export const dynamic = 'force-static'
export const revalidate = 86400

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.atlaslabstudios.com'

const SERIF = '"Playfair Display", Georgia, serif'
const BODY  = '"DM Sans", "Inter", system-ui, sans-serif'

// 응답을 캐시하지 않는 클라이언트 — 기본 fetch 는 Next 데이터 캐시에 남아, DB 를 고치고 새로 빌드해도 옛 본문이 구워진다(2026-12-25 실측)
const supabase = createPublicSupabase()

export async function generateStaticParams() {
  const { data } = await supabase
    .from('blog_posts')
    .select('locale, app, slug')
    .eq('is_paused', false)
    .lte('published_at', new Date().toISOString())
  // /blog/{locale}/patto/{slug} 는 정적 세그먼트 patto/[slug] 가 맡는다
  return (data ?? []).filter(p => p.app !== 'patto').map(p => ({ locale: p.locale, app: p.app, slug: p.slug }))
}

// ── App display info ──────────────────────────────────────────────────────────
const APP_INFO: Record<string, {
  label: string
  blogLabel: string
  href: string | null
  cta: (locale: string) => string
  ctaDesc: (locale: string) => string
}> = {
  'k-patto': {
    label: 'K-Patto',
    blogLabel: 'K-Patto Articles',
    href: '/kpatto',
    cta: () => 'Try K-Patto →',
    ctaDesc: (locale) => locale === 'ko'
      ? 'K-Patto로 한국어 패턴을 자연스럽게 마스터하세요.'
      : 'Learn Korean patterns naturally with K-Patto.',
  },
  patto: {
    label: 'Patto',
    blogLabel: 'Patto Articles',
    href: '/patto/home',
    cta: (locale) => locale === 'ko' ? '무료로 시작하기 →' : 'Start for free →',
    ctaDesc: (locale) => locale === 'ko'
      ? 'Patto로 영어 패턴을 자동화하세요.'
      : 'Master English patterns with Patto.',
  },
  kpantry: {
    label: 'K-Pantry',
    blogLabel: 'K-Pantry Articles',
    href: '/kpantry/en',
    cta: () => 'Explore recipes →',
    ctaDesc: (locale) => locale === 'ko'
      ? 'K-Pantry로 냉장고 속 재료로 한국 요리를 만들어보세요.'
      : "Cook Korean food with what's already in your fridge.",
  },
  'k-pantry': {
    label: 'K-Pantry',
    blogLabel: 'K-Pantry Articles',
    href: '/kpantry/en',
    cta: () => 'Explore recipes →',
    ctaDesc: (locale) => locale === 'ko'
      ? 'K-Pantry로 냉장고 속 재료로 한국 요리를 만들어보세요.'
      : "Cook Korean food with what's already in your fridge.",
  },
  careernavi: {
    label: 'Career Navi',
    blogLabel: 'Career Navi Articles',
    href: null,
    cta: () => 'Coming soon',
    ctaDesc: (locale) => locale === 'ko'
      ? 'AI 기반 한국 직장인을 위한 경력 내비게이터 — 출시 예정'
      : 'AI career navigation for Korean professionals — coming soon.',
  },
}

function getAppInfo(app: string) {
  return APP_INFO[app] ?? {
    label: app,
    blogLabel: `${app} Articles`,
    href: null,
    cta: () => '→',
    ctaDesc: () => '',
  }
}

function getFilterUrl(app: string): string {
  if (app === 'kpantry') return '/blog?app=k-pantry'
  return `/blog?app=${app}`
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; app: string; slug: string }>
}): Promise<Metadata> {
  const { locale, app, slug } = await params
  const { data: post } = await supabase
    .from('blog_posts')
    .select('title, description, content, thumbnail, published_at')
    .eq('locale', locale)
    .eq('app', app)
    .eq('slug', slug)
    .eq('is_paused', false)
    .single()

  if (!post) return {}
  const url = `${BASE}/blog/${locale}/${app}/${slug}`
  // 공유 이미지는 목록 카드와 같은 썸네일 — 없으면 사이트 기본 이미지(public/og-default.png)
  const image = ogImageForPost(cardThumbnailForPost(slug, post.content, post.thumbnail), post.title)

  const info = getAppInfo(app)
  const otherLocale = locale === 'ko' ? 'en' : 'ko'

  const { data: crossPost } = await supabase
    .from('blog_posts')
    .select('id')
    .eq('locale', otherLocale)
    .eq('app', app)
    .eq('slug', slug)
    .eq('is_paused', false)
    .limit(1)

  const hasCross = (crossPost?.length ?? 0) > 0

  return {
    title: articleTitle(post.title, info.label),
    description: post.description,
    // openGraph · twitter 는 루트 값을 통째로 덮어쓰므로 사이트 이름 · 종류 · 이미지까지 전부 적는다
    openGraph: {
      ...DEFAULT_OPEN_GRAPH,
      type: 'article',
      url,
      title: post.title,
      description: post.description ?? undefined,
      images: [image],
      publishedTime: post.published_at ? new Date(post.published_at).toISOString() : undefined,
      locale: locale === 'ko' ? 'ko_KR' : 'en_US',
    },
    twitter: {
      ...DEFAULT_TWITTER,
      title: post.title,
      description: post.description ?? undefined,
      images: [image.url],
    },
    alternates: {
      canonical: url,
      ...(hasCross && {
        languages: {
          [locale]: `${BASE}/blog/${locale}/${app}/${slug}`,
          [otherLocale]: `${BASE}/blog/${otherLocale}/${app}/${slug}`,
        },
      }),
    },
  }
}

export default async function AppBlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; app: string; slug: string }>
}) {
  const { locale, app, slug } = await params

  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('locale', locale)
    .eq('app', app)
    .eq('slug', slug)
    .eq('is_paused', false)
    .single()

  if (!post) notFound()

  // 집에서 요리하는 독자용 Food 글 — 글 끝 CTA 를 K-PATTO 대신 K-Pantry 로
  const cookAtHome = COOK_AT_HOME_SLUGS.has(slug)

  const related = await relatedPostsFor(locale, app, slug)
  const cookLinks = locale === 'en' ? await cookLinksFor(slug, post.content) : null

  // 본문 글꼴은 locale 과 무관하게 Pretendard 하나로 간다 — 한 문단 안에
  // 영문과 한글이 섞여도 글꼴이 갈리지 않는다(예전엔 ko/en 이 달랐다).
  const bodyFont = PROSE_FONT

  const info = getAppInfo(app)
  const homes = articleHomes({ app, slug, title: post.title, category: post.category })

  // 카드와 같은 함수를 쓴다 — 대표 이미지가 있으면 그것을, 없으면 본문에서 뽑는다.
  // null 이면 히어로에 영역 자체를 만들지 않는다.
  const thumb = thumbnailForPost(post.slug, post.content, post.thumbnail)
  const sponsors = sponsorsFor(groupKeyOf(app, post.category) ?? '')
  // Klook 범용 패스 배너 — 호텔 글(Explore Korea › Hotels)은 본문에 호텔별 Klook 액티비티 · 교통 카드가 이미 있어 내지 않는다
  const showKlook = sponsors.has('klook') && !cookAtHome && topicSectionKey(app, post.category) !== 'hotels'
  const showAppBanner = cookAtHome || !post.content.includes('<KpattoCta')
  const showItalki = sponsors.has('italki')

  return (
    <div style={{ background: '#F9F8F6', minHeight: '100dvh' }}>
      <ArticleJsonLd
        headline={post.title}
        description={post.description}
        datePublished={post.published_at}
        dateModified={post.updated_at}
        url={`${BASE}/blog/${locale}/${app}/${slug}`}
        content={post.content}
        image={ogImageForPost(cardThumbnailForPost(post.slug, post.content, post.thumbnail), post.title).url}
        group={groupKeyOf(app, post.category)}
      />
      <style>{`
        /* 스크롤바 자리는 html 에만 잡는다 — body 에도 잡으면 오른쪽에 빈 띠(15px)가 하나 더 생긴다 */
        html { overflow-x: hidden; scrollbar-gutter: stable; }
        body { overflow-x: hidden; }

        /* ── Layout ──────────────────────────────────────────── */
        /* 블로그 INSIGHTS 와 같은 폭: 바깥 760px + 좌우 40px = 본문 680px
           (blog.atlaslabstudios.com 상세에서 실측한 값) */
        .art-wrap {
          max-width: 760px; margin: 0 auto;
          padding-left: 40px; padding-right: 40px;
          box-sizing: border-box;
        }
        @media (max-width: 600px) {
          .art-wrap { padding-left: 20px; padding-right: 20px; }
        }

        /* ── Hero elements ──────────────────────────────────── */
        .art-back {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: ${BODY};
          font-size: 13px; color: rgba(255,255,255,0.4);
          text-decoration: none; margin-bottom: 28px;
          transition: color 0.15s;
        }
        .art-back:hover { color: rgba(255,255,255,0.75); }

        .art-kicker {
          font-family: ${BODY};
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.15em; text-transform: uppercase;
          color: #C8102E; margin: 0 0 14px;
        }
        /* 누르는 영역만 넓히고 자리는 그대로 둔다 */
        .art-kicker a { display: inline-block; color: inherit; text-decoration: none; padding: 8px 0; margin: -8px 0; }
        .art-kicker a:hover { text-decoration: underline; text-underline-offset: 3px; }

        .art-h1 {
          font-family: ${SERIF};
          /* 모바일 32px → PC 42px. 본문 h2(30px)보다 확실히 한 단 위. */
          font-size: clamp(32px, 4vw, 40px);
          font-weight: 700; color: #fff;
          line-height: 1.15; letter-spacing: -0.02em;
          margin: 0 0 14px;
        }

        .art-desc {
          font-family: ${BODY};
          font-size: 16px; color: rgba(255,255,255,0.55);
          line-height: 1.65; margin: 0 0 18px;
        }

        .art-meta {
          font-family: ${BODY};
          font-size: 12px; color: rgba(255,255,255,0.35); margin: 0;
        }

        /* ── Prose — light mode ──────────────────────────────── */
        ${proseCss(bodyFont)}

        /* ── Related posts ───────────────────────────────────── */
        .art-related { border-top: 1px solid #E5E1DC; padding: 28px 0 0; margin-bottom: 36px; }
        .art-related-label {
          font-family: ${BODY}; font-size: 10px; font-weight: 700;
          letter-spacing: 0.15em; text-transform: uppercase;
          color: #C8102E; margin: 0 0 16px;
        }
        .art-related-item {
          display: block; border-bottom: 1px solid #E5E1DC;
          padding: 12px 0; text-decoration: none;
        }
        .art-related-title {
          font-family: ${SERIF}; font-size: 15px; font-weight: 700;
          color: #111; line-height: 1.3; display: block; margin-bottom: 3px;
        }
        .art-related-desc {
          font-family: ${BODY}; font-size: 12px; color: #888;
          line-height: 1.5; display: block;
        }
        .art-related-item:hover .art-related-title { color: #C8102E; }

        /* ── 글 하단 카드 묶음(italki · 앱 CTA · Klook) ─────────────────────
           카드마다 따로 있던 위아래 48px 여백을 없애고 16px 간격으로 붙인다(모든 카테고리 공통).
           K-Patto 카드(KpattoCtaCard)는 본문 속 <KpattoCta /> 와 같은 컴포넌트라, 컴팩트 크기는 이 묶음 안에서만 적용한다. */
        .art-bottom-cards { display: flex; flex-direction: column; gap: 16px; margin: 24px 0; }
        .art-bottom-cards > aside { margin: 0 !important; }
        /* 본문이 K-Patto 카드(<KpattoCta variant="end" />)로 끝나면 그 카드와 아래 묶음 사이도 16px —
           예전엔 카드 아래 48 + 본문 안쪽 여백 8 + italki 위 48 이 겹치지 않고 더해져 104px 이 벌어졌다 */
        article.blog-prose:has(> aside.kcta:last-child) { padding-bottom: 0; }
        article.blog-prose > aside.kcta:last-child { margin-bottom: 16px; }
        article.blog-prose:has(> aside.kcta:last-child) + .art-wrap > .art-bottom-cards:first-child { margin-top: 0; }
        .art-bottom-cards .kcta .kcta__card { padding: 16px; gap: 12px; }
        .art-bottom-cards .kcta .kcta__eyebrow { margin-bottom: 4px; }
        .art-bottom-cards .kcta .kcta__title { font-size: 18px; line-height: 1.375; }
        .art-bottom-cards .kcta .kcta__desc { margin-top: 4px; font-size: 14px; line-height: 1.5; }
        .art-bottom-cards .kcta .kcta__btn { height: auto; min-height: 40px; padding: 8px 16px; font-size: 14px; }
        .art-bottom-cards .kpc-banner { padding: 16px; }
        @media (min-width: 640px) {
          .art-bottom-cards .kcta .kcta__card { padding: 20px 24px; }
          .art-bottom-cards .kcta .kcta__title { font-size: 20px; }
          .art-bottom-cards .kpc-banner { padding: 20px 24px; }
        }

      `}</style>

      {/* ── Hero ── */}
      <section style={{ background: '#121212', paddingBottom: 32 }}>
        <div className="art-wrap" style={{ paddingTop: 32 }}>
          {/* 이 글이 실린 목록으로 돌아간다. 이름은 목록 탭 · 칩과 같은 것을 쓴다 */}
          {homes.length > 0 ? <ArticleCrumbs homes={homes} /> : (
            <Link href={`/blog/${locale}`} className="art-back">← Articles</Link>
          )}

          <h1 className="art-h1">{post.title}</h1>

          {post.description && (
            <p className="art-desc">{post.description}</p>
          )}

          {/* 메타 줄 오른쪽 끝에 북마크·좋아요 — 버튼 여백만큼 위아래를 당겨 줄 높이를 지킨다 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '-8px 0' }}>
            <p className="art-meta">
              {info.label} Team · {readMinutes(post.content)} min read
            </p>
            <SaveActions
              tone="dark"
              item={{
                id: `guide:${locale}/${app}/${slug}`,
                kind: 'guide',
                title: post.title,
                href: `/blog/${locale}/${app}/${slug}`,
                desc: post.description ?? undefined,
              }}
            />
          </div>

          {thumb && (
            <div className="art-thumb">
              <BlogThumb thumb={thumb} alt={post.title} />
            </div>
          )}
        </div>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', marginTop: 28 }} />
      </section>

      {/* ── Body ── */}
      <div style={{ background: '#F9F8F6' }}>
        <article className="blog-prose art-wrap">
          <MDXRemote
            source={post.content}
            // 집 요리 글은 본문의 K-PATTO 카드를 감추고 글 끝 K-Pantry 카드 하나로 간다(lib/blog/appCta 의 COOK_AT_HOME_SLUGS)
            components={cookAtHome ? { ...blogMdxComponents, KpattoCta: () => null } : blogMdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeArticleImages, rehypeHeadingIds, ...(readMinutes(post.content) >= TOC_MIN_MINUTES ? [[rehypeToc, { label: locale === 'ko' ? '목차' : 'On this page' }] as [typeof rehypeToc, { label: string }]] : [])] } }}
          />
        </article>

        <div className="art-wrap" style={{ paddingBottom: 8 }}>
          {/* 글 하단 카드 묶음 — italki · 앱 CTA · Klook 를 한 줄로 쌓고 카드 사이를 16px 로 맞춘다(모든 카테고리 공통).
              italki 는 Phrases · Basics · Life, 어느 글에 무엇이 나갈지는 sponsorsFor() 의 글당 2개 상한이 정한다.
              앱 CTA — Korean phrases / basics 글은 앱·PDF 버튼 대신 /kpatto 랜딩으로 가는 단일 CTA(lib/blog/appCta),
              개편 글(본문에 <KpattoCta /> 가 있는 글)은 본문 CTA 와 겹쳐서 내지 않는다.
              Klook — 여행·음식·생활 글에만, 집 요리 글(COOK_AT_HOME_SLUGS)과 호텔 글은 빼다(showKlook) */}
          {(showItalki || showAppBanner || showKlook) && (
            <div className="art-bottom-cards">
              {showItalki && <ItalkiBanner />}
              {showAppBanner && <ArticleAppBanner app={app} category={post.category} locale={locale} />}
              {showKlook && <KlookBanner />}
            </div>
          )}

          {/*
            ── (추후) 글 전용 예약 버튼 자리 — 본문 Summary 바로 아래 ──────────────────────
            INSPIRE 처럼 특정 리조트·액티비티 글에 Trip.com / Klook 제휴 예약 링크를 받으면 여기에 둔다.
            Summary 리스트는 글 본문(DB content)이라 템플릿에서 그 안에 끼울 수 없어, 본문이 끝나는 이 자리가 바로 아래다.
            slug 별로 링크를 매핑해 해당 글에서만 보이게 한다. 예:

            const BOOKING_LINKS: Record<string, { label: string; href: string }> = {
              'mohegan-inspire-resort-guide': { label: 'Book INSPIRE Resort on Trip.com →', href: 'https://…(제휴 링크)' },
            }
            {BOOKING_LINKS[slug] && (
              <a href={BOOKING_LINKS[slug].href} target="_blank" rel="noopener noreferrer sponsored" className="promo-btn"
                 style={{ display: 'block', textAlign: 'center', margin: '24px 0 0' }}>
                {BOOKING_LINKS[slug].label}
              </a>
            )}
          */}

          {/* 이 글의 음식을 만드는 레시피 · 재료 가이드(연결표: lib/blog/foodLinks) */}
          {cookLinks && <CookLinks {...cookLinks} />}

          {/* 주제가 가까운 글(lib/blog/relatedPosts) — K-Patto · K-Pantry 글이 섞여 나오므로 링크는 글마다의 app 으로 */}
          {related.length > 0 && (
            <div className="art-related">
              <p className="art-related-label">{TOPIC_APPS.some(a => a === app) ? 'Related guides' : `More from ${info.blogLabel}`}</p>
              {related.map(r => (
                <Link
                  key={r.slug}
                  href={`/blog/${locale}/${r.app}/${r.slug}`}
                  className="art-related-item"
                >
                  <span className="art-related-title">{r.title}</span>
                  {r.description && (
                    <span className="art-related-desc">{r.description}</span>
                  )}
                </Link>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* 모바일 하단 고정 CTA — 20% 이상 읽으면 올라온다(넓은 화면은 숨김) */}
      <ArticleStickyCta />
    </div>
  )
}
