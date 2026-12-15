import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const categories = ["Grocery", "Clothing", "Electronics", "Food & Restaurant", "Medical", "Hardware", "Beauty & Personal Care", "Other"];

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Form data sahi nahi mila. Dobara try karein." }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without storing them.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const owner_name = typeof body.owner_name === "string" ? body.owner_name.trim().slice(0, 80) : "";
  const shop_name = typeof body.shop_name === "string" ? body.shop_name.trim().slice(0, 100) : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
  const whatsapp_number = typeof body.whatsapp_number === "string" ? body.whatsapp_number.replace(/\D/g, "").slice(-10) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 254) : "";
  const category = typeof body.category === "string" ? body.category : "";
  const address = typeof body.address === "string" ? body.address.trim().slice(0, 300) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";

  if (owner_name.length < 2 || shop_name.length < 2 || address.length < 5) {
    return NextResponse.json({ error: "Owner name, shop name aur poora address bharna zaroori hai." }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(phone) || !/^[6-9]\d{9}$/.test(whatsapp_number)) {
    return NextResponse.json({ error: "Phone aur WhatsApp ke valid 10 digit Indian mobile numbers daalein." }, { status: 400 });
  }
  if (!categories.includes(category)) {
    return NextResponse.json({ error: "Sahi business category select karein." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email address sahi nahi lag raha." }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Server setup abhi complete nahi hai. Admin ko SUPABASE_SERVICE_ROLE_KEY server environment mein add karni hogi." }, { status: 503 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await supabase
    .from("vendor_applications")
    .insert({ owner_name, shop_name, phone, whatsapp_number, email: email || null, category, address, message: message || null, status: "pending" })
    .select("id")
    .single();

  if (error) {
    console.error("Vendor application insert failed:", error.message);
    return NextResponse.json({ error: "Application save nahi hui. Database setup check karein." }, { status: 502 });
  }

  // Activity is helpful but must not make a successful application fail.
  await supabase.from("admin_activity").insert({
    event_type: "vendor_application",
    title: "New vendor application",
    details: { application_id: data.id, shop_name, owner_name },
  });

  return NextResponse.json({ ok: true, applicationId: data.id });
}
