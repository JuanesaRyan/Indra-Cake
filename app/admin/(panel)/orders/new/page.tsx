import { PageHead } from "@/frontend/components/admin/PageHead";
import { OrderEditor } from "@/frontend/components/admin/OrderEditor";
import { productOptions } from "@/backend/lib/productOptions";
import { createOrder } from "@/backend/actions/orders";

export const metadata = { title: "Catat PO baru" };

export default async function NewOrderPage() {
  return (
    <>
      <PageHead title="Catat PO baru" lead="Isi setelah pelanggan mengirim pesanan lewat WhatsApp." />
      <OrderEditor products={await productOptions()} action={createOrder} />
    </>
  );
}
