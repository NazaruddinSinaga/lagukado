import type { MusicProvider } from "./types";

/** Demo provider: no external API, finishes after ~6 s and serves a placeholder tone. */
const started = new Map<string, number>();

export const mockProvider: MusicProvider = {
  name: "mock",
  async start() {
    const id = crypto.randomUUID();
    started.set(id, Date.now());
    return { providerJobId: id };
  },
  async check(job, songId) {
    const t0 = started.get(job.providerJobId);
    if (t0 === undefined) return { status: "failed" };
    const elapsed = Date.now() - t0;
    if (elapsed < 1500) return { status: "queued" };
    if (elapsed < 6000) return { status: "generating" };
    return { status: "ready", audioUrl: `/api/songs/${songId}/audio`, durationSec: 12 };
  },
};

/** Small WAV with a simple melody, so the player has something to play in demo mode. */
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
    const v = Math.sin((2 * Math.PI * f * i) / rate) * 0.3 * env;
    buf.setInt16(44 + i * 2, v * 32767, true);
  }
  return new Uint8Array(buf.buffer);
}
