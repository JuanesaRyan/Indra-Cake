"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/auth";
import { adminAction } from "@/backend/lib/admin-action";
import { normalizeWhatsapp } from "@/backend/lib/po";

const item = z.object({
  productId: z.string().nullable(),
  productName: z.string().trim().min(1, "wajib diisi").max(120),
  variantSummary: z.string().trim().max(200).nullable(),
  unitPrice: z.number().int().min(0),
  quantity: z.number().int().min(1),
});
const schema = z.object({
  customerName: z.string().trim().min(1, "wajib diisi").max(120),
  customerWhatsapp: z.string().trim().min(8, "nomor tidak valid").max(20),
  fulfillmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "pilih tanggal"),
  fulfillmentMethod: z.enum(["PICKUP", "DELIVERY"]),
  deliveryAddress: z.string().trim().max(500).nullable(),
  totalAmount: z.number().int().min(0),
  dpAmount: z.number().int().min(0),
  dpReceived: z.boolean(),
  paymentStatus: z.enum(["UNPAID", "DP_PAID", "PAID_IN_FULL", "REFUNDED"]),
  status: z.enum(["PENDING_CONFIRMATION", "AWAITING_DP", "CONFIRMED", "IN_PRODUCTION", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "COMPLETED", "CANCELLED"]),
  customerNotes: z.string().trim().max(1000).nullable(),
  internalNotes: z.string().trim().max(2000).nullable(),
  items: z.array(item).min(1, "tambahkan minimal satu produk"),
}).refine((o) => o.dpAmount <= o.totalAmount, { message: "DP tidak boleh melebihi total", path: ["dpAmount"] });

function parse(fd: FormData) {
  const data = schema.parse(JSON.parse(String(fd.get("payload"))));
  return {
    ...data,
    customerWhatsapp: normalizeWhatsapp(data.customerWhatsapp),
    fulfillmentDate: new Date(data.fulfillmentDate),
    items: data.items.map((i) => ({ ...i, subtotal: i.unitPrice * i.quantity })),
  };
}

const code = () => `IC-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export const createOrder = adminAction(async (fd) => {
  const { items, dpReceived, ...rest } = parse(fd);
  const order = await db.manualOrder.create({
    data: { ...rest, dpReceived, dpReceivedAt: dpReceived ? new Date() : null, code: code(), items: { create: items } },
  });
  redirect(`/admin/orders/${order.id}?saved=1`);
});

export const updateOrder = adminAction(async (fd) => {
  const id = String(fd.get("id"));
  const { items, dpReceived, ...rest } = parse(fd);
  const prev = await db.manualOrder.findUniqueOrThrow({ where: { id }, select: { dpReceived: true, dpReceivedAt: true } });
  await db.$transaction([
    db.orderItem.deleteMany({ where: { orderId: id } }),
    db.manualOrder.update({
      where: { id },
      data: { ...rest, dpReceived, dpReceivedAt: dpReceived ? (prev.dpReceivedAt ?? new Date()) : null, items: { create: items } },
    }),
  ]);
  return "Pesanan diperbarui.";
});

export async function deleteOrder(id: string) {
  await requireAdmin("OWNER");
  await db.manualOrder.delete({ where: { id } });
  redirect("/admin/orders");
}
