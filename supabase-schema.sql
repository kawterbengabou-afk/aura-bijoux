-- =====================================================================
-- AURA BIJOUX — SUPABASE DATABASE SCHEMA
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- =====================================================================

-- 1. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  category text not null check (category in ('Parures', 'Bracelets', 'Montres')),
  price numeric not null check (price >= 0),
  compare_at_price numeric,
  image_url text not null,
  description text default '',
  material text default 'Acier inoxydable 316L',
  waterproof boolean default true,
  gift_box_included boolean default true,
  in_stock boolean default true,
  featured boolean default false,
  details text[] default '{}',
  created_at timestamptz default now()
);

-- 2. ORDERS TABLE (address is NULLABLE so Stop Desk orders always succeed)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  wilaya text not null,
  commune text not null,
  delivery_type text not null check (delivery_type in ('domicile', 'stop_desk')),
  address text,
  delivery_price numeric not null default 0,
  subtotal numeric not null default 0,
  total_amount numeric not null default 0,
  status text not null default 'nouvelle' check (status in ('nouvelle', 'confirmée', 'livrée', 'annulée')),
  notes text default '',
  created_at timestamptz default now()
);

-- 3. ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text,
  product_name text not null,
  unit_price numeric not null,
  quantity integer not null default 1,
  image_url text,
  created_at timestamptz default now()
);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public storefront can read products
create policy "Public read products"
  on public.products for select
  using (true);

-- Authenticated admin can manage products
create policy "Admin manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Anyone can place an order (Cash on Delivery storefront)
create policy "Public insert orders"
  on public.orders for insert
  with check (true);

-- Authenticated admin can read/update/delete orders
create policy "Admin manage orders"
  on public.orders for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Anyone can insert order items during checkout
create policy "Public insert order_items"
  on public.order_items for insert
  with check (true);

-- Authenticated admin can read/manage order items
create policy "Admin manage order_items"
  on public.order_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- =====================================================================
-- SEED INITIAL PRODUCTS
-- =====================================================================
insert into public.products (name, slug, category, price, compare_at_price, image_url, description, material, waterproof, gift_box_included, in_stock, featured, details)
values
  ('Parure Rubis Écarlate', 'parure-rubis-ecarlate', 'Parures', 4900, 5900, '/images/parure-red.jpg',
   'Une parure d''exception ornée de pierres rubis éclatantes et d''une finition dorée miroir.',
   'Acier inoxydable 316L plaqué or 18K', true, true, true, true,
   array['Collier pendentif + boucles d’oreilles + bracelet assortis', 'Finition dorée durable anti-ternissement', 'Hypoallergénique & sans nickel', 'Coffret cadeau luxe Aura Bijoux inclus']),
  ('Parure Éclat d’Argent', 'parure-eclat-argent', 'Parures', 4600, 5400, '/images/parure-silver.jpg',
   'La pureté de l''argent alliée à la finesse des cristaux taillés.',
   'Acier inoxydable 316L finition argent rhodié', true, true, true, true,
   array['Ensemble harmonieux finition argent lumineux', 'Résistante à l’eau et à la transpiration', 'Fermoir sécurisé confortable', 'Coffret cadeau luxe Aura Bijoux inclus']),
  ('Bracelet Jonc Doré Aura', 'bracelet-jonc-dore-aura', 'Bracelets', 2800, 3400, '/images/bracelet-gold.jpg',
   'Un bracelet délicat aux reflets dorés chauds qui épouse le poignet avec finesse.',
   'Acier inoxydable 316L doré à l’or fin', true, true, true, true,
   array['Résistant à l’eau (douche & quotidien)', 'Ne noircit pas et ne s’oxyde pas', 'Taille ajustable et fermoir discret', 'Coffret cadeau luxe Aura Bijoux inclus']),
  ('Bracelet Trèfle Rose Nacre', 'bracelet-trefle-rose-nacre', 'Bracelets', 2900, 3500, '/images/bracelet-pink.jpg',
   'Subtilement féminin, ce bracelet associe des motifs nacrés rose poudré à une monture dorée lumineuse.',
   'Acier inoxydable 316L plaqué or & nacre rose', true, true, true, false,
   array['Motifs nacrés rose poudré délicats', 'Conception waterproof haute résistance', 'Chaîne réglable pour un ajustement parfait', 'Coffret cadeau luxe Aura Bijoux inclus']),
  ('Montre Serpenti Royale', 'montre-serpenti-royale', 'Montres', 6800, 7900, '/images/watch-serpenti.jpg',
   'Inspirée de la haute joaillerie, la Montre Serpenti Royale allie un bracelet sculpté doré à un cadran sophistiqué.',
   'Acier inoxydable doré, mouvement quartz japonais', true, true, true, true,
   array['Mouvement à quartz de haute précision', 'Étanche aux éclaboussures (3 ATM)', 'Bracelet confortable et finitions soignées', 'Coffret cadeau luxe Aura Bijoux inclus']),
  ('Montre Aura Rose Poudré', 'montre-aura-rose-poudre', 'Montres', 5900, 6800, '/images/watch-pink.jpg',
   'Une montre féminine et raffinée aux nuances rose poudré et or.',
   'Acier inoxydable doré rose, verre minéral', true, true, true, false,
   array['Cadran minimaliste aux reflets nacrés', 'Verre minéral résistant aux rayures', 'Bracelet doux et élégant', 'Coffret cadeau luxe Aura Bijoux inclus'])
on conflict (slug) do nothing;
