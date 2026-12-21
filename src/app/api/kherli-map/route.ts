import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 86400;

const BBOX = "27.184,77.008,27.229,77.060";
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.nchc.org.tw/api/interpreter",
];

function toFeature(element: any) {
  if (!Array.isArray(element.geometry) || element.geometry.length < 2) return null;
  const coordinates = element.geometry.map((point: any) => [point.lon, point.lat]);
  const tags = element.tags || {};
  if (tags.building) {
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) coordinates.push(first);
    const levels = Math.max(1, Number(tags["building:levels"] || 1));
    const taggedHeight = Number.parseFloat(String(tags.height || ""));
    return {
      type: "Feature",
      id: element.id,
      properties: {
        kind: "building",
        building: String(tags.building),
        name: String(tags.name || ""),
        levels,
        height: Number.isFinite(taggedHeight) && taggedHeight > 0 ? taggedHeight : Math.max(4.2, levels * 3.2),
      },
      geometry: { type: "Polygon", coordinates: [coordinates] },
    };
  }
  if (tags.highway) {
    return {
      type: "Feature",
      id: element.id,
      properties: { kind: "road", highway: String(tags.highway), name: String(tags.name || "") },
      geometry: { type: "LineString", coordinates },
    };
  }
  return null;
}

export async function GET() {
  const query = `[out:json][timeout:16];(way["building"](${BBOX});way["highway"](${BBOX}););out geom;`;
  for (const endpoint of ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.timeout(18000),
        cache: "no-store",
      });
      if (!response.ok) continue;
      const data = await response.json();
      const features = (data.elements || []).map(toFeature).filter(Boolean);
      return NextResponse.json(
        { type: "FeatureCollection", features, source: "© OpenStreetMap contributors", bbox: BBOX },
        { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } }
      );
    } catch {
      // Try the next public Overpass mirror; the base map remains usable regardless.
    }
  }

  // Never block the map or show an API error banner if public geometry mirrors are busy.
  return NextResponse.json(
    { type: "FeatureCollection", features: [], source: "© OpenStreetMap contributors", bbox: BBOX, geometryPending: true },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=1800" } }
  );
}
