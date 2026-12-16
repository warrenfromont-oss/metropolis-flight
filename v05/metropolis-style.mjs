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

await edit('src/render/wash.frag',s=>{
  // The original painted surface atlas is no longer the dominant color source.
  s=replace(s,'float strength=mix(.26,.12,glass);',`if(k==0||k==1||k==2||k==3||k==4||k==5||k==6||k==7||k==14){
    float stoneTone=clamp(gray(base),0.,1.);
    vec3 neutral=mix(vec3(.24,.27,.29),vec3(.94,.91,.83),pow(stoneTone,.67));
    base=mix(base,neutral,.76);
  }
  if(k==8)base=mix(base,vec3(.16,.33,.49)+gray(base)*vec3(.33,.38,.42),.72);
  float strength=mix(.065,.025,glass);`);
  s=replace(s,'float relief = (k==8||k==9||k==11)?.015:(k==5?.10:.25);','float relief = (k==8||k==9||k==11)?.005:(k==5?.035:.065);');
  s=replace(s,'vec3(.29,.39,.56),vec3(.69,.80,.94)','vec3(.28,.35,.43),vec3(.66,.73,.81)');
  s=replace(s,'vec3(.046,.019,.042),vec3(.013,.098,.158)','vec3(.027,.032,.039),vec3(.018,.049,.075)');
  s=replace(s,'vec3(.46,.47,.90),vec3(1.42,.60,.34)','vec3(.42,.60,.77),vec3(.88,.90,.86)');
  s=replace(s,'vec3(.20,.24,.58),vec3(.05,.07,.21)','vec3(.17,.37,.56),vec3(.05,.09,.16)');
  s=replace(s,'vec3(.14,.11,.34),vec3(.035,.045,.12)','vec3(.12,.22,.33),vec3(.035,.055,.09)');
  s=replace(s,'ray.xy+=(w.rg-.5)*.07;','ray.xy+=(w.rg-.5)*.008;');
  s=replace(s,'vec3(.66,.46,.62)','vec3(.49,.54,.60)');
  s=replace(s,'vec3(.56,.5,.84)','vec3(.48,.53,.60)');
  s=replace(s,'vec3(.187,.265,.46)+vec3(.42,.163,.028)*west','vec3(.20,.36,.52)+vec3(.15,.16,.12)*west');
  return s;
});
await edit('src/world/river/water.js',s=>{
  s=replace(s,'float brush = mix(.26,1.,paint);','float brush = .18;');
  s=replace(s,'vec3(.199,.243,.446),vec3(.516,.489,.662)','vec3(.045,.19,.31),vec3(.18,.39,.53)');
  s=replace(s,'vec3(.416,.112,-.068)','vec3(.12,.19,.22)');
  s=replace(s,'vec3(.37,.25,.031)','vec3(.18,.24,.25)');
  s=replace(s,'vec3(.46,.42,.18)','vec3(.38,.47,.49)');
  s=replace(s,'vec3(.81,.69,.48)','vec3(.83,.88,.88)');
  s=replace(s,'vec3(.121,.071,.014)','vec3(.012,.036,.055)');
  s=replace(s,'gl_FragColor = vec4(max(c,vec3(.002)),1.);',`// Small continuous wind ripples instead of broad painted strokes.
  float wave=sin(p.x*.15+p.y*.32+time*1.1)+.46*sin(p.x*.41-p.y*.27-time*.84);
  float antiAlias=1.-smoothstep(.2,2.1,fwidth(p.y)*.32);
  c+=vec3(.021,.032,.039)*wave*antiAlias;
  c=mix(c,vec3(grayWater(c)*.56,grayWater(c)*.98,grayWater(c)*1.27),.22);
  gl_FragColor = vec4(max(c,vec3(.002)),1.);`);
  s=replace(s,'float soft(float x) {','float grayWater(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}\nfloat soft(float x) {');
  return s;
});
await edit('src/render/finish.frag',s=>{
  s=replace(s,'vec3 tint=vec3(1.,.701,.364)*spans.x','vec3 tint=vec3(1.,.94,.83)*spans.x');
  s=replace(s,'work+=vec3(.014,.003,.021)*corner;','work+=vec3(.002,.003,.004)*corner;');
  s=replace(s,'vec3(.62,.34,.2)','vec3(.36,.39,.42)');
  s=replace(s,'vec3(.83,.94,1.12),vec3(1.07,1.05,1.00)','vec3(.94,.99,1.04),vec3(1.03,1.02,1.00)');
  s=replace(s,'col=max(vec3(0.),(col-.38)*1.13+.40)*gradeColor;',`col=max(vec3(0.),(col-.40)*1.21+.40)*gradeColor;
  // Remove residual pink and purple from bespoke legacy materials, without
  // desaturating green parks or neutral blue daylight.
  float magenta=smoothstep(.015,.16,min(col.r,col.b)-col.g);
  float orange=smoothstep(.06,.27,col.r-col.b)*smoothstep(.24,.66,gray(col));
  vec3 coolNeutral=vec3(gray(col))*vec3(.91,.99,1.08);
  col=mix(col,coolNeutral,.88*magenta+.35*orange*(1.-magenta));`);
  return s;
});
console.log('Heroic daylight pass: neutral masonry, clean glass, blue river, restrained inks.');

