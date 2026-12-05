# LaguKado (nama sementara)

Aplikasi web untuk membuat lagu personal sebagai hadiah: pengguna menceritakan penerima dan momennya, Claude menulis lirik yang bisa diedit, lalu API musik AI menjadikannya lagu.

## Status (v0.1)
- Form cerita dua bahasa (Indonesia / Inggris)
- Lirik ditulis Claude secara streaming (`/api/lyrics`)
- Pembuatan lagu lewat adapter yang bisa diganti (`src/lib/music/`): `mock` (nada contoh, tanpa biaya), `lyria` (Google Lyria lewat Gemini API), `elevenlabs` (ElevenLabs Music). Preview 30 detik dibuat gratis, lagu penuh setelah bayar. Audio disimpan di Supabase Storage
- Login email (link masuk) + database Supabase, dengan batas 1 preview gratis per akun per hari
- Pembayaran lagu penuh lewat Xendit Invoice (QRIS, e-wallet, VA, kartu). Setelah lunas, lagu penuh dibuat otomatis
- Tanpa pengaturan Supabase, aplikasi jalan dalam mode demo lokal (tanpa login, data di memori)

## Rencana berikutnya
1. Uji ElevenLabs lewat API setelah aplikasi online (dipilih sebagai penyedia utama, `MUSIC_PROVIDER=elevenlabs`, cadangan `MUSIC_FALLBACK=lyria`)
2. Halaman kado yang bisa dibagikan + unduh MP3

## Menjalankan di komputer
1. Pasang Node.js 22 atau lebih baru
2. `npm install`
3. Salin `.env.example` menjadi `.env.local`, isi `ANTHROPIC_API_KEY`
4. `npm run dev`, lalu buka http://localhost:3000

## Menyiapkan Supabase
1. Buat proyek gratis di https://supabase.com
2. Buka SQL Editor, jalankan isi semua file di `supabase/migrations/` secara berurutan
3. Authentication > URL Configuration: tambahkan `http://localhost:3000/auth/callback` (dan alamat situs Anda nanti) ke Redirect URLs
4. Project Settings > API Keys: salin URL, publishable key, dan secret key ke `.env.local`

## Menyiapkan Xendit
1. Daftar di https://dashboard.xendit.co (mulai dari mode Test)
2. Jalankan `supabase/migrations/0002_payments.sql` di SQL Editor Supabase
3. Untuk harga dolar (US$2,50), minta Xendit mengaktifkan mata uang USD di akun Anda
4. Settings > API Keys: buat secret key dengan izin Write untuk Money-In, isi `XENDIT_SECRET_KEY`
5. Settings > Webhooks: isi URL "Invoices paid" dengan `https://<situs-anda>/api/webhooks/xendit`, salin Verification Token ke `XENDIT_WEBHOOK_TOKEN`

## Membandingkan API musik
Isi `GEMINI_API_KEY` dan/atau `ELEVENLABS_API_KEY` di `.env.local`, lalu:

    npx tsx --env-file=.env.local scripts/compare-music.mts          # preview 30 detik
    npx tsx --env-file=.env.local scripts/compare-music.mts --full   # lagu penuh

Hasil audio tersimpan di folder `compare-output/`.
