import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export function vendorDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Server configuration missing hai.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
export const sha = (value: string) => createHash("sha256").update(value).digest("hex");
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function currentVendor(request: NextRequest) {
  const token = request.cookies.get("tm_vendor_session")?.value;
  if (!token) return null;
  const db = vendorDb();
  const { data: account, error: accountError } = await db.from("vendor_accounts")
    .select("id,shop_id,phone,session_expires_at")
    .eq("session_token_hash", sha(token)).maybeSingle();
  if (accountError || !account || !account.session_expires_at || new Date(account.session_expires_at).getTime() <= Date.now()) return null;
  const { data: shop, error: shopError } = await db.from("shops")
    .select("id,shop_name,name,owner_name,phone,whatsapp_number,email,category,address,description,logo_url,cover_url,latitude,longitude,is_active,status")
    .eq("id", account.shop_id)
    .eq("is_active", true)
    .eq("status", "approved")
    .maybeSingle();
  if (shopError || !shop) return null;
  return { account, shop };
}
export function sessionCookie(response: NextResponse, token: string) {
  response.cookies.set("tm_vendor_session", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}
