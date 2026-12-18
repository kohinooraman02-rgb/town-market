-- Town Basket customer account order history.
-- Run once in Supabase SQL Editor after the existing order migrations.
-- Existing guest orders remain unlinked and continue to use their private tracking token.
alter table public.townmarket_orders
  add column if not exists customer_id uuid references auth.users(id) on delete set null;

create index if not exists townmarket_orders_customer_created_idx
  on public.townmarket_orders(customer_id, created_at desc)
  where customer_id is not null;

-- Order records remain accessible only to server-side service_role APIs.
revoke all on public.townmarket_orders from anon, authenticated;
grant all on public.townmarket_orders to service_role;
