"use client";

import PromoBanner from "../../PromoBanner";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Store, ShoppingCart, Check, Share2, Ruler, Truck, ShieldCheck, Heart } from "lucide-react";
import { useParams } from "next/navigation";

type Variant = { id: string; color: string; size: string; price: number; sale_price: number | null; stock_quantity: number; image_urls: string[]; sku?: string };
type Product = {
  id: string; name: string; description: string | null; category: string | null;
  price: number; sale_price: number | null; stock_quantity: number; image_urls: string[] | null;
  attributes?: Record<string,string>; variants?: Variant[];
  shop: { id: string; shop_name: string; category: string; address: string; status: string; avg_fulfil_minutes?: number };
};
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const label = (v: Variant) => [v.color, v.size].filter(Boolean).join(" / ");
const swatches: Record<string,string> = { black:"#171717", white:"#fff", blue:"#2563eb", "navy blue":"#172554", red:"#dc2626", green:"#15803d", olive:"#69723b", grey:"#9ca3af", gray:"#9ca3af", beige:"#d6c2a1", brown:"#783f20", pink:"#ec8ab5", yellow:"#eab308", maroon:"#7f1d1d", multicolor:"conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" };
const clothing = (category: string | null) => /cloth|fashion|apparel|footwear|shoe/i.test(category || "");

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [shareMessage, setShareMessage] = useState("");
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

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

  useEffect(() => { if (!product) return; try { const saved = JSON.parse(localStorage.getItem("townmarket-wishlist-v1") || "[]"); setIsWishlisted(Array.isArray(saved) && saved.includes(product.id)); } catch { setIsWishlisted(false); } }, [product?.id]);

  const variants = product?.variants || [];
  const selectedVariant = useMemo(() => variants.find(v => v.id === selectedVariantId) || null, [variants, selectedVariantId]);
  const colors = useMemo(() => [...new Set(variants.map(v => v.color).filter(Boolean))], [variants]);
  const colorVariants = useMemo(() => selectedVariant?.color ? variants.filter(v => v.color === selectedVariant.color) : variants, [variants, selectedVariant?.color]);
  const hasSizes = variants.some(v => v.size);
  const gallery = selectedVariant?.image_urls?.length ? selectedVariant.image_urls : product?.image_urls || [];
  const price = Number(selectedVariant?.sale_price ?? selectedVariant?.price ?? product?.sale_price ?? product?.price ?? 0);
  const oldPrice = selectedVariant ? selectedVariant.sale_price != null ? Number(selectedVariant.price) : null : product?.sale_price != null ? Number(product.price) : null;
  const stock = selectedVariant ? selectedVariant.stock_quantity : product?.stock_quantity ?? 0;
  const discount = oldPrice && oldPrice > price ? Math.round((oldPrice - price) * 100 / oldPrice) : 0;

  function chooseColor(color: string) {
    const options = variants.filter(v => v.color === color);
    const next = options.find(v => v.stock_quantity > 0) || options[0];
    if (next) { setSelectedVariantId(next.id); setSelectedImage(0); setAdded(false); }
  }
  function toggleWishlist() {
    if (!product) return;
    let saved: string[] = [];
    try { const value = JSON.parse(localStorage.getItem("townmarket-wishlist-v1") || "[]"); saved = Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []; } catch { saved = []; }
    const next = saved.includes(product.id) ? saved.filter(id => id !== product.id) : [...saved, product.id];
    localStorage.setItem("townmarket-wishlist-v1", JSON.stringify(next));
    setIsWishlisted(next.includes(product.id));
  }

  function addToCart() {
    if (!product || (variants.length && (!selectedVariant || selectedVariant.stock_quantity <= 0))) return;
    const key = "townmarket-cart-v1";
    let cart: any[] = [];
    try { cart = JSON.parse(localStorage.getItem(key) || "[]"); } catch { cart = []; }
    const variantId = selectedVariant?.id || null;
    const found = cart.find(item => item.id === product.id && (item.variant_id || null) === variantId);
    const unitStock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;
    if (found) found.quantity = Math.min(Math.max(1, unitStock), 20, found.quantity + 1);
    else cart.push({
      id: product.id, variant_id: variantId, variant_label: selectedVariant ? label(selectedVariant) : "",
      name: product.name, price: selectedVariant ? Number(selectedVariant.price) : Number(product.price),
      sale_price: selectedVariant ? selectedVariant.sale_price : product.sale_price,
      image: gallery[0] || "", shop: product.shop.shop_name, quantity: 1
    });
    localStorage.setItem(key, JSON.stringify(cart));
    setAdded(true);
  }
  async function shareProduct() {
    if (!product) return;
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, text: `${product.name} – ${money(price)} | Town Basket`, url });
      else { await navigator.clipboard.writeText(url); setShareMessage("Product link copy ho gaya!"); }
    } catch { /* User dismissed native share sheet. */ }
  }

  return <main className="min-h-screen bg-[#f6f8f4] px-3 pb-28 pt-5 text-slate-900 sm:px-6 sm:pb-8 sm:pt-6"><div className="mx-auto max-w-6xl">
    <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={17}/> Back to products</Link>
    <PromoBanner eyebrow="SHOP LOCAL" title="Kherli ke local sellers se kharidein" description="Town Basket par aur bhi local products aur dukaano ko explore karein." buttonText="Aur products dekhein" href="/products" />
    {loading ? <div className="mt-6 rounded-3xl bg-white p-12 text-center text-slate-500">Product load ho raha hai…</div> : error || !product ? <div role="alert" className="mt-6 rounded-3xl bg-white p-10 text-center"><h1 className="text-xl font-bold">Product unavailable</h1><p className="mt-2 text-sm text-slate-500">{error || "Product nahi mila."}</p><Link href="/products" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Browse products</Link></div> :
    <div className="mt-5 grid gap-0 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm md:grid-cols-[1.05fr_.95fr]">
      <div className="p-2 sm:p-5">
        <div className="relative aspect-[4/5] max-h-[680px] overflow-hidden rounded-2xl bg-slate-100 sm:aspect-square">
          {gallery[selectedImage] ? <img src={gallery[selectedImage]} alt={product.name} className="h-full w-full object-contain mix-blend-multiply"/> : <div className="flex h-full items-center justify-center text-7xl">🛍️</div>}
          <div className="absolute right-3 top-3 flex gap-2"><button type="button" onClick={toggleWishlist} aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={isWishlisted} className="grid h-10 w-10 place-items-center rounded-full bg-white/95 text-rose-600 shadow"><Heart size={18} fill={isWishlisted ? "currentColor" : "none"}/></button><button type="button" onClick={shareProduct} aria-label="Share product" className="grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-800 shadow"><Share2 size={18}/></button></div>
        </div>
        {gallery.length>1&&<div className="mt-3 flex gap-2 overflow-x-auto pb-1">{gallery.map((url,index)=><button type="button" key={url+index} onClick={()=>setSelectedImage(index)} aria-label={`Show product photo ${index+1}`} className={selectedImage===index?"shrink-0 rounded-xl ring-2 ring-emerald-600 ring-offset-2":"shrink-0 rounded-xl border border-slate-100 opacity-80"}><img src={url} alt={`Product photo ${index+1}`} className="h-[72px] w-[72px] rounded-xl object-cover"/></button>)}</div>}
      </div>
      <section className="p-4 sm:p-7 lg:p-9">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{product.category || product.shop.category}</p><h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">{product.name}</h1></div><button type="button" onClick={shareProduct} className="hidden shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold sm:inline-flex"><Share2 size={16}/> Share</button></div>
        <div className="mt-4 flex flex-wrap items-baseline gap-2"><span className="text-3xl font-black">{money(price)}</span>{oldPrice!==null&&<><span className="text-base text-slate-400 line-through">{money(oldPrice)}</span>{discount>0&&<span className="text-sm font-bold text-orange-600">{discount}% OFF</span>}</> }</div>
        <p className="mt-1 text-xs text-emerald-700">Inclusive of listed price</p>

        {variants.length>0&&<div className="mt-6 space-y-5 rounded-2xl border border-slate-100 bg-[#fbfcfa] p-4 sm:p-5">
          {colors.length>0&&<div><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-extrabold">Select Colour <span className="font-medium text-slate-500">· {selectedVariant?.color || "Choose"}</span></h2><span className="text-xs text-slate-500">{colors.length} options</span></div><div className="mt-3 flex flex-wrap gap-3">{colors.map(color=>{const active=selectedVariant?.color===color;const available=variants.some(v=>v.color===color&&v.stock_quantity>0);const swatch=swatches[color.toLowerCase()]||"#d1d5db";return <button key={color} type="button" onClick={()=>chooseColor(color)} aria-label={`Choose ${color}`} aria-pressed={active} className={`flex min-w-[62px] flex-col items-center gap-1.5 rounded-xl p-1.5 ${active?"bg-emerald-50 ring-2 ring-emerald-700":"hover:bg-slate-100"} `}><span className={`h-9 w-9 rounded-full border ${active?"border-emerald-700 ring-2 ring-white ring-offset-2 ring-offset-emerald-700":"border-slate-300"}`} style={{background:swatch}}/><span className="max-w-[70px] truncate text-[11px] font-semibold">{color}</span>{!available&&<span className="text-[9px] text-rose-600">Sold out</span>}</button>;})}</div></div>}
          {hasSizes&&<div><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-extrabold">{clothing(product.category)?"Select Size":"Select Option"}</h2>{clothing(product.category)&&<button type="button" onClick={()=>setShowSizeGuide(v=>!v)} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Ruler size={14}/> Size guide</button>}</div><div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">{colorVariants.map(v=>{const active=selectedVariantId===v.id;const available=v.stock_quantity>0;return <button key={v.id} type="button" disabled={!available} onClick={()=>{setSelectedVariantId(v.id);setSelectedImage(0);setAdded(false);}} aria-pressed={active} className={`relative min-h-[54px] rounded-xl border px-2 py-2 text-center transition ${active?"border-emerald-700 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-700":available?"border-slate-200 bg-white hover:border-emerald-500":"cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400"}`}><span className={`block text-sm font-extrabold ${!available?"line-through":""}`}>{v.size||"Standard"}</span><span className="mt-0.5 block text-[9px] font-semibold">{available?(v.stock_quantity<=2?`Only ${v.stock_quantity} left`:"Available"):"Out of stock"}</span>{active&&<Check size={13} className="absolute right-1 top-1 text-emerald-700"/>}</button>;})}</div>{showSizeGuide&&<div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-950"><strong>Size guide</strong><p className="mt-1">Size brand aur product ke hisaab se badal sakta hai. Order se pehle product description ya seller se exact measurements confirm karein.</p></div>}</div>}
          {!hasSizes&&<div><h2 className="text-sm font-extrabold">Availability</h2><p className="mt-1 text-sm text-slate-600">{selectedVariant&&selectedVariant.stock_quantity>0?`In stock · ${selectedVariant.stock_quantity} available`:"Currently unavailable"}</p></div>}
        </div>}
        <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600">{product.description || "Is product ke baare mein aur jaankari ke liye local shop se sampark karein."}</p>
        {product.attributes&&Object.keys(product.attributes).length>0&&<div className="mt-4 flex flex-wrap gap-2">{Object.entries(product.attributes).filter(([,v])=>v).map(([key,value])=><span key={key} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"><strong className="capitalize">{key.replaceAll("_"," ")}:</strong> {value}</span>)}</div>}
        <p className={`mt-4 text-sm font-semibold ${stock>0?"text-emerald-800":"text-rose-600"}`}>{variants.length?(stock>0?`✓ ${stock<=2?`Only ${stock} left`:"In stock"} for selected option`:"Selected option is out of stock"):stock>0?`${stock} in stock`:"Out of stock"}</p>
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center gap-2 font-bold"><Store size={17}/>{product.shop.shop_name}</div><p className="mt-2 flex items-start gap-2 text-sm text-slate-500"><MapPin size={16} className="mt-0.5 shrink-0"/>{product.shop.address}</p><div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={15}/> Local seller · Shop confirmation</div></div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900"><Truck size={16} className="shrink-0"/> Estimated seller preparation: {Math.max(15, Math.round(Number(product.shop.avg_fulfil_minutes || 60) / 15) * 15)}–{Math.max(30, Math.round(Number(product.shop.avg_fulfil_minutes || 60) / 15) * 15 + 30)} minutes. Delivery / takeaway timing will be confirmed by the shop.</div>
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Cash on Delivery / shop confirmation. Online payment abhi enable nahi hai.</p>
        <div className="mt-5 hidden flex-wrap gap-3 sm:flex"><button disabled={stock<=0} onClick={addToCart} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#087456] px-6 py-3 font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"><ShoppingCart size={18}/>{added?"Added to bag":"Add to bag"}</button><Link href="/cart" className="inline-flex min-h-12 items-center rounded-xl border border-emerald-700 px-5 py-3 font-bold text-emerald-800">View bag</Link></div>
        {added&&<p role="status" className="mt-3 text-sm font-semibold text-emerald-700">Selected colour/size cart mein add ho gaya.</p>}
        {shareMessage&&<p role="status" className="mt-2 text-xs text-emerald-700">{shareMessage}</p>}
      </section>
    </div>}
    {product&&null}
  </div>
  {!loading&&product&&<div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden"><div className="mx-auto flex max-w-2xl gap-2"><button disabled={stock<=0} onClick={addToCart} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#087456] px-4 py-3 text-sm font-extrabold text-white disabled:bg-slate-300"><ShoppingCart size={17}/>{added?"Added to Bag":"ADD TO BAG"}</button><Link href="/cart" className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-emerald-700 px-4 py-3 text-sm font-extrabold text-emerald-800">VIEW BAG</Link></div></div>}
  </main>;
}
