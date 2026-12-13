import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalShell } from "@/components/PortalShell";
import {
  getAdSlots,
  getNavCategories,
  getPolicyPage,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/db";
import { PUBLIC_POLICY_PAGES } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const isPublicPolicy = PUBLIC_POLICY_PAGES.some((item) => item.slug === slug);
  if (!isPublicPolicy) return {};
  const page = await getPolicyPage(slug);
  if (!page) return {};

  const description = `${page.title} and information about VWEB NEWS, an independent digital news portal.`;
  return {
    title: `${page.title} | VWEB NEWS`,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "website",
      title: `${page.title} | VWEB NEWS`,
      description,
      url: `/${slug}`,
      siteName: "VWEB NEWS",
    },
    twitter: {
      card: "summary",
      title: `${page.title} | VWEB NEWS`,
      description,
    },
  };
}

export default async function PublicPolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isPublicPolicy = PUBLIC_POLICY_PAGES.some((item) => item.slug === slug);
  if (!isPublicPolicy) notFound();
  const page = await getPolicyPage(slug);
  if (!page) notFound();

  const [settings, categories, articles, adSlots] = await Promise.all([
    getSiteSettings(),
    getNavCategories(),
    getPublishedArticles(),
    getAdSlots(),
  ]);
  const breakingNews = articles.filter((article) => article.isBreaking);

  return (
    <PortalShell
      settings={settings}
      categories={categories}
      breakingNews={breakingNews.length > 0 ? breakingNews : articles.slice(0, 4)}
      adSlots={adSlots}
    >
      <article className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm">
        <header className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            VWEB NEWS • Reader Information
          </span>
          <h1 className="text-3xl sm:text-4xl font-black font-serif text-slate-900 dark:text-white mt-1">
            {page.title}
          </h1>
        </header>
        <div
          className="article-prose"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </article>
    </PortalShell>
  );
}
