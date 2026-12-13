import { NextRequest, NextResponse } from "next/server";
import { storeSupabaseSession } from "@/lib/auth";
import {
  createSupabaseAuthClient,
  hasSupabaseConfig,
  isSupabaseAdmin,
} from "@/lib/supabase";

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid login request" }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase Auth and database environment variables are required." },
      { status: 503 }
    );
  }

  try {
    const authClient = createSupabaseAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user || !data.session) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }
    if (!isSupabaseAdmin(data.user)) {
      await authClient.auth.signOut({ scope: "local" });
      return NextResponse.json(
        { error: "This account is not authorized for the newsroom." },
        { status: 403 }
      );
    }

    await storeSupabaseSession(data.session);
    return NextResponse.json({
      ok: true,
      admin: {
        email: data.user.email || email,
        name:
          String(data.user.user_metadata?.full_name || "").trim() ||
          data.user.email ||
          "VWEB Admin",
      },
    });
  } catch (error) {
    console.error("Supabase admin login failed:", error);
    return NextResponse.json(
      { error: "Supabase Auth is not configured correctly." },
      { status: 503 }
    );
  }
}
