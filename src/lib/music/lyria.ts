import { previewSections, sections, styleWords, toText, type MusicProvider } from "./types";

/**
 * Google Lyria via the Gemini API (Interactions endpoint).
 * Preview: lyria-3-clip-preview (always 30 s). Full song: lyria-3.5.
 * Docs: https://ai.google.dev/gemini-api/docs/music-generation
 */
export const lyriaProvider: MusicProvider = {
  name: "lyria",
  async generate({ request, lyrics, previewOnly }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not set");
    const secs = sections(lyrics);
    const sung = previewOnly ? toText(previewSections(secs)) : toText(secs);
    const input = `Create a ${styleWords(request)}.${previewOnly ? "" : " Length about 3 minutes."}
Use exactly these lyrics, in this order. Do not change or add words.

Lyrics:
${sung}`;

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ model: previewOnly ? "lyria-3-clip-preview" : "lyria-3.5", input }),
    });
    if (!res.ok) throw new Error(`Lyria ${res.status}: ${(await res.text()).slice(0, 500)}`);
    const data = (await res.json()) as {
      steps?: { type: string; content?: { type: string; data?: string; mime_type?: string }[] }[];
    };
    const audio = data.steps
      ?.filter((s) => s.type === "model_output")
      .flatMap((s) => s.content ?? [])
      .filter((c) => c.type === "audio" && c.data)
      .at(-1);
    if (!audio?.data) throw new Error("Lyria returned no audio");
    return { audio: Buffer.from(audio.data, "base64"), mime: audio.mime_type ?? "audio/mpeg" };
  },
};
