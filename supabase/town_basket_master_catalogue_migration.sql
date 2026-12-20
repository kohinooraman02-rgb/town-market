-- Town Basket admin-owned master catalogue foundation.
-- Apply after the existing smart_vendor_routing_migration.sql.
create table if not exists public.townmarket_catalogue_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.townmarket_catalogue_categories(id) on delete restrict,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.townmarket_catalogue_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.townmarket_catalogue_categories(id) on delete restrict,
  name text not null,
  description text not null default '',
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(category_id, name)
);
alter table public.products add column if not exists catalogue_product_id uuid references public.townmarket_catalogue_products(id);
create index if not exists townmarket_catalogue_categories_parent_idx on public.townmarket_catalogue_categories(parent_id,sort_order);
create index if not exists townmarket_catalogue_products_category_idx on public.townmarket_catalogue_products(category_id,sort_order);
create index if not exists townmarket_vendor_products_catalogue_idx on public.products(catalogue_product_id,shop_id) where status='approved';
alter table public.townmarket_catalogue_categories enable row level security;
alter table public.townmarket_catalogue_products enable row level security;
revoke all on public.townmarket_catalogue_categories,public.townmarket_catalogue_products from anon,authenticated;
grant all on public.townmarket_catalogue_categories,public.townmarket_catalogue_products to service_role;
comment on column public.products.catalogue_product_id is 'Admin-owned Town Basket master catalogue product mapped by a vendor listing.';
