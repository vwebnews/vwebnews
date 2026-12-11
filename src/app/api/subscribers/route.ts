import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format");
  const db = await readDb();

  if (format === "csv") {
    const rows = [
      "id,email,subscribedAt",
      ...db.subscribers.map(
        (s) =>
          `"${s.id}","${s.email.replace(/"/g, '""')}","${s.subscribedAt}"`
      ),
    ];
    return new NextResponse(rows.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="vweb-subscribers.csv"',
      },
    });
  }

  return NextResponse.json({ subscribers: db.subscribers });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const existing = db.subscribers.find((s) => s.email === email);
    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        subscriber: existing,
      });
    }

    const subscriber = {
      id: generateId("sub"),
      email,
      subscribedAt: new Date().toISOString(),
    };
    db.subscribers.unshift(subscriber);
    await writeDb(db);
    return NextResponse.json({ ok: true, subscriber }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 400 });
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
  db.subscribers = db.subscribers.filter((s) => s.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
