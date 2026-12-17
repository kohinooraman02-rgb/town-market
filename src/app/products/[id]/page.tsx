"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Store, ShoppingCart } from "lucide-react";
import { useParams } from "next/navigation";

type Product = {
  id: string; name: string; description: string | null; category: string | null;
  price: number; sale_price: number | null; stock_quantity: number; image_urls: string[] | null;
  shop: { id: string; shop_name: string; category: string; address: string; status: string };
};
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    fetch(`/api/products?id=${encodeURIComponent(params.id)}`, { cache: "no-store" })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Product nahi mila."); return data.product as Product; })
      .then((data) => { if (active) setProduct(data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Product load nahi hua."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  function addToCart() { if (!product) return; const key = "townmarket-cart-v1"; let cart: any[] = []; try { cart = JSON.parse(localStorage.getItem(key) || "[]"); } catch { cart = []; } const found = cart.find((item) => item.id === product.id); if (found) found.quantity = Math.min(20, found.quantity + 1); else cart.push({ id: product.id, name: product.name, price: Number(product.price), sale_price: product.sale_price == null ? null : Number(product.sale_price), image: product.image_urls?.[0] || "", shop: product.shop.shop_name, quantity: 1 }); localStorage.setItem(key, JSON.stringify(cart)); setAdded(true); }

  return <main className="min-h-screen bg-[#f6f8f4] px-4 py-6 text-slate-900 sm:px-6"><div className="mx-auto max-w-5xl"><Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={17}/> Back to products</Link>{loading ? <div className="mt-6 rounded-3xl bg-white p-12 text-center text-slate-500">Product load ho raha hai…</div> : error || !product ? <div role="alert" className="mt-6 rounded-3xl bg-white p-10 text-center"><h1 className="text-xl font-bold">Product unavailable</h1><p className="mt-2 text-sm text-slate-500">{error || "Product nahi mila."}</p><Link href="/products" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Browse products</Link></div> : <div className="mt-6 grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2"><div className="aspect-square bg-slate-100">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-7xl">🛍️</div>}</div><section className="p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{product.category || product.shop.category}</p><h1 className="mt-3 text-3xl font-black">{product.name}</h1><div className="mt-5 flex items-baseline gap-3"><span className="text-3xl font-black">{money(Number(product.sale_price ?? product.price))}</span>{product.sale_price != null && <span className="text-lg text-slate-400 line-through">{money(Number(product.price))}</span>}</div><p className="mt-5 text-sm leading-7 text-slate-600">{product.description || "Is product ke baare mein aur jaankari ke liye local shop se sampark karein."}</p><p className="mt-5 text-sm font-semibold text-emerald-800">{product.stock_quantity} in stock</p><div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center gap-2 font-bold"><Store size={17}/>{product.shop.shop_name}</div><p className="mt-2 flex items-start gap-2 text-sm text-slate-500"><MapPin size={16} className="mt-0.5 shrink-0"/>{product.shop.address}</p></div><p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Online ordering aur payment abhi enable nahi hain. Order confirm karne se pehle shop se availability aur final price verify karein.</p><div className="mt-5 flex flex-wrap gap-3"><button onClick={addToCart} className="inline-flex items-center gap-2 rounded-xl bg-[#087456] px-5 py-3 font-bold text-white"><ShoppingCart size={18}/>{added ? "Add another" : "Add to cart"}</button><Link href="/cart" className="inline-flex rounded-xl border border-emerald-700 px-5 py-3 font-bold text-emerald-800">View cart</Link></div>{added && <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">Product cart mein add ho gaya.</p>}</section></div>}</div></main>;
}
