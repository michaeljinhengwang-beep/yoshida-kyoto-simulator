// Oriented, metre-scale vertical courses on historical walls. The
// fragments are lit by Three's physical BRDF, contact and environment.
import * as T from 'three'
import {budget} from './quality.js'
let maps=null
export const grains=()=>maps
export {prelude,normals,shad}
export const scanInfo={layers:[],codec:'',bytes:0,elapsed:0}
export const reliefQuality={value:2}
export function mountMaps(bank){maps=bank}
const scaleByType={
 // atlas width / height in metres, nominal relief (m), specular texture bias
 precast:[4.812,4.812,.00863,.023],
 clinker:[3.567,2.169,.00849,.13],  // 223 × 68 mm running bond, former Civil engineering
 azuki:[2.912,2.649,.0066,-.082],    // Centennial & old Architecture
 mosaic:[1.785,1.862,.00545,.054],  // Main library
 asuka:[4.031,2.303,.0067,.011], // narrow buff structural brick
 stripe:[3.486,1.697,.0053,.028], // thin unbroken courses on the East Bldg
 salt:[1.848,2.714,.00593,-.007], // salt-fired mixed tiles at North
 kiln:[3.021,2.267,.00836,.107],    // Law
 ashlar:[3.54,3.63,.00431,-.03],    // large dressed blocks
 dressed:[1.249,1.249,.00186,-.033],
 cutgrain:[.974,.974,.00252,.051],
 basalt:[1.161,1.161,.00249,-.164]
}
const prelude=`
varying vec4 kEnds;
uniform vec4 cutInfo;
uniform vec4 cutBed;
uniform float cutTier,cutQuality;
float kRnd(vec2 xy){
 vec3 v=fract(xy.xyx*vec3(.10312,.12362,.12111));v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float kCloud(vec2 u){
 vec2 a=floor(u),t=fract(u);t=t*t*(3.-2.*t);
 return mix(mix(kRnd(a),kRnd(a+vec2(1.,0.)),t.x),mix(kRnd(a+vec2(0.,1.)),kRnd(a+1.),t.x),t.y);
}
// A bounded height-field march with linear refinement. Only relevant on
// the nearest 12 m. Explicit gradients keep relief stable between mip levels.
vec2 kRelief(sampler2D m,vec2 uv,vec2 dx,vec2 dy,vec2 ray,float amount){
 if(amount<.01)return uv;
 vec2 dv=ray*amount;
 float prev=0.;
 float gap=1.-textureGrad(m,uv,dx,dy).a;
 if(cutQuality<1.5)return uv-dv*gap;
 float stride=1./9.;
 vec2 R=uv;
 for(int i=1;i<=9;i++){
  if(gap<=0.)break;
  R-=dv*stride;
  prev=gap;
  gap=1.-textureGrad(m,R,dx,dy).a-float(i)*stride;
 }
 float s=clamp((-gap)/max(.0001,prev-gap),0.,1.);
 return R+dv*(s*stride);
}
`
const claddingUV=`
 vec3 kPos=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 kN=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec3 kT=abs(kN.y)<.945?normalize(vec3(kN.z,0.,-kN.x)):normalize(vec3(1.,0.,0.)-kN*kN.x);
 vec3 kB=normalize(cross(kN,kT));
 vec2 kPlane=vec2(dot(kT,kPos),dot(kB,kPos));
 vec2 kUV=kPlane*cutInfo.xy+vec2(.287,.0017);
 vec2 kDx=dFdx(kUV),kDy=dFdy(kUV);
 // Shift alternate brick courses only *after* taking derivatives. Passing
 // unshifted gradients to textureGrad also avoids a blurry stripe at joints.
 #ifdef K_CLAY
 if(cutBed.w<-.5)kUV.x+=.03125*mod(floor(kUV.y*32.),2.);
 #endif
 vec3 kV=normalize(cameraPosition-kPos);
 vec3 kRel=vec3(dot(kT,kV),dot(kB,kV),dot(kN,kV));
 float kD=length(vViewPosition);
 float kRange=(1.-smoothstep(3.,15.,kD))*smoothstep(.08,.286,abs(kRel.z));
 float kNear=(cutQuality>.5)?kRange:0.;
 vec2 kQ=kRelief(map,kUV,kDx,kDy,cutInfo.xy*cutInfo.z*kRel.xy/max(abs(kRel.z),.257),kNear);
 vec4 kTex=textureGrad(map,kQ,kDx,kDy);
 vec4 kDetail=textureGrad(normalMap,kQ,kDx,kDy);
 vec2 kCourse=floor(kQ*vec2(16.,32.));
 float kAmbient=kDetail.b;
 float kBed=0.;

 float kR=kDetail.a+cutInfo.w;
 vec2 kSlope=kDetail.xy*2.-1.;
 vec3 kAlbedo=kTex.rgb*2.18;

 float kAge=kCloud(vec2(kPlane.x*.341,kPlane.y*.287));
 float kTone=kCloud(kPlane*vec2(1.521,.413)+4.7);
 float kStain=kCloud(kPlane*vec2(11.63,.691)+5.23);
 float kTall=kCloud(kPlane*vec2(2.819,.081));
 float kGrime=(1.-smoothstep(.19,.78+kAge*1.43,kPos.y))*(.81+.531*kTone);
 float kDamp=smoothstep(.49,.931,kTall*.494+kStain*.506);
 float kDistance=1.-smoothstep(14.,93.,kD);
 #ifdef K_CLAY
  float kSurface=1.-smoothstep(.208,.632,kTex.a);
  float kResolve=1.-smoothstep(.35,1.07,length((abs(kDx)+abs(kDy))*vec2(16.,32.)));
  kBed=kSurface*kResolve;
  float kLocal=(1.-smoothstep(4.8,29.,kD));
  float kVariation=mix(.365,.73,kLocal)*kResolve*cutBed.z;
  float kValue=mix(.175,.53,kLocal)*cutBed.z;
  kAlbedo=mix(vec3(.977),kAlbedo,kValue+(.9-kValue)*kBed);
  float kEnergy=kRnd(kCourse);
  float kHeat=(kRnd(kCourse+4.351)-.5)*kVariation;
  float kSheen=kRnd(kCourse-2.541)-.5;
  kAlbedo*=1.+(kEnergy-.5)*kVariation*.231+(kAge-.5)*.146+(kTone-.5)*.078;
  kAlbedo*=vec3(1.+kHeat*.148,1.-kHeat*.081,1.-kHeat*.127);
  if(cutBed.w>1.5){
   float kOchre=smoothstep(.58,.96,kEnergy)*kResolve*(1.-kBed);
   kAlbedo*=mix(vec3(.912,.893,.881),vec3(1.31,1.47,1.589)+vec3(.44*kHeat,.183*kHeat,-.19*kHeat),kOchre);
  }
  kR=mix(kR+.109*kSheen*kVariation,.849,kBed);
  kSlope*=mix(.737,1.14,kBed)*mix(.747,1.,kLocal);
  kSlope+=vec2(kHeat,kSheen)*kVariation*.035;
  kAmbient*=.903+.097*kResolve+.065*(1.-kBed);
 #else
  kAlbedo*=vec3(.956,.957,.973)*(.866+.238*kAge+.087*kTone);
  kR+=.081*(kTall-.54);
  kSlope*=.648;
  #ifdef K_FORM
   // Formwork left by horizontal plywood sheets, with recessed plugs for
   // the ties. Integrate sub-pixel seams over the actual screen footprint.
   vec2 kCell=kPlane/vec2(1.823,.911);
   vec2 kLocal=fract(kCell)-.5;
   vec2 kGap=(.5-abs(kLocal))*vec2(1.823,.911);
   vec2 kFilter=max(fwidth(kPlane),vec2(.0015));
   vec2 kBand=1.-smoothstep(vec2(.0027)-kFilter*.44,vec2(.0052)+kFilter*.58,kGap);
   vec2 kGroove=kBand*(1.-smoothstep(vec2(.006),vec2(.05),kFilter));
   float kG=max(kGroove.x,kGroove.y);
   float kFW=max(kFilter.x,kFilter.y);
   vec2 kReliefXY=(abs(kLocal)-vec2(.31,.226))*vec2(1.823,.911);
   float kPin=length(kReliefXY);
   float kFall=(1.-smoothstep(.012,.049,kFW));
   float kPit=(1.-smoothstep(.009-kFW*.391,.017+kFW*.69,kPin))*kFall;
   float kReturn=(1.-smoothstep(.014,.02+kFW*.521,kPin))*(1.-kPit)*kFall;
   kSlope-=sign(kLocal)*(kGroove*.286+kReliefXY*(.729*kReturn/max(.001,kPin)));
   float kGrain=kRnd(floor(kCell));
   float kRun=(1.-smoothstep(.136,.861,kTall*1.49))*(.119+.122*(.71-kAge));
   kAlbedo*=mix(.977,1.042,kGrain)*(.991+.082*kTone-.754*kRun)*(1.-.423*kG-.61*kPit+.039*kReturn);
   kAmbient*=1.-.374*kG-.346*kPit;
   kR=clamp(kR-kRun+.084*kPit,.259,.943);
  #endif
  #ifdef K_ASHLAR
   vec2 kMortar=kPlane/cutBed.xy;
   kMortar.x+=.5*mod(floor(kMortar.y),2.);
   vec2 t=fract(kMortar)-.5;
   vec2 q=(.5-abs(t))*cutBed.xy;
   vec2 fw=clamp(fwidth(kPlane),vec2(.0002),vec2(.12));
   vec2 inside=smoothstep(vec2(.003)-.51*fw,vec2(.006)+.87*fw,q);
   vec2 bevel=(1.-smoothstep(vec2(.003),vec2(.012)+fw,q))*inside;
   float useLine=1.-smoothstep(.018,.093,max(fw.x,fw.y));
   kBed=(1.-inside.x*inside.y)*useLine;
   kSlope+=sign(t)*bevel*.744*useLine;
   kAlbedo*=mix(1.,.48,kBed)*(.864+.216*kRnd(floor(kMortar)));
   kAmbient*=1.-.276*kBed;
   kR+=.081*kBed;
  #endif
 #endif
 kR=clamp(kR+.089*kGrime-.038*kStain,.212,.927);
 kAlbedo*=mix(vec3(1.01),vec3(.714,.755,.823),kGrime);
 kAlbedo*=1.-kDamp*.216*(.24+.76*kDistance);
 diffuseColor.rgb*=kAlbedo;
`
const normals=`
 vec2 kXY=kSlope*normalScale;
 vec3 kW=normalize(kT*kXY.x+kB*kXY.y+kN*sqrt(max(.106,1.-dot(kXY,kXY))));
 // Tangent-plane derivatives of distances to the nearest mesh edges.
 // A 7-22 mm fillet alters the specular lobe without extra geometry.
 vec2 kEdge=min(kEnds.xy,kEnds.zw);
 vec2 kPx=fwidth(kEnds.xy);
 vec2 kGradX=dFdx(kEnds.xy),kGradY=dFdy(kEnds.xy);
 vec3 kRx=cross(dFdy(kPos),kN),kRy=cross(kN,dFdx(kPos));
 float kDet=sign(dot(dFdx(kPos),kRx));
 float radius=clamp(min(kEnds.x+kEnds.z,kEnds.y+kEnds.w)*.172,.005,.019);
 #ifdef K_CLAY
  radius*=.718;
 #endif
 if(cutTier<1.5&&min(kEdge.x,kEdge.y)<radius+.073&&kD<39.){
  vec2 kRim=(1.-smoothstep(vec2(0.),radius+kPx*.514,kEdge))*min(vec2(1.),1.42*radius/max(kPx,.00013));
  vec2 kWgt=kRim*sign(kEnds.xy-kEnds.zw)*kDet;
  vec3 kOut=(kGradX.x*kRx+kGradY.x*kRy)*kWgt.x+(kGradX.y*kRx+kGradY.y*kRy)*kWgt.y;
  kW=normalize(kW+kOut*(.801/max(length(cross(kRx,kRy)),1.e-9))*(1.-smoothstep(21.,39.,kD)));
  roughnessFactor=max(.225,roughnessFactor-.091*max(kRim.x,kRim.y));
 }
 // Incorporate the variance of the perturbed normals beneath a sample.
 // Rounded lips and the mortar stop producing pinprick sun reflections.
 vec3 kSSx=dFdx(kW),kSSy=dFdy(kW);
 float kSSv=min(.177,.372*(dot(kSSx,kSSx)+dot(kSSy,kSSy)));
 roughnessFactor=min(.943,sqrt(roughnessFactor*roughnessFactor+kSSv));
 normal=normalize((viewMatrix*vec4(kW,0.)).xyz);
 #ifdef DOUBLE_SIDED
 normal*=faceDirection;
 #endif
`
const shad=`
 // Slightly lighter edging on fired surfaces and a cooler recess at
 // grazing angles. Keep contrast loss with height physically bounded.
 reflectedLight.indirectDiffuse*=kAmbient;
 reflectedLight.directDiffuse*=mix(1.,kAmbient,.383);
 reflectedLight.indirectSpecular*=mix(.73,1.,kAmbient);
 reflectedLight.directSpecular*=mix(.66,1.,kAmbient);
`
export function dressed(kind,hex=0xffffff){
 const type=scaleByType[kind]
 if(!type||!maps)return null
 const clay=kind==='clinker'||kind==='azuki'||kind==='kiln'||kind==='mosaic'||kind==='stripe'||kind==='salt'||kind==='asuka'
 const cast=kind==='precast'
 const m=new T.MeshStandardMaterial({
  color:hex,roughness:.633,metalness:0,
  map:clay?maps.glaze:cast?maps.rib:maps.stonegrain,normalMap:clay?maps.relief:cast?maps.ribR:maps.stonegrainR
 })
 m.normalScale.setScalar(clay?1.27:1.09)
 m.userData.scale=type[0]
 m.userData.relief=kind
 m.userData.showEdge=true
 m.name=kind
 m.defines={...m.defines,...(clay?{K_CLAY:1}:kind==='ashlar'?{K_ASHLAR:1}:cast?{K_FORM:1}:{})}
 const shape=new T.Vector4(1/type[0],1/type[1],type[2],type[3])
 const bed=new T.Vector4(kind==='ashlar'?.668:.52,kind==='ashlar'?.342:.39,kind==='mosaic'?.781:kind==='salt'?1.683:kind==='stripe'?.879:kind==='asuka'?1.291:1.,kind==='azuki'?1.:kind==='salt'?2.:kind==='clinker'||kind==='asuka'?-1.:0.)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{cutInfo:{value:shape},cutBed:{value:bed},cutTier:budget,cutQuality:reliefQuality})
  shader.vertexShader='attribute vec4 cutEnds; varying vec4 kEnds;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n kEnds=cutEnds*(1./512.);')
  shader.fragmentShader=prelude+shader.fragmentShader
   .replace('#include <map_fragment>',claddingUV)
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    #ifdef K_CLAY
     vec3 kPoint=mix(vec3(.153,.129,.115),vec3(.116,.101,.096),clamp(cutBed.w,0.,1.));
     if(cutBed.w<-.5)kPoint=vec3(.243,.192,.16);
     diffuseColor.rgb=mix(diffuseColor.rgb,kPoint*(.741+kStain*.253),.971*kBed);
    #endif`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=kR;')
   .replace('#include <normal_fragment_maps>',normals)
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+shad)
 }
 m.customProgramCacheKey=()=>'Yoshida/CC0/cut/f2/'+(clay?'wall':kind==='ashlar'?'plinth':cast?'form':'stone')
 return m
}
