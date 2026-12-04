import Link from "next/link";
import { db } from "@/backend/lib/db";
import { formatRupiah, todayInJakarta, addDays } from "@/backend/lib/po";
import { ORDER_STATUS, remainingBalance } from "@/backend/lib/labels";
import { Card } from "@/frontend/components/admin/fields";
import { PageHead } from "@/frontend/components/admin/PageHead";

export default async function Overview() {
  const today = todayInJakarta();
  const open = { notIn: ["CANCELLED", "COMPLETED"] as ("CANCELLED" | "COMPLETED")[] };
  const [totalProducts, activeProducts, orders, byStatus, upcoming] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { isActive: true } }),
    db.manualOrder.findMany({ where: { status: { not: "CANCELLED" } }, select: { totalAmount: true, dpAmount: true, dpReceived: true, paymentStatus: true, status: true } }),
    db.manualOrder.groupBy({ by: ["status"], _count: true }),
    db.manualOrder.findMany({
      where: { status: open, fulfillmentDate: { gte: new Date(today), lte: new Date(addDays(today, 14)) } },
      orderBy: { fulfillmentDate: "asc" }, take: 10, include: { items: true },
    }),
  ]);
  const count = (s: string) => byStatus.find((b) => b.status === s)?._count ?? 0;
  const totalOrders = byStatus.reduce((n, b) => n + b._count, 0);
  const revenue = orders.reduce((n, o) => n + o.totalAmount, 0);
  const dpOutstanding = orders.filter((o) => o.status !== "COMPLETED" && !o.dpReceived && o.paymentStatus === "UNPAID").reduce((n, o) => n + o.dpAmount, 0);
  const balance = orders.filter((o) => o.status !== "COMPLETED").reduce((n, o) => n + remainingBalance(o), 0);
  const max = Math.max(1, ...byStatus.map((b) => b._count));

  const stats: [string, string, string?][] = [
    ["Produk aktif", `${activeProducts} / ${totalProducts}`, "/admin/products"],
    ["Total PO tercatat", String(totalOrders), "/admin/orders"],
    ["Menunggu konfirmasi", String(count("PENDING_CONFIRMATION")), "/admin/orders?status=PENDING_CONFIRMATION"],
    ["Terkonfirmasi", String(count("CONFIRMED")), "/admin/orders?status=CONFIRMED"],
    ["Nilai pesanan (tanpa batal)", formatRupiah(revenue)],
    ["DP belum masuk", formatRupiah(dpOutstanding)],
    ["Sisa tagihan", formatRupiah(balance)],
  ];

  return (
    <>
      <PageHead title="Ringkasan" lead="Angka dihitung dari pesanan yang dicatat manual di dasbor." action={<Link href="/admin/orders/new" className="btn btn-dark">Catat PO baru</Link>} />
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, href]) => {
          const body = <><p className="text-sm text-umber">{label}</p><p className="mt-2 font-display text-3xl tabular-nums">{value}</p></>;
          return href ? <Link key={label} href={href} className="bg-ivory p-5 hover:bg-cream">{body}</Link> : <div key={label} className="bg-ivory p-5">{body}</div>;
        })}
      </div>
      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <Card title="Jadwal 14 hari ke depan">
          {upcoming.length ? (
            <ul className="divide-y divide-line">
              {upcoming.map((o) => (
                <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex justify-between gap-4 py-3 hover:bg-cream/50">
                  <span><span className="font-semibold">{o.customerName}</span><span className="block text-xs text-umber">{o.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}</span></span>
                  <span className="text-right text-sm">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" }).format(o.fulfillmentDate)}<span className="block text-xs text-umber">{ORDER_STATUS[o.status]}</span></span>
                </Link></li>
              ))}
            </ul>
          ) : <p className="text-sm text-umber">Belum ada pesanan untuk 14 hari ke depan.</p>}
        </Card>
        <Card title="Pesanan per status">
          <ul className="space-y-3">
            {Object.entries(ORDER_STATUS).map(([k, label]) => (
              <li key={k} className="grid grid-cols-[10rem_1fr_2rem] items-center gap-3 text-sm">
                <span>{label}</span>
                <span className="h-2 bg-cream"><span className="block h-full bg-umber" style={{ width: `${(count(k) / max) * 100}%` }} /></span>
                <span className="text-right tabular-nums">{count(k)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
