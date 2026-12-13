import { NextRequest, NextResponse } from "next/server";
import {
  getAllCategories,
  getAllPolicies,
  getPublishedArticles,
} from "@/lib/db";
import { PUBLIC_POLICY_PAGES } from "@/lib/site-config";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function lastmod(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : `<lastmod>${date.toISOString()}</lastmod>`;
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const [articles, categories, policiesRecord] = await Promise.all([
    getPublishedArticles(),
    getAllCategories(),
    getAllPolicies(),
  ]);

  const urls = [
    `<url><loc>${escapeXml(origin)}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${escapeXml(origin)}/videos</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    ...PUBLIC_POLICY_PAGES.map(
      ({ slug }) =>
        `<url><loc>${escapeXml(origin)}/${encodeURIComponent(slug)}</loc><changefreq>monthly</changefreq><priority>0.4</priority></url>`
    ),
    ...categories.map(
      (c) =>
        `<url><loc>${escapeXml(origin)}/category/${encodeURIComponent(c.slug)}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`
    ),
    ...articles.map((article) => {
      const modified = lastmod(article.updatedAt || article.publishedAt);
      return `<url><loc>${escapeXml(origin)}/article/${encodeURIComponent(article.slug)}</loc>${modified}<changefreq>weekly</changefreq><priority>0.9</priority></url>`;
    }),
    ...(policiesRecord.terms
      ? [
          `<url><loc>${escapeXml(origin)}/policy/terms</loc>${lastmod(
            policiesRecord.terms.updatedAt
          )}<changefreq>monthly</changefreq><priority>0.4</priority></url>`,
        ]
      : []),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
