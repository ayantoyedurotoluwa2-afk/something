import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { createClient, supabaseConfigured, toCard, CARD_SELECT } from '@/lib/products';

export const metadata = { title: 'Shop', description: 'Shop the DISTRICT 9 collection.' };
const PER = 24;
const CATS = ['T-Shirts', 'Hoodies', 'Sweatshirts', 'Trousers', 'Cargo Pants', 'Shorts', 'Accessories'];

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let items: any[] = [], total = 0;
  if (supabaseConfigured()) {
    const sb = await createClient();
    let q = sb.from('products').select(CARD_SELECT, { count: 'exact' }).neq('status', 'draft');
    if (sp.q) { const t = sp.q.replace(/[%,()]/g, ' ').trim(); q = q.or(`name.ilike.%${t}%,description.ilike.%${t}%,category.ilike.%${t}%`); }
    if (sp.category) q = q.eq('category', sp.category);
    if (sp.availability === 'available') q = q.eq('status', 'published');
    if (sp.availability === 'sold_out') q = q.eq('status', 'sold_out');
    if (Number(sp.min)) q = q.gte('price_ngn', Number(sp.min));
    if (Number(sp.max)) q = q.lte('price_ngn', Number(sp.max));
    const sort = sp.sort ?? 'newest';
    q = sort === 'price_asc' ? q.order('price_ngn') : sort === 'price_desc' ? q.order('price_ngn', { ascending: false })
      : sort === 'az' ? q.order('name') : q.order('created_at', { ascending: false });
    const { data, count } = await q.range((page - 1) * PER, page * PER - 1);
    items = data ?? []; total = count ?? 0;
  }
  const pages = Math.ceil(total / PER);
  const href = (n: number) => '/shop?' + new URLSearchParams({ ...(Object.fromEntries(Object.entries(sp).filter(([, v]) => v)) as any), page: String(n) });
  const inp = 'border border-line px-3 py-2 text-sm';
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10">
      <h1 className="text-3xl font-bold tracking-tight">SHOP</h1>
      <form className="my-8 flex flex-wrap gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Search" aria-label="Search" className={inp} />
        <select name="category" defaultValue={sp.category ?? ''} className={inp} aria-label="Category"><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="availability" defaultValue={sp.availability ?? ''} className={inp} aria-label="Availability"><option value="">All</option><option value="available">Available</option><option value="sold_out">Sold out</option></select>
        <input name="min" type="number" defaultValue={sp.min} placeholder="Min ₦" className={`${inp} w-28`} />
        <input name="max" type="number" defaultValue={sp.max} placeholder="Max ₦" className={`${inp} w-28`} />
        <select name="sort" defaultValue={sp.sort ?? 'newest'} className={inp} aria-label="Sort"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="az">A–Z</option></select>
        <button className="bg-ink px-6 text-[11px] tracking-wide2 text-white">APPLY</button>
      </form>
      {items.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.slug} p={toCard(p)} />)}</div>
      ) : (
        <div className="grid place-items-center border border-line py-28 text-center">
          <p className="text-lg font-bold">{sp.q || sp.category ? 'NO MATCHES FOUND.' : 'NO PIECES YET.'}</p>
          <p className="mt-2 text-sm text-mute">{sp.q || sp.category ? 'Try a different search or clear the filters.' : 'Products will appear here once published.'}</p>
          {(sp.q || sp.category) && <Link href="/shop" className="mt-5 text-[11px] tracking-wide2 underline">CLEAR FILTERS</Link>}
        </div>
      )}
      {pages > 1 && <div className="mt-12 flex justify-center gap-4 text-[11px] tracking-wide2">
        {page > 1 && <Link href={href(page - 1)}>PREVIOUS</Link>}<span className="text-mute">{page} / {pages}</span>{page < pages && <Link href={href(page + 1)}>NEXT</Link>}</div>}
    </div>
  );
}
