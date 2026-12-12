import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readDb();
  return NextResponse.json({
    articles: [...db.articles].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    ),
    videos: [...db.videos].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    ),
    categories: [...db.categories].sort((a, b) => a.order - b.order),
    comments: db.comments,
    authors: db.authors,
    subscribers: db.subscribers,
    settings: db.settings,
    adSlots: db.adSlots,
    policies: db.policies,
  });
}
