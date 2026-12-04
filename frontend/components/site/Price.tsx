import { formatRupiah, strikePrice } from "@/backend/lib/po";

type Props = { value: number; strikePercent: number; quantity?: number; strike?: number | null; className?: string };

/** Unit price × quantity with the struck "normal" price before it; the strike is per unit, so totals add up. Sizes follow the parent's font size. */
export function Price({ value, strikePercent, quantity = 1, strike: override, className = "" }: Props) {
  const unitStrike = strikePrice(value, strikePercent);
  const strike = override !== undefined ? override : unitStrike && unitStrike * quantity;
  value = value * quantity;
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
