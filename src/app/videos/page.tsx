import React from "react";
import {
  getAdSlots,
  getNavCategories,
  getPublishedArticles,
  getPublishedVideos,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { VideoChannelSection } from "@/components/VideoChannelSection";

export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const [settings, categories, articles, videos, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getPublishedVideos(),
    getAdSlots(),
  ]);
  const breakingNews = articles.filter((a) => a.isBreaking);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : articles.slice(0, 4)}
      adSlots={adSlots}
      activeCategory="videos"
    >
      <div className="mb-4">
        <span className="text-xs font-bold uppercase tracking-widest text-red-600">
          VWEB Media Channel
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-slate-900 dark:text-white">
          Video News, Ground Reports &amp; Bulletins
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Click any video card below to watch in full HD player modal.
        </p>
      </div>

      <VideoChannelSection
        videos={videos}
        title="All Published Videos"
        showViewAll={false}
      />
    </PortalShell>
  );
}
