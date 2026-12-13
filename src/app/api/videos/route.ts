import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, saveVideoRecord } from "@/lib/db";
import {
  detectVideoType,
  generateId,
  getYouTubeThumbnail,
  slugify,
} from "@/lib/utils";
import { VideoItem } from "@/types/news";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "true";
  const category = searchParams.get("category") || "";
  const session = includeAll ? await getAdminSession() : { authenticated: false };

  const db = await readDb();
  let videos = [...db.videos];
  if (!session.authenticated) {
    videos = videos.filter((v) => v.status === "published");
  }
  if (category) {
    videos = videos.filter((v) => v.category === category);
  }
  videos.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return NextResponse.json({ videos });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const videoUrl = String(body.videoUrl || "").trim();
    if (!title || !videoUrl) {
      return NextResponse.json(
        { error: "Title and Video URL are required" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const videoType = detectVideoType(videoUrl);
    const autoThumb =
      videoType === "youtube"
        ? getYouTubeThumbnail(videoUrl)
        : "/images/cover-national.svg";

    let slug = slugify(String(body.slug || title));
    if (!slug) slug = `video-${Date.now()}`;
    if (db.videos.some((v) => v.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const newVideo: VideoItem = {
      id: generateId("vid"),
      title,
      slug,
      videoUrl,
      videoType,
      thumbnailUrl: String(body.thumbnailUrl || autoThumb || "/images/cover-national.svg"),
      category: String(body.category || "national"),
      description: String(body.description || ""),
      isFeatured: Boolean(body.isFeatured),
      status: body.status === "draft" ? "draft" : "published",
      views: 0,
      publishedAt: new Date().toISOString(),
    };

    if (newVideo.isFeatured) {
      db.videos.forEach((v) => {
        v.isFeatured = false;
      });
    }

    const savedVideo = await saveVideoRecord(newVideo);
    return NextResponse.json({ video: savedVideo }, { status: 201 });
  } catch (error) {
    console.error("Video creation failed:", error);
    return NextResponse.json({ error: "Failed to add video" }, { status: 500 });
  }
}
