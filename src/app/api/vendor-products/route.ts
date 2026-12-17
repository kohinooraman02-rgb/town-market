import { NextRequest, NextResponse } from "next/server";
import { currentVendor, vendorDb } from "@/lib/vendor-auth";

export const runtime = "nodejs";

function validateProduct(body: any) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const price = Number(body.price);
  const stock = Number(body.stock_quantity ?? 0);
  const salePrice = body.sale_price === "" || body.sale_price == null ? null : Number(body.sale_price);
  const images = Array.isArray(body.image_urls) ? body.image_urls : [];

  if (name.length < 2 || name.length > 120) throw new Error("Product ka naam 2 se 120 characters ka hona chahiye.");
  if (description.length > 1000 || category.length > 80) throw new Error("Description ya category bahut lambi hai.");
  if (!Number.isFinite(price) || price <= 0 || price > 10000000) throw new Error("Product ki valid price daalein.");
  if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) throw new Error("Stock quantity 0 se 10,00,000 ke beech honi chahiye.");
  if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > price)) throw new Error("Sale price original price se zyada nahi ho sakta.");
  if (images.length > 5 || images.some((url: unknown) => typeof url !== "string" || !url.startsWith("https://"))) throw new Error("Maximum 5 valid product photos add karein.");

  return { name, description: description || null, category: category || null, price, sale_price: salePrice, stock_quantity: stock, image_urls: images };
}

export async function GET(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const { data, error } = await vendorDb().from("products")
      .select("id,name,description,category,price,sale_price,stock_quantity,image_urls,status,created_at,updated_at")
      .eq("shop_id", vendor.shop.id).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ products: data || [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Vendor products GET failed:", error);
    return NextResponse.json({ error: "Products load nahi hue." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const body = await request.json();
    let product;
    try { product = validateProduct(body); }
    catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Product details sahi nahi hain." }, { status: 400 }); }
    const { data, error } = await vendorDb().from("products")
      .insert({ ...product, shop_id: vendor.shop.id, status: "pending" })
      .select("id").single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: data.id, status: "pending" });
  } catch (error) {
    console.error("Vendor product create failed:", error);
    return NextResponse.json({ error: "Product save nahi hua. Database migration check karein." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const body = await request.json();
    if (typeof body.id !== "string" || !body.id) return NextResponse.json({ error: "Product ID missing." }, { status: 400 });
    let product;
    try { product = validateProduct(body); }
    catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Product details sahi nahi hain." }, { status: 400 }); }

    // Any vendor edit returns the listing to review, so an already-approved
    // product cannot silently change price, stock, or photos while published.
    const { data, error } = await vendorDb().from("products")
      .update({ ...product, status: "pending", updated_at: new Date().toISOString() })
      .eq("id", body.id).eq("shop_id", vendor.shop.id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Product nahi mila." }, { status: 404 });
    return NextResponse.json({ ok: true, status: "pending" });
  } catch (error) {
    console.error("Vendor product update failed:", error);
    return NextResponse.json({ error: "Product update nahi hua." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Product ID missing." }, { status: 400 });
    const { data, error } = await vendorDb().from("products")
      .delete().eq("id", id).eq("shop_id", vendor.shop.id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Product nahi mila." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Vendor product delete failed:", error);
    return NextResponse.json({ error: "Product delete nahi hua." }, { status: 500 });
  }
}
