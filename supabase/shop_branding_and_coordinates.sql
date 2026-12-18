-- Shop branding and accurate map pin support.
alter table public.shops add column if not exists logo_url text;
alter table public.shops add column if not exists cover_url text;
alter table public.shops add column if not exists latitude double precision;
alter table public.shops add column if not exists longitude double precision;
alter table public.shops drop constraint if exists shops_latitude_range_check;
alter table public.shops add constraint shops_latitude_range_check check (latitude is null or latitude between -90 and 90);
alter table public.shops drop constraint if exists shops_longitude_range_check;
alter table public.shops add constraint shops_longitude_range_check check (longitude is null or longitude between -180 and 180);
alter table public.shops drop constraint if exists shops_coordinates_pair_check;
alter table public.shops add constraint shops_coordinates_pair_check check ((latitude is null and longitude is null) or (latitude is not null and longitude is not null));
