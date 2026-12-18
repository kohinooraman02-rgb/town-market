"use client";

import { useState } from "react";

export type ProductVariant = {
  id: string; color: string; size: string; sku: string; price: number;
  sale_price: number | null; stock_quantity: number; image_urls: string[];
};

type Props = {
  category: string;
  attributes: Record<string, string>;
  variants: ProductVariant[];
  basePrice: string;
  onCategoryChange: (value: string) => void;
  onAttributesChange: (value: Record<string, string>) => void;
  onVariantsChange: (value: ProductVariant[]) => void;
};

async function compressProductImage(file:File):Promise<File>{try{if(file.size<180*1024&&file.type==="image/jpeg")return file;const bitmap=await createImageBitmap(file);const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));if(scale===1&&file.size<700*1024){bitmap.close();return file;}const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext("2d");if(!ctx){bitmap.close();return file;}ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",0.76));return blob?new File([blob],file.name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()}):file;}catch{return file;}}

const categoryOptions = ["Clothing & Fashion", "Footwear", "Electronics", "Grocery", "Beauty & Personal Care", "Home & Kitchen", "Food & Bakery", "Other"];
const configs: Record<string, { label: string; options: string[] }[]> = {
  "Clothing & Fashion": [
    { label: "Product Type", options: ["Shirt", "T-Shirt", "Jeans", "Trouser", "Kurta", "Suit", "Dress", "Saree", "Other"] },
    { label: "For", options: ["Men", "Women", "Boys", "Girls", "Unisex"] },
    { label: "Fabric", options: ["Cotton", "Poly Cotton", "Linen", "Denim", "Rayon", "Silk", "Georgette", "Wool", "Other"] },
    { label: "Pattern", options: ["Solid", "Striped", "Printed", "Checks", "Self Design", "Embroidered", "Other"] },
    { label: "Sleeve", options: ["Full Sleeve", "Half Sleeve", "Sleeveless", "3/4 Sleeve"] },
    { label: "Fit", options: ["Regular", "Slim", "Relaxed", "Oversized"] },
    { label: "Occasion", options: ["Casual", "Formal", "Party", "Festive", "Sports"] }
  ],
  "Footwear": [
    { label: "Footwear Type", options: ["Shoes", "Sports Shoes", "Sandals", "Slippers", "Heels", "Flats", "Boots"] },
    { label: "For", options: ["Men", "Women", "Boys", "Girls", "Unisex"] },
    { label: "Material", options: ["Leather", "Synthetic", "Canvas", "Mesh", "Rubber", "Other"] },
    { label: "Sole", options: ["Rubber", "EVA", "PVC", "Leather"] },
    { label: "Brand", options: ["Unbranded", "Other"] }
  ],
  "Electronics": [
    { label: "Product Type", options: ["Mobile", "Computer", "Audio", "TV", "Appliance", "Accessory", "Other"] },
    { label: "Brand", options: ["Samsung", "Apple", "Xiaomi", "Realme", "HP", "Dell", "Boat", "Other"] },
    { label: "Warranty", options: ["No Warranty", "3 Months", "6 Months", "1 Year", "2 Years"] },
    { label: "Condition", options: ["New", "Refurbished", "Used"] }
  ],
  "Grocery": [
    { label: "Product Type", options: ["Atta & Flour", "Rice", "Pulses", "Oil & Ghee", "Spices", "Snacks", "Beverages", "Dairy", "Other"] },
    { label: "Packaging", options: ["Loose", "Packet", "Bottle", "Jar", "Box"] },
    { label: "Unit", options: ["g", "kg", "ml", "L", "Piece", "Pack"] },
    { label: "Expiry / Best Before", options: ["7 Days", "15 Days", "1 Month", "3 Months", "6 Months", "12 Months", "Other"] }
  ],
  "Beauty & Personal Care": [
    { label: "Product Type", options: ["Skin Care", "Hair Care", "Makeup", "Fragrance", "Personal Care", "Other"] },
    { label: "Brand", options: ["Lakme", "Mamaearth", "Nivea", "Himalaya", "Ponds", "Other"] },
    { label: "Skin Type", options: ["All Skin Types", "Oily", "Dry", "Normal", "Combination", "Sensitive"] },
    { label: "Shade", options: ["Light", "Medium", "Tan", "Deep", "Not Applicable", "Other"] }
  ],
  "Home & Kitchen": [
    { label: "Product Type", options: ["Kitchenware", "Decor", "Furniture", "Storage", "Bedding", "Lighting", "Other"] },
    { label: "Material", options: ["Steel", "Wood", "Plastic", "Glass", "Ceramic", "Cotton", "Other"] },
    { label: "Usage", options: ["Kitchen", "Living Room", "Bedroom", "Bathroom", "Outdoor", "Multi-purpose"] }
  ],
  "Food & Bakery": [
    { label: "Food Type", options: ["Bakery", "Sweets", "Namkeen", "Snacks", "Meal", "Beverage", "Other"] },
    { label: "Diet", options: ["Veg", "Non-Veg", "Vegan", "Jain"] },
    { label: "Preparation", options: ["Freshly Prepared", "Packed", "Made to Order"] },
    { label: "Quantity Unit", options: ["Piece", "Plate", "250 g", "500 g", "1 kg", "Pack"] }
  ],
  Other: [
    { label: "Product Type", options: ["General", "Other"] },
    { label: "Brand", options: ["Unbranded", "Other"] },
    { label: "Material", options: ["Other"] }
  ]
};

