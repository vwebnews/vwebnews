import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar, ChevronRight, Clock, Eye, Tag, User } from "lucide-react";
import {
  getAdSlots,
  getArticleBySlug,
  getAuthorByName,
  getCommentsForArticle,
  getNavCategories,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { AdSlotRenderer } from "@/components/AdSlotRenderer";
import {
  ArticleComments,
  ArticleShareBar,
  ArticleViewTracker,
} from "@/components/ArticleInteractions";
import { NewsCard } from "@/components/NewsCard";
import { estimateReadingTime, getArticleTimestampLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "published") {
    return { title: "Article Not Found | VWEB NEWS" };
  }
  const title = article.seoTitle || `${article.title} | VWEB NEWS`;
  const contentSummary = article.content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
  const description =
    article.seoDescription?.trim() ||
    article.excerpt?.trim() ||
    contentSummary ||
    `Read the latest ${article.category} news from VWEB NEWS.`;
  const image = article.featuredImage || "/images/cover-national.svg";
  const imagePath = image.split(/[?#]/, 1)[0].toLowerCase();
  const socialImage = imagePath.endsWith(".svg")
    ? `/api/og/${encodeURIComponent(article.slug)}`
    : image;
  const url = `/article/${article.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: "VWEB NEWS",
      images: [{ url: socialImage, alt: article.title }],
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      authors: [article.author],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: socialImage, alt: article.title }],
    },
  };
}

function splitHtmlAtMiddle(html: string): [string, string] {
  const parts = html.split("</p>");
  if (parts.length < 3) return [html, ""];
  const mid = Math.floor(parts.length / 2);
  const first = parts.slice(0, mid).join("</p>") + "</p>";
  const second = parts.slice(mid).join("</p>");
  return [first, second];
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "published") {
    notFound();
  }

  const [settings, categories, allPublished, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getAdSlots(),
  ]);
  const breakingNews = allPublished.filter((a) => a.isBreaking);
  const [comments, authorProfile] = await Promise.all([
    getCommentsForArticle(article.id),
    getAuthorByName(article.author),
  ]);

  const relatedArticles = allPublished
    .filter((a) => a.id !== article.id && a.category === article.category)
    .concat(
      allPublished.filter(
        (a) => a.id !== article.id && a.category !== article.category
      )
    )
    .slice(0, 3);

  const trendingArticles = [...allPublished]
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const [firstHalfHtml, secondHalfHtml] = splitHtmlAtMiddle(article.content);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : allPublished.slice(0, 4)}
      adSlots={adSlots}
      activeCategory={article.category}
    >
      <ArticleViewTracker slug={article.slug} />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-5 flex-wrap">
        <Link href="/" className="hover:text-red-600 font-medium">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/category/${article.category}`}
          className="hover:text-red-600 font-medium capitalize"
        >
          {article.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-xs sm:max-w-md text-slate-700 dark:text-slate-300">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Article Column */}
        <article className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              href={`/category/${article.category}`}
              className="bg-red-600 text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-md"
            >
              {article.category}
            </Link>
            {article.subCategory && (
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-md">
                {article.subCategory}
              </span>
            )}
            {article.isBreaking && (
              <span className="bg-amber-500 text-slate-950 text-xs font-black uppercase px-2.5 py-1 rounded-md">
                Breaking
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-serif leading-tight text-slate-900 dark:text-white mb-4">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
            {article.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <User className="w-4 h-4 text-red-600" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {getArticleTimestampLabel(article)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {estimateReadingTime(article.content)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              {article.views.toLocaleString()} views
            </span>
          </div>

          <ArticleShareBar title={article.title} slug={article.slug} />

          {/* Featured Image */}
          <div className="rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 mb-6 aspect-video">
            <img
              src={article.featuredImage || "/images/cover-national.svg"}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* In-Article Top Ad */}
          <AdSlotRenderer slot={adSlots.inArticleTop} />

          {/* Rich Text Body + Middle Ad */}
          <div
            className="article-prose"
            dangerouslySetInnerHTML={{ __html: firstHalfHtml }}
          />
          {secondHalfHtml && (
            <>
              <AdSlotRenderer slot={adSlots.inArticleMiddle} />
              <div
                className="article-prose"
                dangerouslySetInnerHTML={{ __html: secondHalfHtml }}
              />
            </>
          )}

          {/* In-Article Bottom Ad */}
          <AdSlotRenderer slot={adSlots.inArticleBottom} />

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-slate-500 mr-1">
                <Tag className="w-3.5 h-3.5" />
                Tags:
              </span>
              {article.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-red-600 hover:text-white text-xs font-medium transition"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Author E-E-A-T Bio Card */}
          <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 flex items-start gap-4">
            {authorProfile?.avatarUrl ? (
              <img
                src={authorProfile.avatarUrl}
                alt={article.author}
                className="w-14 h-14 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-red-600 text-white font-black text-xl flex items-center justify-center shrink-0">
                {article.author.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  {article.author}
                </h4>
                <span className="text-[11px] font-bold uppercase tracking-wider bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 px-2 py-0.5 rounded">
                  {authorProfile?.role || "VWEB Editorial Desk"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {authorProfile?.bio ||
                  `Journalist and contributor at VWEB NEWS reporting verified updates across ${article.category}.`}
              </p>
            </div>
          </div>

          {/* Comments */}
          <ArticleComments articleId={article.id} initialComments={comments} />
        </article>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <AdSlotRenderer slot={adSlots.sidebarTop} className="!my-0" />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="font-black text-sm uppercase tracking-wider pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              Trending Now
            </h3>
            <div className="space-y-4">
              {trendingArticles.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/article/${item.slug}`}
                  className="group flex items-start gap-3"
                >
                  <span className="text-xl font-black text-slate-300 dark:text-slate-700 group-hover:text-red-600">
                    0{idx + 1}
                  </span>
                  <h4 className="text-sm font-bold leading-snug group-hover:text-red-600 line-clamp-2">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Related News Section */}
      {relatedArticles.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-black font-serif mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-red-600 rounded-full" />
            Related Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <NewsCard key={rel.id} article={rel} />
            ))}
          </div>
        </section>
      )}
    </PortalShell>
  );
}
