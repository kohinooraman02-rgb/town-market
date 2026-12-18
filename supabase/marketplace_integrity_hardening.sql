-- TownMarket production integrity hardening.
-- Apply this once in Supabase SQL Editor after customer_orders_migration.sql
-- and smart_product_listing_and_variants.sql.
-- Keeps checkout atomic and prevents orders from paused/suspended shops.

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
  v_variant_id text;
  v_variant jsonb;
  v_variant_label text;
  v_new_variants jsonb;
  v_new_stock integer;
begin
  if length(trim(coalesce(p_customer_name,''))) < 2 or length(p_customer_name) > 100 then
    raise exception 'Valid customer name required';
  end if;
  if p_customer_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Valid 10 digit mobile number required';
  end if;
  if p_order_type not in ('delivery','takeaway') then
    raise exception 'Invalid order type';
  end if;
  if p_order_type = 'delivery' and length(trim(coalesce(p_delivery_address,''))) < 8 then
    raise exception 'Delivery address required';
  end if;
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Cart must contain 1 to 20 different products';
  end if;
  if length(coalesce(p_tracking_token_hash,'')) <> 64 then
    raise exception 'Invalid tracking token';
  end if;

  -- Lock and validate all items before creating the order.
  for v_item in select value from jsonb_array_elements(p_items) loop
    if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then
      raise exception 'Invalid product';
    end if;
    v_qty := (v_item->>'quantity')::integer;
    v_variant_id := nullif(v_item->>'variant_id','');
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid product quantity'; end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    if not found or v_product.status <> 'approved' then
      raise exception 'A product is unavailable or has insufficient stock';
    end if;

    if jsonb_typeof(coalesce(v_product.variants,'[]'::jsonb)) = 'array'
       and jsonb_array_length(coalesce(v_product.variants,'[]'::jsonb)) > 0 then
      if v_variant_id is null then raise exception 'Please choose a colour/size variant'; end if;
      select value into v_variant
      from jsonb_array_elements(v_product.variants)
      where value->>'id' = v_variant_id;
      if v_variant is null or coalesce((v_variant->>'stock_quantity')::integer,0) < v_qty then
        raise exception 'Selected colour/size is unavailable or has insufficient stock';
      end if;
      v_unit := coalesce(
        nullif(v_variant->>'sale_price','')::numeric,
        nullif(v_variant->>'price','')::numeric,
        v_product.sale_price,
        v_product.price
      );
    else
      if v_product.stock_quantity < v_qty then
        raise exception 'A product is unavailable or has insufficient stock';
      end if;
      v_unit := coalesce(v_product.sale_price,v_product.price);
    end if;

    if not exists (
      select 1 from public.shops s
      where s.id = v_product.shop_id
        and s.status = 'approved'
        and s.is_active = true
    ) then
      raise exception 'A shop is currently unavailable';
    end if;

    if v_shop_id is null then
      v_shop_id := v_product.shop_id;
    elsif v_shop_id <> v_product.shop_id then
      raise exception 'Please checkout products from one shop at a time';
    end if;
    v_total := v_total + v_unit * v_qty;
  end loop;

  insert into public.townmarket_orders(
    order_code,customer_name,customer_phone,delivery_address,order_type,
    total_amount,tracking_token_hash
  )
  values(
    'TM-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
    trim(p_customer_name),p_customer_phone,nullif(trim(p_delivery_address,' '),''),
    p_order_type,v_total,p_tracking_token_hash
  )
  returning id,townmarket_orders.order_code into v_order_id,v_order_code;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    v_variant_id := nullif(v_item->>'variant_id','');
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid for update;

    if jsonb_typeof(coalesce(v_product.variants,'[]'::jsonb)) = 'array'
       and jsonb_array_length(coalesce(v_product.variants,'[]'::jsonb)) > 0 then
      select value into v_variant
      from jsonb_array_elements(v_product.variants)
      where value->>'id' = v_variant_id;
      v_unit := coalesce(
        nullif(v_variant->>'sale_price','')::numeric,
        nullif(v_variant->>'price','')::numeric,
        v_product.sale_price,
        v_product.price
      );
      v_variant_label := concat_ws(' / ',nullif(v_variant->>'color',''),nullif(v_variant->>'size',''));
      select jsonb_agg(
        case when elem->>'id' = v_variant_id
          then jsonb_set(elem,'{stock_quantity}',to_jsonb(((elem->>'stock_quantity')::integer)-v_qty),true)
          else elem end
        order by ord
      ) into v_new_variants
      from jsonb_array_elements(v_product.variants) with ordinality as x(elem,ord);
      select coalesce(sum((value->>'stock_quantity')::integer),0)::integer
        into v_new_stock from jsonb_array_elements(v_new_variants);
      update public.products
        set variants = v_new_variants, stock_quantity = v_new_stock, updated_at = now()
        where id = v_product.id;
    else
      v_unit := coalesce(v_product.sale_price,v_product.price);
      v_variant_label := null;
      update public.products
        set stock_quantity = stock_quantity - v_qty, updated_at = now()
        where id = v_product.id;
    end if;

    insert into public.townmarket_order_items(
      order_id,product_id,shop_id,product_name,quantity,unit_price,variant_label
    ) values(
      v_order_id,v_product.id,v_product.shop_id,v_product.name,v_qty,v_unit,v_variant_label
    );
  end loop;

  return query select v_order_id,v_order_code,v_total;
end;
$$;

revoke all on function public.create_townmarket_order(text,text,text,text,text,jsonb)
  from public, anon, authenticated;
grant execute on function public.create_townmarket_order(text,text,text,text,text,jsonb)
  to service_role;
