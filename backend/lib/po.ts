// Pure pre-order helpers shared by the client form, server validation and tests.

export type PoWindow = { minLeadDays: number; maxLeadDays: number };

/** Today's date in Asia/Jakarta as YYYY-MM-DD. */
export function todayInJakarta(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);
}

function dayNumber(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

export function addDays(isoDate: string, days: number): string {
  return new Date((dayNumber(isoDate) + days) * 86_400_000).toISOString().slice(0, 10);
}

/** Returns an error message, or null when the requested date respects the PO window. */
export function validatePoDate(requested: string, window: PoWindow, today = todayInJakarta()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(requested)) return "Pilih tanggal pengambilan atau pengiriman.";
  const lead = dayNumber(requested) - dayNumber(today);
  if (lead < window.minLeadDays)
    return `Pre-order ditutup H-${window.minLeadDays}. Tanggal paling cepat: ${formatDateId(addDays(today, window.minLeadDays))}.`;
  if (lead > window.maxLeadDays)
    return `Pre-order dibuka paling lama ${window.maxLeadDays} hari sebelumnya.`;
  return null;
}

export function formatDateId(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "UTC" }).format(new Date(isoDate + "T00:00:00Z"));
}

export function formatRupiah(amount: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(amount);
}

export type OrderLine = {
  productName: string;
  selections: { group: string; option: string }[];
  quantity: number;
  unitPrice: number;
  note?: string;
};

export type OrderListInput = {
  items: OrderLine[];
  date: string;
  fulfillment: "PICKUP" | "DELIVERY";
  notes?: string;
};

export const orderTotal = (items: OrderLine[]) => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

/** One WhatsApp message listing every product the visitor picked. */
export function buildOrderListMessage(o: OrderListInput): string {
  const lines = ["Halo Indra Cake,", "", "Saya ingin melakukan pre-order:", ""];
  o.items.forEach((item, i) => {
    const variant = item.selections.map((s) => `${s.group}: ${s.option}`).join(", ");
    lines.push(`${i + 1}. ${item.productName}${variant ? ` (${variant})` : ""}`);
    lines.push(`   ${item.quantity} x ${formatRupiah(item.unitPrice)} = ${formatRupiah(item.unitPrice * item.quantity)}`);
    if (item.note?.trim()) lines.push(`   Permintaan khusus: ${item.note.trim()}`);
  });
  lines.push(
    "",
    `Estimasi total: ${formatRupiah(orderTotal(o.items))}`,
    `Tanggal diminta: ${formatDateId(o.date)}`,
    `Pengambilan: ${o.fulfillment === "PICKUP" ? "Ambil sendiri" : "Dikirim"}`,
  );
  if (o.notes?.trim()) lines.push(`Catatan: ${o.notes.trim()}`);
  lines.push("", "Mohon konfirmasi ketersediaan produk dan ketentuan DP-nya.", "", "Terima kasih.");
  return lines.join("\n");
}

/** Digits only, Indonesian local 08… converted to 628…. */
export function normalizeWhatsapp(number: string): string {
  const digits = number.replace(/\D/g, "");
  return digits.startsWith("0") ? "62" + digits.slice(1) : digits;
}

export function whatsappLink(number: string, message?: string): string {
  const base = `https://wa.me/${normalizeWhatsapp(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** The struck-through "normal" price shown next to a real price: +percent, rounded up to the thousand, keeping a ...999 ending. */
export function strikePrice(price: number, percent: number): number | null {
  if (!percent || percent <= 0 || price <= 0) return null;
  const rounded = Math.ceil((price * (100 + percent)) / 100 / 1000) * 1000;
  return price % 1000 === 999 ? rounded - 1 : rounded;
}
