import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 86400;

// Esri World Imagery export for central Kherli. The imagery is a real aerial
// reference layer; stylisation happens client-side. Attribution is shown in-scene.
export async function GET() {
  const params = new URLSearchParams({
    bbox: "77.008,27.184,77.060,27.229",
    bboxSR: "4326",
    imageSR: "4326",
    size: "2048,1768",
    format: "jpg",
    f: "image",
    dpi: "96",
  });
  try {
    const response = await fetch(
      "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?" + params.toString(),
      { signal: AbortSignal.timeout(20000), cache: "force-cache" }
    );
    if (!response.ok) {
      return NextResponse.json({ error: "Aerial imagery temporarily unavailable", status: response.status }, { status: 502 });
    }
    const contentType = response.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "Imagery provider returned a non-image response" }, { status: 502 });
    }
    return new NextResponse(await response.arrayBuffer(), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        "X-Map-Attribution": "Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      },
    });
  } catch {
    return NextResponse.json({ error: "Aerial imagery request timed out" }, { status: 504 });
  }
}
