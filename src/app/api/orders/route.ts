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
function authClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  if (!url || !key) throw new Error("Customer auth configuration missing.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
async function customerFromRequest(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!token) return null;
  const { data, error } = await authClient().auth.getUser(token);
  if (error || !data.user) throw new Error("Customer login session invalid hai. Dobara login karein.");
  return data.user;
}
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Order details sahi nahi mile. Dobara try karein." }, { status: 400 });
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const orderType = body.order_type;
    const items: unknown[] = Array.isArray(body.items) ? body.items : [];
    if (name.length < 2 || name.length > 100) return NextResponse.json({ error: "Apna poora naam daalein." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "10 digit valid mobile number daalein." }, { status: 400 });
    if (orderType !== "delivery" && orderType !== "takeaway") return NextResponse.json({ error: "Delivery ya Takeaway select karein." }, { status: 400 });
    if (orderType === "delivery" && (address.length < 8 || address.length > 500)) return NextResponse.json({ error: "Delivery address 8 se 500 characters ke beech hona chahiye." }, { status: 400 });
    if (!items.length || items.length > 20) return NextResponse.json({ error: "Cart mein 1 se 20 products hone chahiye." }, { status: 400 });

    const normalized = items.map((item: unknown) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return { product_id: "", variant_id: null as string | null, quantity: NaN };
      const value = item as { product_id?: unknown; quantity?: unknown; variant_id?: unknown };
      return {
        product_id: typeof value.product_id === "string" ? value.product_id : "",
        variant_id: typeof value.variant_id === "string" && value.variant_id ? value.variant_id : null,
        quantity: Number(value.quantity),
      };
    });
    if (normalized.some(item => !/^[0-9a-f-]{36}$/i.test(item.product_id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
      return NextResponse.json({ error: "Cart mein kisi product ki quantity ya ID galat hai." }, { status: 400 });
    }
    if (new Set(normalized.map(item => item.product_id + ":" + (item.variant_id || "base"))).size !== normalized.length) {
      return NextResponse.json({ error: "Same product ko cart mein ek hi line mein rakhein." }, { status: 400 });
    }

    const user = await customerFromRequest(request);
    const db = dbClient();
    const productIds = [...new Set(normalized.map(item => item.product_id))];
    const { data: products, error: productError } = await db.from("products").select("id,shop_id,status").in("id", productIds);
    if (productError) throw productError;
    if (!products || products.length !== productIds.length || products.some(product => product.status !== "approved")) {
      return NextResponse.json({ error: "Koi product ab available nahi hai. Cart refresh karein." }, { status: 409 });
    }
    const shopIds = [...new Set(products.map(product => product.shop_id))];
    const { data: shops, error: shopError } = await db.from("shops").select("id").in("id", shopIds).eq("status", "approved").eq("is_active", true);
    if (shopError) throw shopError;
    if (!shops || shops.length !== shopIds.length) return NextResponse.json({ error: "Shop abhi active nahi hai. Doosri shop se product choose karein." }, { status: 409 });

    const trackingToken = randomBytes(32).toString("hex");
    const { data, error } = await db.rpc("create_townmarket_order", {
      p_customer_name: name,
      p_customer_phone: phone,
      p_delivery_address: address,
      p_order_type: orderType,
      p_tracking_token_hash: hash(trackingToken),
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
    let routingStarted = false;
    try {
      const [settingsResult, productResult] = await Promise.all([
        db.from("townmarket_routing_settings").select("auto_assign_enabled").eq("id", true).maybeSingle(),
        db.from("products").select("shop_id").eq("id", normalized[0].product_id).maybeSingle(),
      ]);
      if (settingsResult.data?.auto_assign_enabled && productResult.data?.shop_id) {
        const { error: offerError } = await db.rpc("start_townmarket_vendor_offer", { p_order_id: order.order_id, p_shop_id: productResult.data.shop_id });
        if (offerError) throw offerError;
        routingStarted = true;
      }
    } catch (routingError) {
      console.error("Initial vendor offer could not be started:", routingError);
    }
    let accountLinked = false;
    let linkFailed = false;
    if (user) {
      const { error: linkError } = await db.from("townmarket_orders").update({ customer_id: user.id }).eq("id", order.order_id);
      accountLinked = !linkError;
      linkFailed = Boolean(linkError);
      if (linkError) {
        // The order is already committed by the RPC. Never hide its tracking token
        // behind an error response; that would leave the customer unable to track it.
        console.error("Customer order linking failed:", linkError);
      }
    }
    return NextResponse.json({
      ok: true,
      accountLinked,
      ...(routingStarted ? { routing: "vendor_offer_sent" } : {}),
      ...(user && linkFailed ? { warning: "Order place ho gaya hai, lekin account history se link nahi hua. Tracking number save kar liya gaya hai." } : {}),
      order: { id: order.order_id, code: order.order_code, total: Number(order.total_amount) },
      trackingToken,
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json({ error: "Order abhi place nahi ho paaya. Thodi der baad try karein." }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const mine = request.nextUrl.searchParams.get("mine") === "1";
    const db = dbClient();
    if (mine) {
      const user = await customerFromRequest(request);
      if (!user) return NextResponse.json({ error: "Login required." }, { status: 401 });
      const { data: orders, error } = await db.from("townmarket_orders")
        .select("id,order_code,status,total_amount,created_at")
        .eq("customer_id", user.id).order("created_at", { ascending: false }).limit(100);
      if (error) {
        console.error("Account order history query failed:", error);
        if (/customer_id|column .* does not exist/i.test(error.message || "")) {
          return NextResponse.json({ error: "Account order history setup incomplete hai. Supabase migration dobara verify karein." }, { status: 503 });
        }
        throw error;
      }
      return NextResponse.json({ orders: orders || [] }, { headers: { "Cache-Control": "no-store" } });
    }
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    const code = request.nextUrl.searchParams.get("code") || "";
    if (token.length !== 64 || !/^TM-[A-F0-9]{10}$/.test(code)) {
      return NextResponse.json({ error: "Valid order tracking details required." }, { status: 401 });
    }
    const { data: order, error } = await db.from("townmarket_orders")
      .select("id,order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,status,created_at,townmarket_order_items(product_name,variant_label,quantity,unit_price,shop:shops(shop_name))")
      .eq("order_code", code).eq("tracking_token_hash", hash(token)).maybeSingle();
    if (error) throw error;
    if (!order) return NextResponse.json({ error: "Order nahi mila." }, { status: 404 });
    return NextResponse.json({ order }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Order lookup failed:", error);
    return NextResponse.json({ error: "Order details abhi available nahi hain." }, { status: 500 });
  }
}
