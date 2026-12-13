import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, storeSupabaseSession } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase";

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

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required" },
        { status: 400 }
      );
    }
    if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const authClient = createSupabaseAuthClient();
    const { data: authData, error: authError } =
      await authClient.auth.signInWithPassword({
        email: session.email || "",
        password: currentPassword,
      });
    if (authError || !authData.user || !authData.session) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }
    await storeSupabaseSession(authData.session);

    const attributes: {
      password?: string;
      email?: string;
      data?: { full_name: string };
    } = {};
    if (newPassword) attributes.password = newPassword;
    if (newEmail) attributes.email = newEmail;
    if (newName) attributes.data = { full_name: newName };

    if (Object.keys(attributes).length === 0) {
      return NextResponse.json({ error: "No account changes provided" }, { status: 400 });
    }
    const { data, error } = await authClient.auth.updateUser(attributes);
    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Failed to update account" },
        { status: 400 }
      );
    }
    const { data: updatedSession } = await authClient.auth.getSession();
    if (updatedSession.session) {
      await storeSupabaseSession(updatedSession.session);
    }
    return NextResponse.json({
      ok: true,
      admin: {
        email: data.user.email || session.email,
        name: String(data.user.user_metadata?.full_name || "").trim() || data.user.email,
      },
    });
  } catch (error) {
    console.error("Credential update failed:", error);
    return NextResponse.json({ error: "Failed to update credentials" }, { status: 400 });
  }
}
