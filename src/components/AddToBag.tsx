'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartProvider';

type V = { id: string; size: string; color: string; qty: number };
export default function AddToBag({ product, variants }: { product: { slug: string; name: string; price: number; image?: string; status: string }; variants: V[] }) {
  const { add } = useCart();
  const colors = [...new Set(variants.map((v) => v.color))];
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState<string>();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const sizes = variants.filter((v) => v.color === color);
  const sel = sizes.find((v) => v.size === size);
  const blocked = product.status !== 'published';
  const label = product.status === 'sold_out' ? 'SOLD OUT' : product.status === 'coming_soon' ? 'COMING SOON' : !sel ? 'SELECT A SIZE' : 'ADD TO BAG';
  return (
    <div className="mt-8 space-y-6">
      {colors.length > 1 && <div><p className="mb-2 text-[11px] tracking-wide2">COLOUR: {color}</p><div className="flex flex-wrap gap-2">
        {colors.map((c) => <button key={c} onClick={() => { setColor(c); setSize(undefined); }} className={`border px-4 py-2 text-xs ${c === color ? 'border-ink' : 'border-line'}`}>{c}</button>)}</div></div>}
      <div><p className="mb-2 text-[11px] tracking-wide2">SIZE</p><div className="flex flex-wrap gap-2">
        {sizes.map((v) => { const out = v.qty <= 0; return (
          <button key={v.id} disabled={out || blocked} onClick={() => { setSize(v.size); setQty(1); }} aria-label={out ? `${v.size} sold out` : v.size}
            className={`relative min-w-14 border px-4 py-2 text-xs ${size === v.size ? 'border-ink bg-ink text-white' : 'border-line'} ${out ? 'text-mute/60 line-through' : ''}`}>
            {v.size}{out && <span className="block text-[8px] no-underline">SOLD OUT</span>}</button>); })}</div></div>
      {sel && <p className="text-xs text-mute">{sel.qty <= 3 ? `Only ${sel.qty} left` : 'In stock'}</p>}
      <div className="flex items-center gap-4"><span className="text-[11px] tracking-wide2">QTY</span>
        <button aria-label="Decrease" className="border border-line px-3 py-1" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span>{qty}</span>
        <button aria-label="Increase" className="border border-line px-3 py-1" onClick={() => setQty(Math.min(sel?.qty ?? 1, qty + 1))}>+</button></div>
      <button disabled={blocked || !sel} onClick={() => { if (!sel) return; add({ id: sel.id, slug: product.slug, name: product.name, price: product.price, image: product.image, size: sel.size, color: sel.color, qty, max: sel.qty }); setAdded(true); }}
        className="w-full bg-ink py-4 text-[11px] tracking-wide2 text-white disabled:bg-line disabled:text-mute">{label}</button>
      {added && <p className="text-sm">Added to bag. <Link href="/cart" className="underline">View bag</Link></p>}
    </div>
  );
}
