import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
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
  const attributes = body.attributes && typeof body.attributes === "object" && !Array.isArray(body.attributes) ? body.attributes : {};
  const variants = Array.isArray(body.variants) ? body.variants : [];
  const catalogue_product_id = typeof body.catalogue_product_id === "string" && body.catalogue_product_id ? body.catalogue_product_id : null;
  if (name.length < 2 || name.length > 120) throw new Error("Product ka naam 2 se 120 characters ka hona chahiye.");
  if (description.length > 1000 || category.length > 80) throw new Error("Description ya category bahut lambi hai.");
  if (!Number.isFinite(price) || price <= 0 || price > 10000000) throw new Error("Product ki valid price daalein.");
  if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) throw new Error("Stock quantity 0 se 10,00,000 ke beech honi chahiye.");
  if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > price)) throw new Error("Sale price original price se zyada nahi ho sakta.");
  if (images.length > 5 || images.some((url: unknown) => typeof url !== "string" || !url.startsWith("https://"))) throw new Error("Maximum 5 valid product photos add karein.");
  if (JSON.stringify(attributes).length > 12000) throw new Error("Product attributes bahut zyada hain.");
  if (variants.length > 100) throw new Error("Ek product mein maximum 100 colour/size combinations add karein.");
  const cleanVariants = variants.map((v: any) => {
    const id = typeof v.id === "string" && v.id ? v.id : randomUUID();
    const color = typeof v.color === "string" ? v.color.trim().slice(0, 40) : "";
    const size = typeof v.size === "string" ? v.size.trim().slice(0, 30) : "";
    const variantPrice = Number(v.price ?? price);
    const variantSale = v.sale_price === "" || v.sale_price == null ? null : Number(v.sale_price);
    const variantStock = Number(v.stock_quantity ?? 0);
    const variantImages = Array.isArray(v.image_urls) ? v.image_urls : [];
    if (!color && !size) throw new Error("Har variant mein Colour ya Size hona chahiye.");
    if (!Number.isFinite(variantPrice) || variantPrice <= 0 || (variantSale !== null && (!Number.isFinite(variantSale) || variantSale < 0 || variantSale > variantPrice))) throw new Error("Variant ki price sahi daalein.");
    if (!Number.isInteger(variantStock) || variantStock < 0 || variantStock > 1000000) throw new Error("Variant stock sahi daalein.");
    if (variantImages.length > 5 || variantImages.some((url: unknown) => typeof url !== "string" || !url.startsWith("https://"))) throw new Error("Har variant mein maximum 5 valid photos add karein.");
    return { id, color, size, sku: typeof v.sku === "string" ? v.sku.trim().slice(0, 60) : "", price: variantPrice, sale_price: variantSale, stock_quantity: variantStock, image_urls: variantImages };
  });
  const uniqueVariantKeys = cleanVariants.map((v: any) => (v.color + "|" + v.size).toLowerCase());
  if (new Set(uniqueVariantKeys).size !== uniqueVariantKeys.length) throw new Error("Same Colour aur Size ka variant do baar add nahi kar sakte.");
  return { name, description: description || null, category: category || null, price, sale_price: salePrice, stock_quantity: stock, image_urls: images, attributes, variants: cleanVariants, catalogue_product_id };
}

