"use client";

import PromoBanner from "../PromoBanner";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Search, Share2, Store } from "lucide-react";

type Shop = { id: string; name: string; category: string; description: string; address: string; emoji?: string; logo_url?: string; cover_url?: string };

export default function ShopsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/shops", { cache: "no-store" })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Shops load nahi hui."); return d.shops as Shop[]; })
      .then((data) => { if (active) setShops(data || []); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Shops load nahi hui."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set(shops.map(s => s.category || "Other")))], [shops]);
  const visible = useMemo(() => shops.filter(s => {
    const haystack = `${s.name} ${s.category} ${s.address} ${s.description}`.toLowerCase();
    return haystack.includes(search.toLowerCase()) && (category === "All" || s.category === category);
  }), [shops, search, category]);

  async function shareShop(shop: Shop) {
    const url = `${window.location.origin}/shops/${shop.id}`;
    try {
      if (navigator.share) await navigator.share({ title: shop.name, text: `${shop.name} — Town Basket local shop`, url });
      else { await navigator.clipboard.writeText(url); alert("Shop link copy ho gaya!"); }
    } catch { /* share sheet dismissed */ }
  }

  return <main className="min-h-screen bg-[#f5f8f4] text-slate-900">
    <header className="bg-gradient-to-br from-[#0d3c29] via-[#145b3b] to-[#19764b] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-emerald-100"><ArrowLeft size={17}/> Town Basket home</Link>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-200">Shop local • Support local</p><h1 className="mt-2 text-3xl font-black sm:text-5xl">Kherli ki saari dukaan</h1><p className="mt-3 max-w-xl text-sm text-emerald-50/85">Apne aas-paas ki local shops dekhein, unke products explore karein aur seedha shop ka link share karein.</p></div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4"><Store size={25}/><p className="mt-2 text-2xl font-black">{shops.length}</p><p className="text-xs text-emerald-100">Approved shops</p></div>
        </div>
        <label className="mt-6 flex h-12 items-center gap-3 rounded-2xl bg-white px-4 text-slate-600 shadow-xl"><Search size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Shop, category ya address search karein…" className="w-full bg-transparent text-sm outline-none"/></label>
      </div>
    </header>
    <div className="mx-auto max-w-7xl px-4 sm:px-6"><PromoBanner eyebrow="ADVERTISE YOUR BUSINESS" title="Kherli ki dukaano ko ek hi jagah par laayein" description="Apni shop ko Town Basket par list karein aur naye local customers tak pahunchein." /></div>
    <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"shrink-0 rounded-full bg-[#147447] px-4 py-2.5 text-sm font-bold text-white":"shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600"}>{c}</button>)}</div>
      {loading ? <div className="rounded-3xl bg-white p-12 text-center text-slate-500">Local shops load ho rahi hain…</div> :
      error ? <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">{error}<button onClick={()=>location.reload()} className="ml-3 font-bold underline">Retry</button></div> :
      visible.length===0 ? <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><Store size={34} className="mx-auto text-emerald-700"/><h2 className="mt-4 text-xl font-bold">{shops.length?"Koi matching shop nahi mili":"Shops jaldi hi yahan dikhengi"}</h2><p className="mt-2 text-sm text-slate-500">Category ya search badal kar dekhein.</p></div> :
      <><p className="mb-4 text-sm text-slate-500">{visible.length} local shops</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(s=><article key={s.id} className="overflow-hidden rounded-3xl border border-emerald-950/5 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="relative flex h-28 items-center justify-between overflow-hidden bg-gradient-to-r from-emerald-50 to-green-100 px-5">{s.cover_url&&<img src={s.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25"/>}<div className="grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border border-white bg-white text-3xl shadow-sm">{s.logo_url?<img src={s.logo_url} alt={s.name+" logo"} className="h-full w-full object-cover"/>:(s.emoji||"🏪")}</div><span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-emerald-800">{s.category}</span></div><div className="p-5"><h2 className="text-xl font-black text-slate-900">{s.name}</h2><p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{s.description}</p><p className="mt-3 flex items-start gap-2 text-xs text-slate-500"><MapPin size={15} className="mt-0.5 shrink-0 text-emerald-700"/>{s.address}</p><div className="mt-5 flex gap-2"><Link href={`/shops/${s.id}`} className="flex-1 rounded-xl bg-[#126b43] px-4 py-3 text-center text-sm font-bold text-white">Open Shop</Link><button onClick={()=>shareShop(s)} aria-label={`Share ${s.name}`} className="grid w-12 place-items-center rounded-xl border border-emerald-100 text-emerald-800"><Share2 size={18}/></button></div></div></article>)}</div></>}
    </section>
  </main>;
}
