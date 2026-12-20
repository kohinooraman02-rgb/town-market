import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
export const runtime = "nodejs";
const ADMIN_EMAIL = "bencherspride@gmail.com";
function clients() {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(), anon=(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim(), service=process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
 if(!url||!anon||!service) throw new Error("Supabase server configuration missing.");
 return {auth:createClient(url,anon,{auth:{autoRefreshToken:false,persistSession:false}}),db:createClient(url,service,{auth:{autoRefreshToken:false,persistSession:false}})};
}
async function admin(request:NextRequest) {
 const token=request.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||"";
 if(!token) return null;
 const c=clients(),{data,error}=await c.auth.auth.getUser(token);
 return !error&&data.user?.email?.toLowerCase()===ADMIN_EMAIL?c.db:null;
}
export async function GET(request:NextRequest) {
 try {
  const db=await admin(request); if(!db) return NextResponse.json({error:"Admin access required."},{status:403});
  const [categories,products]=await Promise.all([
   db.from("townmarket_catalogue_categories").select("*").order("sort_order").order("name"),
   db.from("townmarket_catalogue_products").select("*,category:townmarket_catalogue_categories(id,name,parent_id)").order("sort_order").order("name")
  ]);
  if(categories.error||products.error) throw categories.error||products.error;
  return NextResponse.json({categories:categories.data||[],products:products.data||[]},{headers:{"Cache-Control":"no-store"}});
 } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Catalogue unavailable."},{status:503}); }
}
export async function POST(request:NextRequest) {
 try {
  const db=await admin(request); if(!db) return NextResponse.json({error:"Admin access required."},{status:403});
  const b=await request.json().catch(()=>null); if(!b||typeof b!=="object") return NextResponse.json({error:"Invalid input."},{status:400});
  const now=new Date().toISOString();
  if(b.type==="category") {
   const name=typeof b.name==="string"?b.name.trim():"", parent=typeof b.parent_id==="string"&&b.parent_id?b.parent_id:null;
   if(name.length<2||name.length>80) return NextResponse.json({error:"Category name 2–80 characters hona chahiye."},{status:400});
   const slug=name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   const {data,error}=await db.from("townmarket_catalogue_categories").insert({name,slug,parent_id:parent,updated_at:now}).select("*").single();
   if(error) return NextResponse.json({error:error.message},{status:409}); return NextResponse.json({data},{status:201});
  }
  if(b.type==="product") {
   const name=typeof b.name==="string"?b.name.trim():"", category_id=typeof b.category_id==="string"?b.category_id:"";
   if(name.length<2||name.length>120||!category_id) return NextResponse.json({error:"Product name aur category required."},{status:400});
   const {data,error}=await db.from("townmarket_catalogue_products").insert({name,category_id,description:typeof b.description==="string"?b.description.trim():"",image_url:typeof b.image_url==="string"&&b.image_url.trim()?b.image_url.trim():null,updated_at:now}).select("*").single();
   if(error) return NextResponse.json({error:error.message},{status:409}); return NextResponse.json({data},{status:201});
  }
  return NextResponse.json({error:"Unknown catalogue item type."},{status:400});
 } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Save failed."},{status:503}); }
}
export async function PATCH(request:NextRequest) {
 try {
  const db=await admin(request); if(!db) return NextResponse.json({error:"Admin access required."},{status:403});
  const b=await request.json().catch(()=>null), now=new Date().toISOString();
  if(!b||!["category","product"].includes(b.type)||typeof b.id!=="string") return NextResponse.json({error:"Invalid update."},{status:400});
  const table=b.type==="category"?"townmarket_catalogue_categories":"townmarket_catalogue_products";
  const update:Record<string,unknown>={updated_at:now};
  if(typeof b.name==="string"&&b.name.trim()) update.name=b.name.trim();
  if(typeof b.is_active==="boolean") update.is_active=b.is_active;
  if(typeof b.sort_order==="number"&&Number.isInteger(b.sort_order)) update.sort_order=b.sort_order;
  if(b.type==="product"&&typeof b.category_id==="string") update.category_id=b.category_id;
  if(b.type==="product"&&typeof b.description==="string") update.description=b.description.trim();
  if(b.type==="product"&&(typeof b.image_url==="string"||b.image_url===null)) update.image_url=b.image_url;
  const {data,error}=await db.from(table).update(update).eq("id",b.id).select("*").maybeSingle();
  if(error) return NextResponse.json({error:error.message},{status:409});
  if(!data) return NextResponse.json({error:"Item not found."},{status:404});
  return NextResponse.json({data});
 } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Update failed."},{status:503}); }
}
