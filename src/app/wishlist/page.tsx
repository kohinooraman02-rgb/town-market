"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";

type Product = { id: string; name: string; category: string | null; price: number; sale_price: number | null; image_urls: string[] | null; shop: { shop_name: string; category: string } };
const money = (v: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
const KEY = "townmarket-wishlist-v1";

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    let ids: string[] = [];
    try { const raw = JSON.parse(localStorage.getItem(KEY) || "[]"); ids = Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string") : []; } catch { ids = []; }
    setSavedIds(ids);
    fetch("/api/products", { cache: "no-store" }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Products load nahi hue.");
      return data.products as Product[];
    }).then(data => { if (active) setProducts(data.filter(product => ids.includes(product.id))); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Wishlist load nahi hui."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  function remove(id: string) {
    const next = savedIds.filter(value => value !== id);
    setSavedIds(next); setProducts(current => current.filter(product => product.id !== id));
    localStorage.setItem(KEY, JSON.stringify(next));
  }
  return <main className="min-h-screen bg-[#f6f8f4] px-4 py-7 text-slate-900 sm:px-6"><div className="mx-auto max-w-6xl">
    <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={17}/> Continue shopping</Link>
    <div className="mt-5 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-rose-600">YOUR SAVED PICKS</p><h1 className="mt-1 text-3xl font-black">My Wishlist</h1><p className="mt-1 text-sm text-slate-500">Pasand aaye products yahan save rakhein.</p></div><Heart size={34} className="text-rose-500"/></div>
    {loading ? <div className="mt-7 rounded-3xl bg-white p-10 text-center text-slate-500">Wishlist load ho rahi hai…</div> : error ? <div role="alert" className="mt-7 rounded-2xl bg-rose-50 p-5 text-rose-800">{error}</div> : products.length === 0 ? <div className="mt-7 rounded-3xl bg-white p-12 text-center"><ShoppingBag size={40} className="mx-auto text-emerald-700"/><h2 className="mt-4 text-xl font-bold">Wishlist abhi khaali hai</h2><p className="mt-2 text-sm text-slate-500">Product page par heart icon dabakar apne pasandida products save karein.</p><Link href="/products" className="mt-5 inline-flex rounded-xl bg-[#087456] px-5 py-3 font-bold text-white">Products explore karein</Link></div> : <><p className="mt-6 text-sm text-slate-500">{products.length} saved products</p><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{products.map(product => <article key={product.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"><Link href={`/products/${product.id}`}><div className="aspect-square bg-slate-100">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name} loading="lazy" className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-5xl">🛍️</div>}</div><div className="p-3"><p className="truncate text-xs font-semibold text-emerald-700">{product.category || product.shop.category}</p><h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold">{product.name}</h2><p className="mt-2 font-black">{money(Number(product.sale_price ?? product.price))}</p><p className="mt-1 truncate text-xs text-slate-500">{product.shop.shop_name}</p></div></Link><button type="button" onClick={() => remove(product.id)} className="flex w-full items-center justify-center gap-2 border-t border-slate-100 py-3 text-xs font-bold text-rose-600"><Trash2 size={14}/> Remove</button></article>)}</div></>}
  </div></main>;
}
