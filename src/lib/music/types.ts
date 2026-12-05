import type { SongRequest } from "../schema";

export type SongStatus = "queued" | "generating" | "ready" | "failed";

export interface MusicJob {
  providerJobId: string;
}

export interface MusicResult {
  status: SongStatus;
  /** URL the browser can play, when ready. */
  audioUrl?: string;
  durationSec?: number;
}

/**
 * One adapter per music API (ElevenLabs Music, Mureka, MiniMax, ...).
 * Pick with MUSIC_PROVIDER in .env so providers can be compared and swapped.
 */
export interface MusicProvider {
  name: string;
  start(input: { request: SongRequest; lyrics: string; previewOnly: boolean }): Promise<MusicJob>;
  check(job: MusicJob, songId: string): Promise<MusicResult>;
}

export function stylePrompt(r: SongRequest) {
  return `${r.genre}, ${r.mood} mood, heartfelt personal gift song, clear lead vocal`;
}
