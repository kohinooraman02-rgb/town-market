import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const productFields =
  "id,shop_id,name,description,category,price,sale_price,stock_quantity,image_urls,attributes,variants,created_at";
type ProductRow = {
  id: string;
  shop_id: string;
  [key: string]: unknown;
};
type ShopRow = {
  id: string;
  shop_name: string;
  category: string;
  address: string;
  status: string;
  is_active: boolean;
  avg_fulfil_minutes?: number;
};

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) throw new Error("Product catalogue is not configured.");
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function approvedShops(db: ReturnType<typeof database>, shopIds: string[]) {
  if (!shopIds.length) return new Map<string, ShopRow>();
  let { data, error } = await db
    .from("shops")
    .select("id,shop_name,category,address,status,is_active,avg_fulfil_minutes")
    .in("id", shopIds)
    .eq("status", "approved")
    .eq("is_active", true);
  if (error && /avg_fulfil_minutes|column .* does not exist/i.test(error.message || "")) {
    const fallback = await db.from("shops").select("id,shop_name,category,address,status,is_active")
      .in("id", shopIds).eq("status", "approved").eq("is_active", true);
    data = (fallback.data || []).map(shop => ({ ...shop, avg_fulfil_minutes: 60 })) as typeof data;
    error = fallback.error;
  }
  if (error) throw error;
  return new Map((data ?? []).map((shop) => [shop.id, shop as ShopRow]));
}

export async function GET(request: NextRequest) {
  try {
    const db = database();
    const id = request.nextUrl.searchParams.get("id");

    if (id) {
      const { data, error } = await db
        .from("products")
        .select(productFields)
        .eq("id", id)
        .eq("status", "approved")
        .gt("stock_quantity", 0)
        .maybeSingle();
      if (error) {
        console.error("Public product detail query failed:", error);
        return NextResponse.json({ error: "Product abhi load nahi ho paaya." }, { status: 502 });
      }
      if (!data) {
        return NextResponse.json({ error: "Product nahi mila ya abhi available nahi hai." }, { status: 404 });
      }
      const shops = await approvedShops(db, [data.shop_id]);
      const shop = shops.get(data.shop_id);
      if (!shop) {
        return NextResponse.json({ error: "Yeh shop abhi available nahi hai." }, { status: 404 });
      }
      return NextResponse.json(
        { product: { ...data, shop } },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const { data, error } = await db
      .from("products")
      .select(productFields)
      .eq("status", "approved")
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false })
      .limit(120);
    if (error) {
      console.error("Public product catalogue query failed:", error);
      return NextResponse.json({ error: "Products database se load nahi ho paaye." }, { status: 502 });
    }

    const rows = (data ?? []) as ProductRow[];
    const shops = await approvedShops(db, [...new Set(rows.map((product) => product.shop_id))]);
    const products = rows
      .filter((product) => shops.has(product.shop_id))
      .map((product) => ({ ...product, shop: shops.get(product.shop_id)! }));

    return NextResponse.json(
      { products },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Public product catalogue failed:", error);
    return NextResponse.json(
      { error: "Product catalogue abhi available nahi hai." },
      { status: 500 },
    );
  }
}
