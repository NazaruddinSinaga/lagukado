import "server-only";
import type { SongRequest } from "./schema";
import type { SongStatus } from "./music/types";
import { supabaseEnabled } from "./supabase/config";
import { adminClient } from "./supabase/server";

export interface Song {
  id: string;
  userId: string;
  request: SongRequest;
  lyrics: string;
  provider: string;
  providerJobId: string;
  status: SongStatus;
  audioUrl?: string;
  paid: boolean;
  invoiceId?: string;
  createdAt: number;
}

export interface SongStore {
  create(s: Omit<Song, "id" | "createdAt" | "status" | "paid">): Promise<Song>;
  get(id: string): Promise<Song | null>;
  update(id: string, patch: Partial<Pick<Song, "status" | "audioUrl" | "paid" | "providerJobId" | "invoiceId">>): Promise<void>;
  /** Unpaid songs this user created in the last 24 hours (free previews used). */
  freePreviewsToday(userId: string): Promise<number>;
}

/* ---------- In-memory (local demo, no Supabase) ---------- */
const g = globalThis as unknown as { __songs?: Map<string, Song> };
const mem = (g.__songs ??= new Map());

const memoryStore: SongStore = {
  async create(s) {
    const song: Song = { ...s, id: crypto.randomUUID(), status: "queued", paid: false, createdAt: Date.now() };
    mem.set(song.id, song);
    return song;
  },
  async get(id) { return mem.get(id) ?? null; },
  async update(id, patch) { const s = mem.get(id); if (s) Object.assign(s, patch); },
  async freePreviewsToday(userId) {
    const since = Date.now() - 864e5;
    return [...mem.values()].filter((s) => s.userId === userId && !s.paid && s.createdAt > since).length;
  },
};

/* ---------- Supabase ---------- */
type Row = {
  id: string; user_id: string; request: SongRequest; lyrics: string; provider: string;
  provider_job_id: string; status: SongStatus; audio_url: string | null; paid: boolean;
  invoice_id: string | null; created_at: string;
};
const fromRow = (r: Row): Song => ({
  id: r.id, userId: r.user_id, request: r.request, lyrics: r.lyrics, provider: r.provider,
  providerJobId: r.provider_job_id, status: r.status, audioUrl: r.audio_url ?? undefined,
  paid: r.paid, invoiceId: r.invoice_id ?? undefined, createdAt: Date.parse(r.created_at),
});

const supabaseStore: SongStore = {
  async create(s) {
    const { data, error } = await adminClient().from("songs").insert({
      user_id: s.userId, request: s.request, lyrics: s.lyrics,
      provider: s.provider, provider_job_id: s.providerJobId,
    }).select().single<Row>();
    if (error) throw error;
    return fromRow(data);
  },
  async get(id) {
    const { data, error } = await adminClient().from("songs").select().eq("id", id).maybeSingle<Row>();
    if (error) throw error;
    return data ? fromRow(data) : null;
  },
  async update(id, patch) {
    const { error } = await adminClient().from("songs").update({
      ...(patch.status && { status: patch.status }),
      ...(patch.audioUrl !== undefined && { audio_url: patch.audioUrl }),
      ...(patch.paid !== undefined && { paid: patch.paid }),
      ...(patch.providerJobId && { provider_job_id: patch.providerJobId }),
      ...(patch.invoiceId && { invoice_id: patch.invoiceId }),
    }).eq("id", id);
    if (error) throw error;
  },
  async freePreviewsToday(userId) {
    const since = new Date(Date.now() - 864e5).toISOString();
    const { count, error } = await adminClient().from("songs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId).eq("paid", false).gte("created_at", since);
    if (error) throw error;
    return count ?? 0;
  },
};

export const store: SongStore = supabaseEnabled ? supabaseStore : memoryStore;

export const FREE_PREVIEWS_PER_DAY = 1;
