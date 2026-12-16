import * as T from 'three';
import {Batch} from './src/world/batch.js';
// Extend selected real rooftops rather than dropping unrelated cubes onto streets.
const stone={color:0xe6dcc2,kind:'stone'},glass={color:0x355979,kind:'glass'},metal={color:0x647d95,kind:'iron'},gold={color:0xd9b65b,kind:'zinc'},dark={color:0x203b57,kind:'iron'};
// Architectural lettering made from real geometry so it follows perspective.
const alphabet={
 L:[[0,1,0,0],[0,0,1,0]], U:[[0,1,0,.15],[0,.15,.15,0],[.15,0,.85,0],[.85,0,1,.15],[1,.15,1,1]],
 T:[[0,1,1,1],[.5,1,.5,0]], H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],
 O:[[.15,0,.85,0],[.85,0,1,.15],[1,.15,1,.85],[1,.85,.85,1],[.85,1,.15,1],[.15,1,0,.85],[0,.85,0,.15],[0,.15,.15,0]],
 R:[[0,0,0,1],[0,1,.85,1],[.85,1,1,.85],[1,.85,1,.62],[1,.62,.85,.5],[.85,.5,0,.5],[.52,.5,1,0]],
 C:[[1,1,.15,1],[.15,1,0,.85],[0,.85,0,.15],[0,.15,.15,0],[.15,0,1,0]],
 P:[[0,0,0,1],[0,1,.85,1],[.85,1,1,.85],[1,.85,1,.62],[1,.62,.85,.5],[.85,.5,0,.5]]
};
function lettering(b,word,width,cy,z){
 const unit=width/(word.length*1.35-.35),height=unit*1.35;
 const start=-width*.5,style={color:0xf2f9ff,kind:'light',glow:1};
 [...word].forEach((ch,i)=>{
  const left=start+i*unit*1.35;
  for(const [x,y,a,c] of alphabet[ch]||[])b.rod([left+x*unit,cy+(y-.5)*height,z],[left+a*unit,cy+(c-.5)*height,z],unit*.075,style,5);
 });
}
export function landmarks(ctx){
 const all=ctx.shapes.filter(s=>s.tag==='building'&&s.roof&&s.w>12&&s.d>12&&s.h>15&&s.y+s.h*.5>25);
 const candidates=all.filter(s=>Math.abs(s.x)<420&&s.z>-600&&s.z<250&&s.y+s.h*.5<420);
 function pick(tx,tz,avoid){
   const ranked=candidates.filter(s=>!avoid||Math.hypot(s.x-avoid.x,s.z-avoid.z)>120).sort((a,b)=>score(a)-score(b));
   function score(s){return Math.hypot(s.x-tx,s.z-tz)*.55-(s.y+s.h*.5)*2.1-Math.min(s.w,s.d)*1.8;}
   for(const s of ranked.slice(0,200)){
     const top=s.y+s.h*.5,r=Math.min(s.w,s.d)*.25;
     if(!ctx.shapes.some(q=>q!==s&&q.y+q.h*.5>top+1&&Math.abs(q.x-s.x)<q.w*.5+r&&Math.abs(q.z-s.z)<q.d*.5+r))return s;
   }
   return null;
 }
 const selected=[pick(-115,-90,null)];selected.push(pick(170,-240,selected[0]));
 const result=[];
 for(let i=0;i<2;i++){
   const s=selected[i];if(!s)continue;
   const y=s.y+s.h*.5,w=Math.min(s.w,s.d)*.74,b=new Batch();
   b.push(s.x,y,s.z,s.yaw||0);
   const h=i?86:68;
   b.box(0,1.6,0,w,3.2,w,stone);
   b.box(0,h*.5+3,0,w*.7,h,w*.7,i?glass:stone);
   for(let j=0;j<4;j++){
     b.push(0,0,0,j*Math.PI*.5);
     for(const a of [-.26,0,.26])b.box(a*w,h*.5+3,w*.36,w*.048,h,.32,i?metal:gold);
     for(let k=5;k<h;k+=5)b.box(0,k+3,w*.36,w*.67,.32,.38,dark);
     b.pop();
   }
   b.box(0,h+4,0,w*.82,2,w*.82,stone);
   b.box(0,h+8,0,w*.53,6,w*.53,metal);
   if(i===0){
     const r=Math.max(8,w*.46),cy=h+12+r;
     b.sphere(0,cy,0,r,r,r,gold,32,20);
     for(const lat of [-.55,0,.55]){
       const pts=[];for(let k=0;k<=48;k++){const a=k*Math.PI/24;pts.push([Math.cos(a)*r*Math.sqrt(1-lat*lat)*1.015,cy+lat*r,Math.sin(a)*r*Math.sqrt(1-lat*lat)*1.015]);}b.line(pts,.16,dark,5);
     }
     for(let j=0;j<4;j++){const pts=[];for(let k=0;k<=48;k++){const a=k*Math.PI/24;pts.push([Math.cos(a)*r*1.015*Math.cos(j*Math.PI/4),cy+Math.sin(a)*r*1.015,Math.cos(a)*r*1.015*Math.sin(j*Math.PI/4)]);}b.line(pts,.12,dark,5);}
   }else{
     // Distinct corporate crown: dark steel, vertical silver fins, signage on all four elevations.
     const steel={color:0x263e50,kind:'iron'},silver={color:0xa4b8c5,kind:'zinc'},emerald={color:0x266b59,kind:'glass'};
     b.box(0,h+17,0,w*.96,17,w*.96,steel);
     b.box(0,h+26,0,w*.86,2,w*.86,silver);
     b.box(0,h+39,0,w*.65,24,w*.65,glass);
     b.box(0,h+53,0,w*.48,5,w*.48,steel);
     for(let j=0;j<4;j++){
       b.push(0,0,0,j*Math.PI*.5);
       b.box(0,h+18,0.485*w,w*.93,Math.max(3.2,w*.14),.28,steel);
       lettering(b,'LUTHOR CORP',w*.83,h+18,.485*w+.22);
       for(const a of [-.27,-.13,0,.13,.27])b.box(a*w,h+39,w*.33,w*.024,24,.46,silver);
       b.box(0,h+53,w*.244,w*.38,.7,.25,emerald);
       b.pop();
     }
     b.rod([0,h+55,0],[0,h+82,0],.7,silver,8,.35);
     b.sphere(0,h+82,0,.85,.85,.85,{color:0xe9f8ff,kind:'light',glow:1.2},8,6);
   }
   b.pop();b.build(ctx,{name:i?'LUTHOR CORP — steel corporate tower':'Daily Planet-inspired globe crown',shadow:false});
   result.push({name:i?'Luthor Corp':'Daily Planet',x:s.x,y:y+h+(i?18:12),z:s.z,top:y+h+(i?82:12+Math.max(8,w*.46)*2)});
 }
 return result;
}
