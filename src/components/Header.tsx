import Image from 'next/image';
import Link from 'next/link';
import CartCount from './CartCount';
import { Search, User, ShoppingBag, Menu } from 'lucide-react';

const links = [['HOME', '/'], ['SHOP', '/shop'], ['COLLECTIONS', '/collections'], ['ARCHIVE', '/shop?availability=sold_out']];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-3 items-center px-5 md:px-10">
        <nav aria-label="Primary" className="hidden gap-7 text-[11px] tracking-wide2 md:flex">
          {links.map(([l, h]) => <Link key={l} href={h} className="hover:underline underline-offset-4">{l}</Link>)}
        </nav>
        <button className="md:hidden" aria-label="Menu"><Menu size={20} /></button>
        <Link href="/" className="justify-self-center" aria-label="DISTRICT 9 home">
          <Image src="/brand/logo-dark.png" alt="DISTRICT 9" width={96} height={62} priority className="h-11 w-auto" />
        </Link>
        <div className="flex items-center justify-end gap-5">
          <Link href="/shop" aria-label="Search"><Search size={18} /></Link>
          <Link href="/account" aria-label="Account" className="hidden md:block"><User size={18} /></Link>
          <Link href="/cart" aria-label="Bag" className="relative"><ShoppingBag size={18} /><CartCount /></Link>
        </div>
      </div>
    </header>
  );
}
