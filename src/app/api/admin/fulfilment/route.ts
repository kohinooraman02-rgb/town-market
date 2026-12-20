import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
const ADMIN_EMAIL = "bencherspride@gmail.com";

async function access(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!token) return { error: "Admin session required.", status: 401 as const };
  if (!url || !anon || !service) return { error: "Server configuration missing.", status: 503 as const };
  const auth = createClient(url, anon, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await auth.auth.getUser(token);
  if (error || data.user?.email?.toLowerCase() !== ADMIN_EMAIL) return { error: "Admin access denied.", status: 403 as const };
  return { db: createClient(url, service, { auth: { autoRefreshToken: false, persistSession: false } }) };
}

export async function GET(request: NextRequest) {
  const a = await access(request);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const { data, error } = await a.db.from("townmarket_routing_settings").select("*").eq("id", true).maybeSingle();
  if (error) return NextResponse.json({ error: "Routing migration apply karein, phir refresh karein." }, { status: 503 });
  return NextResponse.json({ settings: data }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest) {
  const a = await access(request);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const body = await request.json().catch(() => null);
  if (body?.action === "manual_assign") {
    const orderId = typeof body.order_id === "string" ? body.order_id : "";
    const shopId = typeof body.shop_id === "string" ? body.shop_id : "";
    if (!/^[0-9a-f-]{36}$/i.test(orderId) || !/^[0-9a-f-]{36}$/i.test(shopId)) {
      return NextResponse.json({ error: "Valid order aur vendor select karein." }, { status: 400 });
    }
    const { error } = await a.db.rpc("admin_reassign_townmarket_order", { p_order_id: orderId, p_shop_id: shopId });
    if (error) return NextResponse.json({ error: error.message || "Order transfer nahi hua." }, { status: 409 });
    return NextResponse.json({ ok: true, message: "Order selected vendor ko transfer ho gaya." });
  }
  if (!body || typeof body.auto_assign_enabled !== "boolean") return NextResponse.json({ error: "Invalid routing setting." }, { status: 400 });
  const responseMinutes = Number(body.vendor_response_minutes ?? 10);
  const attempts = Number(body.max_vendor_attempts ?? 3);
  if (!Number.isInteger(responseMinutes) || responseMinutes < 2 || responseMinutes > 120 || !Number.isInteger(attempts) || attempts < 1 || attempts > 10) {
    return NextResponse.json({ error: "Response time 2–120 minutes aur attempts 1–10 hone chahiye." }, { status: 400 });
  }
  const { data, error } = await a.db.from("townmarket_routing_settings").upsert({
    id: true, auto_assign_enabled: body.auto_assign_enabled,
    vendor_response_minutes: responseMinutes, max_vendor_attempts: attempts, updated_at: new Date().toISOString()
  }).select("*").single();
  if (error) return NextResponse.json({ error: "Routing settings save nahi hui." }, { status: 502 });
  return NextResponse.json({ ok: true, settings: data });
}
