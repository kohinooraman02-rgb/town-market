import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { vendorDb, sha, verifyPassword, sessionCookie } from "@/lib/vendor-auth";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g,"").slice(-10) : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^[6-9]\d{9}$/.test(phone) || password.length < 8) return NextResponse.json({error:"10 digit mobile aur kam se kam 8 character password daalein."},{status:400});
    const db=vendorDb();
    const {data:account}=await db.from("vendor_accounts").select("id,shop_id,password_hash").eq("phone",phone).maybeSingle();
    if(!account || !verifyPassword(password,account.password_hash)) return NextResponse.json({error:"Mobile number ya password sahi nahi hai."},{status:401});
    const {data:shop}=await db.from("shops").select("id,is_active").eq("id",account.shop_id).maybeSingle();
    if(!shop?.is_active) return NextResponse.json({error:"Aapki shop abhi active nahi hai. Admin se sampark karein."},{status:403});
    const token=randomBytes(32).toString("hex");
    await db.from("vendor_accounts").update({session_token_hash:sha(token),session_expires_at:new Date(Date.now()+14*86400000).toISOString(),updated_at:new Date().toISOString()}).eq("id",account.id);
    return sessionCookie(NextResponse.json({ok:true}),token);
  } catch(e) { console.error(e); return NextResponse.json({error:"Login abhi nahi ho paya."},{status:500}); }
}
