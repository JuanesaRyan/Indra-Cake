import { PageHead } from "@/components/admin/PageHead";
import { OrderEditor } from "@/components/admin/OrderEditor";
import { productOptions } from "../productOptions";
import { createOrder } from "../actions";

export const metadata = { title: "Catat PO baru" };

export default async function NewOrderPage() {
  return (
    <>
      <PageHead title="Catat PO baru" lead="Isi setelah pelanggan mengirim pesanan lewat WhatsApp." />
      <OrderEditor products={await productOptions()} action={createOrder} />
    </>
  );
}
