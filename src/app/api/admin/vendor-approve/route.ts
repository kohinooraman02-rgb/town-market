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
      return NextResponse.json({ error: "Only the authorized TownMarket owner can approve applications." }, { status: 403 });
    }

    const body = await request.json();
    const applicationId = typeof body.applicationId === "string" ? body.applicationId : "";
    if (!applicationId) return NextResponse.json({ error: "Application ID required." }, { status: 400 });

    const db = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: application, error: readError } = await db.from("vendor_applications").select("*").eq("id", applicationId).single();
    if (readError || !application) return NextResponse.json({ error: "Application not found." }, { status: 404 });
    if (application.status === "rejected") return NextResponse.json({ error: "Rejected application cannot be approved." }, { status: 409 });

    const { data: existingShop } = await db.from("shops").select("id").eq("application_id", applicationId).maybeSingle();
    if (existingShop) return NextResponse.json({ ok: true, alreadyApproved: true, message: "This application already has an approved shop." });

    const rawCode = randomBytes(4).toString("hex").toUpperCase();
    const codeHash = createHash("sha256").update(rawCode).digest("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    // Keep compatibility with the original marketplace shops table.
    // Coordinates are intentionally placeholders and the shop stays hidden
    // until the vendor completes activation and a real location is set.
    const { data: shop, error: shopError } = await db.from("shops").insert({
      name: application.shop_name,
      shop_name: application.shop_name,
      owner_name: application.owner_name,
      phone: application.phone,
      whatsapp_number: application.whatsapp_number,
      email: application.email,
      category: application.category,
      address: application.address,
      application_id: application.id,
      status: "approved",
      latitude: 0,
      longitude: 0,
      is_active: false
    }).select("id").single();
    if (shopError) return NextResponse.json({ error: "Shop create nahi hui: " + shopError.message }, { status: 502 });

    const { error: codeError } = await db.from("vendor_access_codes").insert({
      application_id: application.id, code_hash: codeHash, expires_at: expiresAt
    });
    if (codeError) {
      await db.from("shops").delete().eq("id", shop.id);
      return NextResponse.json({ error: "Approval code create nahi hua: " + codeError.message }, { status: 502 });
    }

    const { error: updateError } = await db.from("vendor_applications").update({ status: "approved", updated_at: new Date().toISOString() }).eq("id", applicationId);
    if (updateError) {
      await db.from("shops").delete().eq("id", shop.id);
      await db.from("vendor_access_codes").delete().eq("application_id", applicationId);
      return NextResponse.json({ error: "Application status update nahi hua: " + updateError.message }, { status: 502 });
    }

    await db.from("admin_activity").insert({
      event_type: "vendor_approved", title: "Vendor application approved",
      details: { application_id: applicationId, shop_id: shop.id, shop_name: application.shop_name }
    });

    return NextResponse.json({ ok: true, approvalCode: rawCode, expiresAt, shopId: shop.id });
  } catch (error) {
    console.error("Vendor approval failed:", error);
    return NextResponse.json({ error: "Approval process complete nahi ho paya." }, { status: 500 });
  }
}
