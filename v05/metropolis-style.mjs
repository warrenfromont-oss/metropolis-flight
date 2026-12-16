// Original Metropolis art direction; transforms the pinned MIT reference at build time.
import {readFile,writeFile} from 'node:fs/promises';
async function edit(path,fn){const old=await readFile(path,'utf8'),next=fn(old);if(next===old)throw Error('Patch had no effect: '+path);await writeFile(path,next);}
function replace(s,a,b){if(!s.includes(a))throw Error('Reference changed: '+a.slice(0,100));return s.replace(a,b);}
await edit('src/render/sky.js',s=>{
 const start=s.indexOf('      void main(){',s.indexOf('fragmentShader:'));
 const end=s.indexOf('      }`',start);
 if(start<0||end<0)throw Error('Sky shader mismatch');
 return s.slice(0,start)+`      float heroNoise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(skySeed(vec3(i,2.)),skySeed(vec3(i+vec2(1.,0.),2.)),f.x),
        mix(skySeed(vec3(i+vec2(0.,1.),2.)),skySeed(vec3(i+vec2(1.,1.),2.)),f.x),f.y);
      }
      float clouds(vec2 p){
        float n=0.,a=.53;for(int i=0;i<5;i++){n+=a*heroNoise(p);p=p*2.03+vec2(13.7,5.1);a*=.5;}return n;
      }
      void main(){
        vec3 ray=normalize(direction);
        float h=clamp(ray.y,0.,1.);
        vec3 air=mix(vec3(.71,.84,.96),vec3(.11,.38,.76),pow(h,.48));
        air=mix(air,vec3(.56,.69,.83),1.-smoothstep(-.14,.005,ray.y));
        vec2 plane=ray.xz/(max(.06,ray.y)+.11);
        vec2 p=plane*2.5+vec2(time*.013,0.);
        float n=clouds(p);
        float bank=smoothstep(.47,.67,n)*smoothstep(.015,.13,ray.y);
        float edge=smoothstep(.54,.72,n);
        vec3 white=mix(vec3(.68,.77,.89),vec3(1.13,1.12,1.06),edge);
        air=mix(air,white,bank*.92);
        float star=clamp(dot(ray,sun),0.,1.);
        air+=vec3(.36,.29,.12)*pow(star,28.);
        air+=vec3(1.1,1.0,.76)*smoothstep(.99945,.99986,star);
        gl_FragColor=vec4(air,1.);
`+s.slice(end);
});
await edit('src/render/aerial.js',s=>`// Daylight depth separation: no pink sunset wash.
export const aerial = /* glsl */\`
uniform vec2 mist;
vec3 air(vec3 rgb,vec3 worldPoint){
  vec3 ray=worldPoint-cameraPosition;
  float d=length(ray),height=clamp((worldPoint.y+80.)/520.,0.,1.);
  float horizon=1.-exp(-max(0.,d-45.)*.00048);
  vec3 haze=mix(vec3(.46,.61,.77),vec3(.70,.81,.92),height);
  float veil=min(.82,horizon);
  return mix(rgb,haze,veil);
}
\`
`);
await edit('src/render/wash.frag',s=>{
 s=replace(s,'float strength=mix(1.,.45,glass);',`// Clean limestone, brushed steel and cool glazed windows.
  float toneValue=gray(base);
  if(k==1||k==2||k==14){
    vec3 ivory=mix(vec3(.50,.52,.53),vec3(.91,.88,.79),smoothstep(.15,.83,toneValue));
    base=mix(base,ivory,.78);
  }
  if(k==4||k==5)base=mix(base,vec3(.72,.80,.88)*(.40+.65*toneValue),.55);
  if(k==8)base=mix(base,vec3(.24,.43,.65)*(.40+.90*toneValue),.68);
  float strength=mix(.26,.12,glass);`);
 s=replace(s,'float relief = (k==8||k==9||k==11)?.04:(k==5?.39:1.);','float relief = (k==8||k==9||k==11)?.015:(k==5?.10:.25);');
 s=replace(s,'float pen = (b.a-.5)*.11*paint;','float pen = (b.a-.5)*.018*paint;');
 s=replace(s,'vec3(.478,.343,.452),vec3(.54,.713,.876)','vec3(.29,.39,.56),vec3(.69,.80,.94)');
 s=replace(s,'vec3(.064,.009,.026)','vec3(.014,.019,.027)');
 s=replace(s,'vec3(.902,.617,.39),vec3(.917,.52,.221)','vec3(1.12,1.06,.92),vec3(1.24,1.15,.96)');
 s=replace(s,'vec3(1.56,.767,.34)','vec3(1.45,1.38,1.18)');
 s=replace(s,'float neighborhood=paint*','float neighborhood=0.*');
 return s;
});
await edit('src/render/finish.frag',s=>{
 s=replace(s,'float gap=clamp(slip*paint,0.,4.4);','float gap=0.;');
 s=replace(s,'float reach=1.-smoothstep(26.,92.,z);','float reach=1.-smoothstep(65.,280.,z);');
 s=replace(s,'(1.-smoothstep(38.,120.,z))','(1.-smoothstep(85.,420.,z))');
 s=replace(s,'vec3(.022,.021,.078)','vec3(.025,.043,.075)');
 s=replace(s,'inking*.74','inking*.94');
 s=replace(s,'(.016+.010*mid)','(.002+.002*mid)');
 s=replace(s,'work*=1.-.19*corner;','work*=1.-.075*corner;');
 s=replace(s,'work=impressionInk(work,p,q,dots,grain);','// No original paper impression; retain depth contours.');
 s=replace(s,'col=mix(col,work,paint);',`col=mix(col,work,paint);
  // Deliberate crisp cool shadows, neutral highlights; no sepia finish.
  float l=gray(col);
  vec3 gradeColor=mix(vec3(.83,.94,1.12),vec3(1.07,1.05,1.00),smoothstep(.12,.78,l));
  col=max(vec3(0.),(col-.38)*1.13+.40)*gradeColor;`);
 return s;
});
console.log('Metropolis daylight sky, materials, atmospheric depth and comic finish applied.');
