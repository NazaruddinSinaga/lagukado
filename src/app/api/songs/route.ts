import { CreateSong } from "@/lib/schema";
import { musicProvider } from "@/lib/music";
import { FREE_PREVIEWS_PER_DAY, store } from "@/lib/store";
import { requireUser } from "@/lib/auth";

export async function POST(req: Request) {
  const userId = await requireUser();
  if (!userId) return Response.json({ error: "login_required" }, { status: 401 });

  const parsed = CreateSong.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_input" }, { status: 400 });

  if ((await store.freePreviewsToday(userId)) >= FREE_PREVIEWS_PER_DAY) {
    return Response.json({ error: "daily_limit" }, { status: 429 });
  }

  const { request, lyrics } = parsed.data;
  const provider = musicProvider();
  try {
    const job = await provider.start({ request, lyrics, previewOnly: true });
    const song = await store.create({
      userId, request, lyrics, provider: provider.name, providerJobId: job.providerJobId,
    });
    return Response.json({ id: song.id });
  } catch (e) {
    console.error("music start failed", e);
    return Response.json({ error: "provider_error" }, { status: 502 });
  }
}
