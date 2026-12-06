import Link from 'next/link';
export default function NotFound() {
  return <div className="grid place-items-center px-5 py-32 text-center"><p className="text-2xl font-bold">PAGE NOT FOUND.</p><Link href="/shop" className="mt-6 underline text-sm">Back to shop</Link></div>;
}
