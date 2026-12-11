import React from "react";
import { notFound } from "next/navigation";
import {
  getAdSlots,
  getAllCategories,
  getNavCategories,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { NewsCard } from "@/components/NewsCard";
import { AdSlotRenderer } from "@/components/AdSlotRenderer";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allCategories = await getAllCategories();
  const currentCat = allCategories.find((c) => c.slug === slug);
  if (!currentCat) {
    notFound();
  }

  const [settings, navCategories, allPublished, categoryArticles, adSlots] =
    await Promise.all([
      getSiteSettings(),
      getNavCategories(),
      getPublishedArticles(),
      getPublishedArticles({ category: slug }),
      getAdSlots(),
    ]);
  const breakingNews = allPublished.filter((a) => a.isBreaking);

  return (
    <PortalShell
      settings={settings}
      categories={navCategories}
      breakingNews={breakingNews.length > 0 ? breakingNews : allPublished.slice(0, 4)}
      adSlots={adSlots}
      activeCategory={slug}
    >
      <div className="mb-8 pb-4 border-b-2 border-red-600 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            VWEB NEWS Section
          </span>
          <h1 className="text-3xl sm:text-4xl font-black font-serif text-slate-900 dark:text-white">
            {currentCat.name}
          </h1>
          {currentCat.description && (
            <p className="text-sm text-slate-500 mt-1">
              {currentCat.description}
            </p>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {categoryArticles.length} Stories
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          {categoryArticles.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
              No published stories in {currentCat.name} yet. Add articles from
              the Admin Panel!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {categoryArticles.map((art) => (
                <NewsCard key={art.id} article={art} />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <AdSlotRenderer slot={adSlots.sidebarTop} className="!my-0" />
          </div>
        </aside>
      </div>
    </PortalShell>
  );
}
