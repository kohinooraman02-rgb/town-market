"use client";

import PromoBanner from "../../PromoBanner";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin, MessageCircle, Search, Share2, ShoppingBag, Store } from "lucide-react";

type Product = { id:string; name:string; description:string|null; category:string|null; price:number; sale_price:number|null; stock_quantity:number; image_urls:string[]|null };
type Shop = { id:string; name:string; category:string; description:string; address:string; phone:string; whatsapp_number:string; email:string; logo_url:string; cover_url:string; latitude:number|null; longitude:number|null };
const money=(v:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(v);

export default function ShopFrontPage() {
  const params=useParams<{id:string}>();
  const [shop,setShop]=useState<Shop|null>(null);
  const [products,setProducts]=useState<Product[]>([]);
  const [category,setCategory]=useState("All");
  const [search,setSearch]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    if(!params.id)return;
    let active=true;
    fetch(`/api/shops/${encodeURIComponent(params.id)}`,{cache:"no-store"})
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Shop load nahi hui.");return d;})
      .then(d=>{if(active){setShop(d.shop);setProducts(d.products||[]);}})
      .catch(e=>{if(active)setError(e instanceof Error?e.message:"Shop load nahi hui.");})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[params.id]);

  const categories=useMemo(()=>["All",...Array.from(new Set(products.map(p=>p.category||"Other")))], [products]);
  const visible=useMemo(()=>products.filter(p=>{
    const text=`${p.name} ${p.description||""} ${p.category||""}`.toLowerCase();
    return text.includes(search.toLowerCase())&&(category==="All"||(p.category||"Other")===category);
  }),[products,search,category]);

  async function share(){
    if(!shop)return;
    const url=window.location.href;
    try{if(navigator.share)await navigator.share({title:shop.name,text:`${shop.name} on TownMarket`,url});else{await navigator.clipboard.writeText(url);alert("Shop link copy ho gaya!");}}catch{/* dismissed */}
  }
  const contact=shop?.whatsapp_number||shop?.phone;

  if(loading)return <main className="grid min-h-screen place-items-center bg-[#f5f8f4] text-slate-500">Shop page load ho raha hai…</main>;
  if(error||!shop)return <main className="min-h-screen bg-[#f5f8f4] p-6"><div className="mx-auto mt-16 max-w-lg rounded-3xl bg-white p-8 text-center"><Store size={36} className="mx-auto text-emerald-700"/><h1 className="mt-4 text-xl font-bold">Shop abhi available nahi hai</h1><p className="mt-2 text-sm text-slate-500">{error||"Shop nahi mili."}</p><Link href="/shops" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Saari shops dekhein</Link></div></main>;

  return <main className="min-h-screen bg-[#f5f8f4] text-slate-900">
    <header className="bg-gradient-to-br from-[#0d3c29] via-[#145b3b] to-[#19764b] text-white"><div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between gap-3"><Link href="/shops" className="inline-flex items-center gap-2 text-sm text-emerald-100"><ArrowLeft size={17}/> All shops</Link><button onClick={share} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold"><Share2 size={16}/> Share Your Shop</button></div>
      {shop.cover_url&&<img src={shop.cover_url} alt={shop.name+" cover"} className="mt-6 h-40 w-full rounded-2xl object-cover sm:h-56"/>}<div className="mt-7 flex flex-wrap items-center gap-4"><div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 text-3xl">{shop.logo_url?<img src={shop.logo_url} alt={shop.name+" logo"} className="h-full w-full object-cover"/>:"🏪"}</div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-200">TownMarket local shop</p><h1 className="mt-1 text-3xl font-black sm:text-4xl">{shop.name}</h1><p className="mt-1 text-sm text-emerald-50">{shop.category}</p></div></div>
      <p className="mt-5 max-w-2xl text-sm leading-6 text-emerald-50/90">{shop.description}</p><p className="mt-3 flex items-start gap-2 text-sm text-emerald-100"><MapPin size={17} className="mt-0.5 shrink-0"/>{shop.address}</p>
      <div className="mt-5 flex flex-wrap gap-2">{contact&&<a href={`https://wa.me/91${contact.replace(/\D/g,"").slice(-10)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-800"><MessageCircle size={17}/> WhatsApp Shop</a>}<a href={shop.latitude!==null&&shop.longitude!==null?`https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-sm font-bold text-white"><MapPin size={17}/> Directions</a></div>
    </div></header>
    <div className="mx-auto max-w-7xl px-4 sm:px-6"><PromoBanner eyebrow="GROW WITH TOWNMARKET" title="Local shopping ko support karein" description="Apni pasand ki local dukaano ko explore karein aur apne shehar ke businesses ko aage badhayein." buttonText="Aur shops dekhein" href="/shops" /></div>
    <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Shop catalogue</p><h2 className="mt-1 text-2xl font-black">Is shop ke products</h2><p className="mt-1 text-sm text-slate-500">{products.length} approved & available products</p></div></div>
      <label className="mt-5 flex h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4"><Search size={18} className="text-emerald-700"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Is shop mein product search karein…" className="w-full bg-transparent text-sm outline-none"/></label>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"shrink-0 rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white":"shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600"}>{c}</button>)}</div>
      {visible.length===0?<div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><ShoppingBag size={34} className="mx-auto text-emerald-700"/><h3 className="mt-3 font-bold">{products.length?"Is filter mein product nahi mila":"Shop ne abhi products list nahi kiye"}</h3><p className="mt-1 text-sm text-slate-500">Approved aur stock mein available products yahan dikhte hain.</p></div>:<div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{visible.map(p=>{const image=p.image_urls?.[0];return <Link href={`/products/${p.id}`} key={p.id} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="aspect-square bg-slate-100">{image?<img src={image} alt={p.name} loading="lazy" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-5xl">🛍️</div>}</div><div className="p-3 sm:p-4"><p className="truncate text-xs font-semibold text-emerald-700">{p.category||shop.category}</p><h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold">{p.name}</h3><p className="mt-2 font-black">{money(Number(p.sale_price??p.price))}</p></div></Link>;})}</div>}
    </section>
  </main>;
}
