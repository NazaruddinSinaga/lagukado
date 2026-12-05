import "server-only";
import { after } from "next/server";
import { audioUrl, saveAudio } from "./audio";
import { musicProvider } from "./music";
import { store } from "./store";

/**
 * Generates audio in the background after the HTTP response is sent.
 * Routes that call this export maxDuration so the platform allows long runs.
 */
export function generateInBackground(songId: string, previewOnly: boolean) {
  after(async () => {
    const song = await store.get(songId);
    if (!song) return;
    const kind = previewOnly ? "preview" : "full";
    try {
      await store.update(songId, { status: "generating" });
      const out = await musicProvider(song.provider).generate({
        request: song.request, lyrics: song.lyrics, previewOnly,
      });
      await saveAudio(songId, kind, out);
      await store.update(songId, { status: "ready", audioUrl: audioUrl(songId, kind) });
    } catch (e) {
      console.error(`generation failed for ${songId}`, e);
      await store.update(songId, { status: "failed" });
    }
  });
}
