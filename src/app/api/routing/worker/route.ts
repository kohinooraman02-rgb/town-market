import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const maxDuration = 60;

function dbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Routing database configuration missing.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function distanceKm(aLat: number | null, aLng: number | null, bLat: number | null, bLng: number | null) {
  if ([aLat, aLng, bLat, bLng].some(v => v === null || !Number.isFinite(Number(v)))) return Number.POSITIVE_INFINITY;
  const rad = (n: number) => n * Math.PI / 180;
  const dLat = rad(Number(bLat) - Number(aLat));
  const dLng = rad(Number(bLng) - Number(aLng));
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(Number(aLat))) * Math.cos(rad(Number(bLat))) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = request.headers.get("authorization") || "";
  if (!secret || auth !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const db = dbClient();
    const { data: settings, error: settingsError } = await db.from("townmarket_routing_settings")
      .select("auto_assign_enabled,max_vendor_attempts").eq("id", true).maybeSingle();
    if (settingsError) throw settingsError;
    if (!settings?.auto_assign_enabled) return NextResponse.json({ ok: true, processed: 0, message: "Automatic assignment is disabled." });

    const { data: expired, error: expiredError } = await db.from("townmarket_order_vendor_offers")
      .select("id,order_id,shop_id").eq("offer_status", "offered").lt("expires_at", new Date().toISOString()).limit(50);
    if (expiredError) throw expiredError;
    for (const offer of expired || []) {
      await db.from("townmarket_order_vendor_offers").update({ offer_status: "expired" }).eq("id", offer.id).eq("offer_status", "offered");
      await db.from("townmarket_orders").update({ assignment_status: "unassigned", assigned_shop_id: null, assignment_expires_at: null, updated_at: new Date().toISOString() })
        .eq("id", offer.order_id).eq("status", "pending").eq("assigned_shop_id", offer.shop_id);
    }

    const { data: orders, error: ordersError } = await db.from("townmarket_orders")
      .select("id,assignment_attempt,townmarket_order_items(product_id,product_name,quantity,unit_price,shop_id)")
      .eq("status", "pending").eq("assignment_mode", "auto").eq("assignment_status", "unassigned")
      .order("created_at", { ascending: true }).limit(20);
    if (ordersError) throw ordersError;
    let processed = 0;
    const failures: string[] = [];
    for (const order of orders || []) {
      if (!order.townmarket_order_items?.length || Number(order.assignment_attempt || 0) >= Number(settings.max_vendor_attempts)) {
        await db.from("townmarket_orders").update({ assignment_status: "exhausted", updated_at: new Date().toISOString() }).eq("id", order.id);
        continue;
      }
      const { data: previous } = await db.from("townmarket_order_vendor_offers").select("shop_id").eq("order_id", order.id);
      const excluded = new Set((previous || []).map(x => x.shop_id));
      const currentShopId = order.townmarket_order_items[0].shop_id;
      const { data: currentShop } = await db.from("shops").select("latitude,longitude").eq("id", currentShopId).maybeSingle();
      const { data: candidates, error: shopsError } = await db.from("shops")
        .select("id,latitude,longitude,avg_accept_minutes").eq("status", "approved").eq("is_active", true).eq("routing_enabled", true);
      if (shopsError) throw shopsError;
      const ranked = (candidates || []).filter(s => !excluded.has(s.id)).sort((a, b) =>
        distanceKm(currentShop?.latitude ?? null, currentShop?.longitude ?? null, a.latitude, a.longitude) -
        distanceKm(currentShop?.latitude ?? null, currentShop?.longitude ?? null, b.latitude, b.longitude) ||
        Number(a.avg_accept_minutes || 15) - Number(b.avg_accept_minutes || 15));
      let assigned = false;
      for (const shop of ranked) {
        let matches = true;
        for (const item of order.townmarket_order_items) {
          const { data: products, error: productError } = await db.from("products").select("id,stock_quantity,price,sale_price")
            .eq("shop_id", shop.id).eq("status", "approved").ilike("name", item.product_name).gte("stock_quantity", item.quantity).limit(10);
          if (productError) throw productError;
          if (!(products || []).some(p => Number(p.sale_price ?? p.price) === Number(item.unit_price))) { matches = false; break; }
        }
        if (!matches) continue;
        const { error: transferError } = await db.rpc("admin_reassign_townmarket_order", { p_order_id: order.id, p_shop_id: shop.id });
        if (transferError) { failures.push(`${order.id}: ${transferError.message}`); continue; }
        const { error: offerError } = await db.rpc("start_townmarket_vendor_offer", { p_order_id: order.id, p_shop_id: shop.id });
        if (offerError) { failures.push(`${order.id}: ${offerError.message}`); continue; }
        assigned = true;
        processed++;
        break;
      }
      if (!assigned && !failures.some(x => x.startsWith(order.id))) {
        await db.from("townmarket_orders").update({ assignment_status: "exhausted", assignment_expires_at: null, updated_at: new Date().toISOString() }).eq("id", order.id);
      }
    }
    return NextResponse.json({ ok: true, processed, expired: expired?.length || 0, failures: failures.slice(0, 10) });
  } catch (error) {
    console.error("Smart routing worker failed:", error);
    return NextResponse.json({ error: "Routing worker failed." }, { status: 500 });
  }
}
