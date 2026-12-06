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
  { id: "proposal", id_: "Lamaran", en: "Proposal" },
  { id: "valentine", id_: "Valentine", en: "Valentine's Day" },
  { id: "graduation", id_: "Wisuda", en: "Graduation" },
  { id: "mothers_day", id_: "Hari Ibu", en: "Mother's Day" },
  { id: "fathers_day", id_: "Hari Ayah", en: "Father's Day" },
  { id: "new_baby", id_: "Kelahiran bayi", en: "New baby" },
  { id: "friendship", id_: "Persahabatan", en: "Friendship" },
  { id: "thank_you", id_: "Ucapan terima kasih", en: "Thank you" },
  { id: "congrats", id_: "Selamat atas prestasi", en: "Congratulations" },
  { id: "new_job", id_: "Pekerjaan / jabatan baru", en: "New job or promotion" },
  { id: "retirement", id_: "Pensiun", en: "Retirement" },
  { id: "farewell", id_: "Perpisahan", en: "Farewell" },
  { id: "get_well", id_: "Semoga lekas sembuh", en: "Get well soon" },
  { id: "apology", id_: "Permintaan maaf", en: "Apology" },
  { id: "eid", id_: "Idulfitri / Lebaran", en: "Eid al-Fitr" },
  { id: "christmas", id_: "Natal", en: "Christmas" },
  { id: "new_year", id_: "Tahun baru", en: "New Year" },
  { id: "memorial", id_: "Mengenang orang tercinta", en: "In loving memory" },
  { id: "just_because", id_: "Sekadar sayang", en: "Just because" },
] as const;

/** `id` is stored with the song (older songs use the first eight); `style` goes to the music model. */
export const GENRES = [
  { id: "Pop", id_: "Pop", en: "Pop", style: "Pop" },
  { id: "Acoustic", id_: "Akustik", en: "Acoustic", style: "Acoustic guitar" },
  { id: "Ballad", id_: "Balada", en: "Ballad", style: "Piano ballad" },
  { id: "Dangdut", id_: "Dangdut", en: "Dangdut", style: "Indonesian dangdut" },
  { id: "Keroncong", id_: "Keroncong", en: "Keroncong", style: "Indonesian keroncong" },
  { id: "PopMelayu", id_: "Pop Melayu", en: "Malay pop", style: "Pop Melayu (Malay pop)" },
  { id: "Religi", id_: "Religi / Islami", en: "Islamic (nasheed style)", style: "Islamic nasheed-style" },
  { id: "Rohani", id_: "Rohani / Gospel", en: "Gospel / worship", style: "Gospel worship" },
  { id: "R&B", id_: "R&B", en: "R&B", style: "R&B" },
  { id: "Rock", id_: "Rock", en: "Rock", style: "Rock" },
  { id: "Jazz", id_: "Jazz", en: "Jazz", style: "Jazz" },
  { id: "Reggae", id_: "Reggae", en: "Reggae", style: "Reggae" },
  { id: "HipHop", id_: "Hip-hop / Rap", en: "Hip-hop / Rap", style: "Hip-hop" },
  { id: "EDM", id_: "EDM / Dansa", en: "EDM / Dance", style: "EDM dance" },
  { id: "KPop", id_: "K-pop", en: "K-pop", style: "K-pop" },
  { id: "Country", id_: "Country", en: "Country", style: "Country" },
  { id: "Folk", id_: "Folk", en: "Folk", style: "Folk" },
  { id: "Latin", id_: "Latin", en: "Latin", style: "Latin pop" },
  { id: "Orchestral", id_: "Orkestra", en: "Orchestral", style: "Cinematic orchestral" },
  { id: "Lullaby", id_: "Lagu nina bobo", en: "Lullaby", style: "Gentle lullaby" },
  { id: "Kids", id_: "Lagu anak", en: "Kids", style: "Children's" },
] as const;

/** `style` describes the mood to the lyric writer and the music model. */
export const MOODS = [
  { id: "happy", id_: "Ceria", en: "Happy", style: "happy, bright" },
  { id: "romantic", id_: "Romantis", en: "Romantic", style: "romantic, warm" },
  { id: "touching", id_: "Haru", en: "Touching", style: "emotional, touching" },
  { id: "funny", id_: "Lucu", en: "Funny", style: "playful, light-hearted" },
  { id: "uplifting", id_: "Semangat", en: "Uplifting", style: "uplifting, energetic" },
  { id: "sweet", id_: "Manis", en: "Sweet", style: "sweet, tender" },
  { id: "nostalgic", id_: "Nostalgia", en: "Nostalgic", style: "nostalgic, wistful" },
  { id: "grateful", id_: "Penuh syukur", en: "Grateful", style: "grateful, heartfelt" },
  { id: "calm", id_: "Tenang", en: "Calm", style: "calm, peaceful" },
  { id: "festive", id_: "Meriah", en: "Festive", style: "festive, celebratory" },
  { id: "sad", id_: "Sedih", en: "Sad", style: "sad, melancholic" },
  { id: "epic", id_: "Megah", en: "Epic", style: "epic, grand" },
] as const;

