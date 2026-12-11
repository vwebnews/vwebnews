import React from "react";
import { Search } from "lucide-react";
import {
  getAdSlots,
  getNavCategories,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [settings, categories, allPublished, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getAdSlots(),
  ]);
  const results = q ? await getPublishedArticles({ query: q }) : allPublished;
  const breakingNews = allPublished.filter((a) => a.isBreaking);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : allPublished.slice(0, 4)}
      adSlots={adSlots}
    >
      <div className="mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-black font-serif flex items-center gap-2.5">
          <Search className="w-6 h-6 text-red-600" />
          {q ? `Search Results for "${q}"` : "All News Archive"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Found {results.length} matching article{results.length === 1 ? "" : "s"}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No articles matched &ldquo;{q}&rdquo;. Try another keyword.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {results.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </PortalShell>
  );
}
