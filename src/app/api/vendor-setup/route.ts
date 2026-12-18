import {NextRequest,NextResponse} from "next/server";
import {vendorDb,sha,hashPassword,sessionCookie} from "@/lib/vendor-auth";
import {randomBytes} from "node:crypto";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 try{
  const b=await request.json();const code=typeof b.code==="string"?b.code.trim().toUpperCase():"";const phone=typeof b.phone==="string"?b.phone.replace(/\D/g,"").slice(-10):"";const password=typeof b.password==="string"?b.password:"";
  if(!/^[A-F0-9]{8}$/.test(code)||! /^[6-9]\d{9}$/.test(phone)||password.length<8||password.length>128)return NextResponse.json({error:"Approval code, registered mobile aur kam se kam 8 character password daalein."},{status:400});
  const db=vendorDb();const {data:access,error:accessError}=await db.from("vendor_access_codes").select("id,application_id,expires_at,used_at").eq("code_hash",sha(code)).maybeSingle();
  if(accessError)throw new Error("Access code table: "+accessError.message);
  if(!access)return NextResponse.json({error:"Approval code sahi nahi hai."},{status:400});if(access.used_at)return NextResponse.json({error:"Ye code pehle use ho chuka hai. Admin se naya code lein."},{status:409});if(new Date(access.expires_at).getTime()<=Date.now())return NextResponse.json({error:"Code expire ho gaya hai. Admin se naya code lein."},{status:410});
  const {data:app,error:appError}=await db.from("vendor_applications").select("id,phone,whatsapp_number,email,status").eq("id",access.application_id).maybeSingle();
  if(appError)throw new Error("Application lookup: "+appError.message);
  const email=typeof app?.email==="string"?app.email.trim().toLowerCase():"";
  if(!app||app.status!=="approved"||(app.phone!==phone&&app.whatsapp_number!==phone))return NextResponse.json({error:"Approved application ya registered mobile match nahi hua."},{status:403});
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"Vendor application mein valid email nahi hai. Admin se application email update karwayein."},{status:400});
  const {data:shop,error:shopError}=await db.from("shops").select("id,is_active,status").eq("application_id",access.application_id).maybeSingle();if(shopError)throw new Error("Shop lookup: "+shopError.message);if(!shop||shop.status!=="approved")return NextResponse.json({error:"Approved active shop record nahi mila."},{status:403});
  const {data:existing,error:existingError}=await db.from("vendor_accounts").select("id").eq("shop_id",shop.id).maybeSingle();if(existingError)throw new Error("Vendor account lookup: "+existingError.message);if(existing)return NextResponse.json({error:"Vendor account pehle se bana hua hai. Login karein."},{status:409});
  const {data:emailOwner,error:emailError}=await db.from("vendor_accounts").select("id").eq("email",email).maybeSingle();if(emailError)throw new Error("Email lookup: "+emailError.message);if(emailOwner)return NextResponse.json({error:"Ye email kisi doosre vendor account mein use ho rahi hai. Har vendor ki email alag honi chahiye."},{status:409});
  const {data:claimed,error:claimError}=await db.from("vendor_access_codes").update({used_at:new Date().toISOString()}).eq("id",access.id).is("used_at",null).select("id").maybeSingle();if(claimError)throw new Error("Code claim: "+claimError.message);if(!claimed)return NextResponse.json({error:"Code pehle hi use ho chuka hai."},{status:409});
  const token=randomBytes(32).toString("hex");
  const {error:accountError}=await db.from("vendor_accounts").insert({shop_id:shop.id,phone,email,password_hash:hashPassword(password),session_token_hash:sha(token),session_expires_at:new Date(Date.now()+14*86400000).toISOString()});
  if(accountError){await db.from("vendor_access_codes").update({used_at:null}).eq("id",access.id);if(accountError.code==="23505")return NextResponse.json({error:"Ye email pehle se registered hai. Har vendor ki email unique honi chahiye."},{status:409});throw new Error("Account insert: "+accountError.message);}
  if(!shop.is_active){const {data:activated,error}=await db.from("shops").update({is_active:true,updated_at:new Date().toISOString()}).eq("id",shop.id).eq("status","approved").select("id").maybeSingle();if(error||!activated){await db.from("vendor_accounts").delete().eq("shop_id",shop.id);await db.from("vendor_access_codes").update({used_at:null}).eq("id",access.id);throw new Error("Shop admin approval ab active nahi hai. Admin se sampark karein.");}}
  return sessionCookie(NextResponse.json({ok:true}),token);
 }catch(e){console.error("Vendor setup failed:",e);return NextResponse.json({error:e instanceof Error?e.message:"Account setup abhi nahi hua."},{status:500});}
}
