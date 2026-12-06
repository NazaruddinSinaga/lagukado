import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export type Currency = "IDR" | "USD";

/** Price of one full song per currency. Midtrans charges IDR only. */
export const PRICES: Record<Currency, number> = {
  IDR: Number(process.env.SONG_PRICE_IDR ?? 40000),
  USD: Number(process.env.SONG_PRICE_USD ?? 2.5),
};

/** Midtrans is used when its server key is set; Xendit is kept as an alternative. */
export const paymentProvider: "midtrans" | "xendit" | null = process.env.MIDTRANS_SERVER_KEY
  ? "midtrans"
  : process.env.XENDIT_SECRET_KEY
    ? "xendit"
    : null;
export const paymentsEnabled = paymentProvider !== null;

export type Checkout = { id: string; url: string };
type CheckoutInput = { songId: string; currency: Currency; email?: string; description: string; returnUrl: string; lang?: "id" | "en" };

export function createCheckout(input: CheckoutInput): Promise<Checkout> {
  return paymentProvider === "midtrans" ? createMidtransPayment(input) : createInvoice(input);
}

// ---------- Midtrans (Snap, hosted payment page) ----------

const midtransProduction = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const midtransAuth = () => `Basic ${Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString("base64")}`;

/** order_id = "song-<uuid>-<suffix>" (max 50 chars), unique per attempt so the buyer can retry. */
export const songIdFromOrderId = (orderId: string) => /^song-([0-9a-f-]{36})(-|$)/.exec(orderId)?.[1] ?? null;

async function createMidtransPayment(input: CheckoutInput): Promise<Checkout> {
  const orderId = `song-${input.songId}-${Date.now().toString(36)}`.slice(0, 50);
  const host = midtransProduction() ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com";
  const res = await fetch(`${host}/snap/v1/transactions`, {
    method: "POST",
    headers: { Authorization: midtransAuth(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      transaction_details: { order_id: orderId, gross_amount: PRICES.IDR },
      item_details: [{ id: "full-song", price: PRICES.IDR, quantity: 1, name: input.description.slice(0, 50) }],
      ...(input.email && { customer_details: { email: input.email } }),
      callbacks: { finish: input.returnUrl },
    }),
  });
  if (!res.ok) throw new Error(`Midtrans ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { redirect_url: string };
  // Snap's hosted page accepts ?language=en|id (Midtrans "Snap.js options" in redirect mode).
  const url = new URL(data.redirect_url);
  url.searchParams.set("language", input.lang ?? "id");
  return { id: orderId, url: url.toString() };
}

/** Checks the signature_key Midtrans puts in every notification. */
export function validMidtransSignature(n: { order_id?: string; status_code?: string; gross_amount?: string; signature_key?: string }) {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key || !n.order_id || !n.status_code || !n.gross_amount || !n.signature_key) return false;
  const expected = createHash("sha512").update(n.order_id + n.status_code + n.gross_amount + key).digest("hex");
  const a = Buffer.from(n.signature_key), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Asks Midtrans directly whether an order is paid (never trust the notification body alone). */
export async function midtransOrderPaid(orderId: string): Promise<{ paid: boolean; amount: number }> {
  const host = midtransProduction() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";
  const res = await fetch(`${host}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Authorization: midtransAuth(), Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Midtrans status ${res.status}: ${await res.text()}`);
  const s = (await res.json()) as { transaction_status?: string; fraud_status?: string; gross_amount?: string };
  const paid =
    s.transaction_status === "settlement" ||
    (s.transaction_status === "capture" && (s.fraud_status ?? "accept") === "accept");
  return { paid, amount: Number(s.gross_amount ?? 0) };
}

// ---------- Xendit (Invoice API) ----------

/** Creates a Xendit invoice (hosted checkout: QRIS, e-wallets, VA, cards). */
export async function createInvoice(input: CheckoutInput): Promise<Checkout> {
  const auth = Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString("base64");
  const res = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      external_id: `song-${input.songId}`,
      amount: PRICES[input.currency],
      currency: input.currency,
      description: input.description,
      locale: input.lang ?? "id",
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
