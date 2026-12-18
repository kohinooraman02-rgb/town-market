import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !serviceKey) {
      return NextResponse.json({ error: "Product catalogue is not configured." }, { status: 503 });
    }

    const db = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const id = request.nextUrl.searchParams.get("id");
    let query = db
      .from("products")
      .select("id,name,description,category,price,sale_price,stock_quantity,image_urls,attributes,variants,created_at,shop:shops!inner(id,shop_name,category,address,status,is_active)")
      .eq("status", "approved")
      .eq("shop.status", "approved")
      .eq("shop.is_active", true)
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false });

    if (id) {
      const { data, error } = await query.eq("id", id).maybeSingle();
      if (error) {
        console.error("Public product detail query failed:", error);
        return NextResponse.json({ error: "Product abhi load nahi ho paaya." }, { status: 502 });
      }
      if (!data) return NextResponse.json({ error: "Product nahi mila ya abhi available nahi hai." }, { status: 404 });
      return NextResponse.json({ product: data }, { headers: { "Cache-Control": "no-store" } });
    }

    const { data, error } = await query.limit(120);
    if (error) {
      console.error("Public product catalogue query failed:", error);
      return NextResponse.json({ error: "Products database se load nahi ho paaye." }, { status: 502 });
    }
    return NextResponse.json({ products: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public product catalogue failed:", error);
    return NextResponse.json({ error: "Product catalogue abhi available nahi hai." }, { status: 500 });
  }
}
