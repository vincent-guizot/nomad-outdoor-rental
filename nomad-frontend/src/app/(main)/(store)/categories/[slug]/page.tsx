import { redirect } from "next/navigation";

/** /categories/tents → daftar produk Shop yang sudah terfilter kategori. */
export default async function CategoryRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/shop?category=${encodeURIComponent(slug)}`);
}
