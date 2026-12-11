import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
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
    return NextResponse.json({ ok: true, articlesCount: restored.articles.length });
  } catch {
    return NextResponse.json({ error: "Failed to restore backup" }, { status: 400 });
  }
}
