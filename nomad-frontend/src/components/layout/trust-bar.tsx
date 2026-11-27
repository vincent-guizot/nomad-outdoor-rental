import { NomadIcon } from "@/components/ui/icon";
import { cn } from "@/helpers/cn";

/** Batas gratis ongkir — samakan dengan nomad-backend/src/config.js (freeShippingThreshold). */
export const FREE_SHIPPING_THRESHOLD = 50;

export const TRUST_ITEMS = [
  { icon: "free_shipping", label: "Free Shipping", desc: `On orders over $${FREE_SHIPPING_THRESHOLD}` },
  { icon: "easy_returns", label: "Easy Returns", desc: "30-day return policy" },
  { icon: "support_24_7", label: "Support 24/7", desc: "We're here to help" },
  { icon: "secure_payment", label: "Secure Payment", desc: "100% secure checkout" },
];

/** Strip kepercayaan yang muncul di bawah setiap halaman utama (sesuai mockup). */
export function TrustBar({ className }: { className?: string }) {
  return (
    <section
      aria-label="Why shop with Nomad"
      className={cn("grid grid-cols-2 gap-5 rounded-xl bg-surface px-6 py-5 md:grid-cols-4", className)}
    >
      {TRUST_ITEMS.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <NomadIcon name={item.icon} size={34} />
          <div>
            <p className="text-[12.5px] font-semibold uppercase tracking-wide text-ink">{item.label}</p>
            <p className="text-xs text-muted">{item.desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
