import {NextRequest,NextResponse} from "next/server";
import {currentVendor,vendorDb} from "@/lib/vendor-auth";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 try{
  const vendor=await currentVendor(request);if(!vendor)return NextResponse.json({error:"Login session expire hai. Dobara login karein."},{status:401});
  const form=await request.formData();const file=form.get("file");const kind=form.get("kind");
  if(kind!=="logo"&&kind!=="cover")return NextResponse.json({error:"Logo ya cover photo type select karein."},{status:400});
  if(!(file instanceof File))return NextResponse.json({error:"Photo select karein."},{status:400});
  if(!["image/jpeg","image/png","image/webp"].includes(file.type))return NextResponse.json({error:"JPG, PNG ya WEBP photo upload karein."},{status:400});
  if(file.size>5*1024*1024)return NextResponse.json({error:"Photo 5 MB se chhoti honi chahiye."},{status:400});
  const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  const path=vendor.shop.id+"/branding/"+kind+"-"+crypto.randomUUID()+"."+ext;
  const db=vendorDb();const {error}=await db.storage.from("product-images").upload(path,file,{contentType:file.type,upsert:false,cacheControl:"31536000"});
  if(error)throw error;
  const {data}=db.storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({url:data.publicUrl});
 }catch(e){console.error("Shop branding upload failed:",e);return NextResponse.json({error:e instanceof Error?e.message:"Shop photo upload nahi hui."},{status:500});}
}
