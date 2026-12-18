-- TownMarket approved-product edit workflow.
-- Run once in Supabase SQL Editor. Existing product data remains unchanged.
alter table public.products
  add column if not exists pending_changes jsonb;

comment on column public.products.pending_changes is
  'Vendor-proposed customer-facing edits awaiting admin approval; stock changes remain live immediately.';
