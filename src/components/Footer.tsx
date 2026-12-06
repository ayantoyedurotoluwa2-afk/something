import Image from 'next/image';
import Link from 'next/link';

const cols: Record<string, [string, string][]> = {
  Shop: [['Shop', '/shop'], ['Collections', '/collections']],
  Company: [['About', '/about'], ['Contact', '/contact']],
  Policies: [['Privacy Policy', '/privacy'], ['Terms and Conditions', '/terms'], ['Refund Policy', '/returns'], ['Delivery Policy', '/shipping']],
};
export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Image src="/brand/logo-light.png" alt="DISTRICT 9" width={96} height={62} className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-sm text-white/60">A different perspective on everyday streetwear.</p>
        </div>
        {Object.entries(cols).map(([h, items]) => (
          <div key={h}>
            <p className="mb-4 text-[11px] tracking-wide2 text-white/50">{h.toUpperCase()}</p>
            <ul className="space-y-2 text-sm">{items.map(([l, href]) => <li key={l}><Link href={href} className="hover:underline">{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <p className="border-t border-white/10 px-5 py-5 text-xs text-white/40 md:px-10">© {new Date().getFullYear()} DISTRICT 9. All rights reserved.</p>
    </footer>
  );
}
