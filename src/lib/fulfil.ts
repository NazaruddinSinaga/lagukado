import "server-only";
import { musicProvider } from "./music";
import { store } from "./store";

/** After payment: mark paid and start generating the full-length song. */
export async function fulfilPaidSong(songId: string) {
  const song = await store.get(songId);
  if (!song || song.paid) return;
  const job = await musicProvider().start({ request: song.request, lyrics: song.lyrics, previewOnly: false });
  await store.update(songId, { paid: true, providerJobId: job.providerJobId, status: "queued", audioUrl: undefined });
}
