# Indra Cake

Situs dan dasbor admin untuk **Indra Cake**, kue lapis dan kue kering tradisional dari Sidoarjo.
Pelanggan memilih produk, ukuran, jumlah, dan tanggal, lalu pesanan dikirim lewat **WhatsApp** dengan pesan yang sudah terisi.
Tidak ada keranjang, akun pelanggan, atau payment gateway. Semua pesanan bersifat pre-order dan dikonfirmasi manual.

## Isi proyek

| Bagian | Isi |
| --- | --- |
| Situs publik | Beranda, Our Story, Koleksi (filter kategori + pencarian), Detail produk + form pre-order, Custom Order, Galeri (lightbox), Testimoni, Jurnal, Contact (Google Maps), FAQ, Kebijakan Privasi, Syarat & Ketentuan |
| Pre-order WhatsApp | Variasi dan harga dari database, validasi batas H-3 (zona Asia/Jakarta), pesan WhatsApp ter-encode ke `wa.me/6281280147575` |
| Dasbor admin (`/admin`) | Ringkasan, Pesanan PO manual (DP, sisa tagihan, status), Produk (variasi + foto), Kategori, Konten beranda, Galeri (urutan), Testimoni, Jurnal (SEO), FAQ, Pengaturan bisnis, Akun admin (Pemilik/Staf) |
| SEO | Metadata per halaman, canonical, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD `Bakery`, `Product`, `FAQPage` |
| Keamanan | Bcrypt, sesi JWT di cookie `httpOnly`, semua aksi admin dicek di server, validasi Zod, rate limit login, validasi tipe & ukuran gambar |

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Prisma 6 · PostgreSQL · Cloudinary

## Menjalankan secara lokal

Butuh Node.js 22+ dan PostgreSQL.

```bash
npm install
cp .env.example .env        # lalu isi nilainya
npm run db:migrate          # buat tabel
npm run db:seed             # isi data awal + akun pemilik dari ADMIN_EMAIL/ADMIN_PASSWORD
npm run dev                 # http://localhost:3000, admin di /admin
```

Tidak punya PostgreSQL lokal? Jalankan `npx prisma dev -d`, salin URL `postgres://…` yang muncul ke `DATABASE_URL` dan `DIRECT_URL`,
lalu tambahkan `&connection_limit=1&pgbouncer=true` di akhir `DATABASE_URL`.

Perintah lain:

```bash
npm test          # uji logika pre-order dan pesan WhatsApp
npm run lint
npm run build     # build produksi
```

## Deploy ke Vercel

1. Buat database PostgreSQL terkelola (mis. Neon, Supabase, atau Prisma Postgres lewat Vercel Marketplace).
2. Impor repo ini di Vercel. Framework terdeteksi otomatis sebagai Next.js.
3. Isi Environment Variables di Vercel: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
4. Jalankan migrasi dan seed sekali ke database produksi dari komputer Anda:
   ```bash
   DATABASE_URL="…" DIRECT_URL="…" ADMIN_EMAIL="…" ADMIN_PASSWORD="…" npm run db:deploy
   DATABASE_URL="…" DIRECT_URL="…" ADMIN_EMAIL="…" ADMIN_PASSWORD="…" npm run db:seed
   ```
   Untuk setiap perubahan skema berikutnya, jalankan lagi `npm run db:deploy` sebelum atau sesudah deploy.
5. Deploy. Masuk ke `/admin` dengan akun pemilik, lalu ganti kata sandi di **Pengaturan**.

## Integrasi yang butuh kredensial pemilik

| Layanan | Variabel | Tanpa kredensial |
| --- | --- | --- |
| PostgreSQL | `DATABASE_URL`, `DIRECT_URL` | Situs tidak bisa berjalan |
| Cloudinary (unggah gambar) | `CLOUDINARY_*` | Unggahan disimpan di `/public/uploads` saat lokal; di Vercel unggahan ditolak dengan pesan yang jelas. Gambar tetap bisa diisi lewat URL. |
| Domain | `NEXT_PUBLIC_SITE_URL` | Canonical dan sitemap memakai `http://localhost:3000` |

## Catatan konten

- Harga, alamat, WhatsApp, Instagram, lokasi peta, dan metode pembayaran (transfer bank / QRIS lewat WhatsApp) berasal dari pemilik.
- Teks bertanda **`[LENGKAPI]`** adalah isian sementara (kebijakan DP, cerita brand, kebijakan privasi, syarat & ketentuan). Ganti di dasbor.
- Satu artikel jurnal berlabel **`[CONTOH]`** dibuat sebagai draf dan tidak tampil di situs.
- Testimoni sengaja kosong. Tambahkan hanya ulasan asli pelanggan.
- Kategori **Khas Bangka Belitung** belum berisi produk (tampil "Segera hadir") sampai produk dan harganya ditambahkan.
- Foto berasal dari pemilik. Beberapa foto contoh yang diberikan bertanda air situs lain dan tidak dipakai. Beberapa foto lain tampak seperti foto stok/AI; ganti dengan foto produk asli bila tersedia.

## Struktur

```
prisma/              skema, migrasi, seed
src/app/(site)/      halaman publik
src/app/admin/       login dan dasbor (semua aksi di actions.ts per bagian)
src/components/      komponen situs dan admin
src/lib/po.ts        aturan pre-order + pembuat pesan WhatsApp (diuji di po.test.ts)
src/lib/auth.ts      sesi admin
src/lib/upload.ts    validasi dan penyimpanan gambar
```

## Batasan yang diketahui

- Rate limit login disimpan di memori per instance. Untuk banyak instance, pindahkan ke Redis/Upstash.
- Ukuran unggahan maksimal 4 MB per gambar (batas body Vercel 4,5 MB per permintaan). Unggah beberapa foto produk besar dalam beberapa kali simpan.
- Semua halaman publik dirender dinamis agar perubahan dari dasbor langsung tampil.
