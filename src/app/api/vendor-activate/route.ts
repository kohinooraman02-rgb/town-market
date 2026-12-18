import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
    if (!/^[A-F0-9]{8}$/.test(code) || !/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "8-character approval code aur registered 10-digit mobile number daalein." }, { status: 400 });
    }
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !serviceKey) return NextResponse.json({ error: "Server configuration missing hai." }, { status: 503 });
    const db = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const codeHash = createHash("sha256").update(code).digest("hex");
    const { data: access, error: accessError } = await db.from("vendor_access_codes")
      .select("id, application_id, expires_at, used_at").eq("code_hash", codeHash).maybeSingle();
    if (accessError || !access) return NextResponse.json({ error: "Approval code sahi nahi hai." }, { status: 400 });
    if (access.used_at) return NextResponse.json({ error: "Ye approval code pehle hi use ho chuka hai." }, { status: 409 });
    if (new Date(access.expires_at).getTime() <= Date.now()) return NextResponse.json({ error: "Approval code expire ho gaya hai. TownMarket Admin se sampark karein." }, { status: 410 });
    const { data: application, error: appError } = await db.from("vendor_applications")
      .select("id, phone, whatsapp_number, status").eq("id", access.application_id).maybeSingle();
    if (appError || !application || application.status !== "approved" || (application.phone !== phone && application.whatsapp_number !== phone)) {
      return NextResponse.json({ error: "Approved application aur registered mobile number match nahi hua." }, { status: 403 });
    }
    const { data: shop, error: shopError } = await db.from("shops")
      .select("id, is_active, status").eq("application_id", access.application_id).maybeSingle();
    if (shopError || !shop) return NextResponse.json({ error: "Approved shop record nahi mila. Admin se sampark karein." }, { status: 404 });
    if (shop.status !== "approved") return NextResponse.json({ error: "Admin ne shop ko pause ya suspend kiya hai. Admin se sampark karein." }, { status: 403 });
    if (shop.is_active) return NextResponse.json({ ok: true, message: "Shop pehle se activate hai." });
    const { data: claimed, error: claimError } = await db.from("vendor_access_codes")
      .update({ used_at: new Date().toISOString() }).eq("id", access.id).is("used_at", null).select("id").maybeSingle();
    if (claimError || !claimed) return NextResponse.json({ error: "Code use ho chuka hai. Page refresh karke dobara check karein." }, { status: 409 });
    const { data: activated, error: activateError } = await db.from("shops")
      .update({ is_active: true, updated_at: new Date().toISOString() })
      .eq("id", shop.id).eq("status", "approved").select("id").maybeSingle();
    if (activateError || !activated) {
      await db.from("vendor_access_codes").update({ used_at: null }).eq("id", access.id);
      return NextResponse.json({ error: "Shop activate nahi hui. Admin se sampark karein aur dobara try karein." }, { status: 409 });
    }
    await db.from("admin_activity").insert({ event_type: "vendor_activated", title: "Vendor shop activated", details: { application_id: access.application_id, shop_id: shop.id } });
    return NextResponse.json({ ok: true, message: "Aapki shop activate ho gayi hai. TownMarket mein aapka swagat hai!" });
  } catch (error) {
    console.error("Vendor activation failed:", error);
    return NextResponse.json({ error: "Activation abhi complete nahi ho paya. Dobara try karein." }, { status: 500 });
  }
}
