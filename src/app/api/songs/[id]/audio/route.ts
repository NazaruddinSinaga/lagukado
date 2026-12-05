import { loadAudio } from "@/lib/audio";
import { requireUser } from "@/lib/auth";
import { store } from "@/lib/store";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const kind = new URL(req.url).searchParams.get("kind") === "full" ? "full" : "preview";
  const song = await store.get(id);
  if (!song || song.userId !== (await requireUser())) return new Response("Not found", { status: 404 });
  if (kind === "full" && !song.paid) return new Response("Payment required", { status: 402 });
  const a = await loadAudio(id, kind);
  if (!a) return new Response("Not found", { status: 404 });
  const ext = a.mime.includes("wav") ? "wav" : "mp3";
  return new Response(a.audio as BodyInit, {
    headers: {
      "Content-Type": a.mime,
      "Cache-Control": "private, no-store",
      "Content-Disposition": `inline; filename="lagukado-${song.request.recipient.replace(/[^\w-]+/g, "_")}.${ext}"`,
    },
  });
}
