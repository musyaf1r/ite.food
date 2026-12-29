# Catatan kerja — 29 Desember 2026

## Ringkasan

Merombak pengalaman utama ite.food menjadi landing page dengan dapur 3D dan alur pencarian resep bertahap.

## Yang dikerjakan

- Landing page memakai model dapur `public/dapur.glb` dengan `model-viewer`.
- Kamera dapur menyesuaikan fase landing, anggaran, dan pemilihan alat; transisi UI memakai Framer Motion.
- Header menampilkan logo ite.food yang tidak dapat diklik. Saat pencarian resep dibuka, nama/logo berada di kiri dan tombol “Cari resep” berada di tengah.
- Halaman awal menyediakan masuk/daftar untuk menyimpan data, serta pilihan “Cari resep” sebagai tamu.
- Form masuk dan daftar memakai API autentikasi yang sudah ada dan mengecek sesi pengguna saat halaman dibuka.
- Tombol “Keluar” ditampilkan di sisi kanan header saat pengguna yang sudah masuk membuka pencarian resep. Tombol memanggil `/api/auth/logout`; jika gagal, pesan error ditampilkan.
- Anggaran menerima nominal kustom tanpa batas atas; tombol nominal rekomendasi tetap tersedia.
- Pemilihan alat masak menggunakan carousel yang berpindah satu item setiap kali tombol panah ditekan. Kategori alat dihilangkan.
- UI lama untuk perencana menu dirombak agar alur landing, anggaran, dan alat masak menjadi fokus.

## File utama

- `components/LandingExperience.tsx` — landing page, alur autentikasi, anggaran, alat masak, serta tombol keluar.
- `app/globals.css` — styling landing page, header, form, dan carousel.
- `components/ui/button.tsx` dan `components/ui/input.tsx` — komponen UI lokal.
- `app/api/auth/logout/route.ts` — endpoint keluar yang menghapus sesi.
- `data/options.ts` dan `data/cooking-tools.ts` — data/logic anggaran dan alat masak.

## Validasi dan catatan

- Build, lint, test, dan pemeriksaan visual browser belum dijalankan untuk perubahan terbaru.
- Fitur masuk/daftar/keluar bergantung pada API autentikasi dan database yang berfungsi.
- Posisi kamera 3D dapat disesuaikan melalui nilai `kitchenCamera` di `components/LandingExperience.tsx`.
