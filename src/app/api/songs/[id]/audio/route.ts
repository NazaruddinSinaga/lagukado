import { demoWav } from "@/lib/music/mock";
import { store } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const song = await store.get(id);
  if (!song || song.provider !== "mock" || song.status !== "ready") {
    return new Response("Not found", { status: 404 });
  }
  return new Response(demoWav() as BodyInit, {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
  });
}
