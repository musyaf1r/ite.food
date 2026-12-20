# ite.food

Perencana menu masak dan daftar belanja berbasis Next.js App Router, TypeScript, Tailwind CSS, dan Google Gemini.

## Menjalankan aplikasi

1. Pasang dependency dengan `npm install`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi `GEMINI_API_KEY`. `GEMINI_MODEL` bisa diganti sesuai model Gemini yang tersedia.
3. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

Tanpa `GEMINI_API_KEY`, tombol susun menu memakai mode demo. Data demo ditandai di dashboard dan bukan rekomendasi atau harga pasar.

## Foto alat masak

Taruh foto bernama sesuai konfigurasi di `public/images/alat/`, misalnya `wajan.jpg`, `panci.jpg`, atau `rice-cooker.jpg`. Jika foto belum ada, kartu menampilkan nama alat dan path yang perlu diisi. Foto alat kustom bisa dipilih langsung dari langkah alat masak.

Pilihan wizard dan daftar belanja tersimpan di `localStorage` browser.
