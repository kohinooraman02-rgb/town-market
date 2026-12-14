"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { LocateFixed, MapPin, Search, Store, X, Box, Layers, MessageCircle, ShieldCheck, ArrowRight, Share2, Compass, Trophy, Home, Map as MapIcon, List, UserPlus, Camera } from "lucide-react";

type Shop = {
  id: number;
  name: string;
  category: string;
  description: string;
  address: string;
  position: [number, number];
  emoji: string;
};

const shops: Shop[] = [
  { id: 1, name: "Sharma Kirana Store", category: "Grocery", description: "Daily grocery, snacks and household items.", address: "Main Bazaar, Kherli", position: [77.0342, 27.2029], emoji: "🛒" },
  { id: 2, name: "Kherli Medical Store", category: "Medical", description: "Everyday medicines and basic health supplies.", address: "Hospital Road, Kherli", position: [77.0318, 27.2041], emoji: "💊" },
  { id: 3, name: "Raju Mobile & Repair", category: "Electronics", description: "Mobile accessories and phone repairs.", address: "Bus Stand Road, Kherli", position: [77.0361, 27.2009], emoji: "📱" },
  { id: 4, name: "Gupta Garments", category: "Clothing", description: "Clothing for men, women and children.", address: "Main Market, Kherli", position: [77.0299, 27.2018], emoji: "👕" },
  { id: 5, name: "Fresh Fruit Corner", category: "Grocery", description: "Seasonal fruits and fresh vegetables.", address: "Sabzi Mandi, Kherli", position: [77.0351, 27.2061], emoji: "🍎" },
];

const categories = ["All", "Grocery", "Medical", "Electronics", "Clothing"];