/** Who sings. `style` goes to the music model, `lyrics` to the lyric writer. */
export const VOICES = [
  { id: "female", id_: "Wanita", en: "Female", style: "female lead vocal", lyrics: "a female singer" },
  { id: "male", id_: "Pria", en: "Male", style: "male lead vocal", lyrics: "a male singer" },
  { id: "duet", id_: "Duet pria & wanita", en: "Male & female duet", style: "male and female duet vocals", lyrics: "a male and female duet: write verses that can be split between the two singers and a chorus they sing together" },
] as const;

/**
 * Languages the song can be written and sung in. `sing` is the name given to Claude (lyrics)
 * and the music model; `group` splits the dropdown into Indonesian/regional and world languages.
 */
export const SONG_LANGS = [
  { id: "id", id_: "Bahasa Indonesia", en: "Indonesian", sing: "Indonesian (Bahasa Indonesia)", group: "nusantara" },
  { id: "mixed", id_: "Campuran (Indonesia + Inggris)", en: "Mixed (Indonesian + English)", sing: "Indonesian mixed with some English", group: "nusantara" },
  { id: "jv", id_: "Bahasa Jawa", en: "Javanese", sing: "Javanese (Basa Jawa, everyday ngoko)", group: "nusantara" },
  { id: "su", id_: "Bahasa Sunda", en: "Sundanese", sing: "Sundanese (Basa Sunda)", group: "nusantara" },
  { id: "min", id_: "Bahasa Minang", en: "Minangkabau", sing: "Minangkabau (Baso Minang)", group: "nusantara" },
  { id: "bbc", id_: "Bahasa Batak Toba", en: "Batak Toba", sing: "Batak Toba (Hata Batak)", group: "nusantara" },
  { id: "ban", id_: "Bahasa Bali", en: "Balinese", sing: "Balinese (Basa Bali, everyday register)", group: "nusantara" },
  { id: "ms", id_: "Bahasa Melayu", en: "Malay", sing: "Malay (Bahasa Melayu, Malaysian)", group: "nusantara" },
  { id: "en", id_: "Bahasa Inggris", en: "English", sing: "English", group: "world" },
  { id: "es", id_: "Bahasa Spanyol", en: "Spanish", sing: "Spanish", group: "world" },
  { id: "pt", id_: "Bahasa Portugis", en: "Portuguese", sing: "Portuguese", group: "world" },
  { id: "fr", id_: "Bahasa Prancis", en: "French", sing: "French", group: "world" },
  { id: "de", id_: "Bahasa Jerman", en: "German", sing: "German", group: "world" },
  { id: "it", id_: "Bahasa Italia", en: "Italian", sing: "Italian", group: "world" },
  { id: "nl", id_: "Bahasa Belanda", en: "Dutch", sing: "Dutch", group: "world" },
  { id: "ru", id_: "Bahasa Rusia", en: "Russian", sing: "Russian", group: "world" },
  { id: "tr", id_: "Bahasa Turki", en: "Turkish", sing: "Turkish", group: "world" },
  { id: "ar", id_: "Bahasa Arab", en: "Arabic", sing: "Arabic (Modern Standard)", group: "world" },
  { id: "hi", id_: "Bahasa Hindi", en: "Hindi", sing: "Hindi", group: "world" },
  { id: "ja", id_: "Bahasa Jepang", en: "Japanese", sing: "Japanese", group: "world" },
  { id: "ko", id_: "Bahasa Korea", en: "Korean", sing: "Korean", group: "world" },
  { id: "zh", id_: "Bahasa Mandarin", en: "Mandarin Chinese", sing: "Mandarin Chinese (simplified characters)", group: "world" },
  { id: "th", id_: "Bahasa Thai", en: "Thai", sing: "Thai", group: "world" },
  { id: "vi", id_: "Bahasa Vietnam", en: "Vietnamese", sing: "Vietnamese", group: "world" },
  { id: "tl", id_: "Bahasa Tagalog (Filipina)", en: "Tagalog (Filipino)", sing: "Tagalog (Filipino)", group: "world" },
] as const;
export const SONG_LANG_GROUPS = [
  { id: "nusantara", id_: "Indonesia dan daerah", en: "Indonesia and regional" },
  { id: "world", id_: "Bahasa dunia", en: "World languages" },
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
    voice: "Suara penyanyi",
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
    voice: "Singer's voice",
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
