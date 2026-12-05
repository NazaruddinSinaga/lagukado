import type { SongRequest } from "../schema";

export type SongStatus = "queued" | "generating" | "ready" | "failed";

export interface GenerateInput {
  request: SongRequest;
  lyrics: string;
  /** true = ~30 s free preview, false = full song after payment. */
  previewOnly: boolean;
}

export interface GeneratedAudio {
  audio: Uint8Array;
  mime: string;
}

/**
 * One adapter per music API. Pick with MUSIC_PROVIDER in .env (mock | lyria | elevenlabs).
 * generate() can take a minute or more; it is called in the background after the response.
 */
export interface MusicProvider {
  name: string;
  generate(input: GenerateInput): Promise<GeneratedAudio>;
}

const MOOD_WORDS: Record<string, string> = {
  happy: "happy, bright", romantic: "romantic, warm", touching: "emotional, touching",
  funny: "playful, light-hearted", uplifting: "uplifting, energetic",
};
const LANG_WORDS: Record<string, string> = {
  id: "sung in Indonesian (Bahasa Indonesia)", en: "sung in English", mixed: "sung in Indonesian with some English",
};

export function styleWords(r: SongRequest) {
  return `${r.genre} song, ${MOOD_WORDS[r.mood]} mood, heartfelt personal gift song, clear lead vocal, ${LANG_WORDS[r.songLang]}`;
}

export interface Section { name: string; lines: string[] }

/** Splits "[Verse 1]\n...\n[Chorus]\n..." lyrics into sections. */
export function sections(lyrics: string): Section[] {
  const out: Section[] = [];
  for (const raw of lyrics.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^\[(.+)\]$/);
    if (m) out.push({ name: m[1].slice(0, 100), lines: [] });
    else {
      if (!out.length) out.push({ name: "Verse", lines: [] });
      out[out.length - 1].lines.push(line.slice(0, 200));
    }
  }
  return out.filter((s) => s.lines.length);
}

/** First verse + first chorus: enough for a 30-second preview. */
export function previewSections(all: Section[]): Section[] {
  const chorus = all.find((s) => /chorus|reff/i.test(s.name));
  const first = all[0];
  return chorus && chorus !== first ? [first, chorus] : all.slice(0, 2);
}

export const toText = (secs: Section[]) => secs.map((s) => `[${s.name}]\n${s.lines.join("\n")}`).join("\n\n");
