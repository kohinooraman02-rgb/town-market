"use client";

import PromoBanner from "./PromoBanner";
import HeroBannerCarousel from "./HeroBannerCarousel";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl, { type RasterLayerSpecification } from "maplibre-gl";
import { LocateFixed, MapPin, Search, Store, X, Box, Layers, MessageCircle, ShieldCheck, ArrowRight, Share2, Compass, Trophy, Home, Map as MapIcon, List, UserPlus, Camera, ShoppingBag, ShoppingCart, LogIn, Gift, Flame, Send, Sparkles } from "lucide-react";

type HomeProduct = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
  image_urls: string[] | null;
  shop: { shop_name: string };
};

type Shop = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  position: [number, number] | null;
  emoji: string;
  logo_url?: string;
  cover_url?: string;
};

const categories = ["All", "Grocery", "Medical", "Electronics", "Clothing"];

export default function MapExperience() {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<HomeProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [shopsLoading, setShopsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [is3D, setIs3D] = useState(true);
  const [isSatellite, setIsSatellite] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [siteNotice, setSiteNotice] = useState("");
  const [visitedCategories, setVisitedCategories] = useState<string[]>([]);
  const [requestedProduct, setRequestedProduct] = useState("");
  const [requestBusy, setRequestBusy] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("townmarket-welcome-seen") === "yes") setShowWelcome(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/shops")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Shops load nahi ho paayi.");
        return result.shops as Shop[];
      })
      .then((liveShops) => { if (!cancelled) setShops(liveShops); })
      .catch((error) => {
        console.error("Public shop list failed:", error);
        if (!cancelled) setSiteNotice("Dukaanon ki list abhi load nahi ho paayi. Thodi der baad refresh karein.");
      })
      .finally(() => { if (!cancelled) setShopsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Products load nahi hue.");
        return result.products as HomeProduct[];
      })
      .then((items) => {
        if (!cancelled) setFeaturedProducts(items.filter((item) => Number(item.stock_quantity) > 0).slice(0, 4));
      })
      .catch((error) => console.error("Homepage product showcase failed:", error))
      .finally(() => { if (!cancelled) setProductsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const savedNotice = sessionStorage.getItem("townmarket-toast");
    if (savedNotice) {
      setSiteNotice(savedNotice);
      sessionStorage.removeItem("townmarket-toast");
    }
  }, []);

  useEffect(() => {
    if (!siteNotice) return;
    const timer = window.setTimeout(() => setSiteNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [siteNotice]);

  const closeWelcome = () => {
    sessionStorage.setItem("townmarket-welcome-seen", "yes");
    setShowWelcome(false);
  };

  const filteredShops = useMemo(() => shops.filter((shop) => {
    const shopCategory = shop.category.toLowerCase().trim();
    const categoryAliases: Record<string, RegExp> = {
      Grocery: /grocery|kirana|general store|general shop|supermarket|provision/,
      Medical: /medical|pharmacy|chemist|health|clinic/,
      Electronics: /electronic|mobile|computer|accessor/,
      Clothing: /cloth|fashion|garment|apparel|boutique/,
    };
    const categoryMatch = activeCategory === "All"
      || shopCategory === activeCategory.toLowerCase()
      || Boolean(categoryAliases[activeCategory]?.test(shopCategory));
    const searchMatch = `${shop.name} ${shop.category} ${shop.address}`.toLowerCase().includes(search.trim().toLowerCase());
    return categoryMatch && searchMatch;
  }), [shops, activeCategory, search]);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          "town-market-streets": {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            maxzoom: 19,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "town-market-streets-layer",
            type: "raster",
            source: "town-market-streets",
            paint: { "raster-fade-duration": 250, "raster-resampling": "linear" },
          },
        ],
      },
      center: [77.0331, 27.2027],
      zoom: 15.3,
      pitch: 58,
      bearing: -18,
      maxPitch: 75,
      maxZoom: 19,
      minZoom: 2,
      bearingSnap: 7,
      renderWorldCopies: false,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

    map.on("load", () => {
      map.addSource("town-market-satellite", {
        type: "raster",
        tiles: ["https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        attribution: "Imagery © Esri and its imagery providers",
        maxzoom: 19,
      });
      const firstSymbolLayer = map.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;
      const satelliteLayer: RasterLayerSpecification = {
        id: "town-market-satellite-layer",
        type: "raster" as const,
        source: "town-market-satellite",
        layout: { visibility: "none" as const },
        paint: { "raster-opacity": 1, "raster-fade-duration": 0, "raster-resampling": "linear" },
      };
      if (firstSymbolLayer) {
        map.addLayer(satelliteLayer as any, firstSymbolLayer);
      } else {
        map.addLayer(satelliteLayer as any);
      }
      // Disabled the optional OpenFreeMap 3D buildings source to prevent its missing-data tiles from affecting the map experience.
      setMapReady(true);
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = filteredShops.filter((shop): shop is Shop & { position: [number, number] } => Boolean(shop.position)).map((shop) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "town-map-marker";
      element.setAttribute("aria-label", shop.name);
      const markerLabel = document.createElement("span");
      markerLabel.textContent = shop.emoji;
      element.appendChild(markerLabel);
      element.addEventListener("click", () => setSelectedShop(shop));
      const popupContent = document.createElement("div");
      const popupTitle = document.createElement("strong");
      popupTitle.textContent = shop.name;
      const popupDetails = document.createElement("span");
      popupDetails.textContent = `${shop.category} · ${shop.address}`;
      popupContent.append(popupTitle, document.createElement("br"), popupDetails);
      const popup = new maplibregl.Popup({ offset: 28, closeButton: false }).setDOMContent(popupContent);
      return new maplibregl.Marker({ element, anchor: "bottom" })
        .setLngLat(shop.position)
        .setPopup(popup)
        .addTo(map);
    });
  }, [filteredShops, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.easeTo({ pitch: is3D ? 58 : 0, bearing: is3D ? -18 : 0, duration: 800 });
  }, [is3D, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !map.getLayer("town-market-satellite-layer")) return;
    map.setLayoutProperty("town-market-satellite-layer", "visibility", isSatellite ? "visible" : "none");
  }, [isSatellite, mapReady]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Your browser does not support GPS location.");
      return;
    }
    setLocating(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [position.coords.longitude, position.coords.latitude];
        mapRef.current?.flyTo({ center: coords, zoom: 16, pitch: is3D ? 58 : 0, essential: true });
        if (mapRef.current) {
          const locationMarker = new maplibregl.Marker({ color: "#2563eb" })
            .setLngLat(coords)
            .setPopup(new maplibregl.Popup().setText("You are here"))
            .addTo(mapRef.current);
          markersRef.current.push(locationMarker);
        }
        setLocating(false);
        setLocationMessage("Your location found.");
      },
      () => {
        setLocating(false);
        setLocationMessage("Location permission allow karein, phir dobara try karein.");
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const submitLead = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!marketingConsent) { setLeadStatus("Marketing updates ke liye pehle consent checkbox tick karein. Aap bina consent ke bhi website dekh sakte hain."); return; }
    setSavingLead(true); setLeadStatus("");
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: leadName.trim(), phone: leadPhone.trim(), consent: marketingConsent, channel: "whatsapp" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Lead save nahi ho payi.");
      setLeadName(""); setLeadPhone("");
      setSiteNotice("Shukriya! Aapki request save ho gayi. Town Basket mein welcome!");
      closeWelcome();
    } catch (error) { setLeadStatus(error instanceof Error ? error.message : "Abhi request save nahi ho payi. Thodi der baad try karein."); }
    finally { setSavingLead(false); }
  };

  const shareTown = async () => {
    const shareData = { title: "Town Basket Kherli", text: "Apne shehar ki dukaan aur local market explore karein — Town Basket!", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) { await navigator.clipboard.writeText(shareData.url); setSiteNotice("Website link copy ho gaya. Ab WhatsApp par share karein!"); }
      else setSiteNotice("Is browser mein share option available nahi hai.");
    } catch { /* User cancelled the share sheet. */ }
  };

  const shareProductRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = requestedProduct.trim();
    if (!name) return;
    setRequestBusy(true);
    const message = `Town Basket product request — Kherli\\nMujhe ye product chahiye: ${name}\\nPlease let me know if a local seller can arrange it.\\n${window.location.origin}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Town Basket product request", text: message });
        setRequestedProduct("");
        setSiteNotice("Product request share karne ke liye shukriya!");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        setSiteNotice("Request text copy ho gaya. Ise Town Basket team ko WhatsApp par bhej dein.");
      } else {
        setSiteNotice("Share option available nahi hai. Request ko copy karke WhatsApp par bhejein.");
      }
    } catch { /* Share sheet closed by the visitor. */ }
    finally { setRequestBusy(false); }
  };

  const goToMarket = () => mapRef.current?.flyTo({ center: [77.0331, 27.2027], zoom: 15.3, pitch: is3D ? 58 : 0, bearing: is3D ? -18 : 0, duration: 1200 });

  const focusShop = (shop: Shop) => {
    setSelectedShop(shop);
    if (shop.position) mapRef.current?.flyTo({ center: shop.position, zoom: 17, pitch: is3D ? 58 : 0, duration: 900 });
  };

  return (
    <main className="market-shell">
      {siteNotice && <div className="site-toast" role="status"><span>{siteNotice}</span><button onClick={() => setSiteNotice("")} aria-label="Close message"><X size={16} /></button></div>}
      {showWelcome && <div className="welcome-overlay" role="dialog" aria-modal="true" aria-labelledby="welcome-title"><div className="welcome-card"><div className="welcome-icon"><ShieldCheck size={25} /></div><p className="eyebrow">WELCOME TO YOUR LOCAL MARKET</p><h2 id="welcome-title">Town Basket mein aapka swagat hai!</h2><p className="welcome-description">Aap bina kisi permission ke market explore kar sakte hain. Agar aap offers aur naye shop updates WhatsApp par paana chahte hain, to neeche apni marzi se consent dein.</p><form onSubmit={submitLead} className="lead-form"><label>Aapka naam<input value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Naam" maxLength={80} /></label><label>WhatsApp mobile number<input value={leadPhone} onChange={e => setLeadPhone(e.target.value)} placeholder="10 digit mobile number" inputMode="numeric" pattern="[6-9][0-9]{9}" required /></label><label className="consent-check"><input type="checkbox" checked={marketingConsent} onChange={e => setMarketingConsent(e.target.checked)} /><span>Main Town Basket ke offers, local shop updates aur marketing messages WhatsApp par paane ke liye sahmati deta/deti hoon. Main kabhi bhi mana kar sakta/sakti hoon.</span></label><button className="lead-submit" type="submit" disabled={savingLead}>{savingLead ? "Saving..." : "Consent dein aur updates paayein"} <ArrowRight size={17} /></button></form>{leadStatus && <p className="lead-status" role="status">{leadStatus}</p>}<button className="continue-button" onClick={closeWelcome}>Abhi nahi, website explore karein</button><small className="privacy-note">Aapki location bina button dabaye access nahi ki jayegi. Marketing consent optional hai.</small></div></div>}
      <header className="market-header" id="top">
        <a className="brand" href="#"><img className="brand-logo" src="/town-basket-logo.svg" alt="Town Basket" /></a>
        <div className="header-right"><span className="header-pill"><span className="live-dot" /> Kherli, Rajasthan</span><a className="header-join" href="/products" aria-label="Shop Products" title="Shop Products"><ShoppingBag size={18} /><span>Products</span></a><a className="header-join" href="/cart" aria-label="Cart" title="Cart"><ShoppingCart size={18} /><span>Cart</span></a><a className="header-join" href="/vendor/login" aria-label="Vendor Login" title="Vendor Login"><LogIn size={18} /><span>Login</span></a><a className="header-join" href="/vendor/register" aria-label="Add your shop" title="Add your shop"><UserPlus size={18} /><span>Register</span></a></div>
      </header>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation"><a href="#top"><Home size={18} /><span>Home</span></a><a href="#map"><MapIcon size={18} /><span>Map</span></a><a href="/shops"><List size={18} /><span>Shops</span></a><a href="/products"><Store size={18} /><span>Products</span></a><a href="/cart"><Box size={18} /><span>Cart</span></a><a href="/vendor/register"><UserPlus size={18} /><span>Register</span></a></nav>

      <HeroBannerCarousel />
      <section className="welcome-section">
        <div>
          <p className="eyebrow">LOCAL SHOPPING, MADE SIMPLE</p>
          <h1>Apne shehar ki dukaan,<br /><span>ab aapke paas.</span></h1>
          <p className="welcome-copy">Nearby shops dekhein, dukaan khojein aur apne local market ko explore karein.</p>
        </div>
        <div className="shop-count"><strong>{filteredShops.length}</strong><span>active shops<br />on the map</span></div>
      </section>
      <section className="visual-discovery" aria-label="Shop by category">
        <div className="visual-discovery-heading"><div><p className="eyebrow">EXPLORE TOWN BASKET</p><h2>Har zaroorat, ek hi basket mein</h2><p className="visual-section-subtitle">Apne town ke local stores se apni pasand ki cheezein khojein.</p></div><a href="/products" className="section-link">All products <ArrowRight size={15} /></a></div>
        <div className="visual-category-grid">
          <button className="visual-category-card" onClick={() => { setActiveCategory("Grocery"); setVisitedCategories(current => current.includes("Grocery") ? current : [...current, "Grocery"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85" alt="Fresh vegetables and grocery" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Grocery & Fresh</strong><small>Rozmarra ki zaroorat</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <button className="visual-category-card" onClick={() => { setActiveCategory("Clothing"); setVisitedCategories(current => current.includes("Clothing") ? current : [...current, "Clothing"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85" alt="Fashion and clothing" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Fashion & Style</strong><small>Apne local stores</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <button className="visual-category-card" onClick={() => { setActiveCategory("Electronics"); setVisitedCategories(current => current.includes("Electronics") ? current : [...current, "Electronics"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85" alt="Mobile phones and electronics" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Electronics</strong><small>Mobile & accessories</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <button className="visual-category-card" onClick={() => { setActiveCategory("Medical"); setVisitedCategories(current => current.includes("Medical") ? current : [...current, "Medical"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=85" alt="Health and pharmacy products" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Health & Care</strong><small>Medical aur wellness</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <a className="visual-category-card" href="/products">
            <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85" alt="Home decor and lifestyle" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Home & Lifestyle</strong><small>Ghar ko banayein khaas</small></span><span className="visual-card-arrow">↗</span>
          </a>
          <a className="visual-category-card" href="/products">
            <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85" alt="Footwear and daily style" loading="lazy" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Footwear & More</strong><small>Naye local finds</small></span><span className="visual-card-arrow">↗</span>
          </a>
        </div>
      </section>

      <section className="home-products-showcase" aria-label="Featured local products">
        <div className="seller-showcase-heading"><div><p className="eyebrow">SHOP FROM YOUR TOWN</p><h2>Trending products in your town</h2><p>Local sellers ke available products dekhein aur seedha order karein.</p></div><a href="/products" className="section-link">View all products <ArrowRight size={15} /></a></div>
        {productsLoading ? <div className="home-products-empty">Products load ho rahe hain…</div> : featuredProducts.length ? <div className="home-products-grid">{featuredProducts.map((product) => { const amount = Number(product.sale_price ?? product.price); const oldAmount = Number(product.price); return <a href={`/products/${product.id}`} className="home-product-card" key={product.id}><span className="home-product-image">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name} loading="lazy" /> : <span aria-hidden="true">🛍️</span>}</span><span className="home-product-info"><small>{product.category || "Local pick"}</small><strong>{product.name}</strong><b>₹{amount.toLocaleString("en-IN")}{product.sale_price != null && oldAmount > amount ? <del>₹{oldAmount.toLocaleString("en-IN")}</del> : null}</b><em>{product.shop.shop_name} <span>· In stock</span></em></span></a>; })}</div> : <div className="home-products-empty"><strong>Local products jald hi yahan dikhenge.</strong><span>Approved sellers ke products yahan automatically show honge.</span><a href="/vendor/login">Seller login <ArrowRight size={14} /></a></div>}
      </section>

      <section className="tb-daily-deals" aria-label="Aaj Kherli Mein">
        <div className="tb-feature-heading"><div><span className="tb-feature-kicker"><Flame size={14}/> AAPKE TOWN KE LOCAL FINDS</span><h2>Aaj Kherli Mein</h2><p>Town Basket par listed products aur unki current prices.</p></div><a href="/products">Saare products <ArrowRight size={15}/></a></div>
        {productsLoading ? <div className="tb-feature-empty">Local products load ho rahe hain…</div> : featuredProducts.length ? <div className="tb-deal-grid">{featuredProducts.slice(0,4).map(product => { const price=Number(product.sale_price ?? product.price); const old=Number(product.price); const discounted=product.sale_price != null && old>price; return <a className="tb-deal-card" href={`/products/${product.id}`} key={product.id}><span className="tb-deal-photo">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name} loading="lazy"/> : <span>🧺</span>}{discounted && <b>PRICE DROP</b>}</span><span className="tb-deal-copy"><small>{product.category || "Local product"}</small><strong>{product.name}</strong><b>₹{price.toLocaleString("en-IN")} {discounted && <del>₹{old.toLocaleString("en-IN")}</del>}</b><em>{product.shop.shop_name}</em></span></a>; })}</div> : <div className="tb-feature-empty"><strong>Local deals are coming soon.</strong><span>Approved sellers ke products yahan automatically dikhte hain.</span><a href="/vendor/register">Apni shop list karein <ArrowRight size={14}/></a></div>}
      </section>

      <section className="tb-town-actions" aria-label="Town Basket community features">
        <article className="tb-request-card"><div className="tb-action-icon"><Send size={20}/></div><span className="tb-feature-kicker">PRODUCT NAHI MILA?</span><h2>Humse mangwa kar dekhein.</h2><p>Jo product website par nahi mil raha, uska naam bhejein. Hum local sellers tak aapki demand pahunchane ki koshish karenge.</p><form onSubmit={shareProductRequest}><input value={requestedProduct} onChange={e=>setRequestedProduct(e.target.value)} placeholder="Jaise: school bag, mixer, kurta…" maxLength={120} aria-label="Product you want" required/><button type="submit" disabled={requestBusy || !requestedProduct.trim()}>{requestBusy ? "Opening…" : "Request share karein"} <ArrowRight size={16}/></button></form><small>Share karne se pehle aap khud recipient choose karenge.</small></article>
        <article className="tb-rewards-card"><div className="tb-action-icon"><Gift size={20}/></div><span className="tb-feature-kicker">TOWN BASKET CLUB</span><h2>Local shopping ka apna club.</h2><p>Rewards programme ki taiyari chal rahi hai. Launch updates aur naye local finds ke liye Town Basket ko follow karein.</p><a href="#join">Town Basket se judein <ArrowRight size={16}/></a><span className="tb-coming-soon"><Sparkles size={13}/> Rewards programme — coming soon</span></article>
      </section>

      <section className="tb-trending-strip" aria-label="Kherli local picks"><div><span className="tb-feature-kicker"><Sparkles size={14}/> DISCOVER LOCAL</span><h2>Kherli ke local picks</h2><p>Live catalogue se chuninda products — naye options dekhte rahein.</p></div><a href="/products">Explore catalogue <ArrowRight size={15}/></a></section>

      <section className="basket-deals-strip" aria-label="Town Basket shopping benefits">
        <div className="basket-deals-copy"><span className="basket-deals-kicker">THE LOCAL ADVANTAGE</span><h2>Local shops. More variety. <em>Better choices.</em></h2><p>Apne aas-paas ke sellers discover karein, products dekhein aur local market ko support karein.</p><a href="/products">Explore products <ArrowRight size={16} /></a></div>
        <div className="basket-benefits"><div><span>01</span><strong>Nearby sellers</strong><small>Apne town ke businesses</small></div><div><span>02</span><strong>More categories</strong><small>Har zaroorat ke options</small></div><div><span>03</span><strong>Local offers</strong><small>Shop se seedha updates</small></div></div>
      </section>

      <section className="seller-showcase" aria-label="Local shops on Town Basket">
        <div className="seller-showcase-heading"><div><p className="eyebrow">MEET YOUR LOCAL SELLERS</p><h2>Apne town ki dukanein discover karein</h2><p>Local businesses ko support karein aur naye stores explore karein.</p></div><a href="/shops" className="section-link">Saari shops <ArrowRight size={15} /></a></div>
        {shopsLoading ? <p className="seller-showcase-empty">Local shops load ho rahi hain…</p> : shops.length ? <div className="seller-showcase-grid">{shops.slice(0,3).map(shop => <a className="seller-feature-card" href={`/shops/${shop.id}`} key={shop.id}><span className="seller-feature-image">{shop.cover_url ? <img src={shop.cover_url} alt="" loading="lazy" /> : shop.logo_url ? <img src={shop.logo_url} alt="" loading="lazy" /> : <><img src={/medical|pharmacy|chemist/i.test(shop.category) ? "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=80" : /cloth|fashion|garment|apparel/i.test(shop.category) ? "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80" : /electronic|mobile|computer/i.test(shop.category) ? "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80" : "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80"} alt="" loading="lazy" /><span className="seller-image-label"><Store size={14}/>{shop.category}</span></>}</span><span className="seller-feature-info"><small>{shop.category}</small><strong>{shop.name}</strong><span>{shop.address}</span><em>View shop <ArrowRight size={13} /></em></span></a>)}</div> : <div className="seller-showcase-empty"><Store size={22} /><strong>Local shops aa rahi hain!</strong><span>Apni dukaan register karein aur Town Basket par apni digital pehchaan banayein.</span><a href="/vendor/register">Register your shop <ArrowRight size={14} /></a></div>}
      </section>

      <PromoBanner eyebrow="LOCAL BUSINESS SPOTLIGHT" title="Kherli ke local brands ko ab milegi online pehchaan" description="Town Basket par apni dukaan register karein aur local customers ko apne products aur offers dikhayein." />

      <section className="explore-panel" id="explore">
        <div className="explore-top">
          <div><h2>Explore nearby shops</h2><p>Map par kisi pin ko tap karke dukaan ki details dekhein.</p></div>
          <div className="map-actions">
            <button type="button" className="locate-button" onClick={goToMarket}><Compass size={17} />Market center</button>
            <button type="button" className="locate-button" aria-pressed={isSatellite} onClick={() => setIsSatellite((value) => !value)}><Layers size={17} />{isSatellite ? "Map View" : "Satellite View"}</button>
            <button type="button" className="locate-button" aria-pressed={is3D} onClick={() => setIs3D((value) => !value)}><Box size={17} />{is3D ? "Flat View" : "Tilt View"}</button>
            <button type="button" className="locate-button street-view-button" onClick={() => window.open("https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.2027%2C77.0331", "_blank", "noopener,noreferrer")}><Camera size={17} />Street View</button>
            <button type="button" className="locate-button" onClick={locateMe} disabled={locating}><LocateFixed size={17} />{locating ? "Locating..." : "My location"}</button>
          </div>
        </div>
        <label className="search-box"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Dukaan ya category search karein..." />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={17} /></button>}</label>
        <div className="category-row" aria-label="Shop categories">
          {categories.map((category) => <button key={category} onClick={() => { setActiveCategory(category); if (category !== "All") setVisitedCategories(current => current.includes(category) ? current : [...current, category]); }} className={activeCategory === category ? "category-chip active" : "category-chip"}>{category}</button>)}
        </div>
        <div className="explorer-progress"><div className="explorer-badge"><Trophy size={18} /></div><div className="explorer-copy"><strong>Kherli Explorer Challenge</strong><span>{visitedCategories.length} / {categories.length - 1} categories explored · Nayi local categories discover karein!</span><div className="progress-track"><i style={{ width: `${visitedCategories.length / (categories.length - 1) * 100}%` }} /></div></div><button onClick={shareTown}><Share2 size={16} />Share</button></div>
        {locationMessage && <p className="location-message">{locationMessage}</p>}
        <div className="map-layout">
          <div className="map-frame" id="map">
            <div ref={mapContainer} className="town-map" />
            {!mapReady && <div className="map-loading"><span className="map-loading-dot" /> Loading Kherli 3D map...</div>}
            <div className="map-caption"><MapPin size={14} /> {isSatellite ? "Esri Satellite Imagery" : "OpenStreetMap"} · imagery detail depends on local coverage</div>
          </div>
          <aside className="shop-list" id="shops">
            <div className="list-heading"><h3>Shops near you</h3><span>{filteredShops.length} found</span></div>
            {shopsLoading ? <p className="empty-state" role="status">Approved shops load ho rahi hain…</p> : filteredShops.length ? filteredShops.map((shop) => <button key={shop.id} className={selectedShop?.id === shop.id ? "shop-card selected" : "shop-card"} onClick={() => focusShop(shop)}><span className="shop-emoji">{shop.logo_url ? <img src={shop.logo_url} alt="" loading="lazy" /> : shop.emoji}</span><span className="shop-info"><strong>{shop.name}</strong><small>{shop.category} · {shop.address}</small></span><span className="shop-arrow">›</span></button>) : <p className="empty-state">Is search mein koi dukaan nahi mili.</p>}
            <p className="demo-note">{shopsLoading ? "Approved aur active local shops load ho rahi hain..." : "Yahan Town Basket par approved aur active shops dikhengi."}</p>
          </aside>
        </div>
        {selectedShop && <div className="selected-shop"><div><strong>{selectedShop.emoji} {selectedShop.name}</strong><p>{selectedShop.description}</p><small>{selectedShop.address}</small><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedShop.address)}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">Directions ↗</a><a href={`/shops/${selectedShop.id}`} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white">Open shop <ArrowRight size={14}/></a></div><button onClick={() => setSelectedShop(null)} aria-label="Close shop details"><X size={18} /></button></div>}
      </section>
      <section className="join-banner" id="join"><div><p className="eyebrow">LOCAL BUSINESS GROWTH</p><h2>Apni dukaan ko Town Basket par laayein</h2><p>Local customers tak pahunchne ke liye apni shop details register karein.</p></div><div className="join-actions"><a className="share-town-button" href="/vendor/register"><UserPlus size={18} /> Register your shop</a><button className="share-town-button" onClick={shareTown}><Share2 size={17} /> Share Town Basket</button></div></section>
      <footer className="market-footer"><div className="footer-brand"><img className="footer-logo" src="/town-basket-logo.svg" alt="Town Basket" /></div><p>Apne shehar ki dukaan, ab aapke paas.</p><div className="footer-links"><a href="#top">Home</a><a href="#explore">Explore Map</a><a href="/shops">All Shops</a><a href="/vendor/register">Apni dukaan jodein</a><button onClick={shareTown}>Share website</button></div><small>© {new Date().getFullYear()} Town Basket · Kherli, Rajasthan</small></footer>
    </main>
  );
}
