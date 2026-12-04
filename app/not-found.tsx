import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[70vh] flex-col items-start justify-center py-24">
      <h1 className="text-6xl md:text-8xl">Halaman tidak ditemukan</h1>
      <p className="mt-6 max-w-md text-umber">Tautan ini mungkin sudah berubah. Lihat koleksi kami atau kembali ke beranda.</p>
      <div className="mt-10 flex gap-3"><Link href="/collections" className="btn btn-dark">Lihat koleksi</Link><Link href="/" className="btn btn-line">Beranda</Link></div>
    </main>
  );
}
