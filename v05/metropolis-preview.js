import * as T from 'three';
import sundown from './art/sundown.webp?url';
import east from './art/east.webp?url';
import flight from './art/flight.webp?url';
import {makeRenderer,makeStage} from './src/render/index.js';
import {createQuality} from './src/quality.js';
import {landmarks} from './metropolis-landmarks.js';
const $=s=>document.querySelector(s), canvas=$('#view'), status=$('#status');
const state=window.__flight={ready:false,error:null,frames:0,mode:0,position:[],yaw:0,pitch:0,meshes:0};
const origin=new T.Vector3(180,540,650), pos=origin.clone(), dir=new T.Vector3();
const input={x:0,y:0}, keys=new Set();
let yaw=-0.20,pitch=-.33,mode=0,velocity=0,ctx,last=0,inspection=false;
// CI-only fixed camera for a repeatable comparison of the two banks.
if(new URLSearchParams(location.search).has('visualTest'))window.__inspectRiver=()=>{
 pos.set(-1250,190,-400);yaw=Math.PI*.5;pitch=-.13;velocity=0;mode=0;inspection=true;state.view='River comparison';
};
function reset(){inspection=false;pos.copy(origin);yaw=-.20;pitch=-.33;velocity=0;mode=0;}
$('#reset').onclick=reset;$('#mode').onclick=()=>{inspection=false;mode=(mode+1)%3;};
$('#planet').onclick=()=>{
 const tower=state.landmarks?.find(p=>p.name==='Daily Planet');if(!tower)return;
 const reach=Math.max(90,tower.globeRadius*5.2);
 pos.set(tower.x+reach*.46,Math.min(645,tower.y+reach*.22),tower.z-reach);
 const d=new T.Vector3(tower.x,tower.y-tower.globeRadius*.7,tower.z).sub(pos).normalize();
 yaw=Math.atan2(d.x,-d.z);pitch=Math.asin(d.y);velocity=0;mode=0;inspection=true;state.view='Daily Planet';
};
$('#luthor').onclick=()=>{
 const tower=state.landmarks?.find(p=>p.name==='Luthor Corp');if(!tower)return;inspection=true;state.view='Luthor Corp';
 pos.set(tower.x+270,330,tower.z-480);
 const d=new T.Vector3(tower.x,tower.y,tower.z).sub(pos).normalize();
 yaw=Math.atan2(d.x,-d.z);pitch=Math.asin(d.y);velocity=0;mode=0;
};
const pad=$('#stick'),knob=$('#knob');let finger=null;
function move(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.32),y=(e.clientY-r.top-r.height/2)/(r.height*.32),l=Math.max(1,Math.hypot(x,y));input.x=x/l;input.y=y/l;knob.style.transform='translate('+input.x*36+'px,'+input.y*36+'px)';}
pad.addEventListener('pointerdown',e=>{if(finger!==null)return;finger=e.pointerId;pad.setPointerCapture(finger);move(e);});
pad.addEventListener('pointermove',e=>{if(e.pointerId===finger)move(e);});
function neutral(e){if(e.pointerId!==finger)return;finger=null;input.x=input.y=0;knob.style.transform='';}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,neutral);
addEventListener('keydown',e=>{keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='Space'&&!e.repeat){e.preventDefault();mode=(mode+1)%3;}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
function resize(){const factor=Math.min(1,Math.sqrt((matchMedia('(pointer:coarse)').matches?850000:2100000)/(innerWidth*innerHeight)));ctx.resize(innerWidth*factor,innerHeight*factor);if(ctx.look){for(const [k,v] of Object.entries({plates:0,ghost:0,screen:.025,hatch:.10,ink:1.15,layers:0}))ctx.look.set(k,v);}}
function render(now){try{
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 let x=input.x+(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 let y=input.y+(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
 const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;
 yaw+=x*1.1*dt;pitch=T.MathUtils.clamp(pitch+y*.85*dt,-1.15,1.15);
 if(Math.abs(x)+Math.abs(y)>.05)inspection=false;
 velocity=T.MathUtils.lerp(velocity,inspection?0:[18,55,125][mode],1-Math.exp(-dt*2));
 dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 pos.addScaledVector(dir,velocity*dt);pos.y=T.MathUtils.clamp(pos.y,15,650);pos.x=T.MathUtils.clamp(pos.x,-2000,2000);pos.z=T.MathUtils.clamp(pos.z,-1700,1800);
 ctx.camera.position.copy(pos);ctx.camera.lookAt(pos.clone().add(dir));ctx.camera.fov=T.MathUtils.lerp(ctx.camera.fov,[55,65,76][mode],1-Math.exp(-dt*3));ctx.camera.updateProjectionMatrix();
 ctx.render(now/1000,dt,pos);
 state.frames++;state.mode=mode;state.position=pos.toArray();state.yaw=yaw;state.pitch=pitch;state.input=[input.x,input.y];state.drawCalls=ctx.renderer.info.render.calls;state.triangles=ctx.renderer.info.render.triangles;
 $('#speed').textContent=['CROISIÈRE','MACH 1 · ÉCHELLE TEST','MACH 3 · ÉCHELLE TEST'][mode];$('#alt').textContent='Altitude '+Math.round(pos.y)+' m';
 requestAnimationFrame(render);
 }catch(e){fail(e);}}
function fail(e){state.error=String(e?.stack||e);status.textContent='Erreur : '+String(e?.message||e);$('#loading').hidden=false;console.error(e);}
async function texture(url){const response=await fetch(url);if(!response.ok)throw Error('Peinture inaccessible '+url);const image=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'});const tex=new T.Texture(image);tex.flipY=false;tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;return tex;}
async function boot(){try{
 // Sunset City is the procedural city, independent of the NYC data tiles.
 try{localStorage.setItem('swing-map','sunset');}catch{}
 const {city}=await import('./src/world.js');
 const [sky,eastMap,flightMap]=await Promise.all([texture(sundown),texture(east),texture(flight)]);
 const renderer=makeRenderer(canvas);const quality=createQuality({tier:'low',mode:'low'});
 ctx=makeStage(renderer,{sky,art:{east:eastMap,flight:flightMap},low:true,quality});
 ctx.u.sun.value.set(-.46,.79,.41).normalize();
 const heroStyle=()=>{for(const [k,v] of Object.entries({screen:.025,hatch:.10,ink:1.15,plates:0,ghost:0,group:0,rim:.08,glass:.82,rooms:.04,layers:0,glow:.15,flourish:0}))ctx.look.set(k,v);};
 heroStyle();quality.on(heroStyle);
 resize();ctx.camera.position.copy(origin);ctx.camera.lookAt(50,90,-70);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Contexte WebGL perdu');});
 await city(ctx,async n=>{status.textContent='Construction de la ville : '+Math.round(n*100)+' %';await new Promise(r=>setTimeout(r,0));});
 state.landmarks=landmarks(ctx);state.style='Metropolis unified daylight + monumental landmarks';
 ctx.scene.traverse(o=>{if(o.isMesh)state.meshes++;});state.shapes=ctx.shapes.length;
 addEventListener('resize',resize);last=performance.now();render(last);
 if(state.error)return;state.ready=true;$('#loading').hidden=true;
 }catch(e){fail(e);}}
boot();