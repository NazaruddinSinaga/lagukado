import { previewSections, sections, styleWords, type MusicProvider } from "./types";

/**
 * ElevenLabs Music (POST /v1/music) with a composition plan, so our exact lyrics are sung.
 * Docs: https://elevenlabs.io/docs/api-reference/music/compose
 */
export const elevenLabsProvider: MusicProvider = {
  name: "elevenlabs",
  async generate({ request, lyrics, previewOnly }) {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error("ELEVENLABS_API_KEY is not set");
    const all = sections(lyrics);
    const secs = previewOnly ? previewSections(all) : all;
    const style = styleWords(request).split(", ");
    // ~4 s per sung line, within the API's 3-120 s per chunk; preview capped near 30 s.
    const perLine = previewOnly ? Math.floor(30000 / Math.max(1, secs.reduce((n, s) => n + s.lines.length, 0))) : 4000;
    const chunks = secs.map((s) => ({
      text: `[${s.name}]\n${s.lines.slice(0, 30).join("\n")}`,
      duration_ms: Math.min(120000, Math.max(3000, s.lines.length * perLine)),
      positive_styles: style,
      negative_styles: ["off-key vocals", "mumbled lyrics"],
    }));

    const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "Content-Type": "application/json", "xi-api-key": key },
      body: JSON.stringify({ model_id: "music_v2", composition_plan: { chunks } }),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 500)}`);
    return { audio: new Uint8Array(await res.arrayBuffer()), mime: "audio/mpeg" };
  },
};
