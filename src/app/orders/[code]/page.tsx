"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, PackageCheck, RefreshCw, CheckCircle2, Clock3, Truck, XCircle } from "lucide-react";
import { useParams } from "next/navigation";

const money=(v:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(v);
const steps=[{key:"pending",title:"Order received",description:"Shop confirmation ka intezaar hai."},{key:"accepted",title:"Order accepted",description:"Shop ne aapka order accept kar liya."},{key:"preparing",title:"Preparing",description:"Shop aapka order taiyaar kar rahi hai."},{key:"ready",title:"Ready",description:"Order pickup ya dispatch ke liye ready hai."},{key:"out_for_delivery",title:"Out for delivery",description:"Order aapke address ki taraf aa raha hai."},{key:"completed",title:"Completed",description:"Order complete ho gaya."}];
const labels:Record<string,string>={pending:"Waiting for shop confirmation",accepted:"Order accepted",preparing:"Being prepared",ready:"Ready for pickup",out_for_delivery:"Out for delivery",completed:"Completed",cancelled:"Cancelled"};
export default function OrderTrackingPage(){
 const params=useParams<{code:string}>();
 const [order,setOrder]=useState<any>(null);const [error,setError]=useState("");const [loading,setLoading]=useState(true);const [refreshing,setRefreshing]=useState(false);const [lastUpdated,setLastUpdated]=useState<Date|null>(null);
 const loadOrder=useCallback(async(showSpinner=false)=>{
  const code=decodeURIComponent(params.code||"");const token=localStorage.getItem("townmarket-order-"+code)||"";
  if(!token){setError("Is device par tracking access nahi mila. Checkout confirmation wale device par kholein.");setLoading(false);return;}
  if(showSpinner)setRefreshing(true);
  try{const response=await fetch("/api/orders?code="+encodeURIComponent(code),{headers:{Authorization:"Bearer "+token},cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Order load nahi hua.");setOrder(data.order);setError("");setLastUpdated(new Date());}
  catch(e){setError(e instanceof Error?e.message:"Order load nahi hua.");}
  finally{setLoading(false);setRefreshing(false);}
 },[params.code]);
 useEffect(()=>{void loadOrder();const timer=window.setInterval(()=>void loadOrder(),30000);return()=>window.clearInterval(timer);},[loadOrder]);
 const currentIndex=steps.findIndex(s=>s.key===order?.status);
 const cancelled=order?.status==="cancelled";
 return <main className="min-h-screen bg-[#f6f8f4] px-4 py-7 text-slate-900"><div className="mx-auto max-w-2xl">
  <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={17}/> Shopping</Link>
  <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
   <div className="flex items-start justify-between gap-3"><div><PackageCheck size={35} className="text-emerald-700"/><h1 className="mt-3 text-2xl font-black">Order tracking</h1><p className="mt-1 text-sm text-slate-500">Apne order ka latest status yahin dekhein.</p></div><button type="button" onClick={()=>void loadOrder(true)} disabled={loading||refreshing} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-200 px-3 py-2 text-sm font-bold text-emerald-800 disabled:opacity-50"><RefreshCw size={15} className={refreshing?"animate-spin":""}/>{refreshing?"Updating":"Refresh"}</button></div>
   {loading?<p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-500">Order details load ho rahe hain…</p>:error?<div role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{error}<button onClick={()=>void loadOrder(true)} className="ml-2 font-bold underline">Try again</button></div>:order&&<>
    <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm"><span className="font-black">{order.order_code}</span><span className="text-slate-500">{new Date(order.created_at).toLocaleString("en-IN")}</span></div>
    <div className="mt-4 rounded-2xl bg-emerald-50 p-4"><p className="text-xs font-bold uppercase text-emerald-800">Current status</p><p className="mt-1 text-xl font-black text-emerald-950">{labels[order.status]||order.status}</p><p className="mt-2 text-lg font-black">{money(Number(order.total_amount))}</p></div>
    {cancelled?<div className="mt-5 flex items-center gap-3 rounded-xl bg-rose-50 p-4 text-rose-800"><XCircle/><div><p className="font-bold">Order cancelled</p><p className="text-sm">Is order ke liye shop se sampark karein.</p></div></div>:<div className="mt-6"><h2 className="font-bold">Order progress</h2><ol className="mt-4 space-y-0">{steps.map((step,index)=>{const done=currentIndex>=index;const active=currentIndex===index;return <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0"><div className="flex w-7 shrink-0 flex-col items-center"><span className={done?"grid h-7 w-7 place-items-center rounded-full bg-emerald-700 text-white":"grid h-7 w-7 place-items-center rounded-full border-2 border-slate-200 bg-white text-slate-400"}>{done?<CheckCircle2 size={17}/>:<Clock3 size={15}/>}</span>{index!==steps.length-1&&<span className={done&&currentIndex>index?"mt-1 w-0.5 flex-1 bg-emerald-600":"mt-1 w-0.5 flex-1 bg-slate-200"}/>}</div><div className="pt-0.5"><p className={active?"font-black text-emerald-800":"font-bold text-slate-800"}>{step.title}</p><p className="mt-0.5 text-sm text-slate-500">{step.description}</p></div></li>})}</ol></div>}
    <h2 className="mt-7 font-bold">Items in your order</h2>{order.townmarket_order_items?.map((item:any,i:number)=><div key={i} className="mt-3 flex justify-between gap-3 border-b pb-3 text-sm"><span>{item.product_name}{item.variant_label?" · "+item.variant_label:""} × {item.quantity}<small className="block text-slate-500">{item.shop?.shop_name||item.shops?.shop_name||"Local shop"}</small></span><strong>{money(Number(item.unit_price)*item.quantity)}</strong></div>)}
    <p className="mt-5 text-xs leading-5 text-slate-500">Status har 30 seconds mein automatically update hota hai. Aap Refresh button se bhi latest status dekh sakte hain. Shop zaroorat padne par aapse phone par contact karegi.</p>
    {lastUpdated&&<p className="mt-2 text-xs text-slate-400">Last checked: {lastUpdated.toLocaleTimeString("en-IN")}</p>}
   </>}
  </section>
 </div></main>;
}
