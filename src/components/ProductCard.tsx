import Image from 'next/image';
import Link from 'next/link';
import { naira } from '@/lib/format';

export type CardProduct = { slug: string; name: string; price_ngn: number; status: string; image?: string; colors?: string[] };

export default function ProductCard({ p }: { p: CardProduct }) {
  const unavailable = p.status === 'sold_out' || p.status === 'coming_soon';
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
        {p.image && (
          <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 25vw, 50vw" loading="lazy"
            className={`object-cover transition duration-500 group-hover:scale-[1.03] ${unavailable ? 'opacity-60 blur-[3px]' : ''}`} />
        )}
        {unavailable && (
          <span className="absolute inset-0 grid place-items-center text-[11px] tracking-wide2">
            {p.status === 'sold_out' ? 'SOLD OUT' : 'COMING SOON'}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between text-sm">
        <span className="tracking-wide">{p.name}</span><span className="text-mute">{naira(p.price_ngn)}</span>
      </div>
      {p.colors && p.colors.length > 1 && <p className="mt-1 text-xs text-mute">{p.colors.length} colours</p>}
    </Link>
  );
}
