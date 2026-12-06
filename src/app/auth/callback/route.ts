import { NextResponse } from "next/server";
import { userClient } from "@/lib/supabase/server";

/** Magic-link landing: exchanges the code for a session cookie, then returns home. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) await (await userClient()).auth.exchangeCodeForSession(code);
  return NextResponse.redirect(new URL("/", url.origin));
}
