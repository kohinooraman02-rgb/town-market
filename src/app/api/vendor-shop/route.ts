import { NextRequest,NextResponse } from "next/server";
import { currentVendor,vendorDb } from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function PATCH(request:NextRequest){
 try{
  const v=await currentVendor(request);if(!v)return NextResponse.json({error:"Login karein."},{status:401});
  const b=await request.json();const allowed:Record<string,unknown>={updated_at:new Date().toISOString()};
  for(const k of ["shop_name","whatsapp_number","email","category","address","description","logo_url","cover_url"])if(typeof b[k]==="string")allowed[k]=b[k].trim();
  if(allowed.shop_name!==undefined&&(String(allowed.shop_name).length<2||String(allowed.shop_name).length>100))return NextResponse.json({error:"Shop name sahi daalein."},{status:400});
  for(const [key,min,max] of [["latitude",-90,90],["longitude",-180,180]] as const){
   if(b[key]!==undefined){if(b[key]===""||b[key]===null)allowed[key]=null;else{const n=Number(b[key]);if(!Number.isFinite(n)||n<min||n>max)return NextResponse.json({error:key==="latitude"?"Latitude -90 se 90 ke beech hona chahiye.":"Longitude -180 se 180 ke beech hona chahiye."},{status:400});allowed[key]=n;}}
  }
  if((allowed.latitude===null)!==(allowed.longitude===null))return NextResponse.json({error:"Map pin ke liye latitude aur longitude dono bharein, ya dono khaali chhodein."},{status:400});
  const {error}=await vendorDb().from("shops").update(allowed).eq("id",v.shop.id);if(error)throw error;
  return NextResponse.json({ok:true});
 }catch(e){console.error(e);return NextResponse.json({error:"Shop details update nahi hui."},{status:500});}
}
