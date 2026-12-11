import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSiteSettings();
  const content =
    settings.robotsTxt ||
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/";
  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
