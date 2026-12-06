import { NextResponse } from "next/server";
import { isLang } from "@/lib/i18n";
import { userClient } from "@/lib/supabase/server";

/** Magic-link landing: exchanges the code for a session cookie, then returns home in the same language. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) await (await userClient()).auth.exchangeCodeForSession(code);
  const lang = url.searchParams.get("lang");
  return NextResponse.redirect(new URL(isLang(lang) ? `/${lang}` : "/", url.origin));
}
