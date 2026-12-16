import * as T from 'three';
import {Batch} from './src/world/batch.js';
// Extend selected real rooftops rather than dropping unrelated cubes onto streets.
const stone={color:0xe6dcc2,kind:'stone'},glass={color:0x355979,kind:'glass'},metal={color:0x647d95,kind:'iron'},gold={color:0xd9b65b,kind:'zinc'},dark={color:0x203b57,kind:'iron'};
export function landmarks(ctx){
 const all=ctx.shapes.filter(s=>s.tag==='building'&&s.roof&&s.w>12&&s.d>12&&s.h>15&&s.y+s.h*.5>25);
 const candidates=all.filter(s=>Math.abs(s.x)<420&&s.z>-600&&s.z<250&&s.y+s.h*.5<420);
 function pick(tx,tz,avoid){
   const ranked=candidates.filter(s=>!avoid||Math.hypot(s.x-avoid.x,s.z-avoid.z)>120).sort((a,b)=>score(a)-score(b));
   function score(s){return Math.hypot(s.x-tx,s.z-tz)+Math.abs(s.y+s.h*.5-155)*.3-Math.min(s.w,s.d)*.5;}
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
   const h=i?50:34;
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
     const r=Math.max(5,w*.38),cy=h+12+r;
     b.sphere(0,cy,0,r,r,r,gold,32,20);
     for(const lat of [-.55,0,.55]){
       const pts=[];for(let k=0;k<=48;k++){const a=k*Math.PI/24;pts.push([Math.cos(a)*r*Math.sqrt(1-lat*lat)*1.015,cy+lat*r,Math.sin(a)*r*Math.sqrt(1-lat*lat)*1.015]);}b.line(pts,.16,dark,5);
     }
     for(let j=0;j<4;j++){const pts=[];for(let k=0;k<=48;k++){const a=k*Math.PI/24;pts.push([Math.cos(a)*r*1.015*Math.cos(j*Math.PI/4),cy+Math.sin(a)*r*1.015,Math.cos(a)*r*1.015*Math.sin(j*Math.PI/4)]);}b.line(pts,.12,dark,5);}
   }else{
     b.box(0,h+20,0,w*.31,18,w*.31,glass);
     b.rod([0,h+29,0],[0,h+52,0],.85,metal,8);
     b.sphere(0,h+52,0,1,1,1,{color:0xdff4ff,kind:'light',glow:1.2},8,6);
   }
   b.pop();b.build(ctx,{name:i?'LexCorp-inspired steel crown':'Daily Planet-inspired globe crown',shadow:false});
   result.push({name:i?'LexCorp':'Daily Planet',x:s.x,y:y+h+12,z:s.z});
 }
 return result;
}
