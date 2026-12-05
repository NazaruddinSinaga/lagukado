import type { MusicProvider } from "./types";

/** Demo provider: no external API. Waits a few seconds and returns a placeholder melody. */
export const mockProvider: MusicProvider = {
  name: "mock",
  async generate({ previewOnly }) {
    await new Promise((r) => setTimeout(r, 4000));
    return { audio: demoWav(previewOnly ? 12 : 20), mime: "audio/wav" };
  },
};

/** Small WAV with a simple melody. */
export function demoWav(seconds = 12, rate = 22050): Uint8Array {
  const notes = [262, 294, 330, 392, 330, 294, 262, 392, 440, 392, 330, 294];
  const n = seconds * rate;
  const buf = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o: number, s: string) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); buf.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt ");
  buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 1, true);
  buf.setUint32(24, rate, true); buf.setUint32(28, rate * 2, true);
  buf.setUint16(32, 2, true); buf.setUint16(34, 16, true); w(36, "data"); buf.setUint32(40, n * 2, true);
  const per = n / notes.length;
  for (let i = 0; i < n; i++) {
    const f = notes[Math.floor(i / per)];
    const p = (i % per) / per;
    const env = Math.min(1, p * 20) * (1 - p) ** 1.5;
    buf.setInt16(44 + i * 2, Math.sin((2 * Math.PI * f * i) / rate) * 0.3 * env * 32767, true);
  }
  return new Uint8Array(buf.buffer);
}
