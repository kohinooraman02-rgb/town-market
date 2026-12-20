import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
export const runtime="nodejs";
export async function GET() {
 try {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(), key=process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if(!url||!key) throw new Error("Catalogue service is not configured.");
  const db=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  const {data:catalogue,error}=await db.from("townmarket_catalogue_products").select("id,name,description,image_url,category_id,sort_order,category:townmarket_catalogue_categories(id,name,parent_id)").eq("is_active",true).order("sort_order").order("name");
  if(error) throw error;
  const ids=(catalogue||[]).map(p=>p.id);
  if(!ids.length) return NextResponse.json({products:[]},{headers:{"Cache-Control":"no-store"}});
  const {data:listings,error:listingError}=await db.from("products").select("id,catalogue_product_id,shop_id,price,sale_price,stock_quantity,image_urls").in("catalogue_product_id",ids).eq("status","approved").gt("stock_quantity",0);
  if(listingError) throw listingError;
  const shopIds=[...new Set((listings||[]).map(p=>p.shop_id))];
  const {data:shops,error:shopError}=shopIds.length?await db.from("shops").select("id,shop_name,address,category").in("id",shopIds).eq("status","approved").eq("is_active",true):{data:[],error:null};
  if(shopError) throw shopError;
  const shopMap=new Map((shops||[]).map(s=>[s.id,s]));
  const products=(catalogue||[]).map(p=>({...p,shops:(listings||[]).filter(l=>l.catalogue_product_id===p.id&&shopMap.has(l.shop_id)).map(l=>({listing_id:l.id,price:l.price,sale_price:l.sale_price,stock_quantity:l.stock_quantity,image:(l.image_urls||[])[0]||p.image_url,shop:shopMap.get(l.shop_id)}))})).filter(p=>p.shops.length);
  return NextResponse.json({products},{headers:{"Cache-Control":"no-store"}});
 } catch(e) { console.error("Master catalogue failed",e); return NextResponse.json({error:"Master catalogue abhi load nahi ho paaya. Admin migration apply karein."},{status:503}); }
}
