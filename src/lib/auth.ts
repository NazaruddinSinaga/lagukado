import "server-only";
import { supabaseEnabled } from "./supabase/config";
import { currentUser } from "./supabase/server";

export type SessionUser = { id: string; isAdmin: boolean };

/** Emails listed in ADMIN_EMAILS (comma-separated) skip the free-preview daily limit. */
function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && adminEmails().has(email.trim().toLowerCase());
}

/** Signed-in user. In local demo mode (no Supabase) everyone is "demo-user". */
export async function requireSessionUser(): Promise<SessionUser | null> {
  if (!supabaseEnabled) return { id: "demo-user", isAdmin: false };
  const user = await currentUser();
  return user ? { id: user.id, isAdmin: isAdminEmail(user.email) } : null;
}

/** Signed-in user id. In local demo mode (no Supabase) everyone is "demo-user". */
export async function requireUser(): Promise<string | null> {
  return (await requireSessionUser())?.id ?? null;
}
