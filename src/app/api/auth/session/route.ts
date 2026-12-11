import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  const db = await readDb();
  return NextResponse.json({
    authenticated: true,
    admin: { email: db.admin.email, name: db.admin.name },
  });
}
