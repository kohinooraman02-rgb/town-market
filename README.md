# Town Market

A mobile-first local town marketplace built with Next.js, Supabase, and Google Maps.

## Phase 1 setup

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL, Supabase publishable/anon key, and Google Maps API key.
5. Run `npm run dev` and open http://localhost:3000.

## Environment variables

See `.env.example`. Never commit `.env.local` or expose a Supabase service-role key in browser code.

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor. Row Level Security is enabled; access policies and authenticated admin workflows will be added in Phase 5.

## Build phases

1. Project and database foundation
2. Interactive map with GPS, category filters, and mock shop pins
3. Shop drawer with Street View and image fallback
4. Product catalog, cart, checkout, delivery/takeaway, and directions
5. Supabase integration and protected admin dashboard
