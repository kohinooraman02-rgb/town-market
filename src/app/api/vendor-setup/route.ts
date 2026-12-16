import {NextRequest,NextResponse} from "next/server";
import {vendorDb,sha,hashPassword,sessionCookie} from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 try{
  const b=await request.json();const code=typeof b.code==="string"?b.code.trim().toUpperCase():"";const phone=typeof b.phone==="string"?b.phone.replace(/\D/g,"").slice(-10):"";const password=typeof b.password==="string"?b.password:"";
  if(!/^[A-F0-9]{8}$/.test(code)||! /^[6-9]\d{9}$/.test(phone)||password.length<8||password.length>128)return NextResponse.json({error:"Approval code, registered mobile aur kam se kam 8 character password daalein."},{status:400});
  const db=vendorDb();const {data:access}=await db.from("vendor_access_codes").select("id,application_id,expires_at,used_at").eq("code_hash",sha(code)).maybeSingle();
  if(!access)return NextResponse.json({error:"Approval code sahi nahi hai."},{status:400});if(access.used_at)return NextResponse.json({error:"Ye code pehle use ho chuka hai. Admin se naya code lein."},{status:409});if(new Date(access.expires_at).getTime()<Date.now())return NextResponse.json({error:"Code expire ho gaya hai. Admin se naya code lein."},{status:410});
  const {data:app}=await db.from("vendor_applications").select("id,phone,whatsapp_number,status").eq("id",access.application_id).maybeSingle();
  if(!app||app.status!=="approved"||(app.phone!==phone&&app.whatsapp_number!==phone))return NextResponse.json({error:"Approved application ya registered mobile match nahi hua."},{status:403});
  const {data:shop}=await db.from("shops").select("id,is_active").eq("application_id",access.application_id).maybeSingle();if(!shop)return NextResponse.json({error:"Shop record nahi mila."},{status:404});
  const {data:existing}=await db.from("vendor_accounts").select("id").eq("shop_id",shop.id).maybeSingle();if(existing)return NextResponse.json({error:"Vendor account pehle se bana hua hai. Login karein ya Admin se reset karwayein."},{status:409});
  const {data:claimed}=await db.from("vendor_access_codes").update({used_at:new Date().toISOString()}).eq("id",access.id).is("used_at",null).select("id").maybeSingle();if(!claimed)return NextResponse.json({error:"Code pehle hi use ho chuka hai."},{status:409});
  const token=crypto.randomUUID().replace(/-/g,"")+crypto.randomUUID().replace(/-/g,"");
  const {error:accountError}=await db.from("vendor_accounts").insert({shop_id:shop.id,phone,password_hash:hashPassword(password),session_token_hash:sha(token),session_expires_at:new Date(Date.now()+14*86400000).toISOString()});
  if(accountError){await db.from("vendor_access_codes").update({used_at:null}).eq("id",access.id);return NextResponse.json({error:"Account create nahi hua. Admin se sampark karein."},{status:500});}
  if(!shop.is_active){const {error}=await db.from("shops").update({is_active:true,updated_at:new Date().toISOString()}).eq("id",shop.id);if(error){await db.from("vendor_accounts").delete().eq("shop_id",shop.id);await db.from("vendor_access_codes").update({used_at:null}).eq("id",access.id);return NextResponse.json({error:"Shop activate nahi hui."},{status:500});}}
  const response=NextResponse.json({ok:true});return sessionCookie(response,token);
 }catch(e){console.error(e);return NextResponse.json({error:"Account setup abhi nahi hua."},{status:500});}
}