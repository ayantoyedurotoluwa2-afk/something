import Image from 'next/image';
import { notFound } from 'next/navigation';
import AddToBag from '@/components/AddToBag';
import ProductCard from '@/components/ProductCard';
import { naira } from '@/lib/format';
import { createClient, supabaseConfigured, toCard, CARD_SELECT } from '@/lib/products';

type P = { params: Promise<{ slug: string }> };
async function load(slug: string) {
  if (!supabaseConfigured()) return null;
  const sb = await createClient();
  const { data } = await sb.from('products').select('*, product_images(url,position), product_variants(id,size,color,inventory(quantity))').eq('slug', slug).neq('status', 'draft').maybeSingle();
  return data;
}
export async function generateMetadata({ params }: P) {
  const p = await load((await params).slug);
  if (!p) return { title: 'Product' };
  const img = [...p.product_images].sort((a: any, b: any) => a.position - b.position)[0]?.url;
  return { title: p.name, description: p.description?.slice(0, 155), openGraph: { title: p.name, images: img ? [img] : [] } };
}
export default async function Product({ params }: P) {
  const p: any = await load((await params).slug);
  if (!p) notFound();
  const images = [...p.product_images].sort((a: any, b: any) => a.position - b.position);
  const variants = p.product_variants.map((v: any) => ({ id: v.id, size: v.size, color: v.color, qty: (Array.isArray(v.inventory) ? v.inventory[0] : v.inventory)?.quantity ?? 0 }));
  const sb = await createClient();
  const { data: rel } = await sb.from('products').select(CARD_SELECT).eq('category', p.category).neq('id', p.id).neq('status', 'draft').limit(4);
  const unavailable = p.status === 'sold_out' || p.status === 'coming_soon';
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 md:px-10">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          {images.map((im: any, i: number) => (
            <div key={im.url} className={`relative aspect-[4/5] bg-paper ${i === 0 ? 'sm:col-span-2' : ''}`}>
              <Image src={im.url} alt={`${p.name} ${i + 1}`} fill sizes="(min-width:1024px) 55vw, 100vw" priority={i === 0} className={`object-cover ${unavailable ? 'opacity-70 blur-[2px]' : ''}`} />
              {unavailable && i === 0 && <span className="absolute inset-0 grid place-items-center text-xs tracking-wide2">{p.status === 'sold_out' ? 'SOLD OUT' : 'COMING SOON'}</span>}
            </div>))}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-[11px] tracking-wide2 text-mute">{p.category.toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{p.name}</h1>
          <p className="mt-2 text-lg">{naira(p.price_ngn)}</p>
          {p.description && <p className="mt-6 text-sm leading-relaxed text-mute">{p.description}</p>}
          <AddToBag product={{ slug: p.slug, name: p.name, price: p.price_ngn, image: images[0]?.url, status: p.status }} variants={variants} />
          <details className="mt-8 border-t border-line pt-4 text-sm"><summary className="cursor-pointer text-[11px] tracking-wide2">DELIVERY</summary><p className="mt-3 text-mute">Delivery fees and timelines are set at checkout. See our Delivery Policy for details.</p></details>
          <details className="border-t border-line py-4 text-sm"><summary className="cursor-pointer text-[11px] tracking-wide2">SIZE GUIDE</summary><p className="mt-3 text-mute">Size guide to be provided by the store.</p></details>
        </div>
      </div>
      {rel && rel.length > 0 && <section className="mt-24"><h2 className="mb-8 text-xl font-bold tracking-tight">YOU MAY ALSO LIKE</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{rel.map((r: any) => <ProductCard key={r.slug} p={toCard(r)} />)}</div></section>}
    </div>
  );
}
