import { NextRequest, NextResponse } from "next/server";
import { currentVendor, vendorDb } from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function GET(request:NextRequest){
 try{const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login karein."},{status:401});
 const {data,error}=await vendorDb().from("products").select("id,name,description,category,price,sale_price,stock_quantity,image_urls,status,created_at,updated_at").eq("shop_id",vendor.shop.id).order("created_at",{ascending:false});
 if(error)throw error;return NextResponse.json({products:data||[]});
 }catch(e){console.error(e);return NextResponse.json({error:"Products load nahi hue."},{status:500});}
}
export async function POST(request:NextRequest){
 try{const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login karein."},{status:401});
 const b=await request.json();const name=typeof b.name==="string"?b.name.trim():"";const price=Number(b.price);const stock=Number(b.stock_quantity??0);
 if(name.length<2||name.length>120||!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0)return NextResponse.json({error:"Product name, sahi price aur stock daalein."},{status:400});
 const images=Array.isArray(b.image_urls)?b.image_urls.filter((x:unknown)=>typeof x==="string"&&x.startsWith("https://")).slice(0,5):[];
 const payload={shop_id:vendor.shop.id,name,description:String(b.description||"").slice(0,1000),category:String(b.category||"").slice(0,80),price,sale_price:b.sale_price===""||b.sale_price==null?null:Number(b.sale_price),stock_quantity:stock,image_urls:images,status:"pending"};
 if(payload.sale_price!==null&&(!Number.isFinite(payload.sale_price)||payload.sale_price<0||payload.sale_price>price))return NextResponse.json({error:"Sale price original price se zyada nahi ho sakta."},{status:400});
 const {data,error}=await vendorDb().from("products").insert(payload).select("id").single();if(error)throw error;return NextResponse.json({ok:true,id:data.id});
 }catch(e){console.error(e);return NextResponse.json({error:"Product save nahi hua. Database migration check karein."},{status:500});}
}
export async function PATCH(request:NextRequest){
 try{const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login karein."},{status:401});
 const b=await request.json();if(typeof b.id!=="string")return NextResponse.json({error:"Product ID missing."},{status:400});
 const allowed:any={updated_at:new Date().toISOString()};for(const k of ["name","description","category","price","sale_price","stock_quantity","image_urls"])if(b[k]!==undefined)allowed[k]=b[k];
 const {data,error}=await vendorDb().from("products").update(allowed).eq("id",b.id).eq("shop_id",vendor.shop.id).select("id").maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:"Product nahi mila."},{status:404});return NextResponse.json({ok:true});
 }catch(e){console.error(e);return NextResponse.json({error:"Product update nahi hua."},{status:500});}
}
export async function DELETE(request:NextRequest){
 try{const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login karein."},{status:401});
 const id=new URL(request.url).searchParams.get("id");if(!id)return NextResponse.json({error:"Product ID missing."},{status:400});
 const {data,error}=await vendorDb().from("products").delete().eq("id",id).eq("shop_id",vendor.shop.id).select("id").maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:"Product nahi mila."},{status:404});return NextResponse.json({ok:true});
 }catch(e){console.error(e);return NextResponse.json({error:"Product delete nahi hua."},{status:500});}
}
