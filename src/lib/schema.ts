import { z } from "zod";
import { GENRES, MOODS, OCCASIONS, SONG_LANGS, VOICES } from "./i18n";

const ids = <T extends readonly { id: string }[]>(a: T) =>
  a.map((x) => x.id) as [T[number]["id"], ...T[number]["id"][]];

export const SongRequest = z.object({
  occasion: z.enum(ids(OCCASIONS)),
  recipient: z.string().trim().min(1).max(60),
  sender: z.string().trim().max(60).default(""),
  relationship: z.string().trim().max(120).default(""),
  story: z.string().trim().min(10).max(2000),
  genre: z.enum(ids(GENRES)),
  mood: z.enum(ids(MOODS)),
  songLang: z.enum(ids(SONG_LANGS)),
  // Older songs were saved without a voice choice.
  voice: z.enum(ids(VOICES)).default("female"),
});
export type SongRequest = z.infer<typeof SongRequest>;

export const CreateSong = z.object({
  request: SongRequest,
  lyrics: z.string().trim().min(20).max(4000),
});
