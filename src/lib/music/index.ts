import { mockProvider } from "./mock";
import type { MusicProvider } from "./types";

const providers: Record<string, MusicProvider> = { mock: mockProvider };

export function musicProvider(): MusicProvider {
  const name = process.env.MUSIC_PROVIDER ?? "mock";
  const p = providers[name];
  if (!p) throw new Error(`Unknown MUSIC_PROVIDER: ${name}`);
  return p;
}
