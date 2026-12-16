import { NextRequest, NextResponse } from "next/server";
import { currentVendor } from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function GET(request:NextRequest){
 try{const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login session expire hai."},{status:401});return NextResponse.json({shop:vendor.shop});}
 catch(e){console.error(e);return NextResponse.json({error:"Dashboard load nahi hua."},{status:500});}
}
