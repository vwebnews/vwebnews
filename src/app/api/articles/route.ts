import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isArticleLive, readDb, saveArticleRecord } from "@/lib/db";
import { generateId, slugify } from "@/lib/utils";
import { Article } from "@/types/news";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const q = (searchParams.get("q") || "").toLowerCase().trim();
  const includeAll = searchParams.get("all") === "true";

  const db = await readDb();
  const session = includeAll ? await getAdminSession() : { authenticated: false };

  let articles = [...db.articles];
  if (!session.authenticated) {
    articles = articles.filter(isArticleLive);
  } else if (status) {
    articles = articles.filter((a) => a.status === status);
  }

  if (category) {
    articles = articles.filter((a) => a.category === category);
  }
  if (q) {
    articles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  articles.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const db = await readDb();

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    let slug = slugify(String(body.slug || title));
    if (!slug) slug = `article-${Date.now()}`;
    if (db.articles.some((a) => a.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const now = new Date().toISOString();
    const scheduledAt = body.scheduledAt ? String(body.scheduledAt) : "";
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t: string) => t.trim()).filter(Boolean)
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const newArticle: Article = {
      id: generateId("art"),
      title,
      slug,
      category: String(body.category || "national"),
      subCategory: String(body.subCategory || ""),
      tags,
      excerpt: String(body.excerpt || ""),
      content: String(body.content || ""),
      featuredImage: String(body.featuredImage || ""),
      author: String(body.author || db.admin.name || "VWEB Desk"),
      isBreaking: Boolean(body.isBreaking),
      isFeatured: Boolean(body.isFeatured),
      status: body.status === "draft" ? "draft" : "published",
      views: 0,
      seoTitle: String(body.seoTitle || title),
      seoDescription: String(body.seoDescription || body.excerpt || ""),
      scheduledAt: scheduledAt || undefined,
      publishedAt: scheduledAt || body.publishedAt || now,
      updatedAt: now,
    };

    if (newArticle.isFeatured) {
      db.articles.forEach((a) => {
        a.isFeatured = false;
      });
    }

    const savedArticle = await saveArticleRecord(newArticle);
    return NextResponse.json({ article: savedArticle }, { status: 201 });
  } catch (error) {
    console.error("Article creation failed:", error);
    return NextResponse.json(
      { error: "Failed to create article" },
      { status: 500 }
    );
  }
}
