"use client";

import PromoBanner from "../../PromoBanner";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Store, ShoppingCart, Check } from "lucide-react";
import { useParams } from "next/navigation";

type Variant = { id: string; color: string; size: string; price: number; sale_price: number | null; stock_quantity: number; image_urls: string[]; sku?: string };
type Product = {
  id: string; name: string; description: string | null; category: string | null;
  price: number; sale_price: number | null; stock_quantity: number; image_urls: string[] | null;
  attributes?: Record<string,string>; variants?: Variant[];
  shop: { id: string; shop_name: string; category: string; address: string; status: string };
};
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const variantLabel = (v: Variant) => [v.color, v.size].filter(Boolean).join(" / ");

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    fetch(`/api/products?id=${encodeURIComponent(params.id)}`, { cache: "no-store" })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Product nahi mila."); return data.product as Product; })
      .then((data) => { if (active) { setProduct(data); if (data.variants?.length) setSelectedVariantId((data.variants.find(v => v.stock_quantity > 0) || data.variants[0]).id); } })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Product load nahi hua."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  const selectedVariant = useMemo(() => product?.variants?.find(v => v.id === selectedVariantId) || null, [product, selectedVariantId]);
  const gallery = selectedVariant?.image_urls?.length ? selectedVariant.image_urls : product?.image_urls || [];
  const price = Number(selectedVariant?.sale_price ?? selectedVariant?.price ?? product?.sale_price ?? product?.price ?? 0);
  const oldPrice = selectedVariant ? selectedVariant.sale_price != null ? Number(selectedVariant.price) : null : product?.sale_price != null ? Number(product.price) : null;
  const stock = selectedVariant ? selectedVariant.stock_quantity : product?.stock_quantity ?? 0;

  function addToCart() {
    if (!product || (product.variants?.length && !selectedVariant)) return;
    const key = "townmarket-cart-v1";
    let cart: any[] = [];
    try { cart = JSON.parse(localStorage.getItem(key) || "[]"); } catch { cart = []; }
    const variantId = selectedVariant?.id || null;
    const found = cart.find(item => item.id === product.id && (item.variant_id || null) === variantId);
    if (found) found.quantity = Math.min(20, found.quantity + 1);
    else cart.push({
      id: product.id, variant_id: variantId, variant_label: selectedVariant ? variantLabel(selectedVariant) : "",
      name: product.name, price: selectedVariant ? Number(selectedVariant.price) : Number(product.price),
      sale_price: selectedVariant ? selectedVariant.sale_price : product.sale_price,
      image: gallery[0] || "", shop: product.shop.shop_name, quantity: 1
    });
    localStorage.setItem(key, JSON.stringify(cart));
    setAdded(true);
  }

  return <main className="min-h-screen bg-[#f6f8f4] px-4 py-6 text-slate-900 sm:px-6"><div className="mx-auto max-w-5xl">
    <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={17}/> Back to products</Link>
    <PromoBanner eyebrow="SHOP LOCAL" title="Kherli ke local sellers se kharidein" description="TownMarket par aur bhi local products aur dukaano ko explore karein." buttonText="Aur products dekhein" href="/products" />
    {loading ? <div className="mt-6 rounded-3xl bg-white p-12 text-center text-slate-500">Product load ho raha hai…</div> : error || !product ? <div role="alert" className="mt-6 rounded-3xl bg-white p-10 text-center"><h1 className="text-xl font-bold">Product unavailable</h1><p className="mt-2 text-sm text-slate-500">{error || "Product nahi mila."}</p><Link href="/products" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Browse products</Link></div> :
    <div className="mt-6 grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2">
      <div className="p-3 sm:p-5"><div className="aspect-square overflow-hidden rounded-2xl bg-slate-100">{gallery[selectedImage] ? <img src={gallery[selectedImage]} alt={product.name} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-7xl">🛍️</div>}</div>
        {gallery.length>1&&<div className="mt-3 flex gap-2 overflow-x-auto pb-1">{gallery.map((url,index)=><button type="button" key={url} onClick={()=>setSelectedImage(index)} className={selectedImage===index?"shrink-0 rounded-xl ring-2 ring-emerald-600 ring-offset-2":"shrink-0 rounded-xl opacity-75"}><img src={url} alt={`Product photo ${index+1}`} className="h-16 w-16 rounded-xl object-cover"/></button>)}</div>}
      </div>
      <section className="p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{product.category || product.shop.category}</p>
        <h1 className="mt-3 text-3xl font-black">{product.name}</h1>
        <div className="mt-5 flex items-baseline gap-3"><span className="text-3xl font-black">{money(price)}</span>{oldPrice!==null&&<span className="text-lg text-slate-400 line-through">{money(oldPrice)}</span>}</div>
        {product.variants?.length ? <div className="mt-6"><h2 className="text-sm font-bold">Choose Colour / Size</h2><div className="mt-2 grid grid-cols-2 gap-2">{product.variants.map(v=><button type="button" key={v.id} disabled={v.stock_quantity<=0} onClick={()=>{setSelectedVariantId(v.id);setSelectedImage(0);setAdded(false);}} className={selectedVariantId===v.id?"rounded-xl border-2 border-emerald-700 bg-emerald-50 p-3 text-left":"rounded-xl border border-slate-200 p-3 text-left disabled:opacity-40"}><span className="block text-sm font-bold">{variantLabel(v)||"Standard"}</span><span className="mt-1 block text-xs text-slate-500">{money(Number(v.sale_price??v.price))} · {v.stock_quantity>0?`Stock ${v.stock_quantity}`:"Out of stock"}</span>{selectedVariantId===v.id&&<Check size={15} className="mt-1 text-emerald-700"/>}</button>)}</div></div> : null}
        <p className="mt-5 text-sm leading-7 text-slate-600">{product.description || "Is product ke baare mein aur jaankari ke liye local shop se sampark karein."}</p>
        {product.attributes&&Object.keys(product.attributes).length>0&&<div className="mt-4 flex flex-wrap gap-2">{Object.entries(product.attributes).filter(([,v])=>v).map(([key,value])=><span key={key} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"><strong className="capitalize">{key.replaceAll("_"," ")}:</strong> {value}</span>)}</div>}
        <p className="mt-5 text-sm font-semibold text-emerald-800">{stock} in stock</p>
        <div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center gap-2 font-bold"><Store size={17}/>{product.shop.shop_name}</div><p className="mt-2 flex items-start gap-2 text-sm text-slate-500"><MapPin size={16} className="mt-0.5 shrink-0"/>{product.shop.address}</p></div>
        <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Cash on Delivery / shop confirmation. Online payment abhi enable nahi hai.</p>
        <div className="mt-5 flex flex-wrap gap-3"><button disabled={stock<=0} onClick={addToCart} className="inline-flex items-center gap-2 rounded-xl bg-[#087456] px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"><ShoppingCart size={18}/>{added?"Added to cart":"Add to cart"}</button><Link href="/cart" className="inline-flex rounded-xl border border-emerald-700 px-5 py-3 font-bold text-emerald-800">View cart</Link></div>
        {added&&<p role="status" className="mt-3 text-sm font-semibold text-emerald-700">Selected colour/size cart mein add ho gaya.</p>}
      </section>
    </div>}
  </div></main>;
}
