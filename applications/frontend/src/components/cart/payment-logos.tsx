/** Tanda metode pembayaran sederhana (teks/SVG generik), dipakai di Cart & Checkout. */
export function PaymentLogos({ compact }: { compact?: boolean }) {
  const items: { key: string; node: React.ReactNode }[] = [
    {
      key: "visa",
      node: <span className="font-black italic text-partner-visa">VISA</span>,
    },
    {
      key: "mc",
      node: (
        <svg viewBox="0 0 32 20" className="h-5 w-8" aria-label="Mastercard">
          <circle cx="12" cy="10" r="8" className="fill-partner-mastercard" />
          <circle
            cx="20"
            cy="10"
            r="8"
            className="fill-partner-mastercard-alt"
            fillOpacity=".9"
          />
        </svg>
      ),
    },
    {
      key: "amex",
      node: (
        <span className="rounded-sm bg-partner-amex px-1 text-[9px] font-bold text-white">
          AMEX
        </span>
      ),
    },
    {
      key: "paypal",
      node: (
        <span className="font-bold italic text-partner-paypal">PayPal</span>
      ),
    },
    {
      key: "apple",
      node: <span className="font-semibold text-black">Apple Pay</span>,
    },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.slice(0, compact ? 4 : 5).map((i) => (
        <span
          key={i.key}
          className="grid h-9 min-w-[52px] place-items-center rounded-md border border-line bg-white px-2 text-xs"
        >
          {i.node}
        </span>
      ))}
    </div>
  );
}
