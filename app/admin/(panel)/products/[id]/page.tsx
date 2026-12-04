import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ProductEditor } from "@/frontend/components/admin/ProductEditor";
import { DeleteButton } from "@/frontend/components/admin/ActionForm";
import { deleteProduct, updateProduct } from "@/backend/actions/products";

export const metadata = { title: "Ubah produk" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } } }),
    db.productCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHead title={product.name} action={<Link href={`/products/${product.slug}`} target="_blank" className="btn btn-line">Lihat di situs</Link>} />
      {(await searchParams).saved && <p className="mb-6 border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Produk tersimpan.</p>}
      <ProductEditor categories={categories} action={updateProduct} product={product} />
      <div className="mt-10 border-t border-line pt-6">
        <DeleteButton action={deleteProduct.bind(null, product.id)} label="Hapus produk" confirmText="Hapus produk ini? Riwayat pesanan tetap tersimpan, tetapi produk hilang dari situs. Untuk menyembunyikan sementara, matikan 'Tampil di situs'." />
      </div>
    </>
  );
}
