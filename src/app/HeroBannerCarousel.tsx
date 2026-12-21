"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBasket, Shirt, Smartphone, Pill, Store, Pause, Play, Sparkles } from "lucide-react";

const slides = [
  { id:"welcome", eyebrow:"WELCOME TO TOWN BASKET", title:"Your town.\nYour basket.", description:"Kherli ki local dukaano se shopping — ab ek hi jagah, aasani se.", action:"Explore marketplace", href:"/shops", theme:"welcome" },
  { id:"discover", eyebrow:"MORE CHOICES, CLOSE TO HOME", title:"Everything you need,\nright around you.", description:"Grocery se fashion tak, apne aas-paas ke products discover karein.", action:"Explore products", href:"/products", theme:"discover" },
  { id:"seller", eyebrow:"FOR LOCAL SHOP OWNERS", title:"Bring your shop\nonline with us.", description:"Apni dukaan ko Kherli ke customers tak pahunchayein.", action:"Register your shop", href:"/vendor/register", theme:"seller" },
];

function Artwork({ type }: { type:string }) {
  if (type === "seller") return <div className="tb-artwork tb-art-seller"><div className="tb-art-orbit" /><div className="tb-art-store"><Store size={54}/><b>YOUR SHOP</b><small>LOCAL • ONLINE • GROWING</small></div><span className="tb-art-float tb-art-float-a"><Sparkles size={19}/></span><span className="tb-art-float tb-art-float-b">0%<small>commission</small></span></div>;
  return <div className="tb-artwork"><div className="tb-art-orbit" /><div className="tb-art-basket"><ShoppingBasket size={62} strokeWidth={1.35}/></div><div className="tb-art-tile tb-art-grocery"><span>🥬</span><small>Grocery</small></div><div className="tb-art-tile tb-art-fashion"><Shirt size={27}/><small>Fashion</small></div><div className="tb-art-tile tb-art-tech"><Smartphone size={25}/><small>Electronics</small></div><div className="tb-art-tile tb-art-medical"><Pill size={25}/><small>Medical</small></div></div>;
}

export default function HeroBannerCarousel() {
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const slide=slides[active];
  useEffect(()=>{if(paused)return;const timer=window.setInterval(()=>setActive(v=>(v+1)%slides.length),6000);return()=>window.clearInterval(timer)},[paused]);
  const previous=()=>setActive(v=>(v+slides.length-1)%slides.length);
  const next=()=>setActive(v=>(v+1)%slides.length);
  return <section className={`tb-modern-hero tb-modern-${slide.theme}`} aria-label="Town Basket highlights" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
    <div className="tb-modern-copy" key={slide.id}><span className="tb-modern-eyebrow"><i/> {slide.eyebrow}</span><h2>{slide.title.split("\n").map((line,i)=><span key={i}>{line}</span>)}</h2><p>{slide.description}</p><a href={slide.href} className="tb-modern-cta">{slide.action}<ArrowRight size={17}/></a></div>
    <Artwork type={slide.id}/>
    <div className="tb-modern-controls"><div className="tb-modern-dots">{slides.map((item,i)=><button key={item.id} onClick={()=>setActive(i)} className={i===active?"active":""} aria-label={`Show banner ${i+1}`} />)}</div><div className="tb-modern-arrows"><button onClick={previous} aria-label="Previous banner"><ChevronLeft size={17}/></button><button onClick={()=>setPaused(v=>!v)} aria-label={paused?"Play banners":"Pause banners"}>{paused?<Play size={14}/>:<Pause size={14}/>}</button><button onClick={next} aria-label="Next banner"><ChevronRight size={17}/></button></div></div>
  </section>;
}
