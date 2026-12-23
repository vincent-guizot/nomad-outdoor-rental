import { Header } from "@/components/layout/header";
import { SiteFooter } from "@/components/layout/site-footer";
import { TrustBar } from "@/components/layout/trust-bar";

// Data selalu diambil saat request (bukan saat build), jadi build tidak butuh backend menyala.
export const dynamic = "force-dynamic";

/** Layout halaman toko: header pencarian, konten, trust bar, footer. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-10 md:px-6 lg:px-8">
        {children}
        <TrustBar className="mt-10" />
      </main>
      <SiteFooter />
    </>
  );
}
