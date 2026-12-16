import { NextRequest, NextResponse } from "next/server";
import { vendorDb, sha } from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const token=request.cookies.get("tm_vendor_session")?.value;
 if(token){try{await vendorDb().from("vendor_accounts").update({session_token_hash:null,session_expires_at:null}).eq("session_token_hash",sha(token));}catch(e){console.error(e);}}
 const response=NextResponse.json({ok:true});
 response.cookies.set("tm_vendor_session","",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0});
 return response;
}
