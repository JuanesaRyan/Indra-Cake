export const ORDER_STATUS: Record<string, string> = {
  PENDING_CONFIRMATION: "Menunggu konfirmasi", AWAITING_DP: "Menunggu DP", CONFIRMED: "Terkonfirmasi", IN_PRODUCTION: "Diproduksi",
  READY_FOR_PICKUP: "Siap diambil", OUT_FOR_DELIVERY: "Dalam pengiriman", COMPLETED: "Selesai", CANCELLED: "Dibatalkan",
};
export const PAYMENT_STATUS: Record<string, string> = { UNPAID: "Belum bayar", DP_PAID: "DP diterima", PAID_IN_FULL: "Lunas", REFUNDED: "Dikembalikan" };
export const FULFILLMENT: Record<string, string> = { PICKUP: "Ambil sendiri", DELIVERY: "Dikirim" };
export const FEATURE_TAG: Record<string, string> = { BEST_SELLER: "Terlaris", SIGNATURE: "Signature", SEASONAL: "Musiman", NEW_ARRIVAL: "Baru" };
export const VARIANT_TYPE: Record<string, string> = { SIZE: "Ukuran", PACKAGING: "Kemasan", COLOR: "Warna", TOPPING: "Topping", FLAVOR: "Rasa", CUSTOM: "Lainnya" };

/** Amount still owed on an order. */
export function remainingBalance(o: { totalAmount: number; dpAmount: number; dpReceived: boolean; paymentStatus: string }) {
  if (o.paymentStatus === "PAID_IN_FULL" || o.paymentStatus === "REFUNDED") return 0;
  return Math.max(0, o.totalAmount - (o.dpReceived ? o.dpAmount : 0));
}
