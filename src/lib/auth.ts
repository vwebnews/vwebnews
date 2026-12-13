import { cookies } from "next/headers";
import type { Session, User } from "@supabase/supabase-js";
import {
  createSupabaseAuthClient,
  hasSupabaseConfig,
  isSupabaseAdmin,
} from "@/lib/supabase";

const ACCESS_COOKIE_NAME = "vweb_admin_session";
const REFRESH_COOKIE_NAME = "vweb_admin_refresh";

export interface AdminSession {
  authenticated: boolean;
  email?: string;
  name?: string;
  user?: User;
  session?: Session;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function storeSupabaseSession(session: Session): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    ACCESS_COOKIE_NAME,
    session.access_token,
    cookieOptions(session.expires_in || 3600)
  );
  cookieStore.set(
    REFRESH_COOKIE_NAME,
    session.refresh_token,
    cookieOptions(60 * 60 * 24 * 30)
  );
}

export async function getSupabaseAdminSession(): Promise<AdminSession> {
  if (!hasSupabaseConfig()) return { authenticated: false };
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (!accessToken) return { authenticated: false };

  const authClient = createSupabaseAuthClient();
  let { data, error } = await authClient.auth.getUser(accessToken);

  if (error && refreshToken) {
    const refreshed = await authClient.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!refreshed.error && refreshed.data.session) {
      await storeSupabaseSession(refreshed.data.session);
      data = { user: refreshed.data.user };
      error = null;
    }
  }

  if (error || !data.user || !isSupabaseAdmin(data.user)) {
    return { authenticated: false };
  }

  return {
    authenticated: true,
    email: data.user.email || "",
    name:
      String(data.user.user_metadata?.full_name || "").trim() ||
      data.user.email ||
      "VWEB Admin",
    user: data.user,
  };
}

export async function getAdminSession(): Promise<AdminSession> {
  return getSupabaseAdminSession();
}

export function getSessionCookieName(): string {
  return ACCESS_COOKIE_NAME;
}

export function getRefreshCookieName(): string {
  return REFRESH_COOKIE_NAME;
}

export function getSessionCookieOptions() {
  return cookieOptions(0);
}
