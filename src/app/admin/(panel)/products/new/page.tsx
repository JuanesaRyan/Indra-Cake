import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/PageHead";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { createProduct } from "../actions";

export const metadata = { title: "Tambah produk" };

export default async function NewProduct() {
  const categories = await db.productCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (<><PageHead title="Tambah produk" /><ProductEditor categories={categories} action={createProduct} /></>);
}
