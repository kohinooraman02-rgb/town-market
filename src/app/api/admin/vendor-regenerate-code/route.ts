import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const accessToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!accessToken) return NextResponse.json({ error: "Admin session required." }, { status: 401 });

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !anonKey || !serviceKey) return NextResponse.json({ error: "Server configuration missing." }, { status: 503 });

    const authClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
    if (authError || authData.user?.email?.toLowerCase() !== "bencherspride@gmail.com") {
      return NextResponse.json({ error: "Only the authorized TownMarket owner can issue codes." }, { status: 403 });
    }

    const body = await request.json();
    const applicationId = typeof body.applicationId === "string" ? body.applicationId : "";
    if (!applicationId) return NextResponse.json({ error: "Application ID required." }, { status: 400 });

    const db = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: application, error: appError } = await db
      .from("vendor_applications").select("id, shop_name, status").eq("id", applicationId).single();
    if (appError || !application) return NextResponse.json({ error: "Application not found." }, { status: 404 });
    if (application.status !== "approved") return NextResponse.json({ error: "Pehle application approve karein." }, { status: 409 });

    const { data: shop, error: shopError } = await db
      .from("shops").select("id, is_active").eq("application_id", applicationId).maybeSingle();
    if (shopError || !shop) return NextResponse.json({ error: "Approved shop record nahi mila." }, { status: 404 });
    const { data: vendorAccount } = await db.from("vendor_accounts").select("id").eq("shop_id", shop.id).maybeSingle();
    if (vendorAccount) return NextResponse.json({ error: "Vendor account pehle se bana hua hai. Vendor ko login ya password reset karwayein." }, { status: 409 });

    // Revoke any earlier unused code before issuing a replacement.
    const { error: revokeError } = await db.from("vendor_access_codes")
      .update({ used_at: new Date().toISOString() })
      .eq("application_id", applicationId).is("used_at", null);
    if (revokeError) return NextResponse.json({ error: "Purana code revoke nahi ho paya: " + revokeError.message }, { status: 502 });

    const rawCode = randomBytes(4).toString("hex").toUpperCase();
    const codeHash = createHash("sha256").update(rawCode).digest("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { error: insertError } = await db.from("vendor_access_codes").insert({
      application_id: applicationId, code_hash: codeHash, expires_at: expiresAt
    });
    if (insertError) return NextResponse.json({ error: "Naya code save nahi hua: " + insertError.message }, { status: 502 });

    await db.from("admin_activity").insert({
      event_type: "vendor_code_regenerated",
      title: "Vendor activation code regenerated",
      details: { application_id: applicationId, shop_id: shop.id, shop_name: application.shop_name }
    });

    return NextResponse.json({ ok: true, approvalCode: rawCode, expiresAt });
  } catch (error) {
    console.error("Vendor code regeneration failed:", error);
    return NextResponse.json({ error: "Naya activation code issue nahi ho paya." }, { status: 500 });
  }
}
