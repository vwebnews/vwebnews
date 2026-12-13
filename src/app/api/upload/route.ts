import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createSupabaseServiceClient,
  hasSupabaseServiceConfig,
} from "@/lib/supabase";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasSupabaseServiceConfig()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured on the server." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request" }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ]);
  if (!allowedTypes.has(file.type)) {
    return NextResponse.json(
      { error: "Upload a JPEG, PNG, WebP, or AVIF image." },
      { status: 415 }
    );
  }
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Images must be smaller than 10 MB." },
      { status: 413 }
    );
  }

  try {
    const path = `${randomUUID()}.${file.type.split("/")[1]}`;
    const supabase = createSupabaseServiceClient();
    const { error } = await supabase.storage
      .from("news-images")
      .upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
    if (error) {
      console.error("Supabase image upload failed:", error.message);
      return NextResponse.json({ error: "Image upload failed" }, { status: 502 });
    }

    const { data } = supabase.storage.from("news-images").getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, filename: path });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
