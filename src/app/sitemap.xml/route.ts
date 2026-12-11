import { NextRequest, NextResponse } from "next/server";
import {
  getAllCategories,
  getAllPolicies,
  getPublishedArticles,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin || "http://localhost:3000";
  const [articles, categories, policiesRecord] = await Promise.all([
    getPublishedArticles(),
    getAllCategories(),
    getAllPolicies(),
  ]);
  const policies = Object.values(policiesRecord);

  const urls = [
    `<url><loc>${origin}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${origin}/videos</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    ...categories.map(
      (c) =>
        `<url><loc>${origin}/category/${c.slug}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`
    ),
    ...articles.map(
      (a) =>
        `<url><loc>${origin}/article/${a.slug}</loc><lastmod>${new Date(
          a.updatedAt || a.publishedAt
        ).toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`
    ),
    ...policies.map(
      (p) =>
        `<url><loc>${origin}/policy/${p.slug}</loc><lastmod>${new Date(
          p.updatedAt
        ).toISOString()}</lastmod><changefreq>monthly</changefreq><priority>0.4</priority></url>`
    ),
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
