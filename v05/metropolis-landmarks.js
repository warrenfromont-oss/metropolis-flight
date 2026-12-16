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
 // Monumental gold globe sits on a broad, short architectural pedestal.
 const brass={color:0xe9bf58,kind:'light',glow:.55};
 const bronze={color:0x9c6929,kind:'light',glow:.18};
 const limestone={color:0xd9cbb0,kind:'stone'};
 const ocean={color:0xc3983f,kind:'light',glow:.32};
 const land={color:0xf2cf76,kind:'light',glow:.50};
 const h=7,r=19,cy=h+2+r;
 b.box(0,1.3,0,w,2.6,w,limestone);
 b.box(0,3.0,0,w*.91,.8,w*.91,brass);
 b.rod([0,3.4,0],[0,6.1,0],w*.37,limestone,32,w*.31);
 b.rod([0,6.1,0],[0,8.9,0],w*.31,brass,32,w*.24);
 for(let j=0;j<12;j++){
   const a=j*Math.PI/6;
   b.beam([Math.sin(a)*w*.36,3.5,Math.cos(a)*w*.36],[Math.sin(a)*w*.24,8.6,Math.cos(a)*w*.24],.8,.8,bronze);
 }
 b.sphere(0,cy,0,r,r,r,ocean,64,40);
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
 const ringR=r*1.22,tilt=.25,rot=new T.Matrix4().makeRotationZ(tilt);
 b.push(new T.Matrix4().makeTranslation(0,cy,0).multiply(rot));
 const ring=[];for(let j=0;j<=96;j++){const a=j*Math.PI/48;ring.push([ringR*Math.sin(a),-r*.07,ringR*Math.cos(a)]);}
 b.line(ring,r*.035,brass,10);
 const word='DAILY PLANET',u=r*.19,letterH=r*.28,step=.174;
 for(const offset of [0,Math.PI]){
   [...word].forEach((ch,j)=>{
     const a=offset+(j-(word.length-1)/2)*step;
     b.push(ringR*Math.sin(a),0,ringR*Math.cos(a),a);
     for(const [x,y,q,t] of alphabet[ch]||[])b.rod([(x-.5)*u,y*letterH-r*.06,.15],[(q-.5)*u,t*letterH-r*.06,.15],r*.026,brass,8);
     b.pop();
   });
 }
 b.pop();
 return {center:cy,top:cy+r,radius:r,height:h};
}

