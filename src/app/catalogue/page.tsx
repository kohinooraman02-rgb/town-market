"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Store, ShoppingCart, MapPin } from "lucide-react";

type ShopProduct = {
  id: string; name: string; description: string | null; category: string | null;
  price: number; sale_price: number | null; stock_quantity: number; image_urls: string[] | null;
  shop: { id: string; shop_name: string; category: string; address: string; status: string };
};
type Group = { key: string; name: string; category: string; image: string; offers: ShopProduct[] };
const CART_KEY = "townmarket-cart-v1";
const money = (v: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
const clean = (value: string) => value.toLowerCase().replace(/\s+/g, " ").replace(/\s*\d+(?:\.\d+)?\s*(?:kg|g|ml|l|pcs?|pack|dozen)\b/gi, "").trim();

export default function CustomerCataloguePage() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Catalogue load nahi hua."); return d.products as ShopProduct[]; })
      .then(setProducts).catch(e => setError(e instanceof Error ? e.message : "Catalogue load nahi hua."))
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, Group>();
    for (const p of products) {
      const key = clean(p.name) || p.name.toLowerCase();
      const current = map.get(key);
      if (current) current.offers.push(p);
      else map.set(key, { key, name: p.name, category: p.category || p.shop.category || "Other", image: p.image_urls?.[0] || "", offers: [p] });
    }
    return [...map.values()].map(g => ({ ...g, offers: [...g.offers].sort((a,b) => a.shop.shop_name.localeCompare(b.shop.shop_name)) }));
  }, [products]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(groups.map(g => g.category)))], [groups]);
  const visible = useMemo(() => groups.filter(g => (category === "All" || g.category === category) && (g.name + " " + g.category + " " + g.offers.map(o => o.shop.shop_name).join(" ")).toLowerCase().includes(search.toLowerCase())), [groups, category, search]);

  function addToCart(group: Group) {
    const product = group.offers.find(p => p.id === selected[group.key]) || group.offers[0];
    if (!product) return;
    let cart: any[] = [];
    try { const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); cart = Array.isArray(raw) ? raw : []; } catch { cart = []; }
    const otherShop = cart.find(item => item.shop !== product.shop.shop_name);
    if (otherShop) { setNotice("Aapke cart mein doosri shop ke products hain. Pehle cart complete/clear karein, phir is shop ko select karein."); return; }
    const found = cart.find(item => item.id === product.id && !item.variant_id);
    if (found) found.quantity = Math.min(20, product.stock_quantity, found.quantity + 1);
    else cart.push({ id: product.id, variant_id: null, variant_label: "", name: product.name, price: Number(product.price), sale_price: product.sale_price, image: product.image_urls?.[0] || "", shop: product.shop.shop_name, quantity: 1 });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    setNotice(product.name + " — " + product.shop.shop_name + " cart mein add ho gaya.");
  }

  return <main className="min-h-screen bg-[#f6f8f4] text-slate-900">
    <header className="bg-[#073f32] px-4 py-6 text-white"><div className="mx-auto max-w-6xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-emerald-100"><ArrowLeft size={16}/> Town Basket home</Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[.2em] text-emerald-200">Admin catalogue · Local shop choice</p>
      <h1 className="mt-2 text-3xl font-black">Products & Nearby Shops</h1>
      <p className="mt-2 text-sm text-emerald-50">Product chunein, phir decide karein kis local shop se mangwana hai.</p>
      <div className="mt-5 flex items-center gap-2 rounded-xl bg-white px-3 text-slate-800"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Chai Patti, atta, oil search karein…" className="w-full py-3 text-sm outline-none"/></div>
    </div></header>
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex gap-2 overflow-x-auto pb-3">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"shrink-0 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white":"shrink-0 rounded-full border bg-white px-4 py-2 text-xs font-semibold"}>{c}</button>)}</div>
      {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
      {loading ? <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Products load ho rahe hain…</div> : error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p> : visible.length === 0 ? <div className="rounded-2xl bg-white p-10 text-center"><h2 className="font-bold">Abhi catalogue mein products nahi hain</h2><p className="mt-2 text-sm text-slate-500">Admin-approved aur in-stock local shop listings yahan dikhenge.</p></div> :
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(g=>{const chosen=g.offers.find(p=>p.id===selected[g.key])||g.offers[0];return <article key={g.key} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex gap-3 p-3"><div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">{g.image?<img src={g.image} alt={g.name} className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-3xl">🧺</div>}</div><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase text-emerald-700">{g.category}</p><h2 className="mt-1 font-bold">{g.name}</h2><p className="mt-2 text-sm font-black">{money(Number(chosen.sale_price ?? chosen.price))}</p><p className="text-[11px] text-slate-500">{g.offers.length} shop option{g.offers.length===1?"":"s"}</p></div></div>
        <div className="border-t border-slate-100 p-3"><label className="mb-2 block text-xs font-bold text-slate-600">Kis shop se lena hai?</label><select value={chosen.id} onChange={e=>setSelected(s=>({...s,[g.key]:e.target.value}))} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold">{g.offers.map(p=><option key={p.id} value={p.id}>{p.shop.shop_name} · {money(Number(p.sale_price ?? p.price))} · Stock {p.stock_quantity}</option>)}</select><p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500"><MapPin size={12}/>{chosen.shop.address || "Local shop"}</p><button onClick={()=>addToCart(g)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087456] px-4 py-3 text-sm font-bold text-white"><ShoppingCart size={16}/> Add from {chosen.shop.shop_name}</button></div>
      </article>})}</div>}
      <div className="mt-6 flex justify-end"><Link href="/cart" className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white"><ShoppingCart size={17}/> View cart</Link></div>
      <p className="mt-5 text-xs leading-5 text-slate-500">Note: Yahan filhaal approved vendor listings ke basis par products aur shops dikhte hain. Master catalogue mein admin-only products aur 5-minute automatic vendor fallback ke liye backend/database setup alag se required hai.</p>
    </section>
  </main>;
}
