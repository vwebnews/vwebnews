import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteArticleRecords,
  deleteCategoryRecord,
  deleteVideoRecord,
  readDb,
  saveAdSlots,
  saveArticleCollection,
  saveCategories,
  saveVideoCollection,
  writeDb,
} from "@/lib/db";
import { DatabaseSchema } from "@/types/news";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDb();
  const safeBackup = { ...db, admin: undefined };
  return new NextResponse(JSON.stringify(safeBackup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="vweb-news-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<DatabaseSchema>;
    if (!Array.isArray(body.articles) || !Array.isArray(body.categories)) {
      return NextResponse.json(
        { error: "Invalid backup JSON structure" },
        { status: 400 }
      );
    }

    const currentDb = await readDb();
    const restored: DatabaseSchema = {
      ...currentDb,
      settings: body.settings ? { ...currentDb.settings, ...body.settings } : currentDb.settings,
      categories: body.categories,
      articles: body.articles,
      videos: Array.isArray(body.videos) ? body.videos : currentDb.videos,
      comments: Array.isArray(body.comments) ? body.comments : currentDb.comments,
      subscribers: Array.isArray(body.subscribers) ? body.subscribers : currentDb.subscribers,
      authors: Array.isArray(body.authors) ? body.authors : currentDb.authors,
      adSlots: body.adSlots || currentDb.adSlots,
      policies: body.policies || currentDb.policies,
      admin: currentDb.admin, // Preserve current admin password hash
    };
    await writeDb(restored);
    await saveCategories(restored.categories);
    await saveArticleCollection(restored.articles);
    await saveVideoCollection(restored.videos);
    await saveAdSlots(restored.adSlots);
    await deleteArticleRecords(
      currentDb.articles
        .filter((article) => !restored.articles.some((item) => item.id === article.id))
        .map((article) => article.id)
    );
    for (const video of currentDb.videos) {
      if (!restored.videos.some((item) => item.id === video.id)) {
        await deleteVideoRecord(video.id);
      }
    }
    for (const category of currentDb.categories) {
      if (!restored.categories.some((item) => item.id === category.id)) {
        await deleteCategoryRecord(category.id);
      }
    }
    return NextResponse.json({ ok: true, articlesCount: restored.articles.length });
  } catch {
    return NextResponse.json({ error: "Failed to restore backup" }, { status: 400 });
  }
}
