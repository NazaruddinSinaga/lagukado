export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
/** True when Supabase env vars are set; otherwise the app runs in local demo mode without login. */
export const supabaseEnabled = Boolean(supabaseUrl && supabasePublishableKey);
