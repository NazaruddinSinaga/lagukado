import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/i18n";
import { supabaseEnabled, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/config";

/**
 * Picks the display language for a visitor who opened "/":
 * 1. the language they chose earlier with the ID/EN switch (cookie),
 * 2. Indonesian if their browser's main language is Indonesian,
 * 3. Indonesian if they are browsing from Indonesia (Vercel adds the country),
 * 4. otherwise English.
 */
function detectLang(request: NextRequest): Lang {
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  if (isLang(saved)) return saved;
  const first = (request.headers.get("accept-language") ?? "").split(",")[0].trim().toLowerCase();
  if (first.startsWith("id") || first.startsWith("in")) return "id";
  if (request.headers.get("x-vercel-ip-country") === "ID") return "id";
  return "en";
}

/** Sends "/" to "/id" or "/en", and keeps the Supabase auth session cookie fresh on each request. */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${detectLang(request)}`;
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });
  if (!supabaseEnabled) return response;
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|wav|mp3)$).*)"],
};
