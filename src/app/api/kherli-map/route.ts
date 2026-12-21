import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 86400;

const BBOX = "27.19,77.02,27.22,77.05";

function toFeature(element: any) {
  if (!Array.isArray(element.geometry) || element.geometry.length < 2) return null;
  const coordinates = element.geometry.map((point: any) => [point.lon, point.lat]);
  const tags = element.tags || {};
  if (tags.building) {
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) coordinates.push(first);
    return {
      type: "Feature",
      id: element.id,
      properties: {
        kind: "building",
        building: String(tags.building),
        name: String(tags.name || ""),
        levels: Number(tags["building:levels"] || 1),
        height: Number(tags.height || (Number(tags["building:levels"] || 1) * 3.2)),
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
  try {
    const query = `[out:json][timeout:18];(way["building"](${BBOX});way["highway"](${BBOX}););out geom;`;
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: "data=" + encodeURIComponent(query),
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "OpenStreetMap geometry is temporarily unavailable." }, { status: 503 });
    }
    const data = await response.json();
    const features = (data.elements || []).map(toFeature).filter(Boolean);
    return NextResponse.json(
      { type: "FeatureCollection", features, source: "© OpenStreetMap contributors", bbox: BBOX },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } }
    );
  } catch (error) {
    console.error("Kherli OSM geometry fetch failed:", error);
    return NextResponse.json({ error: "Kherli map geometry could not be loaded." }, { status: 503 });
  }
}
