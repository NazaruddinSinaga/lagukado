import "server-only";
import { supabaseEnabled } from "./supabase/config";
import { currentUserId } from "./supabase/server";

/** Signed-in user id. In local demo mode (no Supabase) everyone is "demo-user". */
export async function requireUser(): Promise<string | null> {
  if (!supabaseEnabled) return "demo-user";
  return currentUserId();
}
