import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !serviceKey) return NextResponse.json({ error: "Shop service configured nahi hai." }, { status: 503 });

    const db = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: shop, error: shopError } = await db
      .from("shops")
      .select("id,shop_name,name,category,description,address,phone,whatsapp_number,email,logo_url,cover_url,latitude,longitude,status,is_active")
      .eq("id", id)
      .eq("status", "approved")
      .eq("is_active", true)
      .maybeSingle();

    if (shopError) {
      console.error("Public shop detail query failed:", shopError);
      return NextResponse.json({ error: "Shop details load nahi ho paayi." }, { status: 500 });
    }
    if (!shop) return NextResponse.json({ error: "Ye shop abhi available nahi hai." }, { status: 404 });

    const { data: products, error: productError } = await db
      .from("products")
      .select("id,name,description,category,price,sale_price,stock_quantity,image_urls,variants,created_at")
      .eq("shop_id", id)
      .eq("status", "approved")
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false });

    if (productError) {
      console.error("Shop products query failed:", productError);
      return NextResponse.json({ error: "Shop ke products load nahi ho paaye." }, { status: 500 });
    }

    return NextResponse.json({
      shop: {
        id: shop.id,
        name: shop.shop_name || shop.name || "Local Shop",
        category: shop.category || "Other",
        description: shop.description || "TownMarket par local shop.",
        address: shop.address || "Kherli, Rajasthan",
        phone: shop.phone || "",
        whatsapp_number: shop.whatsapp_number || shop.phone || "",
        email: shop.email || "",
        logo_url: shop.logo_url || "",
        cover_url: shop.cover_url || "",
        latitude: shop.latitude,
        longitude: shop.longitude,
      },
      products: products || [],
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public shop detail failed:", error);
    return NextResponse.json({ error: "Shop abhi available nahi hai." }, { status: 500 });
  }
}
