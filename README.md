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

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Prisma 6 · PostgreSQL · Vercel Blob

## Menjalankan secara lokal

Butuh Node.js 22+ dan PostgreSQL.

```bash
npm install
cp .env.example .env        # lalu isi nilainya
npm run db:migrate          # buat tabel
npm run db:seed             # isi data awal + akun pemilik dari ADMIN_EMAIL/ADMIN_PASSWORD
npm run dev                 # http://localhost:3000, admin di /admin
```

Tidak punya PostgreSQL lokal? Jalankan `npx prisma dev -d`, salin URL `postgres://…` yang muncul ke `DATABASE_URL`,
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
3. Isi Environment Variables di Vercel: `DATABASE_URL` (otomatis bila database dibuat lewat tab Storage), `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`. Hubungkan **Vercel Blob** (tab Storage) untuk unggah foto; variabel `BLOB_READ_WRITE_TOKEN` terisi otomatis.
4. Deploy. Script `vercel-build` otomatis menjalankan `prisma migrate deploy` dan seed (aman diulang: data yang sudah ada tidak ditimpa, akun admin hanya dibuat bila belum ada).
5. Masuk ke `/admin` dengan akun pemilik, lalu ganti kata sandi di **Pengaturan**.

## Integrasi yang butuh kredensial pemilik

| Layanan | Variabel | Tanpa kredensial |
| --- | --- | --- |
| PostgreSQL | `DATABASE_URL` | Situs tidak bisa berjalan |
| Vercel Blob (unggah foto) | `BLOB_READ_WRITE_TOKEN` | Unggahan disimpan di `/public/uploads` saat lokal; di Vercel unggahan ditolak dengan pesan yang jelas. Foto dari HP otomatis diperkecil di browser sebelum diunggah. |
| Domain | `NEXT_PUBLIC_SITE_URL` | Canonical dan sitemap memakai `http://localhost:3000` |

## Catatan konten

- Harga, alamat, WhatsApp, Instagram, lokasi peta, dan metode pembayaran (transfer bank / QRIS lewat WhatsApp) berasal dari pemilik.
- Teks bertanda **`[LENGKAPI]`** adalah isian sementara (kebijakan DP, cerita brand, kebijakan privasi, syarat & ketentuan). Ganti di dasbor.
- Satu artikel jurnal berlabel **`[CONTOH]`** dibuat sebagai draf dan tidak tampil di situs.
- Testimoni sengaja kosong. Tambahkan hanya ulasan asli pelanggan.
- Harga jual Rp 50.000 / Rp 125.000 / Rp 400.000, tampil dengan harga coret (+25%, atur di Pengaturan).
- Foto berasal dari pemilik. Beberapa foto contoh yang diberikan bertanda air situs lain dan tidak dipakai. Beberapa foto lain tampak seperti foto stok/AI; ganti dengan foto produk asli bila tersedia.

## Struktur

```
database/            skema Prisma, migrasi, dan data awal (seed)
backend/
  lib/               logika server: koneksi database, sesi admin, unggah foto, pencarian,
                     aturan pre-order dan pesan WhatsApp (diuji di *.test.ts)
  actions/           server actions dasbor admin (produk, PO, galeri, pengaturan, login, ...)
frontend/
  components/site/   komponen situs publik (header, kartu produk, daftar pesanan, animasi)
  components/admin/  komponen dasbor admin (form, editor produk dan PO)
  styles/            CSS global dan token warna
app/                 rute Next.js: halaman publik di (site)/, dasbor di admin/ (menghubungkan frontend ke backend)
public/images/       foto produk dan logo
demo-video/          video demo, storyboard, dan skrip pembuatnya
```

## Batasan yang diketahui

- Rate limit login disimpan di memori per instance. Untuk banyak instance, pindahkan ke Redis/Upstash.
- Ukuran unggahan maksimal 4 MB per gambar setelah diperkecil (batas body Vercel 4,5 MB per permintaan).
- Semua halaman publik dirender dinamis agar perubahan dari dasbor langsung tampil.
