import { createPublicSupabase } from '@/lib/kpantry/publicSupabase'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { rehypeArticleImages, rehypeHeadingIds, rehypeToc, TOC_MIN_MINUTES } from '@/lib/blog/rehypeHeadingIds'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { blogMdxComponents } from '@/components/blog/mdxComponents'
import type { Metadata } from 'next'
import { proseCss, PROSE_FONT } from '@/lib/blog/proseCss'
import { ArticleAppBanner } from '@/components/blog/ArticleAppBanner'
import { BlogThumb } from '@/components/blog/BlogThumb'
import { thumbnailForPost } from '@/lib/blog/thumbnail'
import { DEFAULT_OPEN_GRAPH, DEFAULT_TWITTER, articleTitle, ogImageForPost } from '@/lib/seo/site'
import { readMinutes } from '@/lib/blog/readTime'
import { ArticleJsonLd } from '@/components/blog/ArticleJsonLd'

// 정적 생성 정책은 ../../[app]/[slug]/page.tsx 와 같다
export const dynamic = 'force-static'
export const revalidate = 86400
export const dynamicParams = true

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.atlaslabstudios.com'

const SERIF = '"Playfair Display", Georgia, serif'
const BODY  = '"DM Sans", "Inter", system-ui, sans-serif'

// 응답을 캐시하지 않는 클라이언트 — 기본 fetch 는 Next 데이터 캐시에 남아, DB 를 고치고 새로 빌드해도 옛 본문이 구워진다(2026-12-25 실측)
const supabase = createPublicSupabase()

export async function generateStaticParams() {
  const { data } = await supabase
    .from('blog_posts')
    .select('locale, slug')
    .eq('app', 'patto')
    .eq('is_paused', false)
    .lte('published_at', new Date().toISOString())
  return (data ?? []).map(p => ({ locale: p.locale, slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const { data: post } = await supabase
    .from('blog_posts')
    .select('title, description, content, thumbnail, published_at')
    .eq('locale', locale)
    .eq('slug', slug)
    .eq('is_paused', false)
    .single()

  if (!post) return {}
  const url = `${BASE}/blog/${locale}/patto/${slug}`
  const image = ogImageForPost(thumbnailForPost(slug, post.content, post.thumbnail), post.title)

  const otherLocale = locale === 'ko' ? 'en' : 'ko'

  const { data: crossPost } = await supabase
    .from('blog_posts')
    .select('id')
    .eq('locale', otherLocale)
    .eq('app', 'patto')
    .eq('slug', slug)
    .eq('is_paused', false)
    .limit(1)
  const hasCross = (crossPost?.length ?? 0) > 0

  return {
    title: articleTitle(post.title, 'Patto'),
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
    twitter: { ...DEFAULT_TWITTER, title: post.title, description: post.description ?? undefined, images: [image.url] },
    alternates: {
      canonical: url,
      ...(hasCross && {
        languages: {
          [locale]: `${BASE}/blog/${locale}/patto/${slug}`,
          [otherLocale]: `${BASE}/blog/${otherLocale}/patto/${slug}`,
        },
      }),
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params

  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('locale', locale)
    .eq('slug', slug)
    .eq('is_paused', false)
    .single()

  if (!post) notFound()

  // k-patto posts redirect to their canonical route
  if (post.app === 'k-patto') {
    redirect(`/blog/${locale}/k-patto/${slug}`)
  }

  const { data: related } = await supabase
    .from('blog_posts')
    .select('slug, title, description, published_at')
    .eq('locale', locale)
    .eq('app', 'patto')
    .eq('is_paused', false)
    .lte('published_at', new Date().toISOString())
    .neq('slug', slug)
    .order('published_at', { ascending: false })
    .limit(5)

  // 본문 글꼴은 locale 과 무관하게 Pretendard 하나로 간다 — 한 문단 안에
  // 영문과 한글이 섞여도 글꼴이 갈리지 않는다(예전엔 ko/en 이 달랐다).
  const bodyFont = PROSE_FONT

  // 카드와 같은 함수 — 없으면 히어로에 영역 자체를 만들지 않는다
  const thumb = thumbnailForPost(post.slug, post.content, post.thumbnail)

  return (
    <div style={{ background: '#F9F8F6', minHeight: '100dvh' }}>
      <ArticleJsonLd
        headline={post.title}
        description={post.description}
        datePublished={post.published_at}
        dateModified={post.updated_at}
        url={`${BASE}/blog/${locale}/patto/${slug}`}
        image={ogImageForPost(thumbnailForPost(post.slug, post.content, post.thumbnail), post.title).url}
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
      `}</style>

      {/* ── Hero ── */}
      <section style={{ background: '#121212', paddingBottom: 32 }}>
        <div className="art-wrap" style={{ paddingTop: 32 }}>
          <Link href={`/blog/${locale}`} className="art-back">← Articles</Link>

          {post.category ? (
            <p className="art-kicker">{post.category}</p>
          ) : post.tags?.length > 0 ? (
            <p className="art-kicker">{post.tags[0]}</p>
          ) : null}

          <h1 className="art-h1">{post.title}</h1>

          {post.description && (
            <p className="art-desc">{post.description}</p>
          )}

          <p className="art-meta">
            Patto Team · {readMinutes(post.content)} min read
          </p>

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
            components={blogMdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeArticleImages, rehypeHeadingIds, ...(readMinutes(post.content) >= TOC_MIN_MINUTES ? [[rehypeToc, { label: locale === 'ko' ? '목차' : 'On this page' }] as [typeof rehypeToc, { label: string }]] : [])] } }}
          />
        </article>

        <div className="art-wrap" style={{ paddingBottom: 8 }}>
          {/* 앱 연계 CTA — 본문 결론 바로 다음, 관련 글 위 */}
          <ArticleAppBanner app={post.app} category={post.category} locale={locale} />

          {/* Related posts */}
          {related && related.length > 0 && (
            <div className="art-related">
              <p className="art-related-label">More from Patto Articles</p>
              {related.map(r => (
                <Link
                  key={r.slug}
                  href={`/blog/${locale}/patto/${r.slug}`}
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
    </div>
  )
}
