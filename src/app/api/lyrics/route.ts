import { SongRequest } from "@/lib/schema";
import { streamLyrics } from "@/lib/lyrics";
import { requireUser } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await requireUser())) return Response.json({ error: "login_required" }, { status: 401 });
  const parsed = SongRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  const stream = streamLyrics(parsed.data);
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            controller.enqueue(enc.encode(ev.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.error(new Error("refused"));
        else controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
    cancel() {
      stream.abort();
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
