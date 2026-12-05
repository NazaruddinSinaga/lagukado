import { fulfilPaidSong } from "@/lib/fulfil";
import { PRICES, midtransOrderPaid, songIdFromOrderId, validMidtransSignature } from "@/lib/payments";
import { store } from "@/lib/store";

export const maxDuration = 300;

/** Midtrans payment notification. Set this URL in Midtrans Dashboard > Settings > Payment > Notification URL. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as
    | { order_id?: string; status_code?: string; gross_amount?: string; signature_key?: string }
    | null;
  if (!body || !validMidtransSignature(body)) return new Response("Unauthorized", { status: 401 });

  const songId = songIdFromOrderId(body.order_id!);
  if (!songId) return new Response("ignored"); // not ours (e.g. dashboard test)

  const { paid, amount } = await midtransOrderPaid(body.order_id!);
  if (!paid) return new Response("ok");
  if (amount < PRICES.IDR) return new Response("amount mismatch", { status: 409 });

  const song = await store.get(songId);
  if (!song) return new Response("ok"); // unknown song: acknowledge so Midtrans stops retrying
  await fulfilPaidSong(songId);
  return new Response("ok");
}
