import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { generateId } from "@/lib/utils";
import { CommentItem } from "@/types/news";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const articleId = searchParams.get("articleId");
  const all = searchParams.get("all") === "true";

  const db = await readDb();
  if (all) {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ comments: db.comments });
  }

  const comments = db.comments.filter(
    (c) => (!articleId || c.articleId === articleId) && c.status === "approved"
  );
  return NextResponse.json({ comments });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const articleId = String(body.articleId || "").trim();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const content = String(body.content || "").trim();

    if (!articleId || !name || !content) {
      return NextResponse.json(
        { error: "Name and comment content are required" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const status =
      db.settings.commentModerationMode === "manual" ? "pending" : "approved";

    const comment: CommentItem = {
      id: generateId("cmt"),
      articleId,
      name: name.slice(0, 80),
      email: email.slice(0, 120),
      content: content.slice(0, 1500),
      status,
      createdAt: new Date().toISOString(),
    };

    db.comments.unshift(comment);
    await writeDb(db);
    return NextResponse.json({ comment, moderation: status }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to post comment" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status === "pending" ? "pending" : "approved";
    const db = await readDb();
    const cmt = db.comments.find((c) => c.id === id);
    if (!cmt) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }
    cmt.status = status;
    await writeDb(db);
    return NextResponse.json({ comment: cmt });
  } catch {
    return NextResponse.json({ error: "Failed to update comment" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = await readDb();
  db.comments = db.comments.filter((c) => c.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
