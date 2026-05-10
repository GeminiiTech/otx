-- Admin write access + storage bucket for product images.
-- Run this AFTER 001_init.sql.

-- ---------- products RLS for admins ----------
-- Authenticated users can see ALL products (incl. inactive ones) so the
-- admin list shows drafts + hidden items. Public SELECT (active only) is
-- already defined in 001_init.sql and stays in place.
create policy "Authenticated users can read all products" on public.products
  for select to authenticated using (true);

create policy "Authenticated users can insert products" on public.products
  for insert to authenticated with check (true);

create policy "Authenticated users can update products" on public.products
  for update to authenticated using (true) with check (true);

create policy "Authenticated users can delete products" on public.products
  for delete to authenticated using (true);

-- ---------- orders RLS for admins ----------
-- Lets a logged-in admin read every order from the dashboard if they want
-- to extend the panel later. Public INSERT policy from 001 stays.
create policy "Authenticated users can read all orders" on public.orders
  for select to authenticated using (true);

create policy "Authenticated users can update orders" on public.orders
  for update to authenticated using (true) with check (true);

-- ---------- storage bucket for product images ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Anyone can read images (the storefront needs this).
create policy "Public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

-- Only logged-in admins can upload, replace, or delete images.
create policy "Authenticated upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');

create policy "Authenticated update product images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images') with check (bucket_id = 'product-images');

create policy "Authenticated delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');
