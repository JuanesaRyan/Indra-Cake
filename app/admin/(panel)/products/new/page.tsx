import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ProductEditor } from "@/frontend/components/admin/ProductEditor";
import { createProduct } from "@/backend/actions/products";

export const metadata = { title: "Tambah produk" };

export default async function NewProduct() {
  const categories = await db.productCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (<><PageHead title="Tambah produk" /><ProductEditor categories={categories} action={createProduct} /></>);
}
