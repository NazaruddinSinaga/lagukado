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

## Menyiapkan pembayaran (Midtrans)
Midtrans menerima pendaftaran perorangan (KTP + rekening pribadi). Harga selalu ditagih dalam Rupiah.
1. Daftar di https://dashboard.midtrans.com sebagai Individu, lengkapi KTP dan rekening
2. Jalankan `supabase/migrations/0002_payments.sql` di SQL Editor Supabase (sekali saja)
3. Settings > Access Keys: salin Server Key ke `MIDTRANS_SERVER_KEY`
4. Settings > Payment > Notification URL: isi `https://<situs-anda>/api/webhooks/midtrans`
5. Saat sudah lolos verifikasi dan memakai kunci Production, set `MIDTRANS_IS_PRODUCTION=true`

Xendit masih didukung (`XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN`, webhook `/api/webhooks/xendit`), tapi hanya dipakai bila `MIDTRANS_SERVER_KEY` kosong.

## Akun pemilik (tanpa batas preview)
Pembeli biasa dibatasi 1 preview gratis per hari. Email yang ditulis di `ADMIN_EMAILS` (pisahkan dengan koma bila lebih dari satu) bebas dari batas ini dan bisa membuka lagu penuh miliknya sendiri tanpa membayar, supaya pemilik bisa menguji berkali-kali.

## Membandingkan API musik
Isi `GEMINI_API_KEY` dan/atau `ELEVENLABS_API_KEY` di `.env.local`, lalu:

    npx tsx --env-file=.env.local scripts/compare-music.mts          # preview 30 detik
    npx tsx --env-file=.env.local scripts/compare-music.mts --full   # lagu penuh

Hasil audio tersimpan di folder `compare-output/`.
