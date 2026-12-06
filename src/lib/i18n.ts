export type Lang = "id" | "en";
export const LANGS = ["id", "en"] as const;
export const isLang = (v: unknown): v is Lang => v === "id" || v === "en";
/** Cookie that remembers the language a visitor picked with the ID/EN switch. */
export const LANG_COOKIE = "lang";

/** Browser tab title and search-engine description per language. */
export const META: Record<Lang, { title: string; description: string }> = {
  id: { title: "LaguKado: lagu personal untuk hadiah", description: "Ceritakan orangnya, kami buatkan lagunya. Lagu personal buatan AI untuk kado." },
  en: { title: "LaguKado: personal songs made as gifts", description: "Tell us about them. We'll write their song. Personal AI-made songs to give as gifts." },
};

export const OCCASIONS = [
  { id: "birthday", id_: "Ulang tahun", en: "Birthday" },
  { id: "wedding", id_: "Pernikahan", en: "Wedding" },
  { id: "anniversary", id_: "Anniversary", en: "Anniversary" },
  { id: "graduation", id_: "Wisuda", en: "Graduation" },
  { id: "mothers_day", id_: "Hari Ibu", en: "Mother's Day" },
  { id: "new_baby", id_: "Kelahiran bayi", en: "New baby" },
  { id: "apology", id_: "Permintaan maaf", en: "Apology" },
  { id: "just_because", id_: "Sekadar sayang", en: "Just because" },
] as const;

export const GENRES = [
  "Pop", "Acoustic", "Dangdut", "Keroncong", "R&B", "Rock", "Jazz", "Kids",
] as const;

export const MOODS = [
  { id: "happy", id_: "Ceria", en: "Happy" },
  { id: "romantic", id_: "Romantis", en: "Romantic" },
  { id: "touching", id_: "Haru", en: "Touching" },
  { id: "funny", id_: "Lucu", en: "Funny" },
  { id: "uplifting", id_: "Semangat", en: "Uplifting" },
] as const;

export const SONG_LANGS = [
  { id: "id", id_: "Bahasa Indonesia", en: "Indonesian" },
  { id: "en", id_: "Bahasa Inggris", en: "English" },
  { id: "mixed", id_: "Campuran (Indonesia + Inggris)", en: "Mixed (Indonesian + English)" },
] as const;

export const label = (o: { id_: string; en: string }, lang: Lang) =>
  lang === "id" ? o.id_ : o.en;

const dict = {
  id: {
    tagline: "Ceritakan orangnya, kami buatkan lagunya.",
    intro: "Isi nama, momen, dan sedikit kenangan. AI menulis lirik yang bisa Anda edit, lalu menjadikannya lagu utuh untuk dikado.",
    step1: "Ceritakan momennya",
    occasion: "Momen",
    recipient: "Nama penerima",
    sender: "Dari",
    relationship: "Hubungan",
    relationshipPh: "Contoh: istri, menikah 5 tahun",
    story: "Cerita dan kenangan",
    storyPh: "Bagaimana kalian bertemu, kebiasaan lucunya, momen yang tak terlupakan...",
    genre: "Genre",
    mood: "Suasana",
    songLang: "Bahasa lagu",
    writeLyrics: "Tulis lirik",
    writing: "Menulis lirik...",
    step2: "Periksa liriknya",
    editHint: "Lirik bisa langsung diedit sebelum dijadikan lagu.",
    rewrite: "Tulis ulang",
    makePreview: "Buat preview gratis (30 detik)",
    step3: "Lagu Anda",
    queued: "Masuk antrean...",
    generating: "Sedang membuat lagu, biasanya 1 sampai 3 menit...",
    ready: "Preview siap!",
    failed: "Gagal membuat lagu. Coba lagi.",
    unlock: "Buka lagu penuh + MP3 (Rp40.000)",
    paying: "Membuka halaman pembayaran...",
    fullReady: "Lagu penuh siap! Silakan putar atau unduh.",
    download: "Unduh lagu",
    demoNote: "Mode demo: audio ini nada contoh, bukan lagu AI.",
    required: "Isi nama penerima dan ceritanya dulu ya.",
    errGeneric: "Terjadi kesalahan. Coba lagi sebentar lagi.",
    payNotReady: "Pembayaran belum aktif di situs ini. Silakan coba lagi nanti.",
    payFailed: "Halaman pembayaran gagal dibuka. Coba lagi sebentar lagi.",
    loginTitle: "Masuk dulu untuk membuat lagu",
    loginHint: "Kami kirim link masuk ke email Anda. Tanpa kata sandi.",
    email: "Email",
    sendLink: "Kirim link masuk",
    linkSent: "Link masuk sudah dikirim. Buka email Anda lalu klik link-nya.",
    loggedInAs: "Masuk sebagai",
    logout: "Keluar",
    loginRequired: "Silakan masuk dulu.",
    dailyLimit: "Preview gratis hari ini sudah dipakai. Coba lagi besok, atau beli lagu penuh.",
    language: "Bahasa tampilan",
    payNote: "",
  },
  en: {
    tagline: "Tell us about them. We'll write their song.",
    intro: "Share a name, an occasion and a few memories. AI writes lyrics you can edit, then turns them into a full song to give as a gift.",
    step1: "Tell us the story",
    occasion: "Occasion",
    recipient: "Recipient's name",
    sender: "From",
    relationship: "Relationship",
    relationshipPh: "e.g. wife, married 5 years",
    story: "Story and memories",
    storyPh: "How you met, their funny habits, a moment you'll never forget...",
    genre: "Genre",
    mood: "Mood",
    songLang: "Song language",
    writeLyrics: "Write lyrics",
    writing: "Writing lyrics...",
    step2: "Review the lyrics",
    editHint: "You can edit the lyrics before turning them into a song.",
    rewrite: "Rewrite",
    makePreview: "Make free preview (30 sec)",
    step3: "Your song",
    queued: "Queued...",
    generating: "Creating your song, usually 1 to 3 minutes...",
    ready: "Preview ready!",
    failed: "Song creation failed. Please try again.",
    unlock: "Unlock full song + MP3 (about US$2.50)",
    paying: "Opening the payment page...",
    fullReady: "Your full song is ready! Play or download it.",
    download: "Download song",
    demoNote: "Demo mode: this audio is a placeholder tone, not an AI song.",
    required: "Please fill in the recipient's name and story first.",
    errGeneric: "Something went wrong. Please try again shortly.",
    payNotReady: "Payments are not switched on for this site yet. Please try again later.",
    payFailed: "The payment page could not be opened. Please try again shortly.",
    loginTitle: "Sign in to create a song",
    loginHint: "We'll email you a sign-in link. No password needed.",
    email: "Email",
    sendLink: "Send sign-in link",
    linkSent: "Sign-in link sent. Check your email and click the link.",
    loggedInAs: "Signed in as",
    logout: "Sign out",
    loginRequired: "Please sign in first.",
    dailyLimit: "You've used today's free preview. Try again tomorrow, or buy the full song.",
    language: "Display language",
    payNote: "The price is Rp40,000 (Indonesian rupiah), about US$2.50. Our payment partner Midtrans charges in rupiah and your card or bank converts it to your currency.",
  },
} as const;

export type Dict = { [K in keyof (typeof dict)["id"]]: string };
export const t = (lang: Lang): Dict => dict[lang];
