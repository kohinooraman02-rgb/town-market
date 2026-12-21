"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import Kherli3DWorld from "./Kherli3DWorld";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LocateFixed, MapPin, Search, Store, X, Footprints } from "lucide-react";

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

const KHERLI: [number, number] = [77.0338, 27.2065];
// Town-only viewport around Kherli's built-up municipal area.
const KHERLI_BOUNDS: [[number, number], [number, number]] = [[77.008, 27.184], [77.060, 27.229]];

export default function VirtualKherliPreview() {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Shop | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [satellite, setSatellite] = useState(false);
  const [showList, setShowList] = useState(false);
  const [geometryStatus, setGeometryStatus] = useState<"loading" | "ready" | "empty" | "unavailable">("loading");
  const [geometryCount, setGeometryCount] = useState(0);
  const [google3D, setGoogle3D] = useState(false);
  const [google3DStatus, setGoogle3DStatus] = useState("");
  const google3DRef = useRef<HTMLElement | null>(null);
  const avatarMarker = useRef<maplibregl.Marker | null>(null);
  const [walking, setWalking] = useState(false);
  const [showStreet, setShowStreet] = useState(false);
  const [show3DWorld, setShow3DWorld] = useState(false);
  const [shopProducts, setShopProducts] = useState<Array<{id:string;name:string;price:number;sale_price?:number|null;image_urls?:string[]|null;stock_quantity?:number}>>([]);
  const [productsLoading, setProductsLoading] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/shops", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Approved shops load nahi ho paayi.");
        return data.shops as Shop[];
      })
      .then((data) => { if (live) setShops(data); })
      .catch((e) => { if (live) setError(e instanceof Error ? e.message : "Shop list unavailable."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!selected) { setShopProducts([]); return; }
    let live = true;
    setProductsLoading(true);
    fetch(`/api/shops/${encodeURIComponent(selected.id)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Products unavailable");
        return Array.isArray(data.products) ? data.products : [];
      })
      .then((products) => { if (live) setShopProducts(products.slice(0, 4)); })
      .catch(() => { if (live) setShopProducts([]); })
      .finally(() => { if (live) setProductsLoading(false); });
    return () => { live = false; };
  }, [selected?.id]);

  useEffect(() => {
    if (!container.current || map.current) return;
    const instance = new maplibregl.Map({
      container: container.current,
      style: {
        version: 8,
        sources: {
          "kherli-base": {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
            maxzoom: 19,
          },
        },
        layers: [{ id: "kherli-base-raster", type: "raster", source: "kherli-base" }],
      },
      center: KHERLI,
      zoom: 13,
      pitch: 58,
      bearing: -12,
      minZoom: 12.7,
      maxPitch: 72,
      maxZoom: 19,
      maxBounds: KHERLI_BOUNDS,
      renderWorldCopies: false,
    });
    map.current = instance;
    // Show all of Kherli first and prevent panning into surrounding towns.
    instance.fitBounds(KHERLI_BOUNDS, { padding: { top: 150, right: 35, bottom: 125, left: 35 }, duration: 0 });
    instance.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    instance.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    instance.on("load", () => {
      try {
        const style = instance.getStyle();
        const buildingSource = style.sources?.openmaptiles ? "openmaptiles" : Object.keys(style.sources || {}).find((key) => {
          const source = style.sources?.[key] as { type?: string; url?: string } | undefined;
          return source?.type === "vector";
        });
        if (buildingSource && !instance.getLayer("virtual-kherli-3d-buildings")) {
          instance.addLayer({
            id: "virtual-kherli-3d-buildings",
            source: buildingSource,
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 14,
            paint: {
              "fill-extrusion-color": "#d8c7a7",
              "fill-extrusion-opacity": 0.88,
              "fill-extrusion-height": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], ["get", "height"], 7], 0, 3, 60, 60],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], ["get", "min_height"], 0],
            },
          });
        }
      } catch (e) {
        console.warn("3D vector building layer unavailable:", e);
      }

      // Load mapped Kherli building footprints and roads from OpenStreetMap.
      fetch("/api/kherli-map", { cache: "force-cache" })
        .then(async (response) => {
          if (!response.ok) throw new Error("Kherli OSM geometry unavailable");
          return response.json();
        })
        .then((geojson) => {
          if (!map.current || map.current !== instance) return;
          const features = Array.isArray(geojson?.features) ? geojson.features : [];
          setGeometryCount(features.length);
          setGeometryStatus(features.length ? "ready" : "empty");
          if (!features.length) return;
          if (!instance.getSource("kherli-osm-geometry")) {
            instance.addSource("kherli-osm-geometry", {
              type: "geojson",
              data: geojson,
              promoteId: "id",
            });
          }
          if (!instance.getLayer("kherli-osm-buildings-3d")) {
            instance.addLayer({
              id: "kherli-osm-buildings-3d",
              type: "fill-extrusion",
              source: "kherli-osm-geometry",
              filter: ["==", ["get", "kind"], "building"],
              paint: {
                "fill-extrusion-color": [
                  "match", ["get", "building"],
                  "commercial", "#d99b69",
                  "retail", "#e6b477",
                  "house", "#e8cda0",
                  "apartments", "#c7a98b",
                  "industrial", "#b9a58d",
                  "yes", ["match", ["%", ["to-number", ["get", "id"]], 5], 0, "#e4bd8d", 1, "#d8a879", 2, "#ead7b4", 3, "#c9a47e", "#dfc49b"],
                  "#dfc49b"
                ],
                "fill-extrusion-opacity": 0.98,
                "fill-extrusion-height": ["max", 4.2, ["coalesce", ["get", "height"], 4.2]],
                "fill-extrusion-base": 0,
                "fill-extrusion-vertical-gradient": true,
              },
            });
          }
          // Fine roofline edges give the mapped footprints a more illustrated miniature-town feel.
          if (!instance.getLayer("kherli-osm-building-edges")) {
            instance.addLayer({
              id: "kherli-osm-building-edges",
              type: "line",
              source: "kherli-osm-geometry",
              filter: ["==", ["get", "kind"], "building"],
              paint: {
                "line-color": "#8f684c",
                "line-width": ["interpolate", ["linear"], ["zoom"], 14, 0.25, 19, 0.85],
                "line-opacity": 0.62,
              },
            });
          }
          // Label mapped named buildings so the miniature town has recognizable real-world landmarks.
          if (!instance.getLayer("kherli-osm-building-labels")) {
            instance.addLayer({
              id: "kherli-osm-building-labels",
              type: "symbol",
              source: "kherli-osm-geometry",
              filter: ["all", ["==", ["get", "kind"], "building"], ["!=", ["get", "name"], ""]],
              minzoom: 15,
              layout: {
                "text-field": ["get", "name"],
                "text-font": ["Open Sans Semibold", "Arial Unicode MS Regular"],
                "text-size": ["interpolate", ["linear"], ["zoom"], 15, 9, 19, 12],
                "text-max-width": 10,
                "text-anchor": "center",
                "text-allow-overlap": false,
                "text-ignore-placement": false
              },
              paint: {
                "text-color": "#59422f",
                "text-halo-color": "#fff8e9",
                "text-halo-width": 1.5,
                "text-halo-blur": 0.4
              }
            });
          }
          // Emphasize larger streets while keeping narrow local lanes delicate.
          if (!instance.getLayer("kherli-osm-roads-casing")) {
            instance.addLayer({
              id: "kherli-osm-roads-casing",
              type: "line",
              source: "kherli-osm-geometry",
              filter: ["==", ["get", "kind"], "road"],
              paint: {
                "line-color": "#fff4d9",
                "line-width": ["interpolate", ["linear"], ["zoom"], 13, ["match", ["get", "highway"], "primary", 2.2, "secondary", 1.8, "tertiary", 1.45, 0.85], 18, ["match", ["get", "highway"], "primary", 7, "secondary", 5.8, "tertiary", 4.2, 2.5]],
                "line-opacity": 0.9,
              },
            });
          }
          if (!instance.getLayer("kherli-osm-roads")) {
            instance.addLayer({
              id: "kherli-osm-roads",
              type: "line",
              source: "kherli-osm-geometry",
              filter: ["==", ["get", "kind"], "road"],
              paint: {
                "line-color": "#d59a59",
                "line-width": ["interpolate", ["linear"], ["zoom"], 13, ["match", ["get", "highway"], "primary", 0.9, "secondary", 0.7, "tertiary", 0.5, 0.22], 18, ["match", ["get", "highway"], "primary", 2.4, "secondary", 1.9, "tertiary", 1.45, 0.75]],
                "line-opacity": 0.95,
              },
            });
          }
        })
        .catch(() => {
          setGeometryStatus("unavailable");
          // The base Kherli map and registered shop pins remain usable.
        });

      setMapReady(true);
    });
    return () => {
      markers.current.forEach((marker) => marker.remove());
      instance.remove();
      map.current = null;
    };
  }, []);


  // A lightweight walk mode: the avatar is placed on the real Kherli map and can
  // be moved with keyboard arrows/WASD or the on-screen directional pad.
  useEffect(() => {
    if (!map.current || !mapReady || avatarMarker.current) return;
    const el = document.createElement("div");
    el.className = "vk-walker";
    el.textContent = "🧑";
    el.setAttribute("aria-label", "Your walking avatar");
    avatarMarker.current = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(KHERLI).addTo(map.current);
    const move = (dx: number, dy: number) => {
      const current = avatarMarker.current?.getLngLat();
      if (!current) return;
      const next: [number, number] = [Math.max(KHERLI_BOUNDS[0][0], Math.min(KHERLI_BOUNDS[1][0], current.lng + dx)), Math.max(KHERLI_BOUNDS[0][1], Math.min(KHERLI_BOUNDS[1][1], current.lat + dy))];
      avatarMarker.current?.setLngLat(next);
      map.current?.easeTo({ center: next, duration: 260, pitch: 62 });
      setWalking(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((event.target as HTMLElement)?.tagName)) return;
      const step = 0.00012;
      const key = event.key.toLowerCase();
      if (["arrowup", "w"].includes(key)) { event.preventDefault(); move(0, step); }
      else if (["arrowdown", "s"].includes(key)) { event.preventDefault(); move(0, -step); }
      else if (["arrowleft", "a"].includes(key)) { event.preventDefault(); move(-step, 0); }
      else if (["arrowright", "d"].includes(key)) { event.preventDefault(); move(step, 0); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); avatarMarker.current?.remove(); avatarMarker.current = null; };
  }, [mapReady]);

  const walk = (direction: "up" | "down" | "left" | "right") => {
    const step = 0.00012;
    const delta = direction === "up" ? [0, step] : direction === "down" ? [0, -step] : direction === "left" ? [-step, 0] : [step, 0];
    const current = avatarMarker.current?.getLngLat();
    if (!current) return;
    const next: [number, number] = [Math.max(KHERLI_BOUNDS[0][0], Math.min(KHERLI_BOUNDS[1][0], current.lng + delta[0])), Math.max(KHERLI_BOUNDS[0][1], Math.min(KHERLI_BOUNDS[1][1], current.lat + delta[1]))];
    avatarMarker.current?.setLngLat(next);
    map.current?.easeTo({ center: next, duration: 260, pitch: 62 });
    setWalking(true);
  };

  const enterWorldShop = useCallback((shop: Shop) => { setSelected(shop); setShow3DWorld(false); }, []);
  const exitWorld = useCallback(() => setShow3DWorld(false), []);

  const visibleShops = useMemo(() => shops.filter((shop) =>
    `${shop.name} ${shop.category} ${shop.address}`.toLowerCase().includes(query.toLowerCase().trim())
  ), [shops, query]);

  useEffect(() => {
    if (!map.current || !mapReady) return;
    markers.current.forEach((marker) => marker.remove());
    markers.current = visibleShops.filter((shop): shop is Shop & { position: [number, number] } => Boolean(shop.position))
      .map((shop) => {
        const el = document.createElement("button");
        el.className = "vk-shop-pin";
        el.type = "button";
        el.title = shop.name;
        const icon = document.createElement("span");
        icon.className = "vk-pin-icon";
        icon.textContent = shop.emoji || "🏪";
        const label = document.createElement("span");
        label.className = "vk-pin-label";
        label.textContent = shop.name;
        el.append(icon, label);
        el.setAttribute("aria-label", shop.name);
        el.addEventListener("click", () => {
          setSelected(shop);
          map.current?.flyTo({ center: shop.position, zoom: 19, pitch: 65, duration: 900 });
        });
        return new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(shop.position).addTo(map.current!);
      });
  }, [visibleShops, mapReady]);


  const toggleGoogle3D = async () => {
    if (google3D) {
      google3DRef.current?.remove();
      google3DRef.current = null;
      setGoogle3D(false);
      setGoogle3DStatus("");
      return;
    }
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_DEMO_KEY;
    if (!key) {
      setGoogle3DStatus("Google Maps Demo Key add karne ke baad 3D view chalega. OSM map active hai.");
      return;
    }
    try {
      setGoogle3DStatus("Google 3D map load ho raha hai…");
      const w = window as any;
      if (!w.google?.maps?.importLibrary) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>('script[data-town-basket-google-maps]');
          if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error("Google Maps script load nahi hua.")), { once: true });
            return;
          }
          const script = document.createElement("script");
          script.dataset.townBasketGoogleMaps = "true";
          script.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(key) + "&v=alpha";
          script.async = true;
          script.defer = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Google Maps script load nahi hua."));
          document.head.appendChild(script);
        });
      }
      const library = await w.google.maps.importLibrary("maps3d");
      const Map3DElement = library.Map3DElement;
      if (!Map3DElement) throw new Error("Google 3D Maps library is unavailable for this key.");
      const element = new Map3DElement({
        center: { lat: KHERLI[1], lng: KHERLI[0], altitude: 0 },
        range: 1850,
        tilt: 65,
        heading: 18,
        mode: "SATELLITE",
      });
      element.className = "vk-google-3d";
      element.setAttribute("aria-label", "Google 3D map of Kherli");
      visibleShops.forEach((shop) => {
        if (!shop.position) return;
        try {
          const Marker3DElement = library.Marker3DElement;
          if (!Marker3DElement) return;
          const marker = new Marker3DElement({
            position: { lat: shop.position[1], lng: shop.position[0], altitude: 0 },
            label: shop.name,
            altitudeMode: "CLAMP_TO_GROUND",
          });
          element.append(marker);
        } catch (markerError) {
          console.warn("Google 3D shop marker unavailable:", markerError);
        }
      });
      container.current?.appendChild(element);
      google3DRef.current = element;
      setGoogle3D(true);
      setGoogle3DStatus("Google 3D terrain · custom shop markers");
    } catch (e) {
      setGoogle3DStatus(e instanceof Error ? e.message : "Google 3D map unavailable; OSM view active.");
    }
  };

  const focus = (shop: Shop) => {
    setSelected(shop);
    if (shop.position) map.current?.flyTo({ center: shop.position, zoom: 19, pitch: 65, duration: 900 });
  };

  const locate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      map.current?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 18, pitch: 65, duration: 900 });
    });
  };

  const toggleSatellite = () => {
    const instance = map.current;
    if (!instance) return;
    const enable = !satellite;
    setSatellite(enable);
    // Keep the real vector roads/buildings; place imagery beneath labels and 3D building overlays.
    if (enable && !instance.getSource("vk-imagery")) {
      instance.addSource("vk-imagery", {
        type: "raster",
        tiles: ["https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        attribution: "Imagery © Esri and its imagery providers",
        maxzoom: 19,
      });
      const firstSymbol = instance.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;
      instance.addLayer({ id: "vk-imagery-layer", type: "raster", source: "vk-imagery", paint: { "raster-opacity": 1 } }, firstSymbol);
    } else if (instance.getLayer("vk-imagery-layer")) {
      instance.setLayoutProperty("vk-imagery-layer", "visibility", enable ? "visible" : "none");
    }
  };

  return (
    <main className="vk-shell">
      <div className="vk-map" ref={container} />
      <header className="vk-topbar">
        <Link href="/" className="vk-brand"><span className="vk-brand-icon">🧺</span><span><b>Town Basket</b><small>Kherli World · Explore local streets</small></span></Link>
        <div className="vk-live"><i /> Kherli Market</div>
      </header>
      <section className="vk-search">
        <div className="vk-searchbox"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Shop ya category search karein"/>{query && <button onClick={() => setQuery("")}><X size={16}/></button>}</div>
        <div className="vk-chips"><button type="button" onClick={() => setQuery("Bajaja Bazaar")}>Bajaja Bazaar</button><button type="button" onClick={() => setQuery("Jawahar Chowk")}>Jawahar Chowk</button><button type="button" onClick={() => setQuery("Railway Station Road")}>Railway Station Road</button></div>
      </section>
      <button className="vk-street-toggle" onClick={() => { setShow3DWorld(true); setShowStreet(false); }}>{ "🎮 Enter walkable 3D Kherli" }</button>
      <button className="vk-street-toggle" onClick={() => setShowStreet((v) => !v)}>{showStreet ? "Close market street" : "🏘️ Explore market street"}</button>
      {show3DWorld && <Kherli3DWorld shops={visibleShops} onEnterShop={enterWorldShop} onExit={exitWorld} />}
      {showStreet && <section className="vk-street-scene" aria-label="Illustrated Kherli market street"><div className="vk-street-sky"><span>KH​ERLI · LOCAL MARKET</span><b>Apne shehar ki dukaano mein aaiye</b><small>Illustrated shop fronts · actual registered shops and products</small></div><div className="vk-street-road"><div className="vk-street-lane">BAZAAR ROAD</div><div className="vk-facade-row">{visibleShops.filter((shop) => shop.position).slice(0, 8).map((shop, index) => <button className={`vk-facade vk-facade-${index % 4}`} key={shop.id} onClick={() => { focus(shop); setShowStreet(false); }}><span className="vk-facade-awning">{shop.emoji || "🏪"}</span><b>{shop.name}</b><small>{shop.category}</small><i>ENTER SHOP →</i></button>)}</div>{visibleShops.filter((shop) => shop.position).length === 0 && <p className="vk-street-empty">Approved, location-mapped shops yahan dikhengi.</p>}</div><p className="vk-street-note">Yeh Town Basket ka illustrated concept view hai, dukaano ki real photographs ya exact building replicas nahi.</p></section>}
      <div className="vk-map-actions">
        <button onClick={toggleSatellite}>{satellite ? "Illustrated map" : "Satellite imagery"}</button>
        <button onClick={toggleGoogle3D}>{google3D ? "Exit Google 3D" : "Google 3D demo"}</button>
        <button onClick={locate}><LocateFixed size={16}/> My location</button>
        <button onClick={() => { map.current?.flyTo({ center: KHERLI, zoom: 13.8, pitch: 58, bearing: -12, duration: 900 }); setSelected(null); }}>Kherli centre</button>
      </div>
      <div className="vk-walk-panel"><div className="vk-walk-heading"><Footprints size={15}/> Walk around Kherli <small>{walking ? "Moving" : "Ready"}</small></div><div className="vk-dpad"><button aria-label="Move forward" onClick={() => walk("up")}>▲</button><button aria-label="Move left" onClick={() => walk("left")}>◀</button><button aria-label="Move back" onClick={() => walk("down")}>▼</button><button aria-label="Move right" onClick={() => walk("right")}>▶</button></div><small className="vk-walk-help">Keyboard: W A S D / arrow keys</small></div>
      <button className="vk-list-toggle" onClick={() => setShowList((v) => !v)}><Store size={17}/> {showList ? "Hide shops" : `Shops (${visibleShops.length})`}</button>
      {showList && <aside className="vk-shop-list"><div className="vk-list-head"><b>Approved local shops</b><button onClick={() => setShowList(false)}><X size={17}/></button></div>{loading ? <p>Shops load ho rahi hain…</p> : error ? <p>{error}</p> : visibleShops.length ? visibleShops.map((shop) => <button className="vk-shop-row" key={shop.id} onClick={() => focus(shop)}><span>{shop.logo_url ? <img src={shop.logo_url} alt=""/> : shop.emoji}</span><span><b>{shop.name}</b><small>{shop.category} · {shop.address}</small></span><ArrowRight size={16}/></button>) : <p>Abhi approved shops nahi mili.</p>}</aside>}
      {selected && <aside className="vk-shop-card">
        <button className="vk-close" onClick={() => setSelected(null)} aria-label="Close shop"><X size={18}/></button>
        <div className="vk-shop-title"><span>{selected.logo_url ? <img src={selected.logo_url} alt=""/> : selected.emoji}</span><div><small>LOCAL KHERLI SHOP</small><h2>{selected.name}</h2><p>{selected.category}</p></div></div>
        <p className="vk-address"><MapPin size={15}/>{selected.address}</p>
        <div className="vk-ai"><div className="vk-avatar">🤖</div><div><b>AI Shopkeeper</b><small>Virtual assistant · real shop owner nahi</small></div><span>Online</span></div>
        <p className="vk-ai-copy">Namaste! Main is dukaan ka AI assistant hoon. Products, price aur availability dekhne ke liye shop kholiye.</p>
        <div className="vk-mini-products">
          <div className="vk-mini-products-head"><b>Available products</b><small>{productsLoading ? "Loading…" : shopProducts.length ? "In stock" : "View full catalogue"}</small></div>
          {productsLoading ? <p className="vk-products-empty">Products load ho rahe hain…</p> : shopProducts.length ? <div className="vk-mini-products-grid">{shopProducts.map((product) => <Link href={`/products/${encodeURIComponent(product.id)}`} className="vk-mini-product" key={product.id}><span>{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt="" /> : "🛍️"}</span><b>{product.name}</b><strong>₹{Number(product.sale_price || product.price).toLocaleString("en-IN")}</strong></Link>)}</div> : <p className="vk-products-empty">Product list dekhne ke liye shop catalogue kholiye.</p>}
        </div>
        <Link className="vk-enter" href={`/shops/${encodeURIComponent(selected.id)}?from=virtual-kherli`}>Enter shop <ArrowRight size={17}/></Link>
        <a className="vk-directions" href={selected.position ? `https://www.google.com/maps/dir/?api=1&destination=${selected.position[1]},${selected.position[0]}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.address)}`} target="_blank" rel="noreferrer"><MapPin size={15}/> Directions to shop</a>
      </aside>}
      <div className="vk-footer"><span>●</span> {google3DStatus || (geometryStatus === "loading" ? "Kherli map · loading mapped 3D details…" : geometryStatus === "ready" ? "Kherli map · " + geometryCount.toLocaleString() + " mapped building and road features" : geometryStatus === "empty" ? "Kherli map · mapped detail varies by street" : "Kherli map · detailed 3D map data temporarily unavailable")}</div>
      <Link className="vk-back" href="/"><ArrowLeft size={16}/> Main Town Basket</Link>
    </main>
  );
}
