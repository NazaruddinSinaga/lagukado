import type { SongRequest } from "./schema";
import type { MusicJob, SongStatus } from "./music/types";

export interface Song {
  id: string;
  request: SongRequest;
  lyrics: string;
  provider: string;
  job: MusicJob;
  status: SongStatus;
  audioUrl?: string;
  paid: boolean;
  createdAt: number;
}

/**
 * Temporary in-memory store for local development.
 * Will be replaced by Supabase (songs table + login + daily free-preview limit).
 */
const g = globalThis as unknown as { __songs?: Map<string, Song> };
export const songs = (g.__songs ??= new Map());
