import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
}

export function hasSupabaseServiceConfig(): boolean {
  return Boolean(
    getSupabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function hasSupabaseAuthConfig(): boolean {
  return Boolean(
    getSupabaseUrl() &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.SUPABASE_ANON_KEY)
  );
}

export function hasSupabaseConfig(): boolean {
  return hasSupabaseServiceConfig() && hasSupabaseAuthConfig();
}

export function createSupabaseServiceClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase server configuration is missing NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function createSupabaseAuthClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Supabase Auth configuration is missing NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function isSupabaseAdmin(user: User): boolean {
  if (user.app_metadata?.role === "admin") return true;
  const allowedEmails = (process.env.SUPABASE_ADMIN_EMAILS ||
    process.env.SUPABASE_ADMIN_EMAIL ||
    "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(
    user.email && allowedEmails.includes(user.email.trim().toLowerCase())
  );
}
