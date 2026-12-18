import { NextRequest, NextResponse } from "next/server";
import { currentVendor, vendorDb } from "@/lib/vendor-auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const { data, error } = await vendorDb().from("townmarket_order_items")
      .select("id,product_name,variant_label,quantity,unit_price,order:townmarket_orders!inner(id,order_code,customer_name,customer_phone,delivery_address,order_type,total_amount,status,created_at)")
      .eq("shop_id", vendor.shop.id).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ items: data || [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Vendor orders load failed:", error);
    return NextResponse.json({ error: "Orders load nahi hue. Customer orders migration apply karein." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const body = await request.json();
    const orderId = typeof body.order_id === "string" ? body.order_id : "";
    const next = typeof body.status === "string" ? body.status : "";
    if (!orderId) return NextResponse.json({ error: "Order ID missing." }, { status: 400 });

    const db = vendorDb();
    const { data: items, error: lookupError } = await db.from("townmarket_order_items")
      .select("id,order:townmarket_orders!inner(id,status,order_type)")
      .eq("shop_id", vendor.shop.id).eq("order_id", orderId);
    if (lookupError) throw lookupError;
    if (!items?.length) return NextResponse.json({ error: "Order nahi mila." }, { status: 404 });

    const current = (items[0] as any).order;
    const transitions: Record<string, string[]> = {
      pending: ["accepted", "cancelled"],
      accepted: ["preparing", "cancelled"],
      preparing: ["ready"],
      ready: current.order_type === "delivery" ? ["out_for_delivery", "completed"] : ["completed"],
      out_for_delivery: ["completed"],
    };
    if (!transitions[current.status]?.includes(next)) {
      return NextResponse.json({ error: "Is order status se ye update allowed nahi hai." }, { status: 409 });
    }
    const { data: updated, error } = await db.from("townmarket_orders")
      .update({ status: next, updated_at: new Date().toISOString() })
      .eq("id", orderId).eq("status", current.status).select("id").maybeSingle();
    if (error) throw error;
    if (!updated) return NextResponse.json({ error: "Order kisi aur ne update kar diya. Refresh karke dobara dekhein." }, { status: 409 });
    return NextResponse.json({ ok: true, status: next });
  } catch (error) {
    console.error("Vendor order update failed:", error);
    return NextResponse.json({ error: "Order status update nahi hua." }, { status: 500 });
  }
}
