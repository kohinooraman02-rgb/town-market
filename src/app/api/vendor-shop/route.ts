import { NextRequest,NextResponse } from "next/server";
import { currentVendor,vendorDb } from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function PATCH(request:NextRequest){
 try{const v=await currentVendor(request);if(!v)return NextResponse.json({error:"Login karein."},{status:401});const b=await request.json();
 const allowed:any={updated_at:new Date().toISOString()};for(const k of ["shop_name","whatsapp_number","email","category","address","description"])if(typeof b[k]==="string")allowed[k]=b[k].trim();
 if(allowed.shop_name!==undefined&&(allowed.shop_name.length<2||allowed.shop_name.length>100))return NextResponse.json({error:"Shop name sahi daalein."},{status:400});
 const {error}=await vendorDb().from("shops").update(allowed).eq("id",v.shop.id);if(error)throw error;return NextResponse.json({ok:true});
 }catch(e){console.error(e);return NextResponse.json({error:"Shop details update nahi hui."},{status:500});}
}
