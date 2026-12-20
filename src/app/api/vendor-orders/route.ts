import { NextRequest, NextResponse } from "next/server";
import { currentVendor, vendorDb } from "@/lib/vendor-auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    if (process.env.CRON_SECRET) {
      try {
        await fetch(new URL("/api/routing/worker", request.nextUrl.origin), {
          method: "POST",
          headers: { authorization: "Bearer " + process.env.CRON_SECRET },
          cache: "no-store",
        });
      } catch (routingError) {
        console.error("Routing worker poll failed:", routingError);
      }
    }
    const db = vendorDb();
    const [{ data: items, error: itemError }, { data: offers, error: offerError }] = await Promise.all([
      db.from("townmarket_order_items")
        .select("id,product_name,variant_label,quantity,unit_price,order:townmarket_orders!inner(id,order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,status,created_at)")
        .eq("shop_id", vendor.shop.id).order("created_at", { ascending: false }),
      db.from("townmarket_order_vendor_offers")
        .select("id,order_id,offer_status,attempt,offered_at,expires_at,order:townmarket_orders!inner(id,order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,status,created_at)")
        .eq("shop_id", vendor.shop.id).eq("offer_status", "offered").order("offered_at", { ascending: false }),
    ]);
    if (itemError) throw itemError;
    if (offerError && !/does not exist|schema cache/i.test(offerError.message)) throw offerError;
    return NextResponse.json({ items: items || [], offers: offers || [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Vendor orders load failed:", error);
    return NextResponse.json({ error: "Orders load nahi hue. Database migration check karein." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const body = await request.json().catch(() => null);
    const orderId = typeof body?.order_id === "string" ? body.order_id : "";
    if (!orderId) return NextResponse.json({ error: "Order ID missing." }, { status: 400 });
    const db = vendorDb();

    if (body?.decision === "accepted" || body?.decision === "rejected") {
      const { data, error } = await db.rpc("respond_townmarket_vendor_offer", {
        p_order_id: orderId, p_shop_id: vendor.shop.id, p_decision: body.decision,
      });
      if (error) throw error;
      if (!data) return NextResponse.json({ error: "Offer expire ho chuka hai ya kisi aur vendor ko assign ho gaya. Refresh karein." }, { status: 409 });
      let rerouted = false;
      if (body.decision === "rejected" && process.env.CRON_SECRET) {
        try {
          const response = await fetch(new URL("/api/routing/worker", request.nextUrl.origin), {
            method: "POST",
            headers: { authorization: "Bearer " + process.env.CRON_SECRET },
            cache: "no-store",
          });
          rerouted = response.ok;
        } catch (routingError) {
          console.error("Immediate rerouting after vendor rejection failed:", routingError);
        }
      }
      return NextResponse.json({ ok: true, decision: body.decision, rerouted });
    }

    const next = typeof body?.status === "string" ? body.status : "";
    const { data: items, error: lookupError } = await db.from("townmarket_order_items")
      .select("id,order:townmarket_orders!inner(id,status,order_type)")
      .eq("shop_id", vendor.shop.id).eq("order_id", orderId);
    if (lookupError) throw lookupError;
    if (!items?.length) return NextResponse.json({ error: "Order nahi mila." }, { status: 404 });
    const current = (items[0] as any).order;
    const transitions: Record<string, string[]> = {
      pending: ["accepted", "cancelled"], accepted: ["preparing", "cancelled"],
      preparing: ["ready"], ready: current.order_type === "delivery" ? ["out_for_delivery", "completed"] : ["completed"],
      out_for_delivery: ["completed"],
    };
    if (!transitions[current.status]?.includes(next)) return NextResponse.json({ error: "Is order status se ye update allowed nahi hai." }, { status: 409 });
    const { data: updated, error } = await db.from("townmarket_orders").update({ status: next, updated_at: new Date().toISOString() })
      .eq("id", orderId).eq("status", current.status).select("id").maybeSingle();
    if (error) throw error;
    if (!updated) return NextResponse.json({ error: "Order kisi aur ne update kar diya. Refresh karke dobara dekhein." }, { status: 409 });
    return NextResponse.json({ ok: true, status: next });
  } catch (error) {
    console.error("Vendor order update failed:", error);
    return NextResponse.json({ error: "Order update nahi hua. Routing migration apply hui hai, ye check karein." }, { status: 500 });
  }
}
