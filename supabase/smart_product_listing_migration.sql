-- Smart category listings, product attributes and colour/size variants.
alter table public.products
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists variants jsonb not null default '[]'::jsonb;

alter table public.townmarket_order_items
  add column if not exists variant_label text;

comment on column public.products.attributes is
  'Category-specific listing attributes such as fabric, gender, material, brand and warranty.';
comment on column public.products.variants is
  'Colour/size variants. Each object stores id, colour, size, SKU, price, sale_price, stock_quantity and image_urls.';
