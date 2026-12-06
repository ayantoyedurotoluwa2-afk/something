'use client';
import { useCart } from './CartProvider';
export default function CartCount() {
  const { count } = useCart();
  return count ? <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] text-white">{count}</span> : null;
}
