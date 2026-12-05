import { musicProvider } from "@/lib/music";
import { store } from "@/lib/store";
import { requireUser } from "@/lib/auth";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const userId = await requireUser();
  const song = await store.get(id);
  if (!song || song.userId !== userId) return Response.json({ error: "not_found" }, { status: 404 });
  if (song.status !== "ready" && song.status !== "failed") {
    const r = await musicProvider().check({ providerJobId: song.providerJobId }, id);
    if (r.status !== song.status || r.audioUrl !== song.audioUrl) {
      await store.update(id, { status: r.status, audioUrl: r.audioUrl });
      song.status = r.status;
      song.audioUrl = r.audioUrl;
    }
  }
  return Response.json({
    id, status: song.status, audioUrl: song.audioUrl, paid: song.paid,
    demo: song.provider === "mock",
  });
}
