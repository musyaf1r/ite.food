# ite.food

Perencana menu masak dan daftar belanja berbasis Next.js App Router, TypeScript, Tailwind CSS, dan Google Gemini.

## Menjalankan aplikasi

## Setup Database

Aplikasi menggunakan MySQL sebagai database dan Prisma ORM untuk mengelola data.

1. Jalankan MySQL melalui Laragon atau MySQL Server.
2. Buat database dengan nama `ite_food`.
3. Salin `.env.example` menjadi `.env.local`.
4. Atur konfigurasi database:

```env
DATABASE_URL="mysql://root:@127.0.0.1:3306/ite_food"
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

Sesuaikan username, password, host, dan port database dengan konfigurasi lokal masing-masing.

`GEMINI_API_KEY` digunakan untuk fitur pembuatan menu berbasis AI. Tanpa API key atau ketika layanan AI tidak tersedia, aplikasi dapat menggunakan mode demo sesuai implementasinya.

## Instalasi dan Migrasi Prisma

Setelah database dibuat dan konfigurasi `.env.local` selesai, jalankan:

```bash
npx prisma migrate deploy
npx prisma generate
```

Perintah tersebut digunakan untuk menerapkan migrasi database dan menghasilkan Prisma Client.

## Fitur Aplikasi

- **Meal Planner:** Membuat rencana menu berdasarkan preferensi pengguna.
- **AI Generation:** Menggunakan Google Gemini untuk menghasilkan rekomendasi menu.
- **Demo Mode:** Menyediakan mode demo ketika AI tidak tersedia.
- **Authentication:** Registrasi, login, dan logout pengguna.
- **Meal Preferences:** Menyimpan preferensi pengguna.
- **Meal Plan History:** Menyimpan dan melihat riwayat rencana menu.
- **Shopping List:** Mengelola daftar belanja dan status barang.
- **Data Persistence:** Menyimpan data pengguna dan rencana menu menggunakan MySQL.

## Pengujian

Jalankan perintah berikut untuk memeriksa kualitas kode:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

## Struktur Teknologi

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- MySQL
- Prisma ORM
- Google Gemini API
- Zod
- Vitest

## Catatan Penyimpanan Data

Pengguna yang login dapat menyimpan preferensi dan riwayat rencana menu ke database MySQL.

Pilihan wizard dan data lokal juga dapat menggunakan `localStorage` untuk mendukung pengalaman pengguna di browser dan proses migrasi data lokal.

1. Pasang dependency dengan `npm install`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi `GEMINI_API_KEY`. `GEMINI_MODEL` bisa diganti sesuai model Gemini yang tersedia.
3. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

Tanpa `GEMINI_API_KEY`, tombol susun menu memakai mode demo. Data demo ditandai di dashboard dan bukan rekomendasi atau harga pasar.

## Foto alat masak

Taruh foto bernama sesuai konfigurasi di `public/images/alat/`, misalnya `wajan.jpg`, `panci.jpg`, atau `rice-cooker.jpg`. Jika foto belum ada, kartu menampilkan nama alat dan path yang perlu diisi. Foto alat kustom bisa dipilih langsung dari langkah alat masak.

Pilihan wizard dan daftar belanja tersimpan di `localStorage` browser.
