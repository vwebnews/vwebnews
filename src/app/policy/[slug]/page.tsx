import React from "react";
import { notFound } from "next/navigation";
import {
  getAdSlots,
  getNavCategories,
  getPolicyPage,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/db";
import { PortalShell } from "@/components/PortalShell";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PolicyPageRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = await getPolicyPage(slug);
  if (!policy) {
    notFound();
  }

  const [settings, categories, articles, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getAdSlots(),
  ]);
  const breakingNews = articles.filter((a) => a.isBreaking);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : articles.slice(0, 4)}
      adSlots={adSlots}
    >
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            VWEB NEWS • Official Policy
          </span>
          <h1 className="text-3xl sm:text-4xl font-black font-serif text-slate-900 dark:text-white mt-1">
            {policy.title}
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Last updated: {formatDate(policy.updatedAt)}
          </p>
        </div>

        <div
          className="article-prose"
          dangerouslySetInnerHTML={{ __html: policy.content }}
        />
      </div>
    </PortalShell>
  );
}
