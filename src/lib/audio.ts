import "server-only";
import { supabaseEnabled } from "./supabase/config";
import { adminClient } from "./supabase/server";

export type AudioKind = "preview" | "full";
type Stored = { audio: Uint8Array; mime: string };

const g = globalThis as unknown as { __audio?: Map<string, Stored> };
const mem = (g.__audio ??= new Map());
const path = (songId: string, kind: AudioKind) => `${songId}/${kind}`;

/** Saves generated audio: Supabase Storage bucket "songs", or memory in local demo mode. */
export async function saveAudio(songId: string, kind: AudioKind, a: Stored) {
  if (!supabaseEnabled) { mem.set(path(songId, kind), a); return; }
  const { error } = await adminClient().storage.from("songs")
    .upload(path(songId, kind), a.audio, { contentType: a.mime, upsert: true });
  if (error) throw error;
}

export async function loadAudio(songId: string, kind: AudioKind): Promise<Stored | null> {
  if (!supabaseEnabled) return mem.get(path(songId, kind)) ?? null;
  const { data, error } = await adminClient().storage.from("songs").download(path(songId, kind));
  if (error || !data) return null;
  return { audio: new Uint8Array(await data.arrayBuffer()), mime: data.type || "audio/mpeg" };
}

export const audioUrl = (songId: string, kind: AudioKind) => `/api/songs/${songId}/audio?kind=${kind}`;
