import { notFound } from "next/navigation";
import { db } from "@/backend/lib/db";
import { getSession } from "@/backend/lib/auth";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { OrderEditor } from "@/frontend/components/admin/OrderEditor";
import { DeleteButton } from "@/frontend/components/admin/ActionForm";
import { whatsappLink } from "@/backend/lib/po";
import { productOptions } from "@/backend/lib/productOptions";
import { deleteOrder, updateOrder } from "@/backend/actions/orders";

export const metadata = { title: "Detail PO" };

export default async function OrderPage({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const [order, products, session] = await Promise.all([
    db.manualOrder.findUnique({ where: { id }, include: { items: true } }), productOptions(), getSession(),
  ]);
  if (!order) notFound();
  const saved = (await searchParams).saved;
  return (
    <>
      <PageHead title={order.customerName} lead={`Kode ${order.code} · dicatat ${new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(order.createdAt)}`}
        action={<a className="btn btn-line" target="_blank" rel="noopener noreferrer" href={whatsappLink(order.customerWhatsapp)}>Chat pelanggan</a>} />
      {saved && <p className="mb-6 border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">PO tersimpan.</p>}
      <OrderEditor products={products} action={updateOrder} order={{
        ...order,
        fulfillmentDate: order.fulfillmentDate.toISOString().slice(0, 10),
        items: order.items.map(({ productId, productName, variantSummary, unitPrice, quantity }) => ({ productId, productName, variantSummary, unitPrice, quantity })),
      }} />
      {session?.role === "OWNER" && <div className="mt-10 border-t border-line pt-6"><DeleteButton action={deleteOrder.bind(null, order.id)} label="Hapus pesanan ini" /></div>}
    </>
  );
}
