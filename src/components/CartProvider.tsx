'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type CartItem = { id: string; slug: string; name: string; price: number; image?: string; size: string; color: string; qty: number; max: number };
type Ctx = { items: CartItem[]; count: number; subtotal: number; add: (i: CartItem) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void };
const C = createContext<Ctx>(null as never);
export const useCart = () => useContext(C);

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem('d9-cart') || '[]')); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem('d9-cart', JSON.stringify(items)); } catch {} }, [items, ready]);
  const add = useCallback((i: CartItem) => setItems((s) => {
    const ex = s.find((x) => x.id === i.id);
    return ex ? s.map((x) => x.id === i.id ? { ...x, qty: Math.min(x.qty + i.qty, i.max), max: i.max } : x) : [...s, { ...i, qty: Math.min(i.qty, i.max) }];
  }), []);
  const setQty = useCallback((id: string, q: number) => setItems((s) => s.map((x) => x.id === id ? { ...x, qty: Math.max(1, Math.min(q, x.max)) } : x)), []);
  const remove = useCallback((id: string) => setItems((s) => s.filter((x) => x.id !== id)), []);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
  return <C.Provider value={{ items, count, subtotal, add, setQty, remove }}>{children}</C.Provider>;
}
