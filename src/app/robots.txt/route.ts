import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const settings = await getSiteSettings();
  const configuredRobots =
    settings.robotsTxt ||
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/";
  const content = `${configuredRobots
    .replace(/^\s*Sitemap:\s*.*$/gim, "")
    .trimEnd()}\n\nSitemap: ${req.nextUrl.origin}/sitemap.xml\n`;
  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
