/**
 * Seeds real business data supplied by the owner (prices, contact, address).
 * Anything marked [LENGKAPI] is an editable placeholder, not a business fact.
 * The admin account comes from ADMIN_EMAIL / ADMIN_PASSWORD — never hardcoded.
 * Safe to run on every deploy: existing rows are never overwritten.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
    // Only creates the account; an existing account keeps the password changed in the dashboard.
    await db.adminUser.upsert({
      where: { email },
      update: {},
      create: { email, name: "Pemilik Indra Cake", role: "OWNER", passwordHash: await bcrypt.hash(password, 12) },
    });
  } else if ((await db.adminUser.count()) === 0) {
    console.warn("No admin account yet: set ADMIN_EMAIL and ADMIN_PASSWORD, then redeploy or run npm run db:seed.");
  }

  await db.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      businessName: "Indra Cake",
      logoUrl: "/images/logo.png",
      whatsappNumber: "6281280147575",
      address: "Jalan Raden Patah, RT.02/RW.04, Desa Gemurung, Kecamatan Gedangan, Kabupaten Sidoarjo, Jawa Timur",
      instagramUrl: "https://www.instagram.com/byindracake",
      mapsUrl: "https://maps.app.goo.gl/K6RpHDsVLCPSNgJv9",
      mapsEmbedQuery: "Pury Buana A3, Jl. Raden Patah No.A3, Gemurung, Gedangan, Sidoarjo, Jawa Timur 61254",
      serviceCoverage: "Sidoarjo dan Surabaya. Pengiriman ke luar kota, termasuk Bali, dapat diatur setelah konfirmasi melalui WhatsApp.",
      footerDescription: "Kue lapis dan kue kering tradisional, dibuat berdasarkan pesanan di Sidoarjo.",
      poMinLeadDays: 3,
      poMaxLeadDays: 60,
      poRecommendedDays: 7,
      dpPolicy: "[LENGKAPI] Pesanan diproses setelah DP diterima. Besaran DP dan batas waktunya dikonfirmasi melalui WhatsApp.",
      paymentInstructions: "Pembayaran melalui transfer bank atau QRIS. Detail rekening dan kode QRIS dikirim melalui WhatsApp setelah pesanan dikonfirmasi.",
      deliveryInfo: "Pesanan bisa diambil sendiri di Gemurung, Gedangan, atau dikirim ke alamat Anda. Ongkos kirim dihitung sesuai lokasi dan dikonfirmasi melalui WhatsApp.",
      privacyPolicy: "[LENGKAPI] Kami hanya menggunakan nama, nomor WhatsApp, dan alamat yang Anda kirimkan untuk memproses pesanan. Data tidak dibagikan kepada pihak lain kecuali kurir pengiriman.\n\nSitus ini tidak menyimpan data pelanggan melalui formulir; pemesanan dilanjutkan di WhatsApp.",
      termsContent: "[LENGKAPI] Semua produk dibuat berdasarkan pre-order. Pesanan paling lambat H-3 sebelum tanggal pengambilan atau pengiriman.\n\nPesanan dianggap terkonfirmasi setelah dikonfirmasi oleh Indra Cake melalui WhatsApp dan DP diterima.\n\nPembayaran melalui transfer bank atau QRIS.",
    },
  });

  await db.homepageContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      announcement: "Pre-order dibuka. Pesan paling lambat H-3 sebelum tanggal yang Anda inginkan.",
      heroHeadline: "Lapis demi lapis, dibuat untuk meja Anda.",
      heroDescription: "Kue lapis, nastar, dan kue salju tradisional dari Sidoarjo. Dibuat per pesanan, dikemas untuk dibagikan.",
      heroImageUrl: "/images/lapis-legit-block.jpg",
      introHeading: "Kue rumahan, disajikan dengan hormat.",
      introBody: "Indra Cake membuat kue tradisional Indonesia dalam jumlah terbatas, hanya berdasarkan pesanan. Kami percaya kue yang biasa hadir di meja keluarga layak disajikan dengan perhatian yang sama seperti hidangan istimewa.\n\nSetiap toples dan loyang disiapkan untuk tanggal yang Anda pilih.",
      introImageUrl: "/images/indra-cake-jars.jpg",
      philosophyHeading: "Warisan rasa, cara penyajian yang baru.",
      philosophyBody: "Resep tradisional dari dapur keluarga, termasuk kekhasan kue Bangka Belitung, kami sajikan dengan kemasan yang rapi dan layak diberikan sebagai hadiah.",
      philosophyImageUrl: "/images/lapis-slices-fork.jpg",
      customOrderHeading: "Pesanan khusus untuk acara Anda.",
      customOrderBody: "Untuk hampers, acara keluarga, atau jumlah besar, ceritakan kebutuhan Anda. Kami bantu atur ukuran, kemasan, dan jadwalnya melalui WhatsApp.",
      customOrderImageUrl: "/images/pineapple-tart-wrapped.jpg",
      storyBody: "Indra Cake berdiri di Sidoarjo pada tahun 2025.\n\n[LENGKAPI] Ceritakan asal-usul Indra Cake: siapa yang memulai, resep dari mana, dan apa yang membuat kue Anda berbeda. Teks ini dapat diubah di dasbor admin.",
    },
  });

  const categories = [
    { slug: "kue-lapis", name: "Kue Lapis", description: "Lapis legit yang dipanggang lapis demi lapis.", imageUrl: "/images/lapis-strawberry.jpg", sortOrder: 1 },
    { slug: "kue-nastar", name: "Kue Nastar", description: "Kue kering berisi selai nanas.", imageUrl: "/images/nastar-pineapple-jam.jpg", sortOrder: 2 },
    { slug: "kue-salju", name: "Kue Salju", description: "Kue kering rapuh bertabur gula halus.", imageUrl: "/images/salju-plate.jpg", sortOrder: 3 },
    { slug: "khas-bangka-belitung", name: "Khas Bangka Belitung", description: "Kue khas Bangka Belitung pilihan.", imageUrl: "/images/nastar-pineapple-tray.jpg", sortOrder: 4 },
  ];
  const cat: Record<string, string> = {};
  for (const c of categories) cat[c.slug] = (await db.productCategory.upsert({ where: { slug: c.slug }, update: {}, create: c })).id;

  const products = [
    {
      slug: "lapis-legit", name: "Lapis Legit", categoryId: cat["kue-lapis"], basePrice: 400000, isFeatured: true, featureTag: "SIGNATURE" as const, sortOrder: 1,
      shortDescription: "Lapis legit loyang 18 × 18 cm, dipanggang lapis demi lapis.",
      description: "Lapis legit dipanggang satu lapis demi satu lapis hingga membentuk garis-garis tipis yang khas. Disajikan utuh dalam loyang 18 × 18 cm, cocok untuk acara keluarga maupun hadiah.",
      images: ["/images/lapis-legit-block.jpg", "/images/lapis-strawberry.jpg", "/images/lapis-slices-fork.jpg"],
      variant: { name: "Ukuran", type: "SIZE" as const, options: [["18 × 18 cm", 0]] as [string, number][] },
    },
    {
      slug: "kue-nastar", name: "Kue Nastar", categoryId: cat["kue-nastar"], basePrice: 50000, isFeatured: true, featureTag: "BEST_SELLER" as const, sortOrder: 2,
      shortDescription: "Nastar berisi selai nanas, tersedia 300 gr dan 750 gr.",
      description: "Kue kering lembut berisi selai nanas, dikemas dalam toples. Tersedia dalam dua ukuran untuk disajikan di rumah atau dijadikan bingkisan.",
      images: ["/images/nastar-pineapple-jam.jpg", "/images/nastar-jars-gold.jpg", "/images/nastar-leaf.jpg"],
      variant: { name: "Kemasan", type: "PACKAGING" as const, options: [["Toples 300 gr", 0], ["Toples 750 gr", 75000]] as [string, number][] },
    },
    {
      slug: "kue-salju", name: "Kue Salju", categoryId: cat["kue-salju"], basePrice: 50000, isFeatured: true, featureTag: "SIGNATURE" as const, sortOrder: 3,
      shortDescription: "Kue salju bertabur gula halus, toples 400 gr.",
      description: "Kue kering yang rapuh dan lumer di mulut, dibalut gula halus. Dikemas dalam toples 400 gr.",
      images: ["/images/salju-plate.jpg", "/images/salju-jar.jpg", "/images/salju-cheese-stack.jpg"],
      variant: { name: "Kemasan", type: "PACKAGING" as const, options: [["Toples 400 gr", 0]] as [string, number][] },
    },
  ];
  for (const p of products) {
    if (await db.product.findUnique({ where: { slug: p.slug } })) continue;
    const { images, variant, ...data } = p;
    await db.product.create({
      data: {
        ...data,
        preOrderNote: "Pesan paling lambat H-3. Disarankan H-7 untuk tanggal ramai.",
        images: { create: images.map((url, i) => ({ url, alt: `${p.name} Indra Cake`, sortOrder: i })) },
        variants: { create: [{ name: variant.name, type: variant.type, options: { create: variant.options.map(([label, priceAdjustment], i) => ({ label, priceAdjustment, sortOrder: i })) } }] },
      },
    });
  }

  if ((await db.galleryImage.count()) === 0) {
    const gallery: [string, string][] = [
      ["/images/indra-cake-jars.jpg", "Toples kue kering berlabel Indra Cake"],
      ["/images/lapis-legit-block.jpg", "Lapis legit utuh dengan irisan di atasnya"],
      ["/images/nastar-pineapple-tray.jpg", "Nastar berbentuk nanas di atas loyang"],
      ["/images/salju-plate.jpg", "Kue salju bertabur gula halus"],
      ["/images/pineapple-tart-wrapped.jpg", "Kue nanas dalam kemasan individual"],
      ["/images/lapis-strawberry.jpg", "Potongan lapis legit dengan stroberi"],
      ["/images/nastar-jars-gold.jpg", "Toples nastar bertutup emas"],
      ["/images/jars-salju-nastar.jpg", "Toples kue salju dan nastar"],
      ["/images/nastar-leaf.jpg", "Nastar berbentuk daun"],
    ];
    await db.galleryImage.createMany({ data: gallery.map(([url, alt], i) => ({ url, alt, sortOrder: i })) });
  }

  if ((await db.faq.count()) === 0) {
    const faqs: [string, string][] = [
      ["Kapan batas waktu pemesanan?", "Semua produk dibuat berdasarkan pre-order. Pesan paling lambat H-3 sebelum tanggal pengambilan atau pengiriman. Untuk tanggal ramai, kami sarankan memesan H-7."],
      ["Bagaimana cara memesan?", "Pilih produk dan ukurannya di halaman koleksi, isi tanggal dan jumlah, lalu tekan tombol pesan. Pesan WhatsApp akan terisi otomatis untuk dikirim ke kami."],
      ["Apa metode pembayarannya?", "Transfer bank atau QRIS. Detail pembayaran dikirim melalui WhatsApp setelah pesanan dikonfirmasi."],
      ["Apakah pesanan saya langsung terkonfirmasi?", "Belum. Pesanan terkonfirmasi setelah kami membalas di WhatsApp dan DP diterima."],
      ["Ke mana saja pengirimannya?", "Sidoarjo dan Surabaya. Pengiriman ke luar kota, termasuk Bali, bisa diatur setelah konfirmasi."],
    ];
    await db.faq.createMany({ data: faqs.map(([question, answer], i) => ({ question, answer, sortOrder: i })) });
  }

  if ((await db.journalArticle.count()) === 0) {
    await db.journalArticle.create({
      data: {
        title: "[CONTOH] Mengenal lapis legit",
        slug: "contoh-mengenal-lapis-legit",
        excerpt: "Draf contoh. Ganti atau hapus sebelum diterbitkan.",
        content: "Ini artikel contoh untuk menunjukkan tata letak jurnal. Artikel ini belum diterbitkan dan tidak tampil di situs.\n\nTulis cerita Anda sendiri dari dasbor admin: kisah resep, kue khas Bangka Belitung, atau saran penyajian.",
        coverImageUrl: "/images/lapis-slices-fork.jpg",
        isPublished: false,
      },
    });
  }
  console.log("Seed selesai.");
}

main().finally(() => db.$disconnect());
