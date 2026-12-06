/**
 * Compares music providers on the same Indonesian lyrics.
 * Usage: npx tsx --env-file=.env.local scripts/compare-music.mts [--full] [lyria elevenlabs]
 * Output: compare-output/<provider>-<preview|full>-<n>.mp3 and a timing table.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { providers } from "../src/lib/music";
import type { SongRequest } from "../src/lib/schema";

const SAMPLES: { request: SongRequest; lyrics: string }[] = [
  {
    request: { occasion: "anniversary", recipient: "Rani", sender: "Dimas", relationship: "istri", story: "-", genre: "Acoustic", mood: "romantic", songLang: "id", voice: "female" },
    lyrics: `[Verse 1]
Di kereta pagi itu, hujan turun pelan
Kau tersenyum padaku, dunia jadi tenang
Kopi susu di tanganmu, tawamu yang riang
Sejak hari itu, hatiku kau pegang

[Chorus]
Ini lagu untukmu, Rani
Lima tahun berlalu, cinta tetap di sini
Bersama Kira kecil, rumah penuh tawa
Selamanya aku milikmu, sayangku

[Verse 2]
Setiap salah lirikku, kau tetap tertawa
Setiap pagi bersamamu, terasa istimewa

[Chorus]
Ini lagu untukmu, Rani
Lima tahun berlalu, cinta tetap di sini`,
  },
  {
    request: { occasion: "birthday", recipient: "Ibu Sari", sender: "Anak-anak", relationship: "ibu", story: "-", genre: "Pop", mood: "happy", songLang: "id", voice: "female" },
    lyrics: `[Verse 1]
Pagi ini matahari bersinar untukmu
Ibu Sari tersayang, hari bahagiamu
Masakan rendang terbaik di dunia
Pelukan hangat yang selalu ada

[Chorus]
Selamat ulang tahun, Ibu Sari
Doa kami menyertaimu setiap hari
Sehat selalu, bahagia selalu
Kami sayang, sayang padamu`,
  },
];

const full = process.argv.includes("--full");
const names = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const chosen = names.length ? names : ["lyria", "elevenlabs"];

mkdirSync("compare-output", { recursive: true });
const rows: string[] = [];
for (const name of chosen) {
  const p = providers[name];
  if (!p) { console.error(`unknown provider ${name}`); continue; }
  for (const [i, s] of SAMPLES.entries()) {
    const label = `${name}-${full ? "full" : "preview"}-${i + 1}`;
    const t0 = Date.now();
    try {
      const out = await p.generate({ ...s, previewOnly: !full });
      const file = `compare-output/${label}.${out.mime.includes("wav") ? "wav" : "mp3"}`;
      writeFileSync(file, out.audio);
      rows.push(`${label}\tOK\t${((Date.now() - t0) / 1000).toFixed(1)} s\t${(out.audio.length / 1024).toFixed(0)} KB\t${file}`);
    } catch (e) {
      rows.push(`${label}\tFAILED\t${((Date.now() - t0) / 1000).toFixed(1)} s\t${(e as Error).message.slice(0, 200)}`);
    }
    console.log(rows.at(-1));
  }
}
console.log("\n" + rows.join("\n"));
