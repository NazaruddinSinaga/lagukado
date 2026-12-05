import { musicProvider } from "@/lib/music";
import { songs } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const song = songs.get(id);
  if (!song) return Response.json({ error: "not_found" }, { status: 404 });
  if (song.status !== "ready" && song.status !== "failed") {
    const r = await musicProvider().check(song.job, id);
    song.status = r.status;
    song.audioUrl = r.audioUrl;
  }
  return Response.json({
    id, status: song.status, audioUrl: song.audioUrl, paid: song.paid,
    demo: song.provider === "mock",
  });
}
