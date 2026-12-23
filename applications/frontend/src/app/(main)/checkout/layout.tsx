import { Suspense } from "react";
import { CheckoutHeader } from "@/components/checkout/checkout-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { TrustBar } from "@/components/layout/trust-bar";

/** Checkout: header berisi stepper (bukan kolom pencarian), sesuai mockup Payment. */
export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense>
        <CheckoutHeader />
      </Suspense>
      <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-7 md:px-6 lg:px-8">
        {children}
        <TrustBar className="mt-10" />
      </main>
      <SiteFooter />
    </>
  );
}
