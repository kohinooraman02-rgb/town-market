import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
function dbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Order service configuration missing.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const orderType = body.order_type === "takeaway" ? "takeaway" : "delivery";
    const items = Array.isArray(body.items) ? body.items : [];
    if (name.length < 2 || name.length > 100) return NextResponse.json({ error: "Apna poora naam daalein." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "10 digit valid mobile number daalein." }, { status: 400 });
    if (orderType === "delivery" && address.length < 8) return NextResponse.json({ error: "Delivery address kam se kam 8 characters ka hona chahiye." }, { status: 400 });
    if (!items.length || items.length > 20) return NextResponse.json({ error: "Cart mein 1 se 20 products hone chahiye." }, { status: 400 });
    const normalized = items.map((item: { product_id?: unknown; quantity?: unknown; variant_id?: unknown }) => ({
      product_id: typeof item.product_id === "string" ? item.product_id : "",
      variant_id: typeof item.variant_id === "string" && item.variant_id ? item.variant_id : null,
      quantity: Number(item.quantity),
    }));
    if (normalized.some((item: { product_id: string; quantity: number }) => !/^[0-9a-f-]{36}$/i.test(item.product_id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
      return NextResponse.json({ error: "Cart mein kisi product ki quantity ya ID galat hai." }, { status: 400 });
    }
    if (new Set(normalized.map((item: { product_id: string; variant_id: string | null }) => item.product_id + ":" + (item.variant_id || "base"))).size !== normalized.length) {
      return NextResponse.json({ error: "Same product ko cart mein ek hi line mein rakhein." }, { status: 400 });
    }

    const token = randomBytes(32).toString("hex");
    const db = dbClient();
    const { data, error } = await db.rpc("create_townmarket_order", {
      p_customer_name: name,
      p_customer_phone: phone,
      p_delivery_address: address,
      p_order_type: orderType,
      p_tracking_token_hash: hash(token),
      p_items: normalized,
    });
    if (error) {
      console.error("Order RPC failed:", error);
      const message = error.message.includes("unavailable") || error.message.includes("insufficient stock")
        ? "Koi product abhi available nahi hai ya stock kam hai. Cart refresh karein."
        : "Order create nahi ho paaya. Database migration aur cart check karein.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
    const order = Array.isArray(data) ? data[0] : data;
    if (!order?.order_id || !order?.order_code) throw new Error("Order confirmation missing.");
    return NextResponse.json({
      ok: true,
      order: { id: order.order_id, code: order.order_code, total: Number(order.total_amount) },
      trackingToken: token,
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json({ error: "Order abhi place nahi ho paaya. Thodi der baad try karein." }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    const code = request.nextUrl.searchParams.get("code") || "";
    if (token.length !== 64 || !/^TM-[A-F0-9]{10}$/.test(code)) return NextResponse.json({ error: "Valid order tracking details required." }, { status: 401 });
    const db = dbClient();
    const { data: order, error } = await db.from("townmarket_orders")
      .select("id,order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,status,created_at,townmarket_order_items(product_name,variant_label,quantity,unit_price,shop:shops(shop_name))")
      .eq("order_code", code).eq("tracking_token_hash", hash(token)).maybeSingle();
    if (error) throw error;
    if (!order) return NextResponse.json({ error: "Order nahi mila." }, { status: 404 });
    return NextResponse.json({ order }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Order tracking failed:", error);
    return NextResponse.json({ error: "Order tracking abhi available nahi hai." }, { status: 500 });
  }
}
