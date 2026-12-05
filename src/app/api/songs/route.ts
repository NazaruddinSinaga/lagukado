import { CreateSong } from "@/lib/schema";
import { musicProvider } from "@/lib/music";
import { songs } from "@/lib/store";

export async function POST(req: Request) {
  const parsed = CreateSong.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_input" }, { status: 400 });
  const { request, lyrics } = parsed.data;
  const provider = musicProvider();
  try {
    const job = await provider.start({ request, lyrics, previewOnly: true });
    const id = crypto.randomUUID();
    songs.set(id, {
      id, request, lyrics, provider: provider.name, job,
      status: "queued", paid: false, createdAt: Date.now(),
    });
    return Response.json({ id });
  } catch (e) {
    console.error("music start failed", e);
    return Response.json({ error: "provider_error" }, { status: 502 });
  }
}
