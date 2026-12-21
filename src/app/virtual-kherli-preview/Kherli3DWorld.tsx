"use client";

import { useEffect, useRef, useState } from "react";

type WorldShop = { id:string; name:string; category:string; description:string; address:string; position:[number,number] | null; emoji:string; logo_url?:string; cover_url?:string };
type Props = { shops:WorldShop[]; onEnterShop:(shop:WorldShop)=>void; onExit:()=>void };

export default function Kherli3DWorld({shops,onEnterShop,onExit}:Props) {
  const host = useRef<HTMLDivElement|null>(null);
  const [status,setStatus] = useState("3D world loading…");
  const [nearby,setNearby] = useState<WorldShop|null>(null);
  const [help,setHelp] = useState(true);
  const nearbyRef = useRef<WorldShop|null>(null);

  useEffect(()=>{
    let alive=true, frame=0;
    let renderer:any, scene:any, camera:any, player:any, animation=0;
    const keys=new Set<string>();
    const shopMeshes:any[]=[];
    const load = new Function("url","return import(url)") as (url:string)=>Promise<any>;
    const makeLabel=(THREE:any,text:string,bg="#176b43")=>{
      const canvas=document.createElement("canvas"); canvas.width=512; canvas.height=128;
      const ctx=canvas.getContext("2d")!;
      ctx.fillStyle=bg; ctx.fillRect(0,0,512,128);
      ctx.strokeStyle="#ffe9bd"; ctx.lineWidth=8; ctx.strokeRect(5,5,502,118);
      ctx.fillStyle="#fff"; ctx.font="bold 34px Arial"; ctx.textAlign="center";
      const words=text.length>25?text.slice(0,24)+"…":text; ctx.fillText(words,256,78);
      const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
      const material=new THREE.SpriteMaterial({map:texture,transparent:true});
      const sprite=new THREE.Sprite(material); sprite.scale.set(6.2,1.55,1); return sprite;
    };
    const start=async()=>{
      try {
        const THREE=await load("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js");
        if(!alive||!host.current)return;
        scene=new THREE.Scene(); scene.background=new THREE.Color("#9bd3ec"); scene.fog=new THREE.Fog("#c8d9ce",38,125);
        camera=new THREE.PerspectiveCamera(92,host.current.clientWidth/host.current.clientHeight,.1,220);
        renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(host.current.clientWidth,host.current.clientHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
        host.current.appendChild(renderer.domElement);
        scene.add(new THREE.HemisphereLight("#e8f6ff","#8b6849",2.1));
        const sun=new THREE.DirectionalLight("#fff0cf",3.0); sun.position.set(-24,42,18); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
        const mat=(color:string,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
        const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat("#d8c49b")); ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; scene.add(ground);
        const road=new THREE.Mesh(new THREE.PlaneGeometry(12,150),mat("#6b6660")); road.rotation.x=-Math.PI/2; road.position.set(0,.015,0); road.receiveShadow=true; scene.add(road);
        const sidewalkMat=mat("#c7a77a"), lineMat=mat("#f7dfaa");
        [-6.8,6.8].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(1.2,.22,150),sidewalkMat);p.position.set(x,.1,0);p.receiveShadow=true;scene.add(p);});
        for(let z=-68;z<70;z+=12){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,5),lineMat);dash.position.set(0,.05,z);scene.add(dash);}
        const colors=["#e6bd83","#d79b70","#e8d5a8","#c78c66","#d7b88a","#e3c99d"];
        const makeBuilding=(side:number,z:number,frontage:number,depth:number,h:number,color:string)=>{
          const x=side*7.8;
          const body=new THREE.Mesh(new THREE.BoxGeometry(depth,h,frontage),mat(color)); body.position.set(x,h/2,z); body.castShadow=true;body.receiveShadow=true;scene.add(body);
          const roof=new THREE.Mesh(new THREE.BoxGeometry(depth+.25,.28,frontage+.25),mat("#985f43")); roof.position.set(x,h+.12,z);roof.castShadow=true;scene.add(roof);
          const door=new THREE.Mesh(new THREE.BoxGeometry(1.25,2.35,.12),mat("#62402d"));door.rotation.y=Math.PI/2;door.position.set(side*(7.8-depth/2-.07),h>6?1.2:1.18,z);scene.add(door);
          const awning=new THREE.Mesh(new THREE.BoxGeometry(.9,.38,frontage*.84),mat("#b74736"));awning.position.set(side*(7.8-depth/2-.48),3.1,z);scene.add(awning);
          const trim=new THREE.Mesh(new THREE.BoxGeometry(.12,h*.78,frontage*.76),mat("#f0d6a7"));trim.position.set(side*(7.8-depth/2-.01),h*.55,z);scene.add(trim);
        };
        for(let i=0;i<18;i++){
          const z=-60+i*7.1, color=colors[i%colors.length];
          makeBuilding(-1,z,7.2,5.8,5.5+(i%3)*1.1,color);
          makeBuilding(1,z+2.2,7.2,5.8,5.2+(i%4)*.7,colors[(i+2)%colors.length]);
          if(i%2===0){
            const tree=new THREE.Group(); const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.8,7),mat("#765039"));trunk.position.y=.9;tree.add(trunk);
            const crown=new THREE.Mesh(new THREE.SphereGeometry(1.15,10,8),mat("#4d8b54"));crown.position.y=2.5;crown.castShadow=true;tree.add(crown);tree.position.set(i%4===0?-20:20,0,z+2);scene.add(tree);
          }
        }
        const shopsSorted=shops.filter(s=>s.position).slice(0,24);
        shopsSorted.forEach((shop,i)=>{
          const side=i%2===0?-1:1, z=26-Math.floor(i/2)*10;
          const x=side*5.25;
          const label=makeLabel(THREE,shop.name,i%3===0?"#c85d36":"#176b43"); label.position.set(x,4.7,z);scene.add(label);
          const awning=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,5.7),mat(i%2?"#e5a04b":"#b94e39"));awning.position.set(side*4.95,3.25,z);awning.castShadow=true;scene.add(awning);
          const hit=new THREE.Mesh(new THREE.BoxGeometry(1.3,5.6,6.2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));hit.position.set(side*5.1,2.8,z);hit.userData.shop=shop;scene.add(hit);shopMeshes.push(hit);
        });
        // Player avatar: a small visible character with a third-person follow camera.
        player=new THREE.Group();
        const skin=mat("#b87950"), shirt=mat("#e87935"), pants=mat("#31536d"), dark=mat("#382d29");
        const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,4,8),shirt);torso.position.y=1.65;torso.castShadow=true;player.add(torso);
        const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),skin);head.position.y=2.55;head.castShadow=true;player.add(head);
        const hair=new THREE.Mesh(new THREE.SphereGeometry(.39,12,8,0,Math.PI*2,0,Math.PI/2),dark);hair.position.y=2.73;player.add(hair);
        [-.25,.25].forEach(x=>{const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.65,3,6),pants);leg.position.set(x,.55,0);player.add(leg);});
        const eyeMat=mat("#241d1a");[-.13,.13].forEach(x=>{const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),eyeMat);eye.position.set(x,2.57,.34);player.add(eye);});
        player.position.set(0,0,48);scene.add(player);
        camera.position.set(0,6.5,60);camera.lookAt(0,1.5,42);
        const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
        renderer.domElement.addEventListener("pointerdown",(ev:PointerEvent)=>{
          const rect=renderer.domElement.getBoundingClientRect();pointer.x=((ev.clientX-rect.left)/rect.width)*2-1;pointer.y=-((ev.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);
          const hit=raycaster.intersectObjects(shopMeshes)[0];if(hit?.object.userData.shop)onEnterShop(hit.object.userData.shop);
        });
        const onKey=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);if(k==="e"&&nearbyRef.current)onEnterShop(nearbyRef.current);if(k==="escape")onExit();};
        const onUp=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
        window.addEventListener("keydown",onKey);window.addEventListener("keyup",onUp);
        const resize=()=>{if(!host.current)return;camera.aspect=host.current.clientWidth/host.current.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.current.clientWidth,host.current.clientHeight);};
        window.addEventListener("resize",resize);
        const clock=new THREE.Clock();
        const loop=()=>{
          if(!alive)return;animation=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);
          const speed=keys.has("shift")?12:6.5;let dx=0,dz=0;
          if(keys.has("w")||keys.has("arrowup"))dz-=1;if(keys.has("s")||keys.has("arrowdown"))dz+=1;if(keys.has("a")||keys.has("arrowleft"))dx-=1;if(keys.has("d")||keys.has("arrowright"))dx+=1;
          const len=Math.hypot(dx,dz)||1;player.position.x=THREE.MathUtils.clamp(player.position.x+dx/len*speed*dt,-5.8,5.8);player.position.z=THREE.MathUtils.clamp(player.position.z+dz/len*speed*dt,-68,68);
          if(dx||dz){player.rotation.y=Math.atan2(dx,dz);torso.rotation.x=Math.sin(clock.elapsedTime*12)*.04;}
          camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+6.5,player.position.z+12),.075);camera.lookAt(player.position.x,1.5,player.position.z-5.5);
          let nearest:WorldShop|null=null, best=Infinity;
          for (const mesh of shopMeshes) {
            const candidate = mesh.userData.shop as WorldShop;
            const pos = mesh.position;
            const dist = Math.hypot(player.position.x-pos.x,player.position.z-pos.z);
            if (dist < best) { best = dist; nearest = candidate; }
          }
          const found:WorldShop|null = best < 8 ? nearest : null;
          const currentNearby = nearbyRef.current as WorldShop|null;
          if ((currentNearby ? currentNearby.id : null) !== (found ? found.id : null)) {
            nearbyRef.current = found;
            setNearby(found);
          }
          renderer.render(scene,camera);
        };
        nearbyRef.current=null;setStatus("Bazaar ready · Use arrow pad to walk · Tap a shop to open");loop();
        return ()=>{window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onUp);window.removeEventListener("resize",resize);cancelAnimationFrame(animation);renderer.dispose();renderer.domElement.remove();};
      } catch(e){if(alive)setStatus("3D engine load nahi hua. Internet connection check karein.");console.error(e);}
    };
    let cleanup:(()=>void)|undefined;start().then(fn=>{cleanup=fn;});
    return ()=>{alive=false;cleanup?.();cancelAnimationFrame(frame);};
  },[shops,onEnterShop,onExit]);

  const press=(key:string)=>{window.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true}));};
  const release=(key:string)=>{window.dispatchEvent(new KeyboardEvent("keyup",{key,bubbles:true}));};
  return <section className="vk-3d-world"><div className="vk-3d-canvas" ref={host}/><header className="vk-3d-head"><div><b>🧺 Town Basket · Kherli 3D</b><small>{status}</small></div><button onClick={onExit}>✕ Exit 3D</button></header><div className="vk-3d-hud"><span>Use arrow buttons to walk · Tap shop to enter</span>{nearby&&<button onClick={()=>onEnterShop(nearby)}>ENTER {nearby.name} · press E</button>}</div><div className="vk-3d-pad"><button onTouchStart={()=>press("w")} onTouchEnd={()=>release("w")} onMouseDown={()=>press("w")} onMouseUp={()=>release("w")}>▲</button><div><button onTouchStart={()=>press("a")} onTouchEnd={()=>release("a")} onMouseDown={()=>press("a")} onMouseUp={()=>release("a")}>◀</button><button onTouchStart={()=>press("s")} onTouchEnd={()=>release("s")} onMouseDown={()=>press("s")} onMouseUp={()=>release("s")}>▼</button><button onTouchStart={()=>press("d")} onTouchEnd={()=>release("d")} onMouseDown={()=>press("d")} onMouseUp={()=>release("d")}>▶</button></div></div>{help&&<div className="vk-3d-help"><b>Welcome to Kherli!</b><p>Walk through the bazaar, approach a registered shop and press E, or tap a shop front to open its real Town Basket catalogue.</p><button onClick={()=>setHelp(false)}>Start exploring</button></div>}</section>;
}
