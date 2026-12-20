import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
export const runtime="nodejs";
const PRODUCT_IMAGE_TAGS: Record<string,string> = {
 "गेहूं का आटा":"wheat flour","मल्टीग्रेन आटा":"multigrain flour","मैदा":"white flour","सूजी / रवा":"semolina","बेसन":"gram flour","दलिया":"broken wheat","बासमती चावल":"basmati rice","सामान्य चावल":"rice grains","पोहा":"poha flattened rice","मुरमुरा":"puffed rice","मक्का का आटा":"corn flour","बाजरे का आटा":"millet flour","ज्वार का आटा":"sorghum flour","साबूदाना":"tapioca pearls","सत्तू":"sattu flour",
 "अरहर दाल":"toor dal lentils","मूंग धुली दाल":"yellow moong dal","मूंग साबुत":"whole green mung beans","मसूर दाल":"red lentils","चना दाल":"chana dal","उड़द धुली दाल":"urad dal","उड़द साबुत":"whole black gram","काला चना":"black chickpeas","काबुली चना":"white chickpeas","राजमा":"kidney beans","सफेद मटर":"white peas","लोबिया":"black eyed peas","सूखी हरी मटर":"dried green peas","मिक्स दाल":"mixed lentils",
 "सरसों का तेल":"mustard oil bottle","सोयाबीन तेल":"soybean cooking oil","रिफाइंड सनफ्लावर तेल":"sunflower oil bottle","मूंगफली तेल":"groundnut oil","ऑलिव ऑयल":"olive oil bottle","देसी घी":"ghee jar","वनस्पति घी":"vegetable ghee","नारियल तेल":"coconut oil bottle","तिल का तेल":"sesame oil bottle","मक्खन":"butter","प्रीमियम कुकिंग ऑयल":"cooking oil bottle","डालडा":"vegetable shortening",
 "हल्दी पाउडर":"turmeric powder","लाल मिर्च पाउडर":"red chilli powder","धनिया पाउडर":"coriander powder","जीरा साबुत":"cumin seeds","जीरा पाउडर":"ground cumin","गरम मसाला":"garam masala spice","राई / सरसों दाना":"mustard seeds","अजवाइन":"carom seeds","हींग":"asafoetida spice","काली मिर्च":"black peppercorns","लौंग":"cloves spice","इलायची":"green cardamom","दालचीनी":"cinnamon sticks","अमचूर पाउडर":"amchur mango powder","चाट मसाला":"chaat masala",
 "चीनी":"sugar cubes","गुड़":"jaggery","मिश्री":"rock sugar","सफेद नमक":"salt","सेंधा नमक":"rock salt","काला नमक":"black salt","शहद":"honey jar","जैम":"fruit jam jar","अचार":"indian pickle jar","पापड़":"papad","विनेगर":"vinegar bottle","सोया सॉस":"soy sauce bottle","टोमैटो सॉस":"tomato ketchup bottle","नारियल बुरादा":"desiccated coconut",
 "चाय पत्ती":"black tea leaves","ग्रीन टी":"green tea","इंस्टेंट कॉफी":"instant coffee jar","कॉफी पाउडर":"ground coffee","हॉर्लिक्स":"malted drink powder jar","बोर्नविटा":"chocolate malt drink powder","चॉकलेट ड्रिंक मिक्स":"chocolate drink mix","ग्लूकोज पाउडर":"glucose powder","नींबू शरबत":"lemon squash drink","रूह अफजा / शरबत":"rose syrup bottle","पैक्ड पानी":"bottled water","सॉफ्ट ड्रिंक":"soft drink bottle","एनर्जी ड्रिंक":"energy drink can","फ्रूट जूस":"fruit juice carton",
 "ग्लूकोज बिस्कुट":"glucose biscuits","मारी बिस्कुट":"marie biscuits","क्रीम बिस्कुट":"cream biscuits","डाइजेस्टिव बिस्कुट":"digestive biscuits","नमकीन मिक्सचर":"indian namkeen mixture","भुजिया":"bhujia snack","आलू भुजिया":"aloo bhujia","मूंग दाल नमकीन":"moong dal snack","चिप्स":"potato chips","कुरकुरे / पफ्ड स्नैक":"corn puff snack","पॉपकॉर्न":"popcorn","भुनी मूंगफली":"roasted peanuts","चने जोर गरम":"spicy roasted chickpeas","टोस्ट / रस्क":"toast rusk","केक रस्क":"cake rusk","नमकीन सेव":"sev snack",
 "ओट्स":"rolled oats","कॉर्न फ्लेक्स":"corn flakes cereal","मूसली":"muesli cereal","इंस्टेंट नूडल्स":"instant noodles","पास्ता":"pasta","मैकरोनी":"macaroni","वर्मीसेली / सेवई":"vermicelli noodles","इडली मिक्स":"idli mix","डोसा मिक्स":"dosa mix","सूप पैकेट":"instant soup packet","ब्रेड":"bread loaf","पीनट बटर":"peanut butter jar",
 "फुल क्रीम दूध":"whole milk bottle","टोन्ड दूध":"toned milk pouch","डबल टोन्ड दूध":"low fat milk pouch","दही":"yogurt curd bowl","छाछ":"buttermilk glass","लस्सी":"lassi drink","पनीर":"paneer cubes","चीज स्लाइस":"cheese slices","चीज क्यूब":"cheese cubes","क्रीम":"fresh cream","फ्लेवर मिल्क":"flavoured milk bottle","खोया / मावा":"khoya mawa",
 "कपड़े धोने का डिटर्जेंट पाउडर":"laundry detergent powder","डिटर्जेंट बार":"laundry soap bar","लिक्विड डिटर्जेंट":"liquid laundry detergent","डिशवॉश बार":"dishwashing soap bar","डिशवॉश लिक्विड":"dishwashing liquid bottle","फिनाइल":"floor disinfectant bottle","फ्लोर क्लीनर":"floor cleaner bottle","टॉयलेट क्लीनर":"toilet cleaner bottle","ग्लास क्लीनर":"glass cleaner spray","स्क्रबर":"dish scrubber","झाड़ू":"broom","पोछा":"floor mop","कचरा बैग":"garbage bags","टिश्यू पेपर":"tissue paper box",
 "नहाने का साबुन":"bath soap bar","हैंडवॉश":"hand wash bottle","शैम्पू":"shampoo bottle","कंडीशनर":"hair conditioner bottle","टूथपेस्ट":"toothpaste tube","टूथब्रश":"toothbrush","हेयर ऑयल":"hair oil bottle","टैल्कम पाउडर":"talcum powder bottle","फेस वॉश":"face wash tube","क्रीम / मॉइस्चराइजर":"moisturizer cream jar","शेविंग क्रीम":"shaving cream tube","सैनिटरी पैड":"sanitary pads package",
 "आलू":"potatoes vegetable","प्याज":"onions vegetable","टमाटर":"tomatoes vegetable","हरी मिर्च":"green chilli peppers","अदरक":"fresh ginger root","लहसुन":"garlic bulbs","नींबू":"fresh lemons","धनिया पत्ती":"fresh coriander leaves","पालक":"fresh spinach leaves","भिंडी":"fresh okra","बैंगन":"eggplant aubergine","गोभी":"cauliflower","खीरा":"fresh cucumber","गाजर":"fresh carrots","सेब":"red apples"
};
function productImage(name:string, fallback:string|null) {
 const n=name.toLowerCase();
 const icon = /दाल|चना|राजमा|मटर|लोबिया|मूंग|उड़द|अरहर|मसूर/.test(n) ? "🫘" :
  /चावल|आटा|मैदा|सूजी|बेसन|दलिया|पोहा|मुरमुरा|साबूदाना|सत्तू/.test(n) ? "🌾" :
  /तेल|घी|मक्खन|शहद|जैम|सॉस|अचार/.test(n) ? "🫙" :
  /मसाला|हल्दी|मिर्च|जीरा|धनिया|लौंग|इलायची|दालचीनी/.test(n) ? "🌶️" :
  /चाय|कॉफी|दूध|दही|छाछ|लस्सी|जूस|पानी|ड्रिंक|शरबत/.test(n) ? "🥛" :
  /बिस्कुट|नमकीन|भुजिया|चिप्स|पॉपकॉर्न|स्नैक|रस्क/.test(n) ? "🍪" :
  /नूडल|पास्ता|मैकरोनी|ब्रेड|ओट्स|कॉर्न फ्लेक्स/.test(n) ? "🥣" :
  /साबुन|शैम्पू|टूथपेस्ट|हैंडवॉश|क्रीम|डिटर्जेंट|क्लीनर/.test(n) ? "🧴" :
  /आलू|प्याज|टमाटर|मिर्च|अदरक|लहसुन|नींबू|पालक|भिंडी|बैंगन|गोभी|खीरा|गाजर|सेब/.test(n) ? "🥬" : "🛍️";
 const safe=name.replace(/[<>&"]/g,"").slice(0,32);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5f5e9"/><stop offset="1" stop-color="#fff1dc"/></linearGradient><linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f7faf7"/></linearGradient></defs><rect width="640" height="640" rx="44" fill="url(#bg)"/><circle cx="320" cy="260" r="174" fill="url(#card)"/><circle cx="320" cy="260" r="142" fill="#eaf6ee"/><text x="320" y="326" text-anchor="middle" font-size="178" font-family="Arial,sans-serif">${icon}</text><rect x="68" y="454" width="504" height="104" rx="24" fill="#fff" opacity=".94"/><text x="320" y="496" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#124b3b">${safe}</text><text x="320" y="532" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="4" fill="#d97706">TOWN BASKET</text></svg>`;
 return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg);
}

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
  const products=(catalogue||[]).map(p=>({...p,image_url:productImage(p.name,p.image_url),shops:(listings||[]).filter(l=>l.catalogue_product_id===p.id&&shopMap.has(l.shop_id)).map(l=>({listing_id:l.id,price:l.price,sale_price:l.sale_price,stock_quantity:l.stock_quantity,image:(l.image_urls||[]).find((u:string)=>typeof u==="string"&&u.trim())||productImage(p.name,p.image_url),shop:shopMap.get(l.shop_id)}))}));
  return NextResponse.json({products},{headers:{"Cache-Control":"no-store"}});
 } catch(e) { console.error("Master catalogue failed",e); return NextResponse.json({error:"Master catalogue abhi load nahi ho paaya. Admin migration apply karein."},{status:503}); }
}
