# Town Market

A mobile-first local town marketplace built with Next.js, Supabase, and OpenStreetMap.

## Phase 1 setup

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and Supabase publishable/anon key.
5. Run `npm run dev` and open http://localhost:3000.

## Maps

Town Market uses OpenStreetMap tiles with Leaflet and React Leaflet. Basic map display and browser GPS do not require a Google Maps API key or a credit card. The browser will ask the customer for location permission.

Directions can open OpenStreetMap routing in a new tab. Any public routing/tile service has fair-use limits; for a large production audience, choose a provider and follow its usage policy.

Google Street View is not included in the no-billing setup. Phase 3 will use shop photos and a map/location fallback unless a separately configured street-level imagery provider is selected.

## Environment variables

See `.env.example`. Never commit `.env.local` or expose a Supabase service-role key in browser code.

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor. Row Level Security is enabled; access policies and authenticated admin workflows will be added in Phase 5.

## Build phases

1. Project and database foundation
2. Interactive OpenStreetMap with GPS, category filters, and mock shop pins
3. Shop drawer with shop photos and location-view fallback
4. Product catalog, cart, checkout, delivery/takeaway, and OpenStreetMap directions
5. Supabase integration and protected admin dashboard
