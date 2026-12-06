import { createClient, supabaseConfigured } from '@/lib/supabase/server';
import type { CardProduct } from '@/components/ProductCard';

export const toCard = (p: any): CardProduct => ({
  slug: p.slug, name: p.name, price_ngn: p.price_ngn, status: p.status,
  image: [...(p.product_images ?? [])].sort((a: any, b: any) => a.position - b.position)[0]?.url,
  colors: [...new Set<string>((p.product_variants ?? []).map((v: any) => v.color))],
});
export const CARD_SELECT = 'slug,name,price_ngn,status,category,created_at,product_images(url,position),product_variants(color)';
export { createClient, supabaseConfigured };
