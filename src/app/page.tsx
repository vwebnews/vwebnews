import React from "react";
import Link from "next/link";
import { Clock, Eye, Flame, TrendingUp } from "lucide-react";
import {
  getAdSlots,
  getNavCategories,
  getPublishedArticles,
  getPublishedVideos,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { NewsCard } from "@/components/NewsCard";
import { VideoChannelSection } from "@/components/VideoChannelSection";
import { AdSlotRenderer } from "@/components/AdSlotRenderer";
import { estimateReadingTime, getArticleTimestampLabel } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, categories, articles, videos, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getPublishedVideos(),
    getAdSlots(),
  ]);

  const breakingNews = articles.filter((a) => a.isBreaking);
  const heroLead =
    articles.find((a) => a.isFeatured) || articles[0] || undefined;
  const sideStories = articles
    .filter((a) => a.id !== heroLead?.id)
    .slice(0, 3);
  const feedArticles = articles.filter(
    (a) =>
      a.id !== heroLead?.id && !sideStories.some((s) => s.id === a.id)
  );
  const trendingArticles = [...articles]
    .sort((a, b) => b.views - a.views)
    .slice(0, settings.mostReadCount || 5);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : articles.slice(0, 4)}
      adSlots={adSlots}
    >
      {/* HERO SECTION: 1 Big Featured Lead Story + 3 Side Top Stories */}
      {heroLead && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          {/* Big Featured Lead Story */}
          <div className="lg:col-span-8">
            <Link
              href={`/article/${heroLead.slug}`}
              className="group block relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md h-full min-h-[380px] sm:min-h-[460px]"
            >
              <img
                src={heroLead.featuredImage || "/images/cover-national.svg"}
                alt={heroLead.title}
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="bg-red-600 text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-md">
                    {heroLead.category}
                  </span>
                  {heroLead.isBreaking && (
                    <span className="bg-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-md">
                      Lead Story
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-black font-serif leading-tight mb-3 group-hover:text-red-300 transition">
                  {heroLead.title}
                </h1>
                <p className="text-slate-200 text-sm sm:text-base line-clamp-2 max-w-3xl mb-4">
                  {heroLead.excerpt}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <span className="font-semibold text-white">
                    By {heroLead.author}
                  </span>
                  <span>{getArticleTimestampLabel(heroLead)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {estimateReadingTime(heroLead.content)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {heroLead.views.toLocaleString()} views
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* 3 Side Top Stories */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-red-600">
              <h2 className="font-black text-sm uppercase tracking-wider flex items-center gap-1.5 text-slate-900 dark:text-white">
                <Flame className="w-4 h-4 text-red-600" />
                Top Stories
              </h2>
              <span className="text-[11px] font-semibold text-slate-500 uppercase">
                Updated Live
              </span>
            </div>
            <div className="flex flex-col gap-3 flex-1 justify-between">
              {sideStories.map((story) => (
                <NewsCard key={story.id} article={story} variant="compact" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MAIN NEWS FEED + SIDEBAR */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Latest News Feed */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between pb-3 mb-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-xl sm:text-2xl font-black font-serif text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-2 h-6 bg-red-600 rounded-full inline-block" />
              Latest News Feed
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              {articles.length} Published Stories
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {(feedArticles.length > 0 ? feedArticles : articles).map(
              (article) => (
                <NewsCard key={article.id} article={article} />
              )
            )}
          </div>
        </div>

        {/* Right Sidebar: Ad Slot + Trending + Quick Categories */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Sidebar Ad Slot */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <AdSlotRenderer slot={adSlots.sidebarTop} className="!my-0" />
          </div>

          {/* Most Read / Trending */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="font-black text-sm uppercase tracking-wider flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <TrendingUp className="w-4 h-4 text-red-600" />
              Most Read on VWEB NEWS
            </h3>
            <div className="space-y-4">
              {trendingArticles.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/article/${item.slug}`}
                  className="group flex items-start gap-3"
                >
                  <span className="text-2xl font-black text-slate-300 dark:text-slate-700 group-hover:text-red-600 leading-none transition">
                    0{idx + 1}
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-red-600">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-bold leading-snug text-slate-900 dark:text-white group-hover:text-red-600 line-clamp-2 transition">
                      {item.title}
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      {item.views.toLocaleString()} views
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Explore Sections */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="font-black text-sm uppercase tracking-wider mb-3">
              Browse Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-red-600 hover:text-white transition"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Video Channel Section */}
      {settings.showVideoSectionOnHome !== false && (
        <VideoChannelSection videos={videos.slice(0, 3)} />
      )}
    </PortalShell>
  );
}