/* Consistent daylight across all distance renderers and both river banks. */
await edit('src/render/aerial.js',s=>{
 s=replace(s,'vec3 haze=mix(vec3(.46,.61,.77),vec3(.70,.81,.92),height);','vec3 haze=mix(vec3(.59,.66,.72),vec3(.73,.80,.85),height);');
 return s;
});
await edit('src/world/blocks/distance/perspective.js',s=>{
 const a=s.indexOf('    float warm=pow('),b=s.indexOf('\n  }',a);
 if(a<0||b<0)throw Error('Missing distant sky function');
 return s.slice(0,a)+`    return mix(vec3(.57,.65,.73),vec3(.75,.82,.87),haze);`+s.slice(b);
});
await edit('src/world/manhattan/glass.js',s=>{
 const a=s.indexOf('  vec2 ray=p.xz-cameraPosition.xz;',s.indexOf('vec3 inlandAir(')),b=s.indexOf('\n}',a);
 if(a<0||b<0)throw Error('Missing inland atmosphere');
 s=s.slice(0,a)+'  return wash;'+s.slice(b);
 // Keep the exact existing window atlas, but replace the baked sunset
 // lighting (including different exposures for each bank) at its source.
 const x=s.indexOf('        float finish=vDesign.x, facing='),y=s.indexOf('\n      }',s.indexOf('return mix(plain,colour,paint);',x));
 if(x<0||y<0)throw Error('Missing window renderer');
 return s.slice(0,x)+`        float finish=vDesign.x, seed=vDesign.z;
        float intensity=vDesign.w;
        float luminance=clamp(dot(vPigment,vec3(.2126,.7152,.0722)),0.,1.);
        float metal=step(2.5,finish)*step(finish,5.5)+step(10.5,finish);
        float daylight=.62+.24*clamp(vDesign.y,0.,1.);
        vec3 stone=mix(vec3(.23,.27,.31),vec3(.77,.75,.70),sqrt(luminance));
        vec3 steel=mix(vec3(.17,.28,.39),vec3(.54,.65,.71),sqrt(luminance));
        vec3 colour=mix(stone,steel,clamp(metal,0.,1.))*daylight;
        if(finish>=0.){
          vec2 uv=vSpan.xy+floor(vec2(109.,357.)*seed)/vec2(32.,64.);
          vec4 panes=texture(glass,vec3(uv,finish));
          colour*=.56+panes.r*.88;
          colour+=vec3(.62,.67,.70)*max(0.,panes.r-.47)*.34;
          colour+=vec3(.74,.67,.52)*panes.g*.065;
        }else if(finish < -1.5 && finish > -3.5){
          colour=mix(vec3(luminance),vPigment,.65)*min(1.0,intensity);
        }else if(finish < -3.5){
          colour*=.72;
        }
        float reach=length(cameraPosition-vPos);
        float mist=min(.82,1.-exp(-max(0.,reach-45.)*.00048));
        vec3 air=mix(vec3(.59,.66,.72),vec3(.73,.80,.85),clamp((vPos.y+80.)/520.,0.,1.));
        return mix(colour,air,mist);`+s.slice(y);
});
await edit('src/world/manhattan/haze.js',s=>{
 s=replace(s,'return inlandAir(mix(wash,rgb,.53*transparent),rgb,p);','return wash;');
 s=replace(s,'float glaze=smoothstep(235.,627.,reach)*west*mix(.35,1.,openWater);','float glaze=smoothstep(400.,950.,reach)*.24;');
 return s;
});
await edit('src/world/borough/fronts/skyline.js',s=>{
 const a=s.indexOf('  float rise=smoothstep('),b=s.indexOf('\n}',a);
 if(a<0||b<0)throw Error('Missing district lighting');
 return s.slice(0,a)+`  float l=dot(wall,vec3(.2126,.7152,.0722));
  vec3 neutral=vec3(l)*vec3(.98,1.,1.025);
  return max(vec3(.07),mix(wall,neutral,.48));`+s.slice(b);
});
await edit('src/world/borough/fronts/elevation.js',s=>{
 s=replace(s,'lit*=grade*(1.+weather*age*paint);','lit*=mix(vec3(1.),grade,.25)*(1.+weather*age*paint*.18);');
 s=replace(s,'lit+=vec3(.163,.051,-.046)*weather*age*paint;','lit+=vec3(.025,.025,.025)*weather*age*paint;');
 s=replace(s,'lit+=vista*floorLight(g,field,aperture,lost);','lit+=.12*vista*floorLight(g,field,aperture,lost);');
 return s;
});
await edit('src/world/blocks/distance/light.js',s=>{
 s=replace(s,'vec3(.39,.44,.654)+vec3(.006,.015,.069)','vec3(.55,.57,.60)+vec3(.055,.058,.062)');
 s=replace(s,'vec3(1.16,1.,.68)+vec3(.362,.119,.092)','vec3(.85,.85,.82)+vec3(.12,.12,.11)');
 const from='gl_FragColor=vec4(clamp(dusk,0.,2.36),1.);';
 if(!s.includes(from))throw Error('Missing distance output');
 return s.split(from).join(`float dayL=dot(max(dusk,vec3(0.)),vec3(.2126,.7152,.0722));
      vec3 dayTone=vec3(.10)+dayL*vec3(.79,.83,.88);
      vec3 dayColor=mix(dayTone,dusk,.25);
      gl_FragColor=vec4(clamp(dayColor,0.,1.15),1.);`);
});
await edit('src/world/blocks/distance/vast.js',s=>{
 s=replace(s,'vec3(.34,.41,.567)+vec3(.024,.021,.078)','vec3(.53,.56,.59)+vec3(.052,.055,.058)');
 s=replace(s,'vec3(1.156,.83,.64)+vec3(.35,.148,.099)','vec3(.84,.84,.82)+vec3(.12,.12,.11)');
 s=replace(s,'vec3(.28,.36,.576)+vec3(1.41,.53,.249)*warm','vec3(.36,.44,.52)+vec3(.32,.33,.32)*warm');
 s=replace(s,'vec3(1.02,.669,.581)','vec3(.72,.79,.84)');
 s=replace(s,'vec3(.081,.08,.219)+vec3(.144,.07,.098)*glazing.y','vec3(.22,.25,.29)+vec3(.12,.13,.14)*glazing.y');
 return s;
});
// The expanded city uses channel(), not the old water() surface.
await edit('src/world/river/channel.js',s=>{
 s=replace(s,'float brush=mix(.33,1.,paint);','float brush=.22;');
 s=replace(s,'vec3(.194,.249,.448),vec3(.503,.478,.673)','vec3(.08,.22,.32),vec3(.22,.39,.49)');
 s=replace(s,'vec3(.454,.127,-.062)','vec3(.07,.13,.16)');
 s=replace(s,'vec3(.247,.478,.641),vec3(.69,.461,.634)','vec3(.24,.40,.48),vec3(.29,.44,.51)');
 s=replace(s,'vec3(.89,.588,.563)','vec3(.69,.77,.81)');
 s=replace(s,'gl_FragColor=vec4(max(c,vec3(.002)),1.);',`float waterL=dot(max(c,vec3(0.)),vec3(.2126,.7152,.0722));
  c=mix(vec3(.035,.075,.105)+waterL*vec3(.69,.94,1.08),c,.18);
  gl_FragColor=vec4(clamp(c,.002,.93),1.);`);
 return s;
});
await edit('src/render/wash.frag',s=>{
 s=replace(s,'vec3(1.12,1.06,.92),vec3(1.24,1.15,.96)','vec3(.89,.86,.81),vec3(.96,.93,.87)');
 s=replace(s,'vec3(1.45,1.38,1.18)','vec3(1.05,1.04,1.00)');
 return s;
});
await edit('src/render/finish.frag',s=>{
 s=replace(s,'col=max(vec3(0.),(col-.40)*1.21+.40)*gradeColor;','col=max(vec3(0.),(col-.40)*.99+.40)*gradeColor;');
 s=replace(s,'gl_FragColor=vec4(filmic(max(col,vec3(0.))),1.);',`// Soft highlight rolloff, preserve the sky and local material hues.
  vec3 exposure=max(col,vec3(0.));
  float peak=max(exposure.r,max(exposure.g,exposure.b));
  exposure*=1./(1.+.32*max(0.,peak-.65));
  gl_FragColor=vec4(filmic(exposure),1.);`);
 return s;
});
console.log('Shared daylight: expanded river, remote towers, both banks, and highlight compression.');

await edit('src/world/downtown/plan.js',s=>{
 s="import {planetParcel,luthorParcel} from '../../../metropolis-landmarks.js';\n"+s;
 s=replace(s,"const random = p.random\n  const {park} = annex","const random = p.random\n  if(row===2&&column===7){luthorParcel(p);return;}\n  const {park} = annex");
 s=replace(s,"} else crown(p,code[1],tiers,random,turn)","} else if(row===5&&column===5){planetParcel(p,tiers[tiers.length-1]);} else crown(p,code[1],tiers,random,turn)");
 return s;
});
console.log('Fixed downtown landmarks: 418m masonry tower receives Daily Planet; 428m site rebuilt as Luthor Corp.');
