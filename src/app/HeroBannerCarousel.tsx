"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Store } from "lucide-react";


const slides = [
  {
    id: "town",
    eyebrow: "WELCOME TO YOUR LOCAL MARKET",
    title: "Your Town. Your Basket.",
    description: "Apne shehar ki dukaano, products aur better deals ko ek hi jagah explore karein.",
    action: "Explore local market",
    href: "/shops",
    image: "/town-basket-cover.svg",
    imageAlt: "Town Basket local marketplace",
    theme: "town",
  },
  {
    id: "fashion",
    eyebrow: "OUR FASHION BRAND PARTNER",
    title: "BENCHERS PRIDE",
    description: "Everyday fashion. Confident style. Discover the collection from our fashion partner.",
    action: "Explore fashion",
    href: "/products?category=Clothing",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=88",
    imageAlt: "Fashion collection editorial",
    theme: "fashion",
  },
  {
    id: "shops",
    eyebrow: "SUPPORT YOUR LOCAL SHOPS",
    title: "Shop Local. Grow Together.",
    description: "Kherli ke local sellers aur unki khaas variety ko discover karein.",
    action: "Find nearby shops",
    href: "/shops",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=88",
    imageAlt: "Modern local retail store",
    theme: "shops",
  },
  {
    id: "vendors",
    eyebrow: "KHERLI SHOP OWNERS — JOIN TOWN BASKET",
    title: "Your Shop Deserves to Be Seen.",
    description: "Apni dukaan online laayein, products showcase karein aur local customers tak pahunch banayein.",
    action: "Register your shop",
    href: "/vendor/register",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=88",
    imageAlt: "Small business owner serving a customer",
    theme: "vendors",
  },
  {
    id: "everyday",
    eyebrow: "EVERYDAY NEEDS, LOCAL CHOICES",
    title: "Find More Around You.",
    description: "Grocery, Medical, Electronics aur Clothing — local options ko ek hi jagah explore karein.",
    action: "Browse products",
    href: "/products",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=88",
    imageAlt: "Fresh grocery market produce",
    theme: "everyday",
  },
];

export default function HeroBannerCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [benchersPrideLogo, setBenchersPrideLogo] = useState("");
  const touchStart = useRef<number | null>(null);
  const slide = slides[active];

  useEffect(() => {
    let cancelled = false;
    fetch("/api/shops", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Partner shops unavailable");
        return response.json();
      })
      .then((result) => {
        const partner = (result.shops || []).find((shop: { name?: string; logo_url?: string }) =>
          (shop.name || "").toLowerCase().includes("benchers pride") && Boolean(shop.logo_url)
        );
        if (!cancelled && partner?.logo_url) setBenchersPrideLogo(partner.logo_url);
      })
      .catch(() => { /* Keep the intentional text fallback if the partner logo cannot load. */ });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const previous = () => setActive((current) => (current - 1 + slides.length) % slides.length);
  const next = () => setActive((current) => (current + 1) % slides.length);

  return (
    <section
      className={`tb-hero-carousel tb-hero-${slide.theme}`}
      aria-label="Town Basket featured banners"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (touchStart.current === null) return;
        const delta = event.changedTouches[0]?.clientX - touchStart.current;
        if (Math.abs(delta) > 45) (delta < 0 ? next : previous)();
        touchStart.current = null;
      }}
    >
      <div className="tb-hero-image" style={{ backgroundImage: slide.id === "town" ? "none" : `url("${slide.image}")` }} />
      {slide.id === "town" ? <img className="tb-hero-town-art" src={slide.image} alt={slide.imageAlt} /> : null}
      <div className="tb-hero-shade" />
      <div className="tb-hero-content" key={slide.id}>
        <span className="tb-hero-eyebrow">{slide.eyebrow}</span>
        {slide.id === "fashion" ? (
          <div className="tb-partner-logo-wrap" aria-label="Benchers Pride official vendor logo">
            <span className="tb-partner-small">OFFICIAL FASHION PARTNER</span>
            {benchersPrideLogo ? <img className="tb-partner-logo" src={benchersPrideLogo} alt="Benchers Pride logo" onError={() => setBenchersPrideLogo("")} /> : <span className="tb-partner-logo-fallback" aria-label="Benchers Pride">BP</span>}
          </div>
        ) : <h2>{slide.title}</h2>}
        {slide.id === "fashion" ? <h3 className="tb-fashion-headline">Style that speaks.</h3> : null}
        {slide.id === "vendors" ? <span className="tb-vendor-offer">STARTING OFFER · 0% COMMISSION</span> : null}
        <p>{slide.description}</p>
        <a href={slide.href} className="tb-hero-cta">{slide.action}<ArrowRight size={17} /></a>
      </div>
      <div className="tb-hero-controls">
        <div className="tb-hero-thumbnails" aria-label="Choose banner">
          {slides.map((item, index) => (
            <button key={item.id} type="button" className={index === active ? "tb-hero-thumb active" : "tb-hero-thumb"} onClick={() => setActive(index)} aria-label={`Show ${item.id === "fashion" ? "Benchers Pride fashion partner" : item.title} banner`} aria-current={index === active ? "true" : undefined}>
              <span>{item.id === "fashion" ? (benchersPrideLogo ? <img src={benchersPrideLogo} alt="" onError={() => setBenchersPrideLogo("")} /> : <b className="tb-partner-thumb-fallback">BP</b>) : item.id === "town" ? "TB" : item.id === "vendors" ? <Store size={17} /> : item.id === "everyday" ? "SHOP" : "LOCAL"}</span>
              <small>{item.id === "fashion" ? "Fashion" : item.id === "town" ? "Town Basket" : item.id === "vendors" ? "For sellers" : item.id === "everyday" ? "Daily needs" : "Local shops"}</small>
            </button>
          ))}
        </div>
        <div className="tb-hero-buttons">
          <button type="button" onClick={previous} aria-label="Previous banner"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play banners" : "Pause banners"}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
          <button type="button" onClick={next} aria-label="Next banner"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="tb-hero-progress" aria-hidden="true"><span key={active} className={paused ? "paused" : ""} /></div>
      <span className="sr-only" aria-live="polite">Banner {active + 1} of {slides.length}: {slide.eyebrow}</span>
    </section>
  );
}
