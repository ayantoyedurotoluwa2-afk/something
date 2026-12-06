import Link from 'next/link';
import ProductCard, { CardProduct } from '@/components/ProductCard';
import { createClient, supabaseConfigured } from '@/lib/supabase/server';

export const revalidate = 60;

async function getFeatured(): Promise<CardProduct[]> {
  if (!supabaseConfigured()) return [];
  const sb = await createClient();
  const { data } = await sb.from('products')
    .select('slug,name,price_ngn,status,product_images(url,position),product_variants(color)')
    .neq('status', 'draft').order('created_at', { ascending: false }).limit(8);
  return (data ?? []).map((p: any) => ({
    slug: p.slug, name: p.name, price_ngn: p.price_ngn, status: p.status,
    image: [...(p.product_images ?? [])].sort((a, b) => a.position - b.position)[0]?.url,
    colors: [...new Set<string>((p.product_variants ?? []).map((v: any) => v.color))],
  }));
}

export default async function Home() {
  const products = await getFeatured();
  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto flex min-h-[78vh] max-w-[1600px] flex-col justify-end px-5 pb-14 md:px-10">
          <h1 className="text-[clamp(3rem,10vw,9rem)] font-bold leading-[0.9] tracking-tight">DIFFERENT<br />BY DESIGN.</h1>
          <p className="mt-6 text-sm text-mute">A different perspective on everyday streetwear.</p>
          <div className="mt-8 flex flex-wrap gap-3 text-[11px] tracking-wide2">
            <Link href="/shop" className="bg-ink px-8 py-4 text-white">SHOP NOW</Link>
            <Link href="/collections" className="border border-ink px-8 py-4">EXPLORE THE COLLECTION</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10">
        <div className="mb-10 flex items-end justify-between">
          <div><h2 className="text-2xl font-bold tracking-tight">SELECTED PIECES</h2>
            <p className="mt-1 text-[11px] tracking-wide2 text-mute">THE DISTRICT 9 COLLECTION</p></div>
          <Link href="/shop" className="text-[11px] tracking-wide2 underline underline-offset-4">VIEW ALL</Link>
        </div>
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        ) : (
          <div className="grid place-items-center border border-line py-28 text-center">
            <p className="text-lg font-bold tracking-tight">THE FIRST DROP IS COMING.</p>
            <p className="mt-2 text-sm text-mute">New pieces will appear here as soon as they are published.</p>
          </div>
        )}
      </section>
    </>
  );
}
