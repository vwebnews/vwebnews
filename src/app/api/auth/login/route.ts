import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieName,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const db = await readDb();
    if (
      email !== db.admin.email.toLowerCase() ||
      !verifyPassword(password, db.admin.passwordHash, db.admin.salt)
    ) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = createSessionToken(db.admin.email);
    const res = NextResponse.json({
      ok: true,
      admin: { email: db.admin.email, name: db.admin.name },
    });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 400 });
  }
}
