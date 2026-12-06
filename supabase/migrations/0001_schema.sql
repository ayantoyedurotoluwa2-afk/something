-- DISTRICT 9 — core schema + Row Level Security
create extension if not exists "pgcrypto";

-- ENUMS
create type product_status as enum ('draft','published','sold_out','coming_soon');
create type order_status as enum ('pending','paid','processing','shipped','delivered','cancelled');
create type payment_status as enum ('unpaid','paid','failed','refunded');
create type user_role as enum ('customer','admin');

-- PROFILES
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text, state text, city text, address text,
  role user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Block self-promotion: role can only change via service role / SQL editor
create or replace function protect_role() returns trigger
language plpgsql as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'role cannot be changed from the client';
  end if;
  return new;
end $$;
create trigger profiles_protect_role before update on profiles
  for each row execute function protect_role();

-- CATALOGUE
create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  category text not null,
  price_ngn integer not null check (price_ngn >= 0),
  status product_status not null default 'draft',
  show_when_unavailable boolean not null default true,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  created_at timestamptz not null default now()
);
create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  url text not null, position int not null default 0
);
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  size text not null, color text not null default 'Default',
  unique (product_id, size, color)
);
create table inventory (
  variant_id uuid primary key references product_variants on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer not null default 3
);

-- ORDERS (written only by server using service role after Paystack verification)
create table orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  user_id uuid references auth.users on delete set null,
  customer_name text not null, email text not null, phone text not null,
  state text not null, city text not null, address text not null, notes text,
  subtotal_ngn integer not null, delivery_fee_ngn integer not null default 0,
  total_ngn integer not null,
  payment_status payment_status not null default 'unpaid',
  status order_status not null default 'pending',
  paystack_transaction_id text unique,
  created_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  product_id uuid references products on delete set null,
  variant_id uuid references product_variants on delete set null,
  product_name text not null, size text, color text,
  unit_price_ngn integer not null, quantity integer not null check (quantity > 0)
);

-- MARKETING / SUPPORT / SETTINGS
create table subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null, consent boolean not null default false,
  status text not null default 'active' check (status in ('active','unsubscribed')),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
create unique index subscribers_email_ci on subscribers (lower(email));
create table campaign_drafts (
  id uuid primary key default gen_random_uuid(),
  name text not null, subject text not null, body text not null,
  created_by uuid references auth.users, created_at timestamptz not null default now()
);
create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, message text not null,
  created_at timestamptz not null default now()
);
create table store_settings (
  key text primary key, value jsonb not null, is_public boolean not null default false
);
create table coming_soon_notify (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products on delete cascade, email text not null,
  unique (product_id, email)
);

-- Atomic stock decrement; callable only by service role
create or replace function decrement_stock(p_variant uuid, p_qty int) returns void
language plpgsql security definer set search_path = public as $$
begin
  update inventory set quantity = quantity - p_qty
   where variant_id = p_variant and quantity >= p_qty;
  if not found then raise exception 'insufficient stock'; end if;
end $$;
revoke all on function decrement_stock(uuid,int) from public, anon, authenticated;

-- RLS
alter table profiles enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table inventory enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table subscribers enable row level security;
alter table campaign_drafts enable row level security;
alter table enquiries enable row level security;
alter table store_settings enable row level security;
alter table coming_soon_notify enable row level security;

create policy "own profile read" on profiles for select using (id = auth.uid() or is_admin());
create policy "own profile update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "public read products" on products for select
  using (status <> 'draft' and (status = 'published' or show_when_unavailable) or is_admin());
create policy "admin write products" on products for all using (is_admin()) with check (is_admin());

create policy "public read images" on product_images for select
  using (exists (select 1 from products p where p.id = product_id and p.status <> 'draft') or is_admin());
create policy "admin write images" on product_images for all using (is_admin()) with check (is_admin());

create policy "public read variants" on product_variants for select
  using (exists (select 1 from products p where p.id = product_id and p.status <> 'draft') or is_admin());
create policy "admin write variants" on product_variants for all using (is_admin()) with check (is_admin());

create policy "public read inventory" on inventory for select using (true);
create policy "admin write inventory" on inventory for all using (is_admin()) with check (is_admin());

create policy "own orders read" on orders for select using (user_id = auth.uid() or is_admin());
create policy "admin update orders" on orders for update using (is_admin()) with check (is_admin());
create policy "own order items read" on order_items for select
  using (exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));

create policy "admin only subscribers" on subscribers for all using (is_admin()) with check (is_admin());
create policy "admin only campaigns" on campaign_drafts for all using (is_admin()) with check (is_admin());
create policy "admin read enquiries" on enquiries for select using (is_admin());
create policy "admin read notify" on coming_soon_notify for select using (is_admin());

create policy "public read settings" on store_settings for select using (is_public or is_admin());
create policy "admin write settings" on store_settings for all using (is_admin()) with check (is_admin());

-- Storage bucket for product images (public read, admin write)
insert into storage.buckets (id, name, public) values ('product-images','product-images',true)
  on conflict do nothing;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin write product images" on storage.objects for all
  using (bucket_id = 'product-images' and is_admin()) with check (bucket_id = 'product-images' and is_admin());

-- Default settings
insert into store_settings (key, value, is_public) values
  ('store_name','"DISTRICT 9"',true),
  ('contact_email','null',true),
  ('instagram_url','null',true),
  ('announcement','null',true),
  ('currency','"NGN"',true),
  ('delivery_fee_ngn','0',true),
  ('min_order_ngn','0',true),
  ('newsletter_enabled','true',true),
  ('maintenance_mode','false',true);

-- ADMIN SETUP: sign up normally, then run in the SQL editor:
--   update profiles set role = 'admin' where id = (select id from auth.users where email = 'YOU@EXAMPLE.COM');
