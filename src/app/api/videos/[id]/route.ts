import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { detectVideoType, getYouTubeThumbnail } from "@/lib/utils";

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
    const idx = db.videos.findIndex((v) => v.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    if (body.isFeatured === true) {
      db.videos.forEach((v) => {
        v.isFeatured = false;
      });
    }

    const current = db.videos[idx];
    const videoUrl = body.videoUrl ? String(body.videoUrl) : current.videoUrl;
    const videoType = detectVideoType(videoUrl);
    const thumbnailUrl =
      body.thumbnailUrl ||
      (videoType === "youtube" && body.videoUrl
        ? getYouTubeThumbnail(videoUrl)
        : current.thumbnailUrl);

    db.videos[idx] = {
      ...current,
      ...body,
      id: current.id,
      videoUrl,
      videoType,
      thumbnailUrl,
    };

    await writeDb(db);
    return NextResponse.json({ video: db.videos[idx] });
  } catch {
    return NextResponse.json({ error: "Failed to update video" }, { status: 400 });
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
  const prevLen = db.videos.length;
  db.videos = db.videos.filter((v) => v.id !== id);
  if (db.videos.length === prevLen) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
