import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
const ADMIN_EMAIL = "bencherspride@gmail.com";
const TABLES = new Set(["vendor_applications", "shops", "products", "admin_activity", "townmarket_orders"]);
const ALLOWED_STATUS: Record<string, Set<string>> = {
  vendor_applications: new Set(["contacted", "rejected"]),
  shops: new Set(["approved", "paused", "suspended"]),
  products: new Set(["approved", "rejected"]),
  townmarket_orders: new Set(["accepted", "preparing", "ready", "out_for_delivery", "completed", "cancelled"]),
};

async function adminDb(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!token) return { error: "Admin session required.", status: 401 as const };
  if (!url || !anonKey || !serviceKey) return { error: "Server configuration missing. Supabase URL, public key aur service role key check karein.", status: 503 as const };
  const auth = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await auth.auth.getUser(token);
  if (error || data.user?.email?.toLowerCase() !== ADMIN_EMAIL) return { error: "Only the authorized TownMarket owner can access this data.", status: 403 as const };
  const db = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  return { db };
}

export async function GET(request: NextRequest) {
  const access = await adminDb(request);
  if ("error" in access) return NextResponse.json({ error: access.error }, { status: access.status });
  const table = request.nextUrl.searchParams.get("table") || "";
  if (!TABLES.has(table)) return NextResponse.json({ error: "Invalid table." }, { status: 400 });
  const { data, error } = await access.db.from(table).select("*").order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });
  return NextResponse.json({ data: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest) {
  const access = await adminDb(request);
  if ("error" in access) return NextResponse.json({ error: access.error }, { status: access.status });
  const body = await request.json().catch(() => null);
  const table = typeof body?.table === "string" ? body.table : "";
  const id = typeof body?.id === "string" ? body.id : "";
  const status = typeof body?.status === "string" ? body.status : "";
  if (!id || !ALLOWED_STATUS[table]?.has(status)) return NextResponse.json({ error: "Invalid status update." }, { status: 400 });

  if (table === "townmarket_orders") {
    const { data: current, error: readError } = await access.db.from(table).select("status,order_type").eq("id", id).maybeSingle();
    if (readError) return NextResponse.json({ error: "Order status read nahi ho paaya." }, { status: 502 });
    if (!current) return NextResponse.json({ error: "Order nahi mila." }, { status: 404 });
    const transitions: Record<string, string[]> = {
      pending: ["accepted", "cancelled"],
      accepted: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: current.order_type === "delivery" ? ["out_for_delivery", "completed", "cancelled"] : ["completed", "cancelled"],
      out_for_delivery: ["completed", "cancelled"],
    };
    if (!transitions[current.status]?.includes(status)) {
      return NextResponse.json({ error: "Is order status se ye update allowed nahi hai." }, { status: 409 });
    }
    const { data: updated, error } = await access.db.from(table)
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id).eq("status", current.status).select("id").maybeSingle();
    if (error) return NextResponse.json({ error: "Order status update nahi hua." }, { status: 502 });
    if (!updated) return NextResponse.json({ error: "Order kisi aur ne update kar diya. Refresh karke dobara dekhein." }, { status: 409 });
    return NextResponse.json({ ok: true });
  }

  const update: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (table === "shops") update.is_active = status === "approved";
  const { error } = await access.db.from(table).update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });

  if (table === "vendor_applications" && status === "rejected") {
    const { error: shopError } = await access.db.from("shops")
      .update({ status: "suspended", is_active: false, updated_at: new Date().toISOString() })
      .eq("application_id", id);
    if (shopError) return NextResponse.json({
      ok: true,
      warning: "Application rejected, but its linked shop could not be suspended automatically. Please suspend it from Shop Management.",
    });
  }
  return NextResponse.json({ ok: true });
}
