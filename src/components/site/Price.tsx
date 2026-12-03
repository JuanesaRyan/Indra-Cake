import { formatRupiah, strikePrice } from "@/lib/po";

/** Real price with the struck-through "normal" price before it; sizes follow the parent's font size. */
export function Price({ value, strikePercent, className = "" }: { value: number; strikePercent: number; className?: string }) {
  const strike = strikePrice(value, strikePercent);
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-[0.35em] ${className}`}>
      {strike && (
        <s className="whitespace-nowrap font-sans text-[0.42em] font-normal text-umber decoration-umber/70 tabular-nums">
          <span className="sr-only">Harga normal </span>{formatRupiah(strike)}
        </s>
      )}
      <span className="whitespace-nowrap tabular-nums">{strike && <span className="sr-only">Harga sekarang </span>}{formatRupiah(value)}</span>
    </span>
  );
}
