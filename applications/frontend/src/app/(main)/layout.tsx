import { AdminStorefrontGuard } from "@/components/auth/admin-storefront-guard";
import { Sidebar } from "@/components/layout/sidebar";

/** Shell aplikasi toko: sidebar hijau tua di kiri (drawer di mobile) + konten. */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminStorefrontGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </AdminStorefrontGuard>
  );
}
