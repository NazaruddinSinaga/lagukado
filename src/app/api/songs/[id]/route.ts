import { store } from "@/lib/store";
import { requireUser } from "@/lib/auth";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const userId = await requireUser();
  const song = await store.get(id);
  if (!song || song.userId !== userId) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({
    id, status: song.status, audioUrl: song.audioUrl, paid: song.paid,
    demo: song.provider === "mock",
  });
}
