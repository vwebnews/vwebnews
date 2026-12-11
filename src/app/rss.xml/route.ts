import { NextRequest, NextResponse } from "next/server";
import { getPublishedArticles, getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin || "http://localhost:3000";
  const [settings, articles] = await Promise.all([
    getSiteSettings(),
    getPublishedArticles({ limit: 30 }),
  ]);

  const items = articles
    .map(
      (a) => `<item>
  <title>${escapeXml(a.title)}</title>
  <link>${origin}/article/${a.slug}</link>
  <guid>${origin}/article/${a.slug}</guid>
  <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
  <category>${escapeXml(a.category)}</category>
  <description>${escapeXml(a.excerpt || "")}</description>
</item>`
    )
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(settings.siteName)}</title>
  <link>${origin}/</link>
  <description>${escapeXml(settings.tagline)}</description>
  <language>en-in</language>
  ${items}
</channel>
</rss>`;

  return new NextResponse(rss, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
