import * as T from 'three';
import {Batch} from './src/world/batch.js';
// Extend selected real rooftops rather than dropping unrelated cubes onto streets.
const stone={color:0xe6dcc2,kind:'stone'},glass={color:0x355979,kind:'glass'},metal={color:0x647d95,kind:'iron'},gold={color:0xd9b65b,kind:'zinc'},dark={color:0x203b57,kind:'iron'};
// Architectural lettering made from real geometry so it follows perspective.
const alphabet={
 D:[[0,0,0,1],[0,1,.65,1],[.65,1,1,.72],[1,.72,1,.28],[1,.28,.65,0],[.65,0,0,0]],
 A:[[0,0,.5,1],[.5,1,1,0],[.22,.44,.78,.44]],
 I:[[.15,1,.85,1],[.5,1,.5,0],[.15,0,.85,0]],
 Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]],
 N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],
 E:[[1,1,0,1],[0,1,0,0],[0,0,1,0],[0,.5,.8,.5]],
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
// A custom Art Deco crown, following the provided architectural reference.
function dailyCrown(b,w){
 const brass={color:0xc9a64a,kind:'light',glow:.48};
 const bronze={color:0x80622c,kind:'light',glow:.22};
 const limestone={color:0xe9dfca,kind:'stone'};
 const jade={color:0x30867c,kind:'light',glow:.34};
 const ocean={color:0x4b9385,kind:'light',glow:.32};
 const land={color:0xc7ab61,kind:'light',glow:.42};
 const h=Math.max(32,w*1.35),r=Math.max(12,w*.61),cy=h+8+r;
 // The upper floors step inward; the old skyscraper remains the foundation.
 b.box(0,2,0,w,4,w,limestone);
 for(const [a,z,scale] of [[4,h*.44,.94],[h*.44,h*.73,.76],[h*.73,h*.88,.55]]){
   b.box(0,(a+z)*.5,0,w*scale,z-a,w*scale,limestone);
   b.box(0,z,0,w*(scale+.04),1,w*(scale+.04),brass);
   for(let j=0;j<4;j++){
     b.push(0,0,0,j*Math.PI*.5);
     for(const k of [-.40,-.24,.24,.40])b.box(k*w*scale,(a+z)*.5,w*scale*.505,w*.034,z-a+.2,.30,brass);
     for(const k of [-.31,-.15,.15,.31])b.box(k*w*scale,(a+z)*.5,w*scale*.503,w*.068,(z-a)*.84,.12,dark);
     b.pop();
   }
 }
 // Green central window, radiating bronze ornament and curved pediment.
 for(let j=0;j<4;j++){
   b.push(0,0,0,j*Math.PI*.5);
   const z=w*.479,base=h*.30,ar=Math.min(w*.37,h*.29);
   b.box(0,h*.36,z,w*.18,h*.61,.34,jade);
   for(const x of [-.06,.06])b.box(x*w,h*.36,z+.24,w*.025,h*.61,.32,brass);
   const pts=[];
   for(let k=0;k<=24;k++){const a=k*Math.PI/24;pts.push([ar*Math.cos(a),base+ar*Math.sin(a),z+.34]);}
   b.line(pts,Math.max(.18,w*.018),brass,6);
   for(let k=1;k<12;k++){const a=k*Math.PI/12;b.rod([0,base,z+.33],[ar*Math.cos(a),base+ar*Math.sin(a),z+.33],Math.max(.09,w*.008),bronze,5);}
   b.pop();
 }
 b.rod([0,h*.88,0],[0,h+5,0],w*.26,brass,32,w*.13);
 b.sphere(0,h+4,0,w*.18,4,w*.18,bronze,24,12);
 b.sphere(0,cy,0,r,r,r,ocean,48,32);
 // Stylized continents: coarse geographic silhouettes projected onto globe.
 const continents=[
 [[-166,65],[-125,73],[-82,56],[-58,47],[-78,23],[-100,17],[-119,31],[-133,52]],
 [[-81,12],[-48,8],[-34,-7],[-52,-32],[-69,-56],[-77,-20]],
 [[-18,35],[14,37],[40,29],[51,9],[36,-22],[18,-35],[5,-26],[-15,4]],
 [[-10,37],[-8,60],[31,71],[70,72],[110,56],[151,60],[168,47],[131,30],[106,6],[82,24],[55,25],[31,42],[10,36]],
 [[112,-12],[151,-10],[154,-30],[131,-39],[113,-27]],
 [[-58,60],[-42,82],[-20,79],[-26,61]]
 ];
 const globe=(lon,lat)=>{const a=lon*Math.PI/180,t=lat*Math.PI/180,rr=r*1.012;return [rr*Math.cos(t)*Math.sin(a),cy+rr*Math.sin(t),rr*Math.cos(t)*Math.cos(a)];};
 function triangle(a,c,d,depth){
   if(depth===0){b.tri(globe(...a),globe(...c),globe(...d),land);return;}
   const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ac=mid(a,c),cd=mid(c,d),da=mid(d,a);
   triangle(a,ac,da,depth-1);triangle(ac,c,cd,depth-1);triangle(da,cd,d,depth-1);triangle(ac,cd,da,depth-1);
 }
 for(const poly of continents){const faces=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]);for(const [a,c,d] of faces)triangle(poly[a],poly[c],poly[d],4);}
 // Tilted orbital ring and freestanding golden letters, readable from both sides.
 const ringR=r*1.29,tilt=.25,rot=new T.Matrix4().makeRotationZ(tilt);
 b.push(new T.Matrix4().makeTranslation(0,cy,0).multiply(rot));
 const ring=[];for(let j=0;j<=96;j++){const a=j*Math.PI/48;ring.push([ringR*Math.sin(a),-r*.07,ringR*Math.cos(a)]);}
 b.line(ring,r*.025,brass,8);
 const word='DAILY PLANET',u=r*.17,letterH=r*.25,step=.165;
 for(const offset of [0,Math.PI]){
   [...word].forEach((ch,j)=>{
     const a=offset+(j-(word.length-1)/2)*step;
     b.push(ringR*Math.sin(a),0,ringR*Math.cos(a),a);
     for(const [x,y,q,t] of alphabet[ch]||[])b.rod([(x-.5)*u,y*letterH-r*.06,.15],[(q-.5)*u,t*letterH-r*.06,.15],r*.013,brass,6);
     b.pop();
   });
 }
 b.pop();
 return {center:cy,top:cy+r,radius:r,height:h};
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
 // Select the highest unobstructed, sufficiently broad existing rooftop in the central skyline.
 const roofPool=all.filter(s=>Math.abs(s.x)<750&&s.z>-1100&&s.z<250&&Math.min(s.w,s.d)>=18&&s.y+s.h*.5<600)
   .sort((a,b)=>(b.y+b.h*.5)-(a.y+a.h*.5));
 const planet=roofPool.find(s=>{
   const top=s.y+s.h*.5,rad=Math.min(s.w,s.d)*.34;
   return !ctx.shapes.some(q=>q!==s&&q.y+q.h*.5>top+1&&Math.abs(q.x-s.x)<q.w*.5+rad&&Math.abs(q.z-s.z)<q.d*.5+rad);
 })||pick(-115,-90,null);
 const selected=[planet];selected.push(pick(170,-240,selected[0]));
 const result=[];
 for(let i=0;i<2;i++){
   const s=selected[i];if(!s)continue;
   const y=s.y+s.h*.5,w=Math.min(s.w,s.d)*.74,b=new Batch();
   b.push(s.x,y,s.z,s.yaw||0);
   if(i===0){
     const crown=dailyCrown(b,w);
     b.pop();b.build(ctx,{name:'DAILY PLANET — Art Deco globe tower',shadow:false});
     result.push({name:'Daily Planet',x:s.x,y:y+crown.center,z:s.z,top:y+crown.top,roofHeight:y,roofRank:roofPool.indexOf(s)+1,roofCandidates:roofPool.length,globeRadius:crown.radius});
     continue;
   }
   const h=86;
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
   {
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
   result.push({name:'Luthor Corp',x:s.x,y:y+h+18,z:s.z,top:y+h+82,roofHeight:y});
 }
 return result;
}
