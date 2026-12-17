import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, saveAdSlots, writeDb } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    settings: db.settings,
    adSlots: db.adSlots,
    policies: db.policies,
    categories: [...db.categories].sort((a, b) => a.order - b.order),
  });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const db = await readDb();

    if (body.settings) {
      db.settings = {
        ...db.settings,
        ...body.settings,
        socialLinks: {
          ...db.settings.socialLinks,
          ...(body.settings.socialLinks || {}),
        },
      };
    }
    if (body.adSlots) {
      db.adSlots = { ...db.adSlots, ...body.adSlots };
      await saveAdSlots(db.adSlots);
    }
    if (body.policies) {
      for (const [slug, policy] of Object.entries(body.policies)) {
        const p = policy as { title?: string; content?: string };
        if (db.policies[slug]) {
          db.policies[slug] = {
            ...db.policies[slug],
            title: p.title ?? db.policies[slug].title,
            content: p.content ?? db.policies[slug].content,
            updatedAt: new Date().toISOString(),
          };
        }
      }
    }

    await writeDb(db);
    return NextResponse.json({
      ok: true,
      settings: db.settings,
      adSlots: db.adSlots,
      policies: db.policies,
    });
  } catch (error) {
    console.error("Settings update failed:", error);
    return NextResponse.json(
      {
        error: "Failed to save settings",
        detail: error instanceof Error ? error.message : "Unknown database error",
      },
      { status: 400 }
    );
  }
}