// Purpose-built Empire State-inspired Art Deco newspaper headquarters.
// Retains the exact previously assigned downtown lot, but rebuilds the
// entire structure rather than putting an ornament on a narrow tower.
export function planetParcel(p){
 const ivory=0xd4c9b2, pale=0xe0d4bc, shadow=0xa79e8c;
 const limestone={kind:'stone',color:pale};
 const trim={kind:'stone',color:0xc4b79e};
 const brass={kind:'light',color:0xd1ad55,glow:.25};
 const bronze={kind:'light',color:0x98743b,glow:.16};
 const green={kind:'glass',color:0x456f69};
 const dark={kind:'iron',color:0x344953};
 const tiers=[
  [-19.25,28,56,54,shadow],
  [28,106,54,52,ivory],
  [106,326,48,46,ivory],
  [326,383,42,40,pale],
  [383,429,35,33,pale],
  [429,468,29,27,pale]
 ];
 for(const [lo,hi,w,d,col] of tiers){
  p.mass(28-w/2,27-d/2,28+w/2,27+d/2,hi,'deco',col,{base:lo,cut:Math.min(2.4,w*.08),roof:false,accent:0xb8ab94});
 }
 p.draw(Infinity,b=>{
  b.push(28,0,27);
  // Cornices and stone piers give the tall shaft the continuous vertical
  // rhythm of an Art Deco masonry tower, not a glass office block.
  for(const [lo,hi,w,d] of tiers){
   b.box(0,hi-.8,0,w+.65,1.6,d+.65,trim);
   for(let j=0;j<4;j++){
    const span=j%2?d:w,depth=j%2?w:d;
    b.push(0,0,0,j*Math.PI*.5);
    const count=Math.max(3,Math.floor(span/6));
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*span/count;
      b.box(x,(lo+hi)/2,depth*.5+.16,.64,hi-lo-.8,.58,limestone);
    }
    if(lo>=383){
     const center=(lo+hi)*.5,face=depth*.5+.40;
     b.box(0,center,face,span*.22,(hi-lo)*.76,.42,green);
     for(const k of [-.12,.12])b.box(k*span,center,face+.3,.52,(hi-lo)*.85,.45,brass);
     const r=span*.32,base=hi-r-4;
     const arc=[];for(let i=0;i<=24;i++){const t=i*Math.PI/24;arc.push([Math.cos(t)*r,base+Math.sin(t)*r,face+.55]);}
     b.line(arc,.34,brass,6);
     for(let i=1;i<10;i++){const t=i*Math.PI/10;b.rod([0,base,face+.55],[Math.cos(t)*r,base+Math.sin(t)*r,face+.55],.15,bronze,5);}
    }
    b.pop();
   }
  }
  // Strong entrance and press headquarters signage on the broad podium.
  for(let j=0;j<4;j++){
   b.push(0,0,0,j*Math.PI*.5);
   const face=(j%2?56:54)*.5+.25;
   b.box(0,16,face,40,5,.65,dark);
   lettering(b,'DAILY PLANET',36,16,face+.42);
   for(const x of [-16,-8,8,16])b.box(x,0,face+.3,1.25,23,1.2,limestone);
   b.pop();
  }
  b.push(0,468,0);dailyCrown(b,25);b.pop();
  b.pop();
 });
 const roof=468,r=19,cy=28;
 p.solid(28,roof+4.5,27,25,9,25,{roof:false});
 p.solid(28,roof+cy,27,r*2,r*2,r*2,{tag:'daily-planet-marker',r,roof:false,camera:false,player:false,grip:false});
 p.solid(28,roof,27,56,.1,54,{tag:'daily-planet-host',roof:false,camera:false,player:false,grip:false});
}
// Whole city lot, not a rooftop attachment: full-width rounded glass masses,
// stacked shoulders, articulated metal exoskeleton and an asymmetric blade crown.
export function luthorParcel(p){
 const graphite=0x293d49, blue=0x3e6578, titanium=0x9caeb6, emerald=0x307b6b;
 const s={kind:'iron',color:graphite}, fin={kind:'zinc',color:titanium}, glass={kind:'glass',color:blue}, green={kind:'light',color:emerald,glow:.35}, edge={kind:'iron',color:0x314858};
 p.mass(0,0,56,54,24,'office',graphite,{base:-19.25,cut:4,roof:false});
 p.mass(1,1,55,53,318,'glass',blue,{base:24,round:9,roof:false});
 p.mass(3,3,53,51,428,'glass',0x375c70,{base:318,round:12,roof:false});
 p.mass(9,7,47,47,535,'glass',0x456b7a,{base:428,round:13,roof:false});
 p.draw(Infinity,b=>{
  b.push(28,0,27);
  // Broad continuous perimeter girders, rounded corners matching facade.
  function belt(y,w,d,r,thick){
   const pts=[];
   for(let q=0;q<4;q++){const cx=(q===0||q===1?1:-1)*(w/2-r),cz=(q===0||q===3?1:-1)*(d/2-r);
    for(let i=0;i<=8;i++){const a=(q*Math.PI/2+i*Math.PI/16);pts.push([cx+r*Math.sin(a),y,cz+r*Math.cos(a)]);}
   }
   pts.push(pts[0]);b.line(pts,thick,fin,5);
  }
  for(const y of [26,88,150,212,274,318])belt(y,54.8,52.8,9,.48);
  for(const y of [352,395,428])belt(y,50.8,48.8,12,.54);
  for(const y of [462,500,532])belt(y,38.8,40.8,13,.44);
  // Four heavy structural ribs rise from the podium and lean into the crown.
  for(let j=0;j<4;j++){
   b.push(0,0,0,j*Math.PI*.5);
   const p1=[-17,25,26.8],p2=[-20,210,26.8],p3=[-17,318,25.9],p4=[-13,428,23.9],p5=[-6,548,11.0];
   b.beam(p1,p2,2.4,1.8,s);b.beam(p2,p3,2.2,1.6,s);b.beam(p3,p4,2.0,1.5,s);b.beam(p4,p5,1.6,1.3,s);
   b.line([p1,p2,p3,p4,p5].map(a=>[a[0]+.5,a[1],a[2]+.8]),.31,fin,6);
   // Corporate lettering and distinctive emerald shield mounted on real faces.
   b.box(0,302,26.7,43,9,1.0,s);
   lettering(b,'LUTHOR CORP',38,302,27.3);
   const shield=[[-8,283,27.2],[-5,291,27.2],[5,291,27.2],[8,283,27.2],[5,275,27.2],[-5,275,27.2],[-8,283,27.2]];
   b.line(shield,.45,green,6);b.line([[-2.8,287.5,27.4],[-2.8,279,27.4],[4.1,279,27.4]],.75,green,6);
   b.pop();
  }
  // Sleek upper blade: a curved, widening then tapering silver-edged fin.
  for(let j=0;j<2;j++){
   b.push(0,0,0,j*Math.PI);
   let last=null;
   for(let i=0;i<=16;i++){
    const t=i/16,y=480+90*t,x=-12+22*t*t,z=13*(1-t)+2;
    const w=12*(1-t)+.25;
    const a=[x-w/2,y,z],c=[x+w/2,y,z];
    if(last){b.quad(last[0],last[1],c,a,glass);b.rod(last[0],a,.48,fin,6);b.rod(last[1],c,.48,edge,6);}
    last=[a,c];
   }
   b.pop();
  }
  b.box(0,538,0,23,6,24,s);b.box(0,542,0,19,3,20,fin);
  b.pop();
 });
 p.solid(28,300,27,54,540,52,{tag:'luthor-marker',roof:false,camera:false,player:false,grip:false});
}
export function landmarks(ctx){
 const globe=ctx.shapes.find(s=>s.tag==='daily-planet-marker'),host=ctx.shapes.find(s=>s.tag==='daily-planet-host'),luthor=ctx.shapes.find(s=>s.tag==='luthor-marker');
 if(!globe||!host||!luthor)throw Error('Missing fixed city landmarks');
 return [
 {name:'Daily Planet',x:globe.x,y:globe.y,z:globe.z,top:globe.y+globe.h*.5,roofHeight:host.y,globeRadius:globe.w*.5,width:host.w,host:'Purpose-built Empire State-inspired Art Deco headquarters',globeFinish:'gold'},
 {name:'Luthor Corp',x:luthor.x,y:300,z:luthor.z,top:570,roofHeight:24,width:luthor.w,host:'Downtown 428m parcel rebuilt'}
 ];
}
