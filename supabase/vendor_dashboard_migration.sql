-- Vendor login and dashboard security. Run once in Supabase SQL Editor.
create table if not exists public.vendor_accounts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references public.shops(id) on delete cascade,
  phone text not null,
  email text,
  password_hash text not null,
  session_token_hash text,
  session_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.vendor_accounts add column if not exists email text;
-- Phone numbers may be shared by family/business partners; each vendor is uniquely identified by email.
alter table public.vendor_accounts drop constraint if exists vendor_accounts_phone_key;
create unique index if not exists vendor_accounts_email_lower_uidx on public.vendor_accounts(lower(email)) where email is not null;
create index if not exists vendor_accounts_phone_idx on public.vendor_accounts(phone);
create index if not exists vendor_accounts_session_idx on public.vendor_accounts(session_token_hash);
alter table public.vendor_accounts enable row level security;
revoke all on public.vendor_accounts from anon, authenticated;
grant all on public.vendor_accounts to service_role;

alter table public.products add column if not exists updated_at timestamptz not null default now();
alter table public.products add column if not exists category text;
alter table public.products add column if not exists sale_price numeric(12,2);
alter table public.products add column if not exists stock_quantity integer not null default 0;
alter table public.products add column if not exists image_urls text[] not null default '{}';
alter table public.products add column if not exists status text not null default 'pending';
create index if not exists products_shop_status_idx on public.products(shop_id,status);