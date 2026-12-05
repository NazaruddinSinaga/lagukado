import "server-only";
import { generateInBackground } from "./generate";
import { store } from "./store";

/** After payment: mark paid and generate the full-length song. */
export async function fulfilPaidSong(songId: string) {
  const song = await store.get(songId);
  if (!song || song.paid) return;
  await store.update(songId, { paid: true, status: "queued" });
  generateInBackground(songId, false);
}
