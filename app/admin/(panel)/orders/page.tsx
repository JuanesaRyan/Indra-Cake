import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/backend/lib/db";
import { formatRupiah } from "@/backend/lib/po";
import { ORDER_STATUS, PAYMENT_STATUS, remainingBalance } from "@/backend/lib/labels";
import { PageHead } from "@/frontend/components/admin/PageHead";

export const metadata = { title: "Pesanan PO" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in ORDER_STATUS ? (sp.status as OrderStatus) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const orders = await db.manualOrder.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ customerName: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { customerWhatsapp: { contains: q } }] } : {}),
    },
    orderBy: { fulfillmentDate: "asc" }, include: { items: true }, take: 200,
  });
  return (
    <>
      <PageHead title="Pesanan PO" lead="Catatan pre-order yang dikonfirmasi lewat WhatsApp. Bukan checkout otomatis." action={<Link href="/admin/orders/new" className="btn btn-dark">Catat PO baru</Link>} />
      <form className="mb-6 flex flex-wrap items-end gap-4">
        <label className="min-w-48"><span className="label">Status</span>
          <select name="status" defaultValue={status ?? ""} className="field"><option value="">Semua status</option>{Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="min-w-56 flex-1"><span className="label">Cari nama, kode, atau nomor</span><input name="q" defaultValue={q} className="field" /></label>
        <button className="btn btn-line !min-h-10">Terapkan</button>
      </form>
      <div className="overflow-x-auto border border-line bg-ivory">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-line text-xs text-umber"><tr>
            {["Tanggal", "Pelanggan", "Produk", "Total", "Sisa", "Pembayaran", "Status"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-cream/50">
                <td className="px-4 py-3 whitespace-nowrap"><Link className="font-semibold link-under" href={`/admin/orders/${o.id}`}>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" }).format(o.fulfillmentDate)}</Link><span className="block text-xs text-umber">{o.code}</span></td>
                <td className="px-4 py-3">{o.customerName}<span className="block text-xs text-umber">+{o.customerWhatsapp}</span></td>
                <td className="px-4 py-3 text-xs">{o.items.map((i) => `${i.quantity}× ${i.productName}${i.variantSummary ? ` (${i.variantSummary})` : ""}`).join(", ")}</td>
                <td className="px-4 py-3 tabular-nums">{formatRupiah(o.totalAmount)}</td>
                <td className="px-4 py-3 tabular-nums">{formatRupiah(remainingBalance(o))}</td>
                <td className="px-4 py-3">{PAYMENT_STATUS[o.paymentStatus]}</td>
                <td className="px-4 py-3">{ORDER_STATUS[o.status]}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-umber">Belum ada pesanan. Catat PO setelah pelanggan mengonfirmasi di WhatsApp.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
