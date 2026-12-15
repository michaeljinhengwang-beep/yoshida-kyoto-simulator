// Opaque ground finishes in metres. Global coordinates for paving joints;
// repeatable stone/chippings maps only supply the local relief, never the plan.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,abs,max,min,hypot,ceil,floor,atan2}=Math,Q=PI/2
const pavingSource=`
 varying vec3 walkWorld;
 float slabHash(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.zyx+33.33);return fract((v.x+v.y)*v.z);
 }
 float cement(vec2 p){
  vec2 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
  return mix(mix(slabHash(i),slabHash(i+vec2(1,0)),s.x),mix(slabHash(i+vec2(0,1)),slabHash(i+1.),s.x),s.y);
 }
 float seamFn(vec2 meters,vec2 size,float gap){
  vec2 v=(.5-abs(fract(meters/size)-.5))*size;
  vec2 footprint=max(fwidth(meters),vec2(.0002));
  vec2 edge=(1.-smoothstep(vec2(gap),gap+footprint*.93,v))*min(vec2(1.),(gap*1.6)/footprint);
  return max(edge.x,edge.y);
 }
 float borderFn(float d,float thickness){
  float aa=max(.0001,fwidth(d));
  return (1.-smoothstep(thickness,thickness+aa,abs(d)))*min(1.,thickness*1.69/aa);
 }
`
const slab=`
 vec2 m=walkWorld.xz;
 float mp=max(fwidth(m.x),fwidth(m.y));
 float ripple=cement(m*.269)-.5;
 float fine=cement(m*16.64)-.5;
 float detailK=1.-smoothstep(.017,.081,mp);
 float h=slabHash(floor(m*292.))-.5;
 float chip=(h*.161+(h*h-.096)*.469)*detailK;
 float grout=0.,variation=.0,shine=.0;
 vec3 towel=vec3(1.);
`
const resolve=`
 float shade=(1.+ripple*.207+fine*.114*detailK+chip+variation);
 diffuseColor.rgb*=towel*shade;
 diffuseColor.rgb*=1.-min(.72,grout*.64);
`
const custom={
 plaza:`
   vec2 v=m+vec2(2.,40.9);
   vec2 p=mat2(.998318,.057967,-.057967,.998318)*v;
   vec2 l=p+vec2(1.918,1.127);
   float dist=length(v);
   float roundWalk=1.-smoothstep(15.35,15.419,dist);
   float rust=1.-smoothstep(10.056,10.119,dist);
   vec2 tileID=floor(l/vec2(.64,.427));
   float speck=slabHash(tileID)-.5;
   float baseID=slabHash(floor(l/3.84))-.5;
   float white=seamFn(l,vec2(3.84),.066);
   float whiteLip=seamFn(l,vec2(3.84),.075)-white;
   float joints=seamFn(l,vec2(.64,.42666667),.0038);
   vec2 g=p+vec2(3.82,-.38);
   float split=seamFn(g,vec2(.821,.513),.0055);
   float edge=borderFn(dist-15.377,.049);
   float angle=atan(v.y,v.x);
   float rayEdge=borderFn(sin(angle*41.)*.194,.0062);
   float circles=borderFn(dist-7.632,.0084)+borderFn(dist-8.41,.007)+borderFn(dist-9.196,.006)+borderFn(dist-10.09,.029);
   // Graphite square outside, light granite apron, warm brick at the roots.
   vec3 inner=mix(vec3(1.987,1.972,1.792),vec3(1.555,1.037,.761),rust);
   towel=mix(mix(vec3(.667,.716,.778),vec3(1.274,1.302,1.346),white),inner,roundWalk);
   variation=mix(baseID*.125+speck*.086,(slabHash(floor(g/vec2(.821,.513)))-.5)*.116,roundWalk);
   variation-=.125*borderFn(dist-7.65,.34);
   variation+=.014*white;
   shine=.12+.08*white+.076*rust;
   grout=mix(joints*.67+whiteLip,split*.758+white*.227,roundWalk)+edge;
   grout=mix(grout,rayEdge+circles,rust);
 `,
 lane:`
   vec2 u=m*.326;
   float a0=cement(u*.361);
   float a1=cement(u*2.148);
   float spotPatch=smoothstep(.509,.556,a0+.15*a1+.082*fine);
   float heel=cement(m*.615+vec2(8.976,.511));
   float sand=smoothstep(.651,.886,heel+.142*fine);
   float breakage=abs(heel-.513+.104*(a1-.5)+.022*fine);
   float fissure=1.-smoothstep(.0008,.00391+mp*.044,breakage);
   variation=(spotPatch-.48)*.072+sand*.127-.123*fissure*detailK;
   towel=mix(vec3(.886,.964,1.021),vec3(1.05,1.027,.922),a1);
   shine=.117+spotPatch*.092;
 `,
 flags:`
   vec2 v=walkWorld.xz;
   vec2 p=mat2(.998318,.057967,-.057967,.998318)*v;
   vec2 block=vec2(.651,.326);
   p.x+=.326*mod(floor(p.y/block.y),2.);
   vec2 cell=floor(p/block);
   float stoneID=slabHash(cell)-.5;
   variation=.156*stoneID;
   float joint=seamFn(p,block,.0075);
   grout=joint*.84;
   variation+=(seamFn(p,block,.013)-joint)*.121;
   towel=mix(vec3(1.12,1.071,.976),vec3(.911,.928,.938),stoneID+.5);
   shine=.118+.066*stoneID;
 `,
 brick:`
   vec2 p=mat2(.998318,.057967,-.057967,.998318)*m;
   vec2 stepB=vec2(.234,.116);
   p.x+=.117*mod(floor(p.y/stepB.y),2.);
   vec2 idB=floor(p/stepB);
   float sB=slabHash(idB)-.5;
   float q=seamFn(p,stepB,.0045);
   variation=sB*.264+(seamFn(p,stepB,.009)-q)*.17;
   grout=q*.647;
   towel=mix(vec3(.93,.914,.938),vec3(1.136,1.266,1.331),step(.398,sB));
   shine=.113;
 `
}
export function hardscape(c,tools){
 const {frame,owned,polygon}=tools
 const r=rng(15071925)
 function finish(key,base,color,relief=1){
  const m=c.mat(base,color).clone()
  m.normalScale.multiplyScalar(relief)
  m.name='吉田・'+key
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 walkWorld;\n'+shader.vertexShader.replace('#include <project_vertex>', 'walkWorld=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
   shader.fragmentShader=pavingSource+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+slab+custom[key]+resolve)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-shine+.22*grout,.29,1.);')
  }
  m.customProgramCacheKey=()=>'stone-05-'+key
  owned.push(m);return m
 }
 const graphite=finish('plaza','concrete',0x908c88,.393)
 const lane=finish('lane','asphalt',0x5d5c5b,.761)
 const court=finish('lane','asphalt',0x7e7972,.66)
 const dusty=finish('lane','gravel',0x968f80,.72)
 const flags=finish('flags','concrete',0xaba496,.376)
 const brick=finish('brick','concrete',0xb68970,.384)
 const sidewalk=finish('flags','concrete',0x978e83,.436)
 // Cast-iron covers and slot drains at their actual size. The texture is a
 // relief drawing with enameled seals, embedded in a recessed metal rim.
 function plate(drain){
  let tex=null
  if(typeof window!=='undefined'){
   const art=document.createElement('canvas');art.width=art.height=512
   const g=art.getContext('2d')
   g.fillStyle='#282726';g.fillRect(0,0,512,512)
   g.translate(256,256)
   const disk=(s,color)=>{g.fillStyle=color;g.beginPath();g.arc(0,0,s,0,PI*2);g.fill()}
   if(!drain){
    for(let [radius,col] of [[253,'#73736c'],[247,'#373632'],[236,'#7b786b'],[226,'#413e39'],[205,'#53514c'],[79,'#888477'],[72,'#484744'],[58,'#736e62'],[53,'#3e3c37']])disk(radius,col)
    for(let j=0;j<6;j++){
     let radius=94+j*22,k=22+j*7
     g.rotate(.236)
     for(let i=0;i<k;i++){
      g.rotate(2*PI/k)
      g.fillStyle='#363631';g.fillRect(-10,radius-8,21,21)
      g.fillStyle='#969181';g.fillRect(-7,radius-9,16,16)
      g.fillStyle='#7f7a6b';g.fillRect(-7,radius-6,16,14)
     }
    }
    for(let i=0;i<12;i++){g.rotate(PI/6);g.fillStyle='#222220';g.fillRect(-12,226,24,10)}
    g.setTransform(1,0,0,1,256,256)
    g.font='bold 61px serif';g.fillStyle='#a4a08f';g.textAlign='center';g.fillText('京',0,21)
   }else{
    g.fillStyle='#746e64';g.fillRect(-255,-255,510,510)
    for(let j=-4;j<=4;j++){
     g.fillStyle='#9d9689';g.fillRect(-214,j*51-21,428,38)
     g.fillStyle='#242525';g.fillRect(-214,j*51-21,428,32)
     g.fillStyle='#121514';g.fillRect(-214,j*51-21,428,21)
    }
    g.fillStyle='#736e62';g.fillRect(-13,-245,26,490)
   }
   tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;owned.push(tex)
  }
  const mat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.055,metalness:.281,roughness:.664})
  mat.userData.noShadow=true;owned.push(mat);return mat
 }
 const grate=plate(true),lid=plate(false)
 const rim=c.mat('concrete',0x96918b)
 const W=frame(0,0)
 function cover(x,z,side=.687,square=false,angle=.058,y=.078){
  let f=frame(x,z,angle),face
  if(square){
   f.b(0,y-.025,0,side+.125,.048,side+.132,rim)
   face=new T.PlaneGeometry(side,side)
  }else{
   f.cy(0,y-.023,0,side*.603,side*.591,.041,rim,23)
   face=new T.CircleGeometry(side*.5,28)
  }
  face.rotateX(-Q);c.mesh(face,square?grate:lid,x,y,z,angle)
 }
 const plaza=[[-30,-24.5],[-23,-29.43],[-18.2,-32.1],[-16.71,-43.47],[-19.44,-49.91],[-22.64,-55.4],[-18.83,-58.18],
 [16.678,-59.48],[12.838,-51.11],[14.19,-41.1],[13.81,-35.61],[17.07,-32.15],[25.1,-27.8],[24.497,-23.39],[20.324,-17.033],
 [15.236,-17.411],[14.884,-5.42],[4.3,-2.849],[4.345,5.292],[-5.412,5.322],[-5.841,-9.63],[-13.083,-10.635],[-18.7,-12.991],[-23.103,-15.518],[-26.715,-19.63]]
 function forecourt(){
  polygon(plaza,.057,graphite)
  for(let [x,z,d] of [[-5.621,-18.559,.54],[1.752,-22.85,.53],[7.822,-20.27,.62],[12.104,-22.33,.55],[-12.312,-24.615,.486],[-17.926,-25.632,.68],[-20.143,-19.167,.45],[5.194,-15.331,.423],[14.602,-19.114,.51],[6.742,-11.773,.551],[-7.8,-14.38,.48],[-2.617,-5.33,.47]])cover(x,z,d,d<.55)
  for(let [x,z] of [[-33,-31],[-30,-29],[34.77,-33.67],[44.67,-57.31],[25.277,-53.541],[-44.369,-49],[29.338,-53.484]])cover(x,z,.67)
 }
 return {graphite,lane,court,flags,brick,dusty,sidewalk,forecourt,cover}
}
