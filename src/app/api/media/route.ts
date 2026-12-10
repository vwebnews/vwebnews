import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAdminSession } from "@/lib/auth";

export interface MediaAsset {
  name: string;
  url: string;
  folder: "uploads" | "images";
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

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const target = path.join(uploadsDir, filename);
  if (!target.startsWith(uploadsDir) || !fs.existsSync(target)) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  fs.unlinkSync(target);
  return NextResponse.json({ ok: true });
}
