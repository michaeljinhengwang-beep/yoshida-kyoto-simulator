// Bush-hammered, dressed and stained stone. All dimensions in metres.
// The compressed maps hold mineral separation and orientation. A skewed
// triangle lattice deposits tool marks at a larger scale without repeating
// a stain on every course. Quoins and drip edges are real geometry.
import * as T from 'three'
import {budget} from './quality.js'
import {grains,prelude,normals,shad,reliefQuality} from './cladding.js'
const {abs,min,max,PI}=Math
const materialHead=prelude+`
uniform vec4 finishKind;
uniform vec4 weather;
vec4 seams(sampler2D tile,vec2 p,vec2 du,vec2 dv){
 vec2 g=mat2(1.,0.,-.57735027,1.15470054)*p;
 vec2 a=floor(g),t=fract(g);
 float up=step(1.,t.x+t.y);
 vec3 q=vec3(abs(1.-t.x-t.y),mix(t,1.-t.yx,up));
 vec2 root=a+up;
 vec2 v=a+vec2(1.,0.);
 vec2 w=a+vec2(0.,1.);
 vec4 c0=textureGrad(tile,p+vec2(kRnd(root),kRnd(root+.61)),du,dv);
 vec4 c1=textureGrad(tile,p+vec2(kRnd(v),kRnd(v+.61)),du,dv);
 vec4 c2=textureGrad(tile,p+vec2(kRnd(w),kRnd(w+.61)),du,dv);
 q=q*q;
 // Preserve grain contrast near the triangle midline.
 float sum=q.x+q.y+q.z;
 return .5+(c0*q.x+c1*q.y+c2*q.z-.5*sum)*inversesqrt(dot(q,q));
}
`
const surfaces=`
 vec3 kPos=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 kN=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec3 kT=abs(kN.y)<.83?normalize(vec3(kN.z,0.,-kN.x)):normalize(vec3(1.,0.,0.)-kN*kN.x);
 vec3 kB=normalize(cross(kN,kT));
 vec2 uPlane=vec2(dot(kT,kPos),dot(kB,kPos));
 vec2 uv=uPlane*cutInfo.xy;
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 float kD=length(vViewPosition);
 float visibleNear=(1.-smoothstep(11.,45.,kD));
 float fast=1.-smoothstep(1.,1.5,cutTier);
 vec3 kV=normalize(cameraPosition-kPos);
 vec3 eye=vec3(dot(kT,kV),dot(kB,kV),dot(kN,kV));
 vec2 aa=fwidth(uPlane),ux=dFdx(uPlane),uy=dFdy(uPlane);
 vec2 uvP=kRelief(map,uv,dx,dy,cutInfo.xy*cutInfo.z*eye.xy/max(abs(eye.z),.29),
     cutQuality<.5?0.:(1.-smoothstep(2.21,7.39,kD))*smoothstep(.061,.24,abs(eye.z)));
 vec4 grit=textureGrad(map,uvP,dx,dy);
 vec4 relief=textureGrad(normalMap,uvP,dx,dy);
 vec2 dir=vec2(.351,.375);
 vec4 s=fast>.5?seams(map,uPlane*dir,ux*dir,uy*dir):textureGrad(map,uPlane*dir,ux*dir,uy*dir);
 vec2 wide=vec2(.617,.0217);
 vec4 leak=textureGrad(map,uPlane*wide,ux*wide,uy*wide);
 vec2 offset=uPlane*vec2(3.72,1.105);
 vec2 top=vec2(min(kEnds.x,kEnds.z),min(kEnds.y,kEnds.w));
 float lip=1.-smoothstep(.0015,.024,min(top.x,top.y));
 float gap=1.-smoothstep(.002,.011,min(top.x,top.y));
 float rough=finishKind.x,dress=finishKind.y;
 float grain=grit.r-.516, flake=grit.g-.479,scaleF=s.g-.51;
 float toolMarks=grit.b-.5,vein=s.b-.5;
 float under=kCloud(offset)-.5,therm=kCloud(uPlane*.66+vec2(41.3,7.1))-.5;
 float fogStain=kCloud(uPlane*vec2(8.62,.877)+leak.rr*.16);
 float canal=kCloud(uPlane*vec2(3.44,.314));
 float life=.761*leak.g+.533*leak.b+.159*leak.r-.223;
 float bleed=1.-smoothstep(-.031,.326,life*.49+.19*under+.15*vein-.249*canal);
 float ebb=weather.x-kPos.y;
 float cap=weather.x>0.?1.-smoothstep(-.028,.572+.849*life,max(ebb,0.)):0.;
 cap*=smoothstep(.049,.806,canal*.44+fogStain*.41+bleed*.41+leak.r*.176);
 float floorBand=1.-smoothstep(.046,.317+.243*canal+.18*scaleF,kPos.y);
 float shade=weather.y*max(floorBand*.801,max(.211*canal,cap*(.361+.647*fogStain)))*(.129+.99*bleed+1.22*max(.0,.465-life));
 shade=clamp(shade,0.,.811);
 float stain=smoothstep(.392,.872,.411*leak.b+.318*s.r+.584*(1.-s.g));
 float kMortar=clamp(.167+vein*.565+scaleF*.39,.0,.36);
 float n=grain*(.469+.589*rough)+flake*.152+toolMarks*.089;
 float warm=under*.151+therm*.17+flake*.143;
 float mineral=max(.182,.951+n+scaleF*.213+vein*.061+under*.145+therm*.135);
 float edge=(lip*.119+.053*gap)*(.6+grit.a);
 float pit=clamp((.413-grit.a)*2.42,0.,1.);
 mineral*=1.-pit*rough*.34;
 vec3 pigment=mix(vec3(.882,.952,1.051),vec3(1.013,1.023,1.033),.357+warm+stain*.32);
 pigment*=vec3(1.+warm*.24,1.+warm*.053,1.-warm*.293);
 pigment=mix(pigment,vec3(.267,.208,.169)*(.723+.628*stain),shade);
 // Actual deeper joints trap a little reflected light. Sun-facing edges
 // show a thin abraded line just inside the contact shadow.
 pigment*=1.-(.783+stain*.371)*edge;
 pigment+=max(0.,lip-gap)*.087;
 vec2 kSlope=relief.xy*2.-1.;
 kSlope*=.207+.775*rough;
 kSlope+=vec2(s.g-.536,s.b-.584)*(.063+.096*rough);
 float kAmbient=mix(1.,relief.b,.34+.652*rough)*(1.-.143*gap);
 float finishO=finishKind.z;
 float rSmall=relief.a-.652;
 float kR=clamp(finishO+rSmall*.68+.111*stain-.131*shade+.129*lip-.041,.199,.964);
 float joint=0.;
 if(weather.w>.5){
  // Four-sided granite cobbles running in short rows. Each face is
  // slightly tilted and the corners wear round on the walking line.
  vec2 measure=vec2(.1227,.1034);
  float row=floor(uPlane.y/measure.y);
  vec2 loc=uPlane+vec2(.0613*mod(row,2.)+.029*kRnd(vec2(row,.1)),0.);
  vec2 cell=floor(loc/measure),z=(fract(loc/measure)-.5)*measure;
  vec2 uvT=abs(z)-measure*.5+.0116;
  float d=.0116-length(max(uvT,0.))-min(0.,max(uvT.x,uvT.y));
  vec2 uniq=vec2(kRnd(cell),kRnd(cell+4.677))-.5;
  float filterD=clamp(max(aa.x,aa.y),.0001,.1);
  d+=.0021*uniq.x+.0034*flake+.0041*toolMarks;
  float q=1.-smoothstep(.013,.048,filterD);
  joint=(1.-smoothstep(.0016-filterD*.417,.0047+filterD*.45,d))*min(1.,.017/filterD);
  float bevel=(1.-smoothstep(.003,.009+filterD*.41,d))*(1.-joint);
  vec2 border=sign(z)*normalize(max(uvT,.000001));
  kSlope+=(border*(.764*bevel+.029)+uniq*.082)*q;
  kAmbient*=1.-joint*.572;
  kR=clamp(kR-.08*q+.084*joint,.342,.92);
  vec3 basalt=vec3(.724,.821,.963),honey=vec3(1.532,1.132,.831);
  vec3 tone=mix(basalt,honey,smoothstep(-.09,.371,uniq.y))*(.988+.54*uniq.x);
  pigment*=mix(vec3(.86),tone,.549*q);
  pigment*=1.-(.715+stain*.142)*joint;
 }
 diffuseColor.rgb*=pigment*min(mineral,2.07);
`
export function flamed(c,hex,options={}){
 const {grain=.439,
   size=.636,roughness=.679,
   height=-1,water=.61,pavers=0}=options
 const maps=grains()
 if(!maps?.sabi)return c.mat('stone',hex)
 const m=c.keep(new T.MeshStandardMaterial({
   color:hex,map:maps.sabi,normalMap:maps.sabiR,metalness:0,roughness
 }))
 m.userData.scale=size;m.userData.showEdge=true;m.userData.relief='granite'
 m.normalScale.setScalar(1.024);m.name='白御影 · '+(pavers?'路面':grain>.68?'粗面':'小叩き')
 m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{
    cutTier:budget,cutQuality:reliefQuality,
    cutInfo:{value:new T.Vector4(1/size,1/size,.0011+.0042*grain,0)},
    finishKind:{value:new T.Vector4(grain,0,roughness,0)},
    weather:{value:new T.Vector4(height,water,0,pavers)}
   })
   shader.vertexShader='attribute vec4 cutEnds; varying vec4 kEnds;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n kEnds=cutEnds*(1./512.);')
   shader.fragmentShader=materialHead+shader.fragmentShader
    .replace('#include <map_fragment>',surfaces)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=kR;')
    .replace('#include <normal_fragment_maps>',normals)
    .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+shad)
 }
 m.customProgramCacheKey=()=>'Yoshida / flamed 06'
 return m
}
