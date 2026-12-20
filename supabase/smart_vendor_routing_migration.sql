-- Town Basket Smart Vendor Routing foundation
-- Apply in Supabase SQL Editor before enabling routing APIs.
alter table public.townmarket_orders
  add column if not exists assignment_mode text not null default 'manual'
    check (assignment_mode in ('manual','auto')),
  add column if not exists assignment_status text not null default 'unassigned'
    check (assignment_status in ('unassigned','offered','assigned','accepted','exhausted')),
  add column if not exists assigned_shop_id uuid references public.shops(id),
  add column if not exists assignment_expires_at timestamptz,
  add column if not exists assignment_attempt integer not null default 0;

alter table public.townmarket_order_items
  add column if not exists origin_shop_id uuid references public.shops(id);

update public.townmarket_order_items set origin_shop_id=shop_id where origin_shop_id is null;

alter table public.shops
  add column if not exists is_active boolean not null default true,
  add column if not exists avg_accept_minutes numeric(8,2) not null default 15,
  add column if not exists avg_fulfil_minutes numeric(8,2) not null default 60,
  add column if not exists routing_enabled boolean not null default true;

create table if not exists public.townmarket_routing_settings (
  id boolean primary key default true check (id),
  auto_assign_enabled boolean not null default false,
  vendor_response_minutes integer not null default 5 check (vendor_response_minutes between 2 and 120),
  max_vendor_attempts integer not null default 3 check (max_vendor_attempts between 1 and 10),
  updated_at timestamptz not null default now()
);
insert into public.townmarket_routing_settings(id, vendor_response_minutes) values(true, 5) on conflict(id) do update set vendor_response_minutes=5, updated_at=now();

create table if not exists public.townmarket_order_vendor_offers (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.townmarket_orders(id) on delete cascade,
  shop_id uuid not null references public.shops(id),
  offer_status text not null default 'offered' check (offer_status in ('offered','accepted','rejected','expired','withdrawn')),
  attempt integer not null,
  offered_at timestamptz not null default now(),
  expires_at timestamptz not null,
  responded_at timestamptz,
  unique(order_id, shop_id, attempt)
);
create index if not exists townmarket_vendor_offers_pending_idx
  on public.townmarket_order_vendor_offers(expires_at) where offer_status='offered';

alter table public.townmarket_routing_settings enable row level security;
alter table public.townmarket_order_vendor_offers enable row level security;
revoke all on public.townmarket_routing_settings, public.townmarket_order_vendor_offers from anon, authenticated;
grant all on public.townmarket_routing_settings, public.townmarket_order_vendor_offers to service_role;

