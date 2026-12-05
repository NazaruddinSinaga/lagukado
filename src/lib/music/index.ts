import { elevenLabsProvider } from "./elevenlabs";
import { lyriaProvider } from "./lyria";
import { mockProvider } from "./mock";
import type { MusicProvider } from "./types";

export const providers: Record<string, MusicProvider> = {
  mock: mockProvider, lyria: lyriaProvider, elevenlabs: elevenLabsProvider,
};

export function musicProvider(name = process.env.MUSIC_PROVIDER ?? "mock"): MusicProvider {
  const p = providers[name];
  if (!p) throw new Error(`Unknown MUSIC_PROVIDER: ${name}`);
  return p;
}
