import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const categoryEmoji: Record<string, string> = {
  grocery: "🛒", medical: "💊", electronics: "📱", clothing: "👕",
  fashion: "👕", food: "🍎", restaurant: "🍽️",
};

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !serviceKey) {
      return NextResponse.json({ error: "Shop listing service configured nahi hai." }, { status: 503 });
    }

    const db = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await db
      .from("shops")
      .select("id, name, shop_name, category, description, address, latitude, longitude, logo_url, is_active, status")
      .eq("is_active", true)
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Public shops query failed:", error);
      return NextResponse.json({ error: "Shop list database se load nahi ho paayi." }, { status: 500 });
    }

    const shops = (data || []).map((shop, index) => {
      const lat = Number(shop.latitude);
      const lng = Number(shop.longitude);
      const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
      const category = String(shop.category || "Other");
      return {
        id: String(shop.id),
        name: String(shop.shop_name || shop.name || "Local Shop"),
        category,
        description: String(shop.description || "TownMarket par local shop."),
        address: String(shop.address || "Kherli, Rajasthan"),
        position: hasCoordinates
          ? [lng, lat]
          : [77.0331 + (index % 5) * 0.0007, 27.2027 + (index % 5) * 0.0005],
        emoji: categoryEmoji[category.toLowerCase()] || "🏪",
        logo_url: String(shop.logo_url || ""),
      };
    });

    return NextResponse.json({ shops });
  } catch (error) {
    console.error("Public shop listing failed:", error);
    return NextResponse.json({ error: "Shop list abhi available nahi hai." }, { status: 500 });
  }
}