export async function GET(request: NextRequest) {
  try {
    const vendor = await currentVendor(request);
    if (!vendor) return NextResponse.json({ error: "Login karein." }, { status: 401 });
    const { data, error } = await vendorDb().from("products")
      .select("id,catalogue_product_id,name,description,category,price,sale_price,stock_quantity,image_urls,attributes,variants,status,pending_changes,created_at,updated_at")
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
    const variantStock = product.variants.reduce((sum: number, v: any) => sum + v.stock_quantity, 0);
    if (product.catalogue_product_id) { const { data: master, error: masterError } = await vendorDb().from("townmarket_catalogue_products").select("id,name,is_active,category_id").eq("id", product.catalogue_product_id).eq("is_active", true).maybeSingle(); if (masterError || !master) return NextResponse.json({ error: "Selected master catalogue product available nahi hai." }, { status: 400 }); product.name = master.name; const { data: category } = await vendorDb().from("townmarket_catalogue_categories").select("name").eq("id", (master as any).category_id || "").maybeSingle(); if (category?.name) product.category = category.name; }
    const insert = { ...product, stock_quantity: product.variants.length ? variantStock : product.stock_quantity, shop_id: vendor.shop.id, status: "pending" };
    const { data, error } = await vendorDb().from("products").insert(insert).select("id").single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: data.id, status: "pending" });
  } catch (error) {
    console.error("Vendor product create failed:", error);
    return NextResponse.json({ error: "Product save nahi hua. Smart product migration apply hui hai ya nahi check karein." }, { status: 500 });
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

    const db = vendorDb();
    const { data: current, error: readError } = await db.from("products")
      .select("id,catalogue_product_id,name,description,category,price,sale_price,stock_quantity,image_urls,attributes,variants,status,pending_changes")
      .eq("id", body.id).eq("shop_id", vendor.shop.id).maybeSingle();
    if (readError) throw readError;
    if (!current) return NextResponse.json({ error: "Product nahi mila." }, { status: 404 });

    const reviewFields = ["name", "description", "category", "price", "sale_price", "image_urls", "attributes", "catalogue_product_id"] as const;
    const changed: Record<string, unknown> = {};
    for (const key of reviewFields) {
      if (JSON.stringify(current[key] ?? null) !== JSON.stringify(product[key] ?? null)) changed[key] = product[key];
    }

    if (current.status === "approved") {
      const existingVariants = Array.isArray(current.variants) ? current.variants : [];
      const submittedVariants = product.variants;
      let liveVariants = existingVariants;
      let pendingVariants: any[] | null = null;
      if (existingVariants.length || submittedVariants.length) {
        const submittedById = new Map(submittedVariants.map((v: any) => [v.id, v]));
        liveVariants = existingVariants.map((old: any) => {
          const next: any = submittedById.get(old.id);
          return next ? { ...old, stock_quantity: next.stock_quantity } : old;
        });
        const currentById = new Map(existingVariants.map((v: any) => [v.id, v]));
        const proposedForReview = submittedVariants.map((v: any) => {
          const old: any = currentById.get(v.id);
          return old ? { ...v, stock_quantity: old.stock_quantity } : v;
        });
        const comparable = (items: any[]) => items.map(({ stock_quantity, ...rest }) => rest);
        if (JSON.stringify(comparable(existingVariants)) !== JSON.stringify(comparable(submittedVariants))) {
          pendingVariants = proposedForReview;
          changed.variants = pendingVariants;
        }
      }
      const liveStock = existingVariants.length
        ? liveVariants.reduce((sum: number, v: any) => sum + Number(v.stock_quantity || 0), 0)
        : submittedVariants.length ? Number(current.stock_quantity || 0) : product.stock_quantity;
      const update: Record<string, unknown> = {
        stock_quantity: liveStock,
        updated_at: new Date().toISOString(),
      };
      if (existingVariants.length) update.variants = liveVariants;
      const pending = { ...(current.pending_changes || {}), ...changed };
      if (Object.keys(changed).length) update.pending_changes = pending;
      const { error } = await db.from("products").update(update).eq("id", body.id).eq("shop_id", vendor.shop.id);
      if (error) throw error;
      return NextResponse.json({
        ok: true, status: "approved", needs_review: Object.keys(changed).length > 0,
        message: Object.keys(changed).length
          ? "Stock turant update ho gaya. Price, details, photos aur naye variants Admin approval ke liye bhej diye gaye hain."
          : "Stock update ho gaya. Product live hai."
      });
    }

    const variantStock = product.variants.reduce((sum: number, v: any) => sum + v.stock_quantity, 0);
    const { error } = await db.from("products")
      .update({ ...product, stock_quantity: product.variants.length ? variantStock : product.stock_quantity, status: "pending", pending_changes: null, updated_at: new Date().toISOString() })
      .eq("id", body.id).eq("shop_id", vendor.shop.id);
    if (error) throw error;
    return NextResponse.json({ ok: true, status: "pending", needs_review: true, message: "Product details review ke liye submit ho gayi hain." });
  } catch (error) {
    console.error("Vendor product update failed:", error);
    return NextResponse.json({ error: "Product update nahi hua. Smart product migration apply hui hai ya nahi check karein." }, { status: 500 });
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
