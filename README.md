# ite.food

Perencana menu masak dan daftar belanja berbasis Next.js App Router, TypeScript, Tailwind CSS, dan Google Gemini.

## Menjalankan aplikasi

## Setup Database

Aplikasi menggunakan PostgreSQL di Neon sebagai database dan Prisma ORM untuk mengelola data.

1. Buat file `.env.local` di root proyek.
2. Dari Neon Console, buka **Connect** dan salin dua connection string untuk database baru.
3. Isi `DATABASE_URL` dengan connection string pooled (hostname berisi `-pooler`) dan `DIRECT_URL` dengan connection string direct/unpooled.

```env
DATABASE_URL="postgresql://USER:PASSWORD@ENDPOINT-pooler.REGION.aws.neon.tech/DATABASE?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ENDPOINT.REGION.aws.neon.tech/DATABASE?sslmode=require"
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

Jangan commit atau bagikan connection string. Jika password memiliki karakter khusus, encode sesuai aturan URL.

`GEMINI_API_KEY` digunakan untuk fitur pembuatan menu berbasis AI. Tanpa API key atau ketika layanan AI tidak tersedia, aplikasi dapat menggunakan mode demo sesuai implementasinya.

## Instalasi dan Migrasi Prisma

Setelah mengisi kedua connection string, jalankan:

```bash
npm install
npx prisma migrate deploy
npx prisma generate
```

Migrasi membuat tabel pada database Neon yang baru. Data dari Laragon/MySQL tidak dipindahkan otomatis.
Neon sekarang menjadi database bersama proyek; anggota tim perlu mengatur connection string Neon yang sama di lingkungan lokal masing-masing. Migrasi MySQL lama tidak digunakan lagi.

## Fitur Aplikasi

- **Meal Planner:** Membuat rencana menu berdasarkan preferensi pengguna.
- **AI Generation:** Menggunakan Google Gemini untuk menghasilkan rekomendasi menu.
- **Demo Mode:** Menyediakan mode demo ketika AI tidak tersedia.
- **Authentication:** Registrasi, login, dan logout pengguna.
- **Meal Preferences:** Menyimpan preferensi pengguna.
- **Meal Plan History:** Menyimpan dan melihat riwayat rencana menu.
- **Saved Recipes:** Menyimpan pilihan resep ke Rencana saya setelah pengguna memilih dan menekan tombol simpan.
- **Shopping List:** Mengelola daftar belanja dan status barang.
- **Data Persistence:** Menyimpan data pengguna dan rencana menu menggunakan Neon PostgreSQL.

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
- Neon PostgreSQL
- Prisma ORM
- Google Gemini API
- Zod
- Vitest

## Catatan Penyimpanan Data

Pengguna yang login dapat menyimpan preferensi dan riwayat rencana menu ke Neon PostgreSQL.

Pilihan wizard dan data lokal juga dapat menggunakan `localStorage` untuk mendukung pengalaman pengguna di browser dan proses migrasi data lokal.

Hasil pencarian resep tidak disimpan otomatis. Pengguna memilih resep yang diinginkan lalu menekan **Simpan pilihan**; daftar resep tersimpan hanya tersedia setelah login. Rencana hasil generator juga baru masuk ke riwayat setelah tombol **Simpan rencana** ditekan.

1. Pasang dependency dengan `npm install`.
2. Buat `.env.local` dan isi `DATABASE_URL`, `DIRECT_URL`, serta `GEMINI_API_KEY`. `GEMINI_MODEL` bisa diganti sesuai model Gemini yang tersedia.
3. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

Tanpa `GEMINI_API_KEY`, tombol susun menu memakai mode demo. Data demo ditandai di dashboard dan bukan rekomendasi atau harga pasar.

## Rekomendasi resep gratis

Tab **Resep** mencari resep dari bahan dapur yang dipilih menggunakan TheMealDB. API memakai test key publik `1`, sehingga tidak perlu menambahkan API key ke `.env.local`. Versi gratis mencari berdasarkan satu bahan per permintaan; aplikasi membatasi pencarian hingga tiga bahan yang didukung dan menyaring daftar bahan berdasarkan alergi serta bahan yang tidak disukai.

TheMealDB tidak menyediakan harga atau informasi kalori untuk hasil resep, dan katalog dapat berbahasa Inggris. Selalu periksa sumber resep, terutama untuk alergi. Dokumentasi TheMealDB menyatakan test key ditujukan untuk pengembangan atau penggunaan edukasi; aplikasi yang dirilis publik di app store memerlukan supporter key.

## Foto alat masak

Taruh foto bernama sesuai konfigurasi di `public/images/alat/`, misalnya `wajan.jpg`, `panci.jpg`, atau `rice-cooker.jpg`. Jika foto belum ada, kartu menampilkan nama alat dan path yang perlu diisi. Foto alat kustom bisa dipilih langsung dari langkah alat masak.

Pilihan wizard dan daftar belanja tersimpan di `localStorage` browser.
