import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    const consent = body.consent === true;
    const channel = body.channel === "whatsapp" ? "whatsapp" : "phone";

    if (!consent) return NextResponse.json({ error: "Marketing consent zaroori hai." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Valid 10 digit mobile number daalein." }, { status: 400 });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Lead service configure nahi hai. Admin ko Supabase setup karna hoga." }, { status: 503 });
    }

    const response = await fetch(`${supabaseUrl}/rest/v1/marketing_leads`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name: name || null, phone, marketing_consent: true, contact_channel: channel, consent_text: "I agree to receive TownMarket offers, local shop updates and marketing messages on WhatsApp. I can opt out at any time." }),
      cache: "no-store",
    });
    if (!response.ok) {
      const details = await response.text();
      console.error("Supabase lead insert failed:", response.status, details);
      return NextResponse.json({ error: "Lead database abhi ready nahi hai. Supabase SQL setup complete karein." }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Request process nahi ho payi." }, { status: 400 });
  }
}
