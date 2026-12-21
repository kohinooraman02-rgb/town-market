"use client";

import { useEffect, useRef, useState } from "react";

type WorldShop = { id:string; name:string; category:string; description:string; address:string; position:[number,number] | null; emoji:string; logo_url?:string; cover_url?:string };
type Props = { shops:WorldShop[]; onEnterShop:(shop:WorldShop)=>void; onExit:()=>void };

export default function Kherli3DWorld({shops,onEnterShop,onExit}:Props) {
  const host=useRef<HTMLDivElement|null>(null);
  const [status,setStatus]=useState("Kherli bazaar is loading…");
  const [nearby,setNearby]=useState<WorldShop|null>(null);
  const [help,setHelp]=useState(true);
  const nearbyRef=useRef<WorldShop|null>(null);

  useEffect(()=>{
    let alive=true, animation=0, cleanup=()=>{};
    let renderer:any, scene:any, camera:any, player:any;
    const keys=new Set<string>(), shopHits:any[]=[];
    const load=new Function("url","return import(url)") as (url:string)=>Promise<any>;
    const start=async()=>{
      try{
        const THREE=await load("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js");
        if(!alive||!host.current)return;
        const width=host.current.clientWidth||innerWidth, height=host.current.clientHeight||innerHeight;
        scene=new THREE.Scene(); scene.background=new THREE.Color("#a9d9ee"); scene.fog=new THREE.Fog("#c8d9ce",85,210);
        camera=new THREE.PerspectiveCamera(72,width/height,.1,320);
        renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); renderer.setSize(width,height);
        renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
        renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure=1.15; host.current.appendChild(renderer.domElement);
        const mat=(color:string,roughness=0.88)=>new THREE.MeshStandardMaterial({color,roughness});
        scene.add(new THREE.HemisphereLight("#e9f6ff","#8b694e",2.1));
        const sun=new THREE.DirectionalLight("#fff0d2",3.1); sun.position.set(-38,65,25); sun.castShadow=true; sun.shadow.mapSize.set(1536,1536); scene.add(sun);
        const ground=new THREE.Mesh(new THREE.PlaneGeometry(300,300),mat("#c9b58e")); ground.rotation.x=-Math.PI/2; ground.position.y=-.16; ground.receiveShadow=true; scene.add(ground);
        // Real Kherli aerial image, posterised into a soft anime/cel-shaded map texture.
        // The aerial layer preserves actual roofs, plots and street geometry visible in imagery.
        try {
          const aerial = new Image();
          aerial.onload = () => {
            if (!alive) return;
            const canvas = document.createElement("canvas");
            canvas.width = 1024; canvas.height = 1003;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(aerial, 0, 0, canvas.width, canvas.height);
            const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
            for (let p = 0; p < pixels.data.length; p += 4) {
              for (let channel = 0; channel < 3; channel++) {
                const value = pixels.data[p + channel];
                const boosted = Math.min(255, Math.max(0, (value - 112) * 1.12 + 128));
                pixels.data[p + channel] = Math.round(boosted / 36) * 36;
              }
            }
            ctx.putImageData(pixels, 0, 0);
            const texture = new THREE.CanvasTexture(canvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const aerialGround = new THREE.Mesh(
              new THREE.PlaneGeometry(178.5, 175),
              new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
            );
            aerialGround.rotation.x = -Math.PI / 2;
            aerialGround.position.set(0, -0.105, 0);
            aerialGround.renderOrder = 1;
            scene.add(aerialGround);
          };
          aerial.onerror = () => setStatus("Anime bazaar ready · aerial map layer is temporarily unavailable");
          aerial.src = "/api/kherli-aerial";
        } catch (e) { console.warn("Kherli aerial texture unavailable", e); }

        const road=new THREE.Mesh(new THREE.PlaneGeometry(15,230),mat("#5e625f")); road.rotation.x=-Math.PI/2; road.position.y=-.02; road.receiveShadow=true; scene.add(road);
        const pavement=mat("#d8c39b"), curb=mat("#eee0bd"), lane=mat("#f5dfaa");
        [-8.1,8.1].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(1.2,.22,230),pavement);p.position.set(x,.02,0);p.receiveShadow=true;scene.add(p);const c=new THREE.Mesh(new THREE.BoxGeometry(.22,.34,230),curb);c.position.set(x+(x<0?.62:-.62),.12,0);scene.add(c);});
        for(let z=-108;z<110;z+=13){const dash=new THREE.Mesh(new THREE.BoxGeometry(.17,.025,5.5),lane);dash.position.set(0,.005,z);scene.add(dash);}
        const box=(w:number,h:number,d:number,color:string,x:number,y:number,z:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;};
        const label=(text:string,bg:string)=>{const canvas=document.createElement("canvas");canvas.width=768;canvas.height=192;const ctx=canvas.getContext("2d")!;ctx.fillStyle=bg;ctx.fillRect(0,0,768,192);ctx.strokeStyle="#f9e7c4";ctx.lineWidth=10;ctx.strokeRect(6,6,756,180);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 49px Arial";let t=text.length>25?text.slice(0,24)+"…":text;ctx.fillText(t,384,115);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture}));sprite.scale.set(7.2,1.8,1);return sprite;};
        // A warm, detailed Indian bazaar block: shops face the central street.
        const colors=["#d9ad7a","#e6c99b","#c98d69","#e0b989","#d5b18b","#c78f72"];
        const shopPalette=["#b84f39","#176b43","#c47a32","#315d83"];
        for(let i=0;i<28;i++){
          const z=-100+i*7.4;
          for(const side of [-1,1]){
            const x=side*12.3, h=5.4+(i%4)*.55, w=6.7;
            box(7.8,h,w,colors[(i+(side===1?2:0))%colors.length],x,h/2,z);
            box(8,.25,w+.25,"#8d5b3d",x,h+.12,z);
            // Tall shaded shop opening, shutters, lintel and upper windows.
            box(.18,3.15,2.25,"#563b2c",side*8.34,1.65,z);
            box(.22,.22,2.55,"#f0d7ad",side*8.34,3.35,z);
            box(.16,1.25,1.25,"#8cb8c3",side*8.34,4.55,z-1.7);
            box(.16,1.25,1.25,"#8cb8c3",side*8.34,4.55,z+1.7);
            box(.9,.42,5.9,shopPalette[i%shopPalette.length],side*8.05,3.65,z);
            for(let k=0;k<5;k++)box(.95,.09,.1,"#f2d7a6",side*8.02,3.42-k*.2,z-2.2+k*.0);
            const board=label(["BAZAAR","KIRANA STORE","LOCAL MARKET","TOWN BASKET"][i%4],"#175c3b");board.position.set(side*8.35,4.35,z);scene.add(board);
            // Balcony shade, roof parapet and wall lamps give each frontage depth.
            box(.25,.28,6.5,"#a66b48",side*8.3,h-.1,z);
            const lamp=new THREE.PointLight("#ffd69a",.22,8);lamp.position.set(side*8.1,3.2,z+2.5);scene.add(lamp);
          }
          if(i%2===0){
            const tree=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,8),mat("#795039"));trunk.position.y=1;tree.add(trunk);
            const crown=new THREE.Mesh(new THREE.SphereGeometry(1.25,12,10),mat("#4d8952"));crown.position.y=2.7;crown.castShadow=true;tree.add(crown);tree.position.set(i%4===0?-19:19,0,z);scene.add(tree);
          }
        }
        // Add real mapped Kherli building footprints from the existing OSM geometry API.
        try{
          const response=await fetch("/api/kherli-map",{cache:"force-cache"});
          if(response.ok){
            const data=await response.json();
            const centerLon=77.0338,centerLat=27.2065,scale=.035;
            let extrudedCount=0;
            for(const feature of (data.features||[]).filter((f:any)=>f.properties?.kind==="building").slice(0,2600)){
              const polygons=feature.geometry?.type==="MultiPolygon"
                ? feature.geometry.coordinates
                : [feature.geometry?.coordinates];
              const height=Math.max(2.8,Math.min(16,Number(feature.properties?.height)||4.2));
              for(const polygon of (polygons||[])){
                const ring=polygon?.[0];if(!ring||ring.length<4)continue;
                const pts=ring.map((p:number[])=>[(p[0]-centerLon)*111320*Math.cos(centerLat*Math.PI/180)*scale,-(p[1]-centerLat)*111320*scale]);
                const shape=new THREE.Shape();shape.moveTo(pts[0][0],pts[0][1]);for(let j=1;j<pts.length;j++)shape.lineTo(pts[j][0],pts[j][1]);shape.closePath();
                // Interior rings are courtyards/voids in OSM multipolygons.
                for(const hole of (polygon||[]).slice(1)){
                  if(!Array.isArray(hole)||hole.length<4)continue;
                  const path=new THREE.Path();const hp=hole.map((p:number[])=>[(p[0]-centerLon)*111320*Math.cos(centerLat*Math.PI/180)*scale,-(p[1]-centerLat)*111320*scale]);
                  path.moveTo(hp[0][0],hp[0][1]);for(let j=1;j<hp.length;j++)path.lineTo(hp[j][0],hp[j][1]);path.closePath();shape.holes.push(path);
                }
                const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});
                geometry.rotateX(-Math.PI/2);
                const mesh=new THREE.Mesh(geometry,mat("#c9a77f"));mesh.position.y=0;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);extrudedCount++;
              }
            }
            if(extrudedCount>0)setStatus(`Kherli mapped buildings loaded · ${extrudedCount} 3D footprints`);
            else setStatus("Aerial map ready · OSM has no building footprints in this area yet");
          }
        }catch(e){console.warn("Mapped building footprints unavailable",e);}
        // Street life: market stalls, hanging lights, signboards, carts and parked scooters.
        // These props are placed clear of the walking lane and keep the bazaar readable on mobile.
        const metal=mat("#42494a"),wood=mat("#8b5834"),cloth=mat("#e7a34d");
        for(let i=0;i<18;i++){
          const z=-94+i*11;
          for(const side of [-1,1]){
            const x=side*10.1;
            // Small produce/tea counter on alternating shop fronts.
            if((i+(side===1?1:0))%3===0){
              box(1.5,.95,2.2,wood,x,.62,z);
              box(1.65,.12,2.35,"#d8b47b",x,1.15,z);
              for(let n=0;n<5;n++){
                const fruit=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),mat(["#d94d35","#e8b83e","#5b9b4d"][n%3]));
                fruit.position.set(x-.48+(n%3)*.42,1.34,z-.55+Math.floor(n/3)*.7);scene.add(fruit);
              }
              const canopy=box(2.25,.12,2.8,cloth,x,2.45,z);canopy.rotation.z=side*.08;
              for(let n=0;n<4;n++)box(.12,.8,.12,metal,x-side*.88+n*.58,1.95,z);
            }
            // Warm hanging street lanterns.
            if(i%2===0){
              box(.12,3.8,.12,metal,side*9.1,1.9,z+3.5);
              box(.85,.1,.1,metal,side*8.75,3.65,z+3.5);
              const glow=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshStandardMaterial({color:"#ffce75",emissive:"#ff9b32",emissiveIntensity:1.1}));
              glow.position.set(side*8.35,3.45,z+3.5);scene.add(glow);
            }
          }
          // A few parked scooters add scale and everyday Indian street character.
          if(i%4===1){
            const scooter=new THREE.Group();
            const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.85,4,8),mat("#277c65"));body.rotation.z=Math.PI/2;body.position.y=.75;scooter.add(body);
            for(const wx of [-.55,.55]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.25,.07,8,16),metal);wheel.rotation.y=Math.PI/2;wheel.position.set(wx,.35,0);scooter.add(wheel);}
            scooter.position.set(i%8===1?-9.5:9.5,0,z);scooter.rotation.y=i%8===1?Math.PI/2:-Math.PI/2;scene.add(scooter);
          }
        }
        // Registered shops are highlighted with a branded sign and clickable entrance.
        const liveShops=shops.slice(0,24);
        liveShops.forEach((shop,i)=>{
          const side=i%2===0?-1:1,z=24-Math.floor(i/2)*13.5,x=side*8.28;
          const sign=label(shop.name,shopPalette[i%shopPalette.length]);sign.position.set(x,5.2,z);scene.add(sign);
          box(.35,.5,5.8,shopPalette[i%shopPalette.length],side*8.05,3.85,z);
          // Branded entrance frame, lit threshold and a visible doorway make the live shop easy to spot.
          box(.18,3.45,.18,"#f4d8a6",side*7.98,1.72,z-1.28);
          box(.18,3.45,.18,"#f4d8a6",side*7.98,1.72,z+1.28);
          box(.2,.18,2.75,"#f4d8a6",side*7.98,3.42,z);
          box(.8,.12,2.7,"#e8b45b",side*7.72,.12,z);
          const hit=new THREE.Mesh(new THREE.BoxGeometry(1.8,5.8,6.3),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));hit.position.set(side*8.2,2.9,z);hit.userData.shop=shop;scene.add(hit);shopHits.push(hit);
        });
        // Detailed stylised human avatar with head, face, hair, torso, arms, hands and feet.
        player=new THREE.Group();const skin=mat("#b97851"),shirt=mat("#e87935"),pants=mat("#263f59"),shoe=mat("#24282a"),hair=mat("#30251f"),white=mat("#fff1d8"),eye=mat("#201914");
        const capsule=(r:number,len:number,material:any,x:number,y:number,z:number)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,10),material);m.position.set(x,y,z);m.castShadow=true;player.add(m);return m;};
        capsule(.43,.72,shirt,0,1.65,0);
        const neck=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.28,12),skin);neck.position.y=2.22;player.add(neck);
        const face=new THREE.Mesh(new THREE.SphereGeometry(.39,24,20),skin);face.scale.set(.92,1.12,.88);face.position.set(0,2.62,0);face.castShadow=true;player.add(face);
        const fringe=new THREE.Mesh(new THREE.SphereGeometry(.405,24,12,0,Math.PI*2,0,Math.PI*.48),hair);fringe.position.set(0,2.78,-.01);fringe.castShadow=true;player.add(fringe);
        [-.145,.145].forEach(x=>{const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),white);eyeWhite.position.set(x,2.65,.326);player.add(eyeWhite);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),eye);pupil.position.set(x,2.65,.39);player.add(pupil);});
        const smile=new THREE.Mesh(new THREE.TorusGeometry(.09,.018,6,14,Math.PI),mat("#63372c"));smile.position.set(0,2.48,.345);smile.rotation.z=Math.PI;player.add(smile);
        const arms:any[]=[];
        [-1,1].forEach(side=>{const arm=capsule(.14,.62,shirt,side*.53,1.66,0);arm.rotation.z=side*.18;arms.push(arm);const hand=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),skin);hand.position.set(side*.56,1.22,.02);player.add(hand);});
        const legs:any[]=[];[-.23,.23].forEach(x=>{const leg=capsule(.17,.62,pants,x,.62,0);legs.push(leg);const foot=new THREE.Mesh(new THREE.BoxGeometry(.32,.18,.52),shoe);foot.position.set(x,.16,.12);foot.castShadow=true;player.add(foot);});
        player.position.set(0,0,17);scene.add(player);
        camera.position.set(0,7.5,31);camera.lookAt(0,2,12);
        const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
        renderer.domElement.addEventListener("pointerdown",(ev:PointerEvent)=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=(ev.clientX-rect.left)/rect.width*2-1;pointer.y=-(ev.clientY-rect.top)/rect.height*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(shopHits)[0];if(hit?.object.userData.shop)onEnterShop(hit.object.userData.shop);});
        const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);if(k==="e"&&nearbyRef.current)onEnterShop(nearbyRef.current);if(k==="escape")onExit();};
        const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
        const resize=()=>{if(!host.current)return;camera.aspect=host.current.clientWidth/host.current.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.current.clientWidth,host.current.clientHeight);};
        window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("resize",resize);
        const clock=new THREE.Clock();
        const loop=()=>{if(!alive)return;animation=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);let dx=0,dz=0;
          if(keys.has("w")||keys.has("arrowup"))dz-=1;if(keys.has("s")||keys.has("arrowdown"))dz+=1;if(keys.has("a")||keys.has("arrowleft"))dx-=1;if(keys.has("d")||keys.has("arrowright"))dx+=1;
          const moving=!!(dx||dz),speed=keys.has("shift")?11:6;const len=Math.hypot(dx,dz)||1;
          player.position.x=THREE.MathUtils.clamp(player.position.x+dx/len*speed*dt,-6.3,6.3);player.position.z=THREE.MathUtils.clamp(player.position.z+dz/len*speed*dt,-105,105);
          if(moving){player.rotation.y=Math.atan2(dx,dz);const swing=Math.sin(clock.elapsedTime*10)*.48;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.7;arms[1].rotation.x=swing*.7;}else{legs.forEach((l:any)=>l.rotation.x=0);arms.forEach((a:any)=>a.rotation.x=0);}
          camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+7.2,player.position.z+14),.08);camera.lookAt(player.position.x,2,player.position.z-6);
          let nearest:WorldShop|null=null,best=Infinity;for(const hit of shopHits){const s=hit.userData.shop as WorldShop;const d=Math.hypot(player.position.x-hit.position.x,player.position.z-hit.position.z);if(d<best){best=d;nearest=s;}}
          const found=best<10?nearest:null;if((nearbyRef.current?.id||null)!==(found?.id||null)){nearbyRef.current=found;setNearby(found);}
          renderer.render(scene,camera);
        };
        setStatus("Walk the bazaar · Tap a shop or press E to enter");loop();
        cleanup=()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("resize",resize);cancelAnimationFrame(animation);renderer.dispose();renderer.domElement.remove();};
      }catch(e){console.error(e);if(alive)setStatus("3D world load nahi hua. Internet connection check karein.");}
    };
    start();
    return()=>{alive=false;cleanup();cancelAnimationFrame(animation);};
  },[shops,onEnterShop,onExit]);

  const press=(key:string)=>window.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true}));
  const release=(key:string)=>window.dispatchEvent(new KeyboardEvent("keyup",{key,bubbles:true}));
  return <section className="vk-3d-world"><div className="vk-3d-canvas" ref={host}/>
    <header className="vk-3d-head"><div><b>🧺 Town Basket · Kherli Anime Bazaar</b><small>{status}</small></div><button onClick={onExit}>✕ Exit</button></header>
    <div className="vk-3d-hud"><span>▲▼ Walk · ◀▶ Turn · Tap shop to enter · Anime aerial map: Esri</span>{nearby&&<button onClick={()=>onEnterShop(nearby)}>ENTER {nearby.name}</button>}</div>
    <div className="vk-3d-pad"><button onTouchStart={()=>press("w")} onTouchEnd={()=>release("w")} onTouchCancel={()=>release("w")} onMouseDown={()=>press("w")} onMouseUp={()=>release("w")}>▲</button><div><button onTouchStart={()=>press("a")} onTouchEnd={()=>release("a")} onTouchCancel={()=>release("a")} onMouseDown={()=>press("a")} onMouseUp={()=>release("a")}>◀</button><button onTouchStart={()=>press("s")} onTouchEnd={()=>release("s")} onTouchCancel={()=>release("s")} onMouseDown={()=>press("s")} onMouseUp={()=>release("s")}>▼</button><button onTouchStart={()=>press("d")} onTouchEnd={()=>release("d")} onTouchCancel={()=>release("d")} onMouseDown={()=>press("d")} onMouseUp={()=>release("d")}>▶</button></div></div>
    {help&&<div className="vk-3d-help"><b>Welcome to Kherli Bazaar</b><p>Explore the market street. Walk near a green shop sign, then tap the shop or press E to browse its real Town Basket products.</p><button onClick={()=>setHelp(false)}>Start exploring</button></div>}
  </section>;
}
