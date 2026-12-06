import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import CartProvider from '@/components/CartProvider';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: { default: 'DISTRICT 9 — Different by Design', template: '%s | DISTRICT 9' },
  description: 'A different perspective on everyday streetwear. Nigerian premium streetwear.',
  openGraph: { title: 'DISTRICT 9', description: 'Different by Design.', type: 'website' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><CartProvider><Header /><main>{children}</main><Footer /></CartProvider></body></html>);
}
