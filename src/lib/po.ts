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

export type OrderMessageInput = {
  productName: string;
  selections: { group: string; option: string }[];
  quantity: number;
  unitPrice: number;
  date: string;
  fulfillment: "PICKUP" | "DELIVERY";
  notes?: string;
  customization?: string;
};

export function buildOrderMessage(o: OrderMessageInput): string {
  const lines = [
    "Halo Indra Cake,",
    "",
    "Saya ingin melakukan pre-order.",
    "",
    `Produk: ${o.productName}`,
    ...o.selections.map((s) => `${s.group}: ${s.option}`),
    `Jumlah: ${o.quantity}`,
    `Harga satuan: ${formatRupiah(o.unitPrice)}`,
    `Estimasi total: ${formatRupiah(o.unitPrice * o.quantity)}`,
    `Tanggal diminta: ${formatDateId(o.date)}`,
    `Pengambilan: ${o.fulfillment === "PICKUP" ? "Ambil sendiri" : "Dikirim"}`,
  ];
  if (o.customization?.trim()) lines.push(`Permintaan khusus: ${o.customization.trim()}`);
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
