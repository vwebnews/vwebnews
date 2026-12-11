import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { generateId } from "@/lib/utils";
import { AuthorProfile } from "@/types/news";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ authors: db.authors });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const db = await readDb();
    const author: AuthorProfile = {
      id: generateId("auth"),
      name,
      role: String(body.role || "Staff Reporter"),
      bio: String(body.bio || ""),
      avatarUrl: String(body.avatarUrl || ""),
      email: String(body.email || ""),
      twitter: String(body.twitter || ""),
    };
    db.authors.unshift(author);
    await writeDb(db);
    return NextResponse.json({ author }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add author" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const db = await readDb();
    const idx = db.authors.findIndex((a) => a.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }
    db.authors[idx] = { ...db.authors[idx], ...body, id: db.authors[idx].id };
    await writeDb(db);
    return NextResponse.json({ author: db.authors[idx] });
  } catch {
    return NextResponse.json({ error: "Failed to update author" }, { status: 400 });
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
  db.authors = db.authors.filter((a) => a.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
