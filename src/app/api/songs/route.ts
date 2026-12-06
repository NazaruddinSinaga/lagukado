import { CreateSong } from "@/lib/schema";
import { musicProvider } from "@/lib/music";
import { FREE_PREVIEWS_PER_DAY, store } from "@/lib/store";
import { requireSessionUser } from "@/lib/auth";
import { generateInBackground } from "@/lib/generate";

export const maxDuration = 300;

export async function POST(req: Request) {
  const user = await requireSessionUser();
  if (!user) return Response.json({ error: "login_required" }, { status: 401 });

  const parsed = CreateSong.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_input" }, { status: 400 });

  const userId = user.id;
  // Owners/admins (ADMIN_EMAILS) can test previews without the daily limit.
  if (!user.isAdmin && (await store.freePreviewsToday(userId)) >= FREE_PREVIEWS_PER_DAY) {
    return Response.json({ error: "daily_limit" }, { status: 429 });
  }

  const { request, lyrics } = parsed.data;
  const provider = musicProvider();
  const song = await store.create({ userId, request, lyrics, provider: provider.name, providerJobId: "-" });
  generateInBackground(song.id, true);
  return Response.json({ id: song.id });
}
