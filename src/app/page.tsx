import { MapPin, ShoppingBag, Store } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
        <Store size={28} />
      </div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
        Your neighbourhood marketplace
      </p>
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
        Discover local shops. Shop closer.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
        Find nearby stores, explore what they sell, and choose delivery or
        takeaway — all in one place.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white">
          <MapPin size={17} /> Explore nearby shops
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">
          <ShoppingBag size={17} /> Local shopping
        </div>
      </div>
      <p className="mt-12 text-sm text-slate-500">
        Project foundation is ready. Interactive map comes in Phase 2.
      </p>
    </main>
  );
}
