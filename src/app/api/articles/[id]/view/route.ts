import { NextRequest, NextResponse } from "next/server";
import { incrementArticleViews } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const views = await incrementArticleViews(id);
  return NextResponse.json({ views });
}
