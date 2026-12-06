'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import { naira } from '@/lib/format';

export default function Cart() {
  const { items, subtotal, setQty, remove } = useCart();
  if (!items.length) return (
    <div className="grid place-items-center px-5 py-32 text-center"><p className="text-2xl font-bold">YOUR BAG IS EMPTY.</p>
      <Link href="/shop" className="mt-6 bg-ink px-8 py-4 text-[11px] tracking-wide2 text-white">CONTINUE SHOPPING</Link></div>);
  return (
    <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-12 md:px-10 lg:grid-cols-[1.6fr_1fr]">
      <div><h1 className="mb-6 text-3xl font-bold tracking-tight">BAG</h1>
        <ul className="divide-y divide-line border-y border-line">{items.map((i) => (
          <li key={i.id} className="flex gap-4 py-5">
            <Link href={`/product/${i.slug}`} className="relative h-28 w-24 shrink-0 bg-paper">{i.image && <Image src={i.image} alt={i.name} fill sizes="96px" className="object-cover" />}</Link>
            <div className="flex-1 text-sm"><p className="font-bold">{i.name}</p><p className="text-mute">{i.color} / {i.size}</p>
              <div className="mt-3 flex items-center gap-3"><button aria-label="Decrease" onClick={() => setQty(i.id, i.qty - 1)} className="border border-line px-2">−</button><span>{i.qty}</span>
                <button aria-label="Increase" onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= i.max} className="border border-line px-2 disabled:opacity-40">+</button>
                <button onClick={() => remove(i.id)} className="ml-4 text-xs underline">Remove</button></div></div>
            <p className="text-sm">{naira(i.price * i.qty)}</p></li>))}</ul></div>
      <aside className="h-fit bg-paper p-6 text-sm"><p className="mb-4 text-[11px] tracking-wide2">SUMMARY</p>
        <div className="flex justify-between"><span>Subtotal</span><span>{naira(subtotal)}</span></div>
        <p className="mt-2 text-xs text-mute">Delivery calculated at checkout.</p>
        <button disabled className="mt-6 w-full bg-line py-4 text-[11px] tracking-wide2 text-mute">CHECKOUT — COMING IN THE NEXT STAGE</button></aside>
    </div>
  );
}
