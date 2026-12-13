import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAdminSession } from "@/lib/auth";
import {
  createSupabaseServiceClient,
  hasSupabaseServiceConfig,
} from "@/lib/supabase";

export interface MediaAsset {
  name: string;
  url: string;
  folder: "uploads" | "images" | "storage";
  sizeBytes: number;
  updatedAt: string;
  deletable: boolean;
}

function scanFolder(
  dirPath: string,
  folder: "uploads" | "images",
  deletable: boolean
): MediaAsset[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath);
  const assets: MediaAsset[] = [];
  for (const name of entries) {
    if (name === ".gitkeep") continue;
    const full = path.join(dirPath, name);
    const stat = fs.statSync(full);
    if (stat.isFile()) {
      assets.push({
        name,
        url: `/${folder}/${name}`,
        folder,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
        deletable,
      });
    }
  }
  return assets;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const imagesDir = path.join(process.cwd(), "public", "images");
  if (hasSupabaseServiceConfig()) {
    const { data: storageFiles, error } = await createSupabaseServiceClient()
      .storage.from("news-images")
      .list("", { limit: 500, sortBy: { column: "created_at", order: "desc" } });
    if (error) {
      console.error("Supabase media listing failed:", error.message);
      return NextResponse.json({ error: "Could not load media library" }, { status: 502 });
    }
    const storedAssets: MediaAsset[] = (storageFiles || []).map((file) => {
      const { data } = createSupabaseServiceClient()
        .storage.from("news-images")
        .getPublicUrl(file.name);
      return {
        name: file.name,
        url: data.publicUrl,
        folder: "storage",
        sizeBytes: Number(file.metadata?.size || 0),
        updatedAt: file.updated_at || file.created_at || new Date().toISOString(),
        deletable: true,
      };
    });
    const files = [
      ...storedAssets,
      ...scanFolder(imagesDir, "images", false),
    ].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return NextResponse.json({ files });
  }

  const files = [
    ...scanFolder(uploadsDir, "uploads", true),
    ...scanFolder(imagesDir, "images", false),
  ].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return NextResponse.json({ files });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const filename = path.basename(searchParams.get("name") || "");
  if (!filename) {
    return NextResponse.json({ error: "Filename required" }, { status: 400 });
  }

  if (hasSupabaseServiceConfig()) {
    if (filename !== searchParams.get("name")) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }
    const { error } = await createSupabaseServiceClient()
      .storage.from("news-images")
      .remove([filename]);
    if (error) {
      console.error("Supabase media deletion failed:", error.message);
      return NextResponse.json({ error: "Could not delete media file" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const target = path.join(uploadsDir, filename);
  if (!target.startsWith(uploadsDir) || !fs.existsSync(target)) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  fs.unlinkSync(target);
  return NextResponse.json({ ok: true });
}