const colors = ["Black", "White", "Blue", "Navy Blue", "Red", "Green", "Olive", "Grey", "Beige", "Brown", "Pink", "Yellow", "Maroon", "Multicolor"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5", "6", "7", "8", "9", "10", "Free Size"];

export default function SmartProductFields(props: Props) {
  const [custom, setCustom] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState({ color: "", colorCustom: "", size: "", sizeCustom: "", sku: "", price: props.basePrice, sale_price: "", stock_quantity: "0" });
  const [uploading, setUploading] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const fields = configs[props.category] || configs.Other;

  function setAttribute(key: string, value: string) {
    props.onAttributesChange({ ...props.attributes, [key]: value });
  }

  async function uploadVariantPhotos(index:number,files:File[]) {
    if (!files.length) return;
    setUploading(true);
    try {
      const prepared=await Promise.all(files.map(compressProductImage));
      const urls=await Promise.all(prepared.map(async file=>{
        const fd=new FormData();fd.append("file",file);
        const response=await fetch("/api/vendor-product-image",{method:"POST",body:fd});
        const data=await response.json();
        if(!response.ok)throw new Error(data.error||"Photo upload nahi hui.");
        return data.url as string;
      }));
      const next=[...props.variants];const colour=next[index].color;
      next.forEach((variant,i)=>{if(variant.color===colour)next[i]={...variant,image_urls:[...(variant.image_urls||[]),...urls].slice(0,5)};});
      props.onVariantsChange(next);
    } catch(error) { alert(error instanceof Error?error.message:"Photo upload failed."); }
    finally { setUploading(false); }
  }

  function addVariant() {
    const color = draft.color === "Custom" ? draft.colorCustom.trim() : draft.color;
    if (!color) { alert("Pehle colour select karein."); return; }
    if (selectedSizes.length === 0) { alert("Is colour ke kam se kam ek size select karein."); return; }
    const price = Number(draft.price || props.basePrice);
    const stock = Number(draft.stock_quantity);
    const sale = draft.sale_price === "" ? null : Number(draft.sale_price);
    if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0 || (sale !== null && (sale < 0 || sale > price))) { alert("Price aur stock check karein."); return; }
    const duplicates = selectedSizes.filter(size => props.variants.some(v => v.color.toLowerCase() === color.toLowerCase() && v.size.toLowerCase() === size.toLowerCase()));
    if (duplicates.length) { alert("Is colour mein ye size pehle se hain: " + duplicates.join(", ")); return; }
    const additions = selectedSizes.map(size => ({ id: crypto.randomUUID(), color, size, sku: "", price, sale_price: sale, stock_quantity: stock, image_urls: [] }));
    props.onVariantsChange([...props.variants, ...additions]);
    setSelectedSizes([]);
    setDraft({ color: "", colorCustom: "", size: "", sizeCustom: "", sku: "", price: props.basePrice, sale_price: "", stock_quantity: "0" });
  }

  function updateVariant(index: number, patch: Partial<ProductVariant>) {
    const next = [...props.variants];
    next[index] = { ...next[index], ...patch };
    props.onVariantsChange(next);
  }

  return <section className="space-y-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4 sm:col-span-2">
    <div><h3 className="text-lg font-bold text-emerald-100">Smart Category Details</h3><p className="mt-1 text-xs text-slate-400">Category select karte hi us product ke relevant options aa jayenge. Suggested option chunein ya custom value likhein.</p></div>
    <label className="block text-sm">Product Category
      <select value={props.category} onChange={e => { props.onCategoryChange(e.target.value); props.onAttributesChange({}); setCustom({}); }} required className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3">
        <option value="">Category select karein</option>{categoryOptions.map(c => <option key={c}>{c}</option>)}
      </select>
    </label>
    {props.category && <div className="grid gap-3 sm:grid-cols-2">{fields.map(field => {
      const key = field.label.toLowerCase().replace(/[^a-z0-9]+/g, "_");
      const current = props.attributes[key] || "";
      return <div key={key} className="text-sm"><label>{field.label}
        <select value={custom[key] !== undefined ? "__custom" : field.options.includes(current) ? current : current ? "__custom" : ""} onChange={e => { if (e.target.value === "__custom") { setCustom({ ...custom, [key]: "" }); setAttribute(key, ""); } else { const next = { ...custom }; delete next[key]; setCustom(next); setAttribute(key, e.target.value); } }} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3">
          <option value="">Select {field.label}</option>{field.options.map(o => <option key={o}>{o}</option>)}<option value="__custom">+ Add Custom Option</option>
        </select>
      </label>
      {(custom[key] !== undefined || (current !== "" && !field.options.includes(current))) ? <input value={custom[key] ?? current} onChange={e => { setCustom({ ...custom, [key]: e.target.value }); setAttribute(key, e.target.value); }} placeholder={"Custom " + field.label} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2"/> : null}
      </div>;
    })}</div>}
    <div className="border-t border-white/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">Colour & Size Variants</h3><p className="text-xs text-slate-400">Har colour/size ko alag add karein. Example: Beige / M add karein → Add Colour / Size dabayein → neeche Beige variant mein Beige shirt ki photos upload karein. Phir Maroon / M ke liye bhi yahi karein.</p></div><span className="rounded-full bg-emerald-300/15 px-3 py-1 text-xs text-emerald-200">{props.variants.length} added</span></div>
      <div className="mt-3 space-y-3 rounded-xl bg-slate-950/50 p-3">
        <p className="text-sm font-semibold text-emerald-100">1. Pehle ek colour choose karein</p>
        <label className="block text-xs">Colour<select value={draft.color} onChange={e=>setDraft({...draft,color:e.target.value,colorCustom:""})} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3"><option value="">Choose colour</option>{colors.map(col=><option key={col}>{col}</option>)}<option value="Custom">+ Add Custom Colour</option></select>{draft.color==="Custom"&&<input value={draft.colorCustom} onChange={e=>setDraft({...draft,colorCustom:e.target.value})} placeholder="Colour name likhein" className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2"/>}</label>
        <p className="text-sm font-semibold text-emerald-100">2. Is colour ke saare available sizes select karein</p>
        <div className="flex flex-wrap gap-2">{sizes.map(size=><label key={size} className={selectedSizes.includes(size)?"rounded-lg bg-emerald-300 px-3 py-2 text-sm font-bold text-slate-950":"rounded-lg border border-white/15 px-3 py-2 text-sm"}><input type="checkbox" className="mr-1" checked={selectedSizes.includes(size)} onChange={e=>setSelectedSizes(old=>e.target.checked?[...old,size]:old.filter(s=>s!==size))}/>{size}</label>)}</div>
        <p className="text-sm font-semibold text-emerald-100">3. Starting price aur stock bharein (baad mein har size ki price alag kar sakte hain)</p>
        <div className="grid gap-2 sm:grid-cols-2"><label className="text-xs">Default price (₹)<input type="number" min="1" step="0.01" value={draft.price} onChange={e=>setDraft({...draft,price:e.target.value})} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2"/></label><label className="text-xs">Stock per size<input type="number" min="0" step="1" value={draft.stock_quantity} onChange={e=>setDraft({...draft,stock_quantity:e.target.value})} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2"/></label></div>
        <button type="button" onClick={addVariant} className="w-full rounded-lg bg-emerald-300 px-4 py-3 text-sm font-bold text-slate-950">+ Add this colour with selected sizes</button>
      </div>
      {Array.from(new Set(props.variants.map(v=>v.color))).map(color=><article key={color} className="mt-4 rounded-xl border border-emerald-300/20 bg-slate-950/60 p-3">
        <h4 className="font-bold text-emerald-100">{color} colour</h4><p className="mt-1 text-xs text-slate-400">Is colour ki photos upload karein. Ye photos isi colour ke sabhi sizes par dikhengi.</p>
        <div className="mt-2 flex flex-wrap items-center gap-2"><label className="rounded-lg border border-white/15 px-3 py-2 text-xs">Upload {color} photos<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading||props.variants.filter(v=>v.color===color).every(v=>v.image_urls.length>=5)} multiple onChange={e=>{const input=e.currentTarget;const files=Array.from(input.files||[]).slice(0,5-Math.max(0,...props.variants.filter(v=>v.color===color).map(v=>v.image_urls.length)));const idx=props.variants.findIndex(v=>v.color===color);if(files.length&&idx>=0)void uploadVariantPhotos(idx,files);input.value="";}} className="hidden"/></label><span className="text-xs text-slate-400">{Math.max(0,...props.variants.filter(v=>v.color===color).map(v=>v.image_urls.length))}/5 photos</span></div>
        <div className="mt-2 flex flex-wrap gap-2">{(props.variants.find(v=>v.color===color)?.image_urls||[]).map((url,j)=><div key={url} className="relative"><img src={url} alt={color+" shirt"} className="h-14 w-14 rounded-lg object-cover"/><button type="button" onClick={()=>props.onVariantsChange(props.variants.map(v=>v.color===color?{...v,image_urls:v.image_urls.filter((_,k)=>k!==j)}:v))} className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-1.5 text-xs">×</button></div>)}</div>
        <div className="mt-3 space-y-2">{props.variants.map((v,i)=>v.color===color?<div key={v.id} className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 p-2 sm:grid-cols-4"><div className="col-span-2 self-center text-sm font-semibold">{v.size||"Free Size"}</div><label className="text-xs">Price (₹)<input type="number" min="1" step="0.01" value={v.price} onChange={e=>updateVariant(i,{price:Number(e.target.value)||0})} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-2"/></label><label className="text-xs">Stock<input type="number" min="0" step="1" value={v.stock_quantity} onChange={e=>updateVariant(i,{stock_quantity:Math.max(0,Math.floor(Number(e.target.value)||0))})} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-2"/></label><button type="button" onClick={()=>props.onVariantsChange(props.variants.filter((_,k)=>k!==i))} className="col-span-2 text-left text-xs text-rose-300">Remove {v.size||"size"}</button></div>:null)}</div>
      </article>)}
    </div>
  </section>;
}
