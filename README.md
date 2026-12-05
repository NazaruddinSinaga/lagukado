# LaguKado (nama sementara)

Aplikasi web untuk membuat lagu personal sebagai hadiah: pengguna menceritakan penerima dan momennya, Claude menulis lirik yang bisa diedit, lalu API musik AI menjadikannya lagu.

## Status (v0.1)
- Form cerita dua bahasa (Indonesia / Inggris)
- Lirik ditulis Claude secara streaming (`/api/lyrics`)
- Pembuatan lagu lewat adapter yang bisa diganti (`src/lib/music/`). Saat ini hanya `mock` (nada contoh, tanpa biaya)
- Penyimpanan sementara di memori (akan diganti Supabase)

## Rencana berikutnya
1. Adapter API musik sungguhan (uji 2 penyedia dengan lirik bahasa Indonesia)
2. Login + database Supabase, batas 1 preview gratis per akun per hari
3. Pembayaran per lagu lewat Xendit (QRIS, e-wallet, kartu internasional)
4. Halaman kado yang bisa dibagikan + unduh MP3

## Menjalankan di komputer
1. Pasang Node.js 22 atau lebih baru
2. `npm install`
3. Salin `.env.example` menjadi `.env.local`, isi `ANTHROPIC_API_KEY`
4. `npm run dev`, lalu buka http://localhost:3000
