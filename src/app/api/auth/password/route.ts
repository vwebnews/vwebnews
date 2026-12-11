import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hashPassword, verifyPassword } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const newEmail = body.newEmail ? String(body.newEmail).trim() : undefined;
    const newName = body.newName ? String(body.newName).trim() : undefined;

    if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (!verifyPassword(currentPassword, db.admin.passwordHash, db.admin.salt)) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    if (newPassword) {
      const { hash, salt } = hashPassword(newPassword);
      db.admin.passwordHash = hash;
      db.admin.salt = salt;
    }
    if (newEmail) db.admin.email = newEmail;
    if (newName) db.admin.name = newName;

    await writeDb(db);
    return NextResponse.json({
      ok: true,
      admin: { email: db.admin.email, name: db.admin.name },
    });
  } catch (error) {
    console.error("Credential update failed:", error);
    return NextResponse.json({ error: "Failed to update credentials" }, { status: 400 });
  }
}
