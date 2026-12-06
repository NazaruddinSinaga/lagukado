import { requireSessionUser } from "@/lib/auth";
import { fulfilPaidSong } from "@/lib/fulfil";
import { isLang } from "@/lib/i18n";
import { createCheckout, paymentsEnabled, type Currency } from "@/lib/payments";
import { store } from "@/lib/store";
import { supabaseEnabled } from "@/lib/supabase/config";
import { userClient } from "@/lib/supabase/server";

export const maxDuration = 300;

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireSessionUser();
  if (!user) return Response.json({ error: "login_required" }, { status: 401 });
  const userId = user.id;
  const song = await store.get(id);
  if (!song || song.userId !== userId) return Response.json({ error: "not_found" }, { status: 404 });
  if (song.paid) return Response.json({ paid: true });

  // Owners/admins (ADMIN_EMAILS) unlock their own songs for free, to test the full flow.
  if (user.isAdmin) {
    await fulfilPaidSong(id);
    return Response.json({ paid: true, admin: true });
  }

  if (!paymentsEnabled) {
    // Local demo only: pretend the payment succeeded. Never allowed once real users sign in.
    if (supabaseEnabled) return Response.json({ error: "payments_not_configured" }, { status: 503 });
    await fulfilPaidSong(id);
    return Response.json({ paid: true, demo: true });
  }

  const body = (await req.json().catch(() => ({}))) as { currency?: string; lang?: string };
  const currency: Currency = body.currency === "USD" ? "USD" : "IDR";
  const lang = isLang(body.lang) ? body.lang : "id";
  const email = supabaseEnabled ? (await (await userClient()).auth.getUser()).data.user?.email : undefined;
  const origin = new URL(req.url).origin;
  try {
    const inv = await createCheckout({
      songId: id, currency, email, lang,
      description: `LaguKado: ${song.request.recipient}`,
      returnUrl: `${origin}/${lang}?song=${id}`,
    });
    await store.update(id, { invoiceId: inv.id });
    return Response.json({ url: inv.url });
  } catch (e) {
    console.error("checkout failed", e);
    return Response.json({ error: "payment_error" }, { status: 502 });
  }
}
