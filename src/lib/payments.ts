import "server-only";
import { timingSafeEqual } from "node:crypto";

export type Currency = "IDR" | "USD";

/** Price of one full song per currency. USD needs to be enabled on the Xendit account. */
export const PRICES: Record<Currency, number> = {
  IDR: Number(process.env.SONG_PRICE_IDR ?? 40000),
  USD: Number(process.env.SONG_PRICE_USD ?? 2.5),
};

export const paymentsEnabled = Boolean(process.env.XENDIT_SECRET_KEY);

/** Creates a Xendit invoice (hosted checkout: QRIS, e-wallets, VA, cards). */
export async function createInvoice(input: {
  songId: string; currency: Currency; email?: string; description: string; returnUrl: string;
}): Promise<{ id: string; url: string }> {
  const auth = Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString("base64");
  const res = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      external_id: `song-${input.songId}`,
      amount: PRICES[input.currency],
      currency: input.currency,
      description: input.description,
      success_redirect_url: input.returnUrl,
      failure_redirect_url: input.returnUrl,
      ...(input.email && { customer: { email: input.email } }),
    }),
  });
  if (!res.ok) throw new Error(`Xendit ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { id: string; invoice_url: string };
  return { id: data.id, url: data.invoice_url };
}

/** Checks the x-callback-token header against the token from the Xendit dashboard. */
export function validWebhookToken(header: string | null) {
  const expected = process.env.XENDIT_WEBHOOK_TOKEN ?? "";
  if (!header || !expected) return false;
  const a = Buffer.from(header), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const songIdFromExternalId = (ext: string) => (ext.startsWith("song-") ? ext.slice(5) : null);
