-- Create products table
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  price numeric not null,
  images text[] default '{}',
  sizes text[] default '{}',
  category text,
  stock_count integer default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Create orders table
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null,
  email text not null,
  phone text,
  address text not null,
  items jsonb not null,
  total numeric not null,
  status text default 'pending',
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Policies for products
create policy "Allow public read access to active products" on public.products
  for select using (is_active = true);

-- Policies for orders
create policy "Allow public insert of orders" on public.orders
  for insert with check (true);

-- Insert placeholder data
insert into public.products (name, slug, description, price, images, sizes, category, stock_count) values
('Essential Heavyweight Tee', 'essential-heavyweight-tee', 'A premium heavyweight t-shirt for everyday wear.', 15000, array['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'], array['S', 'M', 'L', 'XL'], 'T-Shirts', 100),
('Signature Hoodie', 'signature-hoodie', 'Cozy and stylish hoodie featuring our signature logo.', 35000, array['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'], array['M', 'L', 'XL'], 'Outerwear', 50),
('Classic Cargo Pants', 'classic-cargo-pants', 'Durable cargo pants with plenty of pocket space.', 25000, array['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'], array['S', 'M', 'L'], 'Bottoms', 75),
('Minimalist Cap', 'minimalist-cap', 'A simple, clean cap for any outfit.', 8000, array['https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80'], array['One Size'], 'Accessories', 200);
