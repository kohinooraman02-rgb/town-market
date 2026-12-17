import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
const ADMIN_EMAIL = "bencherspride@gmail.com";

async function getAdminDb(request: NextRequest) {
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

export async function POST(request: NextRequest) {
  const access = await getAdminDb(request);
  if ("error" in access) return NextResponse.json({ error: access.error }, { status: access.status });
  const body = await request.json().catch(() => null);
  const productId = typeof body?.productId === "string" ? body.productId : "";
  const decision = body?.decision;
  if (!productId || !["approve", "reject"].includes(decision)) return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
  const { data: product, error: readError } = await access.db.from("products")
    .select("id,status,pending_changes").eq("id", productId).maybeSingle();
  if (readError) return NextResponse.json({ error: readError.message }, { status: 502 });
  if (!product || !product.pending_changes || Object.keys(product.pending_changes).length === 0) return NextResponse.json({ error: "Koi pending product change nahi mila." }, { status: 404 });
  const update: Record<string, unknown> = { pending_changes: null, updated_at: new Date().toISOString() };
  if (decision === "approve") {
    const approvedChanges = { ...product.pending_changes };
    if (Array.isArray(approvedChanges.variants)) {
      const { data: liveProduct, error: liveError } = await access.db.from("products")
        .select("variants").eq("id", productId).single();
      if (liveError) return NextResponse.json({ error: liveError.message }, { status: 502 });
      const liveById = new Map((Array.isArray(liveProduct.variants) ? liveProduct.variants : []).map((v: any) => [v.id, v]));
      approvedChanges.variants = approvedChanges.variants.map((v: any) => {
        const live: any = liveById.get(v.id);
        return live ? { ...v, stock_quantity: live.stock_quantity } : v;
      });
      update.stock_quantity = approvedChanges.variants.reduce((sum: number, v: any) => sum + Number(v.stock_quantity || 0), 0);
    }
    Object.assign(update, approvedChanges);
  }
  const { error } = await access.db.from("products").update(update).eq("id", productId);
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });
  return NextResponse.json({ ok: true });
}
