"use client";

import PromoBanner from "../PromoBanner";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, ShoppingBag, Store, Heart } from "lucide-react";

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
  image_urls: string[] | null;
  shop: { id: string; shop_name: string; category: string; address: string; status: string };
};

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("recommended");
  const [inStockOnly, setInStockOnly] = useState(false);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem("townmarket-wishlist-v1") || "[]"); if (Array.isArray(saved)) setWishlist(saved.filter((id): id is string => typeof id === "string")); } catch { setWishlist([]); } }, []);
  useEffect(() => { const query = new URLSearchParams(window.location.search).get("q"); if (query) setSearch(query); }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Products load nahi hue.");
        return data.products as Product[];
      })
      .then((data) => { if (active) setProducts(data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Products load nahi hue."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category || p.shop.category || "Other")))], [products]);
  const visible = useMemo(() => {
    const filtered = products.filter((p) => {
      const text = `${p.name} ${p.description || ""} ${p.shop.shop_name} ${p.category || ""}`.toLowerCase();
      return text.includes(search.trim().toLowerCase())
        && (category === "All" || (p.category || p.shop.category || "Other") === category)
        && (!inStockOnly || Number(p.stock_quantity) > 0);
    });
    return [...filtered].sort((a, b) => {
      const priceA = Number(a.sale_price ?? a.price);
      const priceB = Number(b.sale_price ?? b.price);
      if (sortBy === "price-low") return priceA - priceB;
      if (sortBy === "price-high") return priceB - priceA;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return Number(b.stock_quantity > 0) - Number(a.stock_quantity > 0);
    });
  }, [products, search, category, inStockOnly, sortBy]);

  return (
    <main className="min-h-screen bg-[#f6f8f4] text-slate-900">
      <header className="bg-[#073f32] text-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-emerald-100 hover:text-white"><ArrowLeft size={17}/> Back to Town Basket</Link>
          <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[.24em] text-emerald-200">Shop local • Support local</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Explore Products</h1><p className="mt-2 max-w-xl text-sm text-emerald-50/80">Kherli ki local dukaano ke approved aur available products ek jagah.</p></div>
            <div className="rounded-2xl bg-white/10 p-4"><ShoppingBag size={27}/><p className="mt-2 text-xs text-emerald-100">Local marketplace</p></div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-[240px] flex-1 items-center gap-3 rounded-2xl bg-white p-3 text-slate-700 shadow-lg">
            <Search size={20} className="shrink-0 text-emerald-800"/>
            <input aria-label="Search products and shops" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Product ya dukaan search karein…" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"/>
          </div>
        </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 sm:px-6"><PromoBanner eyebrow="LOCAL DEALS & PROMOTIONS" title="Apne products ko Town Basket par highlight karein" description="Local sellers apne products aur special offers ko Kherli ke customers ke saamne la sakte hain." /></div>
      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6"><div className="mb-4 flex justify-end"><Link href="/wishlist" className="inline-flex items-center gap-2 rounded-xl border border-rose-100 bg-white px-4 py-2.5 text-sm font-bold text-rose-600"><Heart size={16}/> Saved products ({wishlist.length})</Link></div>
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"><label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4 accent-emerald-700"/> In-stock products only</label><label className="flex items-center gap-2 text-sm text-slate-500">Sort by <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 outline-none focus:border-emerald-600"><option value="recommended">Recommended</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="name">Name: A to Z</option></select></label></div><div className="mb-5 flex gap-2 overflow-x-auto pb-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "shrink-0 rounded-full bg-[#087456] px-4 py-2 text-sm font-bold text-white" : "shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:border-emerald-600"}>{item}</button>)}</div>
        {loading ? <div className="rounded-3xl bg-white p-12 text-center text-slate-500">Products load ho rahe hain…</div> : error ? <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-900">{error}<button onClick={() => location.reload()} className="ml-3 font-bold underline">Retry</button></div> : visible.length === 0 ? <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><ShoppingBag className="mx-auto text-emerald-700" size={34}/><h2 className="mt-4 text-xl font-bold">Abhi products available nahi hain</h2><p className="mt-2 text-sm text-slate-500">{products.length ? "Search ya category badal kar dekhein." : "Dukaandaar products add karenge aur admin approval ke baad yahan dikhenge."}</p><Link href="/" className="mt-5 inline-flex rounded-xl bg-[#087456] px-5 py-3 text-sm font-bold text-white">Explore local shops</Link></div> : <><p className="mb-4 text-sm font-semibold text-slate-600" aria-live="polite">Showing {visible.length} of {products.length} products</p><p className="mb-4 -mt-2 text-xs text-slate-500">Live seller listings · Price aur stock order place karte waqt dobara verify honge.</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{visible.map((p) => { const image = p.image_urls?.[0]; const basePrice = Number(p.price); const salePrice = p.sale_price == null ? null : Number(p.sale_price); const hasDiscount = salePrice !== null && Number.isFinite(salePrice) && salePrice > 0 && salePrice < basePrice; const price = hasDiscount ? salePrice : basePrice; const discount = hasDiscount ? Math.round((basePrice - price) / basePrice * 100) : 0; const stock = Number(p.stock_quantity); return <Link href={`/products/${p.id}`} key={p.id} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-square bg-slate-100">{image ? <img src={image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-[1.03]"/> : <div className="flex h-full items-center justify-center text-5xl">🛍️</div>}{discount > 0 && <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-black text-white shadow">{discount}% OFF</span>}{stock > 0 && stock <= 5 && <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-amber-800 shadow">Only {stock} left</span>}</div><div className="p-3 sm:p-4"><p className="truncate text-xs font-semibold text-emerald-700">{p.category || p.shop.category}</p><h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold sm:text-base">{p.name}</h2><p className="mt-2 font-black text-slate-900">{money(price)} {hasDiscount && <span className="ml-1 text-xs font-normal text-slate-400 line-through">{money(basePrice)}</span>}</p><p className="mt-2 flex items-center gap-1 truncate text-xs text-slate-500"><Store size={13}/>{p.shop.shop_name}</p></div></Link>; })}</div></>}
      </section>
    </main>
  );
}
