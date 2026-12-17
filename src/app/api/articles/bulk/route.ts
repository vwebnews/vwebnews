import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteArticleRecords,
  readDb,
  saveArticleCollection,
  saveArticleRecord,
} from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || "");
    const ids = Array.isArray(body.ids) ? (body.ids as string[]) : [];
    const db = await readDb();

    if (action === "duplicate" && body.id) {
      const source = db.articles.find((a) => a.id === body.id);
      if (!source) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 });
      }
      const now = new Date().toISOString();
      const copy = {
        ...source,
        id: generateId("art"),
        title: `${source.title} (Copy)`,
        slug: `${source.slug}-copy-${Date.now().toString().slice(-4)}`,
        status: "draft" as const,
        isFeatured: false,
        views: 0,
        publishedAt: now,
        updatedAt: now,
      };
      const saved = await saveArticleRecord(copy);
      return NextResponse.json({ article: saved });
    }

    if (ids.length === 0) {
      return NextResponse.json({ error: "No articles selected" }, { status: 400 });
    }

    const idSet = new Set(ids);
    const now = new Date().toISOString();

    if (action === "delete") {
      db.articles = db.articles.filter((a) => !idSet.has(a.id));
    } else if (action === "publish") {
      db.articles.forEach((a) => {
        if (idSet.has(a.id)) {
          if (a.status === "draft") {
            a.publishedAt = a.scheduledAt || now;
          }
          a.status = "published";
          a.updatedAt = now;
        }
      });
    } else if (action === "draft") {
      db.articles.forEach((a) => {
        if (idSet.has(a.id)) {
          a.status = "draft";
          a.updatedAt = now;
        }
      });
    } else if (action === "breaking_on") {
      db.articles.forEach((a) => {
        if (idSet.has(a.id)) {
          a.isBreaking = true;
          a.updatedAt = now;
        }
      });
    } else if (action === "breaking_off") {
      db.articles.forEach((a) => {
        if (idSet.has(a.id)) {
          a.isBreaking = false;
          a.updatedAt = now;
        }
      });
    } else {
      return NextResponse.json({ error: "Unknown bulk action" }, { status: 400 });
    }

    if (action === "delete") {
      await deleteArticleRecords(ids);
    } else {
      await saveArticleCollection(db.articles.filter((article) => idSet.has(article.id)));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Article bulk operation failed:", error);
    return NextResponse.json({ error: "Bulk operation failed" }, { status: 500 });
  }
}
