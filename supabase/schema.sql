create extension if not exists "pgcrypto";

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text not null,
  image_url text,
  latitude double precision not null,
  longitude double precision not null,
  address text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint shops_latitude_range check (latitude between -90 and 90),
  constraint shops_longitude_range check (longitude between -180 and 180)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  stock integer not null default 0 check (stock >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  delivery_address text,
  order_type text not null check (order_type in ('delivery', 'takeaway')),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  status text not null default 'pending' check (
    status in (
      'pending', 'accepted', 'preparing', 'ready',
      'out_for_delivery', 'completed', 'cancelled'
    )
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  price numeric(10,2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_shops_location
  on public.shops (latitude, longitude);
create index if not exists idx_shops_category
  on public.shops (category);
create index if not exists idx_products_shop
  on public.products (shop_id);
create index if not exists idx_orders_status
  on public.orders (status);
create index if not exists idx_order_items_order
  on public.order_items (order_id);

alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Access policies are intentionally added in Phase 5 after authentication
-- and customer-order permissions have been designed.
