"use client";

import { useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import { LocateFixed, MapPin, Search, Store, X } from "lucide-react";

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
  { id: 1, name: "Sharma Kirana Store", category: "Grocery", description: "Daily grocery, snacks and household items.", address: "Main Bazaar, Kherli", position: [27.2029, 77.0342], emoji: "🛒" },
  { id: 2, name: "Kherli Medical Store", category: "Medical", description: "Everyday medicines and basic health supplies.", address: "Hospital Road, Kherli", position: [27.2041, 77.0318], emoji: "💊" },
  { id: 3, name: "Raju Mobile & Repair", category: "Electronics", description: "Mobile accessories and phone repairs.", address: "Bus Stand Road, Kherli", position: [27.2009, 77.0361], emoji: "📱" },
  { id: 4, name: "Gupta Garments", category: "Clothing", description: "Clothing for men, women and children.", address: "Main Market, Kherli", position: [27.2018, 77.0299], emoji: "👕" },
  { id: 5, name: "Fresh Fruit Corner", category: "Grocery", description: "Seasonal fruits and fresh vegetables.", address: "Sabzi Mandi, Kherli", position: [27.2061, 77.0351], emoji: "🍎" },
];

const categories = ["All", "Grocery", "Medical", "Electronics", "Clothing"];

function makeShopIcon(emoji: string) {
  return L.divIcon({
    className: "shop-map-icon",
    html: `<div class="shop-pin">${emoji}</div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function RecenterMap({ position }: { position: [number, number] }) {
  const map = useMap();
  map.setView(position, 15, { animate: true });
  return null;
}

export default function MapExperience() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

  const filteredShops = useMemo(() => shops.filter((shop) => {
    const categoryMatch = activeCategory === "All" || shop.category === activeCategory;
    const searchMatch = `${shop.name} ${shop.category} ${shop.address}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [activeCategory, search]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Your browser does not support GPS location.");
      return;
    }
    setLocating(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition([position.coords.latitude, position.coords.longitude]);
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

  return (
    <main className="market-shell">
      <header className="market-header">
        <a className="brand" href="#"><span className="brand-mark"><Store size={22} /></span><span>Town<span className="brand-accent">Market</span><small>Your town, all in one place</small></span></a>
        <span className="header-pill"><span className="live-dot" /> Kherli, Rajasthan</span>
      </header>

      <section className="welcome-section">
        <div>
          <p className="eyebrow">LOCAL SHOPPING, MADE SIMPLE</p>
          <h1>Apne shehar ki dukaan,<br /><span>ab aapke paas.</span></h1>
          <p className="welcome-copy">Nearby shops dekhein, dukaan khojein aur apne local market ko explore karein.</p>
        </div>
        <div className="shop-count"><strong>{filteredShops.length}</strong><span>sample shops<br />on the map</span></div>
      </section>

      <section className="explore-panel">
        <div className="explore-top">
          <div><h2>Explore nearby shops</h2><p>Map par kisi pin ko tap karke dukaan ki details dekhein.</p></div>
          <button className="locate-button" onClick={locateMe} disabled={locating}><LocateFixed size={17} />{locating ? "Locating..." : "My location"}</button>
        </div>
        <label className="search-box"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Dukaan ya category search karein..." />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={17} /></button>}</label>
        <div className="category-row" aria-label="Shop categories">
          {categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={activeCategory === category ? "category-chip active" : "category-chip"}>{category}</button>)}
        </div>
        {locationMessage && <p className="location-message">{locationMessage}</p>}
        <div className="map-layout">
          <div className="map-frame">
            <MapContainer center={[27.2027, 77.0331]} zoom={15} scrollWheelZoom={true} className="town-map">
              <TileLayer attribution='&copy; OpenStreetMap contributors &copy; CARTO' url={`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${process.env.NEXT_PUBLIC_CARTO_API_KEY ?? ""}`} />
              {filteredShops.map((shop) => <Marker key={shop.id} position={shop.position} icon={makeShopIcon(shop.emoji)} eventHandlers={{ click: () => setSelectedShop(shop) }}><Popup><strong>{shop.name}</strong><br />{shop.category}<br />{shop.address}</Popup></Marker>)}
              {userPosition && <><RecenterMap position={userPosition} /><CircleMarker center={userPosition} radius={9} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}><Popup>You are here</Popup></CircleMarker></>}
            </MapContainer>
            <div className="map-caption"><MapPin size={14} /> Showing sample shops around Kherli</div>
          </div>
          <aside className="shop-list">
            <div className="list-heading"><h3>Shops near you</h3><span>{filteredShops.length} found</span></div>
            {filteredShops.length ? filteredShops.map((shop) => <button key={shop.id} className={selectedShop?.id === shop.id ? "shop-card selected" : "shop-card"} onClick={() => setSelectedShop(shop)}><span className="shop-emoji">{shop.emoji}</span><span className="shop-info"><strong>{shop.name}</strong><small>{shop.category} · {shop.address}</small></span><span className="shop-arrow">›</span></button>) : <p className="empty-state">Is search mein koi dukaan nahi mili.</p>}
            <p className="demo-note">Demo data: ye dukaanen abhi sample hain. Real shop listings admin panel se add hongi.</p>
          </aside>
        </div>
        {selectedShop && <div className="selected-shop"><div><strong>{selectedShop.emoji} {selectedShop.name}</strong><p>{selectedShop.description}</p><small>{selectedShop.address}</small></div><button onClick={() => setSelectedShop(null)} aria-label="Close shop details"><X size={18} /></button></div>}
      </section>
      <footer className="market-footer">TownMarket <span>·</span> Supporting local businesses in your town</footer>
    </main>
  );
}
