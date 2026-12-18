import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { vendorDb, sha, verifyPassword, sessionCookie } from "@/lib/vendor-auth";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const loginId = typeof body.loginId === "string" ? body.loginId.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!loginId || loginId.length > 254 || password.length < 8) return NextResponse.json({error:"Registered email/mobile aur kam se kam 8 character password daalein."},{status:400});
    const db=vendorDb();
    const isEmail=loginId.includes("@");
    let query=db.from("vendor_accounts").select("id,shop_id,password_hash");
    if(isEmail){
      const email=loginId.toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({error:"Email address sahi nahi hai."},{status:400});
      query=query.eq("email",email);
    } else {
      const phone=loginId.replace(/\D/g,"").slice(-10);
      if(!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({error:"10 digit valid mobile number ya registered email daalein."},{status:400});
      query=query.eq("phone",phone);
    }
    const {data:accounts,error}=await query.limit(50);
    if(error) throw error;
    const account=(accounts||[]).find(item=>verifyPassword(password,item.password_hash));
    if(!account) return NextResponse.json({error:"Email/mobile ya password sahi nahi hai."},{status:401});
    const {data:shop,error:shopError}=await db.from("shops").select("id,is_active,status").eq("id",account.shop_id).maybeSingle();
    if(shopError) throw shopError;
    if(!shop?.is_active || shop.status!=="approved") return NextResponse.json({error:"Aapki shop abhi active nahi hai. Admin se sampark karein."},{status:403});
    const token=randomBytes(32).toString("hex");
    const {error:sessionError}=await db.from("vendor_accounts").update({session_token_hash:sha(token),session_expires_at:new Date(Date.now()+14*86400000).toISOString(),updated_at:new Date().toISOString()}).eq("id",account.id);
    if(sessionError) throw sessionError;
    return sessionCookie(NextResponse.json({ok:true}),token);
  } catch(e) { console.error("Vendor login failed:",e); return NextResponse.json({error:"Login abhi nahi ho paya."},{status:500}); }
}
