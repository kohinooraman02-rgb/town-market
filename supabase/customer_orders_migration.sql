-- TownMarket guest checkout. Apply once in Supabase SQL Editor.
-- Orders are created only through the server-side service role RPC.
create table if not exists public.townmarket_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text,
  order_type text not null check (order_type in ('delivery','takeaway')),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  status text not null default 'pending' check (status in ('pending','accepted','preparing','ready','out_for_delivery','completed','cancelled')),
  tracking_token_hash text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.townmarket_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.townmarket_orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  shop_id uuid not null references public.shops(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);
create index if not exists townmarket_orders_phone_created_idx on public.townmarket_orders(customer_phone,created_at desc);
create index if not exists townmarket_order_items_shop_idx on public.townmarket_order_items(shop_id,order_id);
alter table public.townmarket_orders enable row level security;
alter table public.townmarket_order_items enable row level security;
revoke all on public.townmarket_orders from anon, authenticated;
revoke all on public.townmarket_order_items from anon, authenticated;
grant all on public.townmarket_orders to service_role;
grant all on public.townmarket_order_items to service_role;

create or replace function public.create_townmarket_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_order_type text,
  p_tracking_token_hash text,
  p_items jsonb
) returns table(order_id uuid, order_code text, total_amount numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_code text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_unit numeric(12,2);
  v_shop_id uuid;
begin
  if length(trim(p_customer_name)) < 2 or length(p_customer_name) > 100 then raise exception 'Valid customer name required'; end if;
  if p_customer_phone !~ '^[6-9][0-9]{9}$' then raise exception 'Valid 10 digit mobile number required'; end if;
  if p_order_type not in ('delivery','takeaway') then raise exception 'Invalid order type'; end if;
  if p_order_type = 'delivery' and length(trim(coalesce(p_delivery_address,''))) < 8 then raise exception 'Delivery address required'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then raise exception 'Cart must contain 1 to 20 different products'; end if;
  if length(p_tracking_token_hash) <> 64 then raise exception 'Invalid tracking token'; end if;

  -- Lock and validate every product before inserting anything; transaction rolls back on any error.
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid product quantity'; end if;
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid
      for update;
    if not found or v_product.status <> 'approved' or v_product.stock_quantity < v_qty then raise exception 'A product is unavailable or has insufficient stock'; end if;
    if not exists (select 1 from public.shops s where s.id=v_product.shop_id and s.status='approved') then raise exception 'A shop is currently unavailable'; end if;
    if v_shop_id is null then v_shop_id := v_product.shop_id; elsif v_shop_id <> v_product.shop_id then raise exception 'Please checkout products from one shop at a time'; end if;
    v_unit := coalesce(v_product.sale_price, v_product.price);
    v_total := v_total + v_unit * v_qty;
  end loop;

  insert into public.townmarket_orders(order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,tracking_token_hash)
  values ('TM-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),trim(p_customer_name),p_customer_phone,nullif(trim(p_delivery_address),''),p_order_type,v_total,p_tracking_token_hash)
  returning id, townmarket_orders.order_code into v_order_id,v_order_code;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid for update;
    v_unit := coalesce(v_product.sale_price,v_product.price);
    insert into public.townmarket_order_items(order_id,product_id,shop_id,product_name,quantity,unit_price)
      values(v_order_id,v_product.id,v_product.shop_id,v_product.name,v_qty,v_unit);
    update public.products set stock_quantity=stock_quantity-v_qty, updated_at=now() where id=v_product.id;
  end loop;

  return query select v_order_id,v_order_code,v_total;
end;
$$;
revoke all on function public.create_townmarket_order(text,text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.create_townmarket_order(text,text,text,text,text,jsonb) to service_role;
