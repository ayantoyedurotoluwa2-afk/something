import Link from 'next/link';
export const metadata = { title: 'Collections' };
const CATS = ['T-Shirts', 'Hoodies', 'Sweatshirts', 'Trousers', 'Cargo Pants', 'Shorts', 'Accessories'];
export default function Collections() {
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10">
      <h1 className="text-3xl font-bold tracking-tight">COLLECTIONS</h1>
      <div className="mt-10 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {CATS.map((c) => <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="flex aspect-[3/2] items-end bg-paper p-6 text-xl font-bold tracking-tight transition hover:bg-white">{c.toUpperCase()}</Link>)}
      </div>
    </div>
  );
}
