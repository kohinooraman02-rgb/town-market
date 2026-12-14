import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Form data read nahi ho paya. Page refresh karke dobara try karein." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
  const consent = body.consent === true;
  const channel = body.channel === "whatsapp" ? "whatsapp" : "phone";

  if (!consent) {
    return NextResponse.json({ error: "Marketing consent zaroori hai." }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "Valid 10 digit mobile number daalein." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const supabaseKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: "Supabase URL ya Publishable/Anon key missing hai. .env.local check karke server restart karein." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(\`\${supabaseUrl}/rest/v1/marketing_leads\`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: \`Bearer \${supabaseKey}\`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name: name || null,
        phone,
        marketing_consent: true,
        contact_channel: channel,
        consent_text:
          "I agree to receive TownMarket offers, local shop updates and marketing messages on WhatsApp. I can opt out at any time.",
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Supabase lead insert failed:", response.status, details);
      let message = "Lead save nahi hui.";
      try {
        const parsed = JSON.parse(details);
        if (parsed.message) message = parsed.message;
        else if (parsed.msg) message = parsed.msg;
      } catch {
        if (details) message = details.slice(0, 240);
      }
      return NextResponse.json(
        { error: \`Supabase error (\${response.status}): \${message}\` },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Supabase lead request failed:", error);
    return NextResponse.json(
      { error: "Supabase server se connection nahi ho paya. Project URL aur internet connection check karein." },
      { status: 502 }
    );
  }
}