-- Create the first vendor offer for an order. Caller must use service role.
create or replace function public.start_townmarket_vendor_offer(p_order_id uuid, p_shop_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare s public.townmarket_routing_settings%rowtype;
declare n integer;
begin
 select * into s from public.townmarket_routing_settings where id=true;
 if not found then raise exception 'Routing settings missing'; end if;
 select count(*) into n from public.townmarket_order_vendor_offers where order_id=p_order_id;
 if n >= s.max_vendor_attempts then
   update public.townmarket_orders set assignment_status='exhausted', assignment_expires_at=null, updated_at=now() where id=p_order_id;
   return;
 end if;
 if not exists(select 1 from public.shops where id=p_shop_id and status='approved' and is_active=true and routing_enabled=true) then
   raise exception 'Vendor is not eligible';
 end if;
 insert into public.townmarket_order_vendor_offers(order_id,shop_id,attempt,expires_at)
 values(p_order_id,p_shop_id,n+1,now()+make_interval(mins=>s.vendor_response_minutes));
 update public.townmarket_orders set assignment_mode='auto', assignment_status='offered',
   assigned_shop_id=p_shop_id, assignment_attempt=n+1,
   assignment_expires_at=now()+make_interval(mins=>s.vendor_response_minutes), updated_at=now()
 where id=p_order_id and status='pending';
end; $$;
revoke all on function public.start_townmarket_vendor_offer(uuid,uuid) from public,anon,authenticated;
grant execute on function public.start_townmarket_vendor_offer(uuid,uuid) to service_role;

-- Accepting is atomic: only the currently offered vendor can accept.
create or replace function public.respond_townmarket_vendor_offer(p_order_id uuid,p_shop_id uuid,p_decision text)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_offer public.townmarket_order_vendor_offers%rowtype;
begin
 if p_decision not in ('accepted','rejected') then raise exception 'Invalid decision'; end if;
 select * into v_offer from public.townmarket_order_vendor_offers
  where order_id=p_order_id and shop_id=p_shop_id and offer_status='offered'
  order by attempt desc limit 1 for update;
 if not found or v_offer.expires_at < now() then return false; end if;
 update public.townmarket_order_vendor_offers set offer_status=p_decision,responded_at=now() where id=v_offer.id;
 if p_decision='accepted' then
   update public.townmarket_orders set status='accepted',assignment_status='accepted',
    assigned_shop_id=p_shop_id,assignment_expires_at=null,updated_at=now()
   where id=p_order_id and status='pending' and assigned_shop_id=p_shop_id;
 else
   update public.townmarket_orders set assignment_status='unassigned',assigned_shop_id=null,
    assignment_expires_at=null,updated_at=now() where id=p_order_id and status='pending';
 end if;
 return found;
end; $$;
revoke all on function public.respond_townmarket_vendor_offer(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.respond_townmarket_vendor_offer(uuid,uuid,text) to service_role;


-- Manual admin reassignment: atomically return old reserved stock, reserve the
-- equivalent catalogue items at the selected shop, then move order item ownership.
create or replace function public.admin_reassign_townmarket_order(p_order_id uuid,p_shop_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_order public.townmarket_orders%rowtype;
declare v_item public.townmarket_order_items%rowtype;
declare v_product public.products%rowtype;
declare v_price numeric(12,2);
begin
 select * into v_order from public.townmarket_orders where id=p_order_id for update;
 if not found or v_order.status <> 'pending' then raise exception 'Only pending orders can be reassigned'; end if;
 if not exists(select 1 from public.shops where id=p_shop_id and status='approved' and is_active=true) then
   raise exception 'Selected vendor is not active';
 end if;
 if exists(select 1 from public.townmarket_order_items where order_id=p_order_id and shop_id=p_shop_id) then
   raise exception 'Order is already assigned to this vendor';
 end if;
 -- Validate every replacement before changing stock.
 for v_item in select * from public.townmarket_order_items where order_id=p_order_id for update loop
   select * into v_product from public.products
    where shop_id=p_shop_id and status='approved'
      and lower(trim(name))=lower(trim(v_item.product_name))
      and stock_quantity >= v_item.quantity
    order by id limit 1 for update;
   if not found then raise exception 'Selected vendor does not have a matching product with enough stock'; end if;
   v_price := coalesce(v_product.sale_price,v_product.price);
   if v_price <> v_item.unit_price then raise exception 'Replacement product price does not match the customer order'; end if;
 end loop;
 -- Return original reserved stock, then reserve equivalent stock from destination.
 for v_item in select * from public.townmarket_order_items where order_id=p_order_id for update loop
   update public.products set stock_quantity=stock_quantity+v_item.quantity,updated_at=now()
    where id=v_item.product_id;
   select * into v_product from public.products
    where shop_id=p_shop_id and status='approved'
      and lower(trim(name))=lower(trim(v_item.product_name))
      and stock_quantity >= v_item.quantity
      and coalesce(sale_price,price)=v_item.unit_price
    order by id limit 1 for update;
   update public.products set stock_quantity=stock_quantity-v_item.quantity,updated_at=now()
    where id=v_product.id;
   update public.townmarket_order_items set origin_shop_id=coalesce(origin_shop_id,shop_id),
    shop_id=p_shop_id,product_id=v_product.id where id=v_item.id;
 end loop;
 update public.townmarket_orders set assignment_mode='manual',assignment_status='assigned',
  assigned_shop_id=p_shop_id,assignment_expires_at=null,updated_at=now() where id=p_order_id;
end; $$;
revoke all on function public.admin_reassign_townmarket_order(uuid,uuid) from public,anon,authenticated;
grant execute on function public.admin_reassign_townmarket_order(uuid,uuid) to service_role;
