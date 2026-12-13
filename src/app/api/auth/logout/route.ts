import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getRefreshCookieName,
  getSessionCookieName,
  getSessionCookieOptions,
} from "@/lib/auth";
import { createSupabaseAuthClient, hasSupabaseAuthConfig } from "@/lib/supabase";

export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(getSessionCookieName())?.value;
  const refreshToken = cookieStore.get(getRefreshCookieName())?.value;
  if (accessToken && refreshToken && hasSupabaseAuthConfig()) {
    try {
      const authClient = createSupabaseAuthClient();
      const { error: sessionError } = await authClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (!sessionError) {
        const { error } = await authClient.auth.signOut({ scope: "local" });
        if (error) console.error("Supabase logout failed:", error.message);
      }
    } catch (error) {
      console.error("Supabase logout failed:", error);
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(getSessionCookieName(), "", getSessionCookieOptions());
  res.cookies.set(getRefreshCookieName(), "", getSessionCookieOptions());
  return res;
}
