import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteArticleRecord,
  isArticleLive,
  readDb,
  saveArticleRecord,
} from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await readDb();
  const article = db.articles.find((a) => a.id === id || a.slug === id);
  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  const session = await getAdminSession();
  if (!session.authenticated && !isArticleLive(article)) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  return NextResponse.json({ article });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const db = await readDb();
    const idx = db.articles.findIndex((a) => a.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const current = db.articles[idx];
    const nextSlug = body.slug ? slugify(String(body.slug)) : current.slug;

    if (body.isFeatured === true) {
      db.articles.forEach((a) => {
        a.isFeatured = false;
      });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t: string) => t.trim()).filter(Boolean)
      : typeof body.tags === "string"
        ? body.tags
            .split(",")
            .map((t: string) => t.trim())
            .filter(Boolean)
        : current.tags;

    const nextStatus =
      body.status === "draft"
        ? "draft"
        : body.status === "published"
          ? "published"
          : current.status;
    const now = new Date().toISOString();
    const nextScheduledAt =
      body.scheduledAt !== undefined
        ? body.scheduledAt
          ? String(body.scheduledAt)
          : undefined
        : current.scheduledAt;
    const nextPublishedAt =
      current.status === "draft" && nextStatus === "published"
        ? nextScheduledAt || now
        : current.publishedAt;

    db.articles[idx] = {
      ...current,
      ...body,
      id: current.id,
      slug: nextSlug || current.slug,
      status: nextStatus,
      tags,
      views: current.views,
      scheduledAt: nextScheduledAt,
      publishedAt: nextPublishedAt,
      updatedAt: now,
    };

    const savedArticle = await saveArticleRecord(db.articles[idx]);
    return NextResponse.json({ article: savedArticle });
  } catch (error) {
    console.error("Article update failed:", error);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = await readDb();
  if (!db.articles.some((article) => article.id === id)) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  await deleteArticleRecord(id);
  return NextResponse.json({ ok: true });
}
