import { fulfilPaidSong } from "@/lib/fulfil";
import { PRICES, songIdFromExternalId, validWebhookToken, type Currency } from "@/lib/payments";
import { store } from "@/lib/store";

export const maxDuration = 300;

/** Xendit invoice callback. Set this URL in Xendit Dashboard > Settings > Webhooks > Invoices paid. */
export async function POST(req: Request) {
  if (!validWebhookToken(req.headers.get("x-callback-token"))) {
    return new Response("Unauthorized", { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as
    | { id?: string; external_id?: string; status?: string; paid_amount?: number; amount?: number; currency?: string }
    | null;
  if (!body?.external_id) return new Response("Bad request", { status: 400 });

  const songId = songIdFromExternalId(body.external_id);
  if (!songId) return new Response("ignored"); // not ours
  if (body.status !== "PAID" && body.status !== "SETTLED") return new Response("ok");

  const song = await store.get(songId);
  if (!song) return new Response("unknown song", { status: 404 });
  if (song.invoiceId && body.id !== song.invoiceId) return new Response("invoice mismatch", { status: 409 });
  const price = PRICES[body.currency as Currency];
  if (!price || (body.paid_amount ?? body.amount ?? 0) < price) return new Response("amount mismatch", { status: 409 });

  await fulfilPaidSong(songId);
  return new Response("ok");
}