export default function MapExperience() {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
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

  useEffect(() => {
    if (sessionStorage.getItem("townmarket-welcome-seen") === "yes") setShowWelcome(false);
  }, []);

  const closeWelcome = () => {
    sessionStorage.setItem("townmarket-welcome-seen", "yes");
    setShowWelcome(false);
  };

  const filteredShops = useMemo(() => shops.filter((shop) => {
    const categoryMatch = activeCategory === "All" || shop.category === activeCategory;
    const searchMatch = `${shop.name} ${shop.category} ${shop.address}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [activeCategory, search]);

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
      maxZoom: 22,
      minZoom: 2,
      zoomRate: 1 / 100,
      bearingSnap: 7,
      attributionControl: true,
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
        tileSize: 256,
      });
      const firstSymbolLayer = map.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;
      const satelliteLayer = {
        id: "town-market-satellite-layer",
        type: "raster" as const,
        source: "town-market-satellite",
        layout: { visibility: "none" as const },
        paint: { "raster-opacity": 1, "raster-fade-duration": 0, "raster-resampling": "linear" },
      };
      if (firstSymbolLayer) {
        map.addLayer(satelliteLayer, firstSymbolLayer);
      } else {
        map.addLayer(satelliteLayer);
      }
      try {
        map.addSource("town-market-buildings", {
          type: "vector",
          url: "https://tiles.openfreemap.org/planet",
        });
        map.addLayer({
          id: "town-market-3d-buildings",
          source: "town-market-buildings",
          "source-layer": "building",
          type: "fill-extrusion",
          minzoom: 14,
          filter: ["!=", ["get", "hide_3d"], true],
          paint: {
            "fill-extrusion-color": "#c8d2c8",
            "fill-extrusion-opacity": 0.88,
            "fill-extrusion-height": [
              "interpolate", ["linear"], ["zoom"], 14, 0,
              16, ["coalesce", ["get", "render_height"], 6]
            ],
            "fill-extrusion-base": [
              "interpolate", ["linear"], ["zoom"], 14, 0,
              16, ["coalesce", ["get", "render_min_height"], 0]
            ],
          },
        });
      } catch (error) {
        console.warn("3D building layer could not be added:", error);
      }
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
    markersRef.current = filteredShops.map((shop) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "town-map-marker";
      element.setAttribute("aria-label", shop.name);
      element.innerHTML = `<span>${shop.emoji}</span>`;
      element.addEventListener("click", () => setSelectedShop(shop));
      const popup = new maplibregl.Popup({ offset: 28, closeButton: false }).setHTML(
        `<strong>${shop.name}</strong><br/><span>${shop.category} · ${shop.address}</span>`
      );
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
        new maplibregl.Marker({ color: "#2563eb" }).setLngLat(coords).setPopup(new maplibregl.Popup().setText("You are here")).addTo(mapRef.current!);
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
      setSiteNotice("Shukriya! Aapki request save ho gayi. TownMarket mein welcome!");
      closeWelcome();
    } catch (error) { setLeadStatus(error instanceof Error ? error.message : "Abhi request save nahi ho payi. Thodi der baad try karein."); }
    finally { setSavingLead(false); }
  };

  const shareTown = async () => {
    const shareData = { title: "TownMarket Kherli", text: "Apne shehar ki dukaan aur local market explore karein — TownMarket!", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) { await navigator.clipboard.writeText(shareData.url); setSiteNotice("Website link copy ho gaya. Ab WhatsApp par share karein!"); }
    } catch { /* User cancelled the share sheet. */ }
  };

  const goToMarket = () => mapRef.current?.flyTo({ center: [77.0331, 27.2027], zoom: 15.3, pitch: is3D ? 58 : 0, bearing: is3D ? -18 : 0, duration: 1200 });

  const focusShop = (shop: Shop) => {
    setSelectedShop(shop);
    mapRef.current?.flyTo({ center: shop.position, zoom: 17, pitch: is3D ? 58 : 0, duration: 900 });
  };

  return (
    <main className="market-shell">
      {siteNotice && <div className="site-toast" role="status"><span>{siteNotice}</span><button onClick={() => setSiteNotice("")} aria-label="Close message"><X size={16} /></button></div>}
      {showWelcome && <div className="welcome-overlay" role="dialog" aria-modal="true" aria-labelledby="welcome-title"><div className="welcome-card"><div className="welcome-icon"><ShieldCheck size={25} /></div><p className="eyebrow">WELCOME TO YOUR LOCAL MARKET</p><h2 id="welcome-title">TownMarket mein aapka swagat hai!</h2><p className="welcome-description">Aap bina kisi permission ke market explore kar sakte hain. Agar aap offers aur naye shop updates WhatsApp par paana chahte hain, to neeche apni marzi se consent dein.</p><form onSubmit={submitLead} className="lead-form"><label>Aapka naam<input value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Naam" maxLength={80} /></label><label>WhatsApp mobile number<input value={leadPhone} onChange={e => setLeadPhone(e.target.value)} placeholder="10 digit mobile number" inputMode="numeric" pattern="[6-9][0-9]{9}" required /></label><label className="consent-check"><input type="checkbox" checked={marketingConsent} onChange={e => setMarketingConsent(e.target.checked)} /><span>Main TownMarket ke offers, local shop updates aur marketing messages WhatsApp par paane ke liye sahmati deta/deti hoon. Main kabhi bhi mana kar sakta/sakti hoon.</span></label><button className="lead-submit" type="submit" disabled={savingLead}>{savingLead ? "Saving..." : "Consent dein aur updates paayein"} <ArrowRight size={17} /></button></form>{leadStatus && <p className="lead-status" role="status">{leadStatus}</p>}<button className="continue-button" onClick={closeWelcome}>Abhi nahi, website explore karein</button><small className="privacy-note">Aapki location bina button dabaye access nahi ki jayegi. Marketing consent optional hai.</small></div></div>}
      <header className="market-header" id="top">
        <a className="brand" href="#"><span className="brand-mark"><Store size={22} /></span><span>Town<span className="brand-accent">Market</span><small>Your town, all in one place</small></span></a>
        <div className="header-right"><span className="header-pill"><span className="live-dot" /> Kherli, Rajasthan</span><a className="header-join" href="#join">Add your shop <ArrowRight size={15} /></a></div>
      </header>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation"><a href="#top"><Home size={18} /><span>Home</span></a><a href="#map"><MapIcon size={18} /><span>Map</span></a><a href="#shops"><List size={18} /><span>Shops</span></a><a href="#join"><UserPlus size={18} /><span>Register</span></a></nav>

      <section className="welcome-section">
        <div>
          <p className="eyebrow">LOCAL SHOPPING, MADE SIMPLE</p>
          <h1>Apne shehar ki dukaan,<br /><span>ab aapke paas.</span></h1>
          <p className="welcome-copy">Nearby shops dekhein, dukaan khojein aur apne local market ko explore karein.</p>
        </div>
        <div className="shop-count"><strong>{filteredShops.length}</strong><span>sample shops<br />on the map</span></div>
      </section>
      <section className="visual-discovery" aria-label="Discover local categories">
        <div className="visual-discovery-heading"><div><p className="eyebrow">DISCOVER YOUR NEIGHBOURHOOD</p><h2>Kherli ka bazaar, ek nazar mein</h2></div><span>Tap a card to explore</span></div>
        <div className="visual-category-grid">
          <button className="visual-category-card" onClick={() => { setActiveCategory("Grocery"); setVisitedCategories(current => current.includes("Grocery") ? current : [...current, "Grocery"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85" alt="Fresh vegetables at a local market" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Grocery & Fresh</strong><small>Rozmarra ki zaroorat</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <button className="visual-category-card" onClick={() => { setActiveCategory("Clothing"); setVisitedCategories(current => current.includes("Clothing") ? current : [...current, "Clothing"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85" alt="Clothing and fashion shopping" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Fashion & Style</strong><small>Apne local stores</small></span><span className="visual-card-arrow">↗</span>
          </button>
          <button className="visual-category-card" onClick={() => { setActiveCategory("Electronics"); setVisitedCategories(current => current.includes("Electronics") ? current : [...current, "Electronics"]); document.getElementById("shops")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85" alt="Smartphone and electronics" />
            <span className="visual-card-shade" /><span className="visual-card-copy"><strong>Electronics</strong><small>Mobile & accessories</small></span><span className="visual-card-arrow">↗</span>
          </button>
        </div>
      </section>

      <section className="explore-panel" id="explore">
        <div className="explore-top">
          <div><h2>Explore nearby shops</h2><p>Map par kisi pin ko tap karke dukaan ki details dekhein.</p></div>
          <div className="map-actions">
            <button className="locate-button" onClick={goToMarket}><Compass size={17} />Market center</button>
            <button className="locate-button" onClick={() => setIsSatellite((value) => !value)}><Layers size={17} />{isSatellite ? "Map View" : "Satellite View"}</button>
            <button className="locate-button" onClick={() => setIs3D((value) => !value)}><Box size={17} />{is3D ? "2D View" : "3D View"}</button>
            <button className="locate-button street-view-button" onClick={() => window.open("https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.2027%2C77.0331", "_blank", "noopener,noreferrer")}><Camera size={17} />Street View</button>
            <button className="locate-button" onClick={locateMe} disabled={locating}><LocateFixed size={17} />{locating ? "Locating..." : "My location"}</button>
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
            <div className="map-caption"><MapPin size={14} /> {isSatellite ? "Esri Satellite Imagery" : "OpenFreeMap"} · imagery detail depends on local coverage</div>
          </div>
          <aside className="shop-list" id="shops">
            <div className="list-heading"><h3>Shops near you</h3><span>{filteredShops.length} found</span></div>
            {filteredShops.length ? filteredShops.map((shop) => <button key={shop.id} className={selectedShop?.id === shop.id ? "shop-card selected" : "shop-card"} onClick={() => focusShop(shop)}><span className="shop-emoji">{shop.emoji}</span><span className="shop-info"><strong>{shop.name}</strong><small>{shop.category} · {shop.address}</small></span><span className="shop-arrow">›</span></button>) : <p className="empty-state">Is search mein koi dukaan nahi mili.</p>}
            <p className="demo-note">Demo data: ye dukaanen abhi sample hain. Real shop listings admin panel se add hongi.</p>
          </aside>
        </div>
        {selectedShop && <div className="selected-shop"><div><strong>{selectedShop.emoji} {selectedShop.name}</strong><p>{selectedShop.description}</p><small>{selectedShop.address}</small></div><button onClick={() => setSelectedShop(null)} aria-label="Close shop details"><X size={18} /></button></div>}
      </section>
      <section className="join-banner" id="join"><div><p className="eyebrow">LOCAL BUSINESS GROWTH</p><h2>Apni dukaan ko TownMarket par laayein</h2><p>Local customers tak pahunchne ke liye apni shop details register karein.</p></div><div className="join-actions"><button onClick={() => { setShowWelcome(true); setLeadStatus(""); }}><MessageCircle size={18} /> Updates / Register interest</button><button className="share-town-button" onClick={shareTown}><Share2 size={17} /> Share TownMarket</button></div></section>
      <footer className="market-footer"><div className="footer-brand"><span className="footer-mark"><Store size={19} /></span><strong>Town<span>Market</span></strong></div><p>Apne shehar ki dukaan, ab aapke paas.</p><div className="footer-links"><a href="#top">Home</a><a href="#explore">Explore</a><a href="#join">Apni dukaan jodein</a><button onClick={shareTown}>Share website</button></div><small>© {new Date().getFullYear()} TownMarket · Kherli, Rajasthan</small></footer>
    </main>
  );
}
