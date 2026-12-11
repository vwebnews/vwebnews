import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { generateId, slugify } from "@/lib/utils";
import { Category } from "@/types/news";

export async function GET() {
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.order - b.order);
  return NextResponse.json({ categories });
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
    let slug = slugify(String(body.slug || name));
    if (db.categories.some((c) => c.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-3)}`;
    }
    const category: Category = {
      id: generateId("cat"),
      name,
      slug,
      description: String(body.description || ""),
      order: Number(body.order ?? db.categories.length + 1),
      showInNav: body.showInNav !== false,
    };
    db.categories.push(category);
    await writeDb(db);
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add category" }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!Array.isArray(body.categories)) {
      return NextResponse.json({ error: "Invalid categories array" }, { status: 400 });
    }
    const db = await readDb();
    db.categories = body.categories;
    await writeDb(db);
    return NextResponse.json({ categories: db.categories });
  } catch {
    return NextResponse.json({ error: "Failed to update categories" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Category id required" }, { status: 400 });
  }
  const db = await readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
