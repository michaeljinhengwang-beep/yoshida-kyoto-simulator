import {interiors} from './indoor.js'
import * as T from 'three'
import {budget} from './quality.js'
import {unifyDistance} from './leafLight.js'
import bakes from './baked.js'
import {unfoldHeights} from './heightCodec.js'
// The height fields are precomputed from the building meshes. They follow changes to
// actual roofs, arches and overhangs. Moving shadows are still drawn locally.
import grounds from './groundLight.js'
import {unpack,delta} from './offline.js'
const half=new Uint16Array(65536)
for(let j=0;j<half.length;j++)half[j]=T.DataUtils.toHalfFloat(j/192-50)
function field(idx){
 if(bakes[idx].packed)return unfoldHeights(bakes[idx])
 const a=delta(new Uint16Array(unpack(bakes[idx].raw).buffer),4)
 for(let i=0;i<a.length;i++)a[i]=half[a[i]]
 return a
}
function grade(idx){
 const g=grounds[idx]
 if(!g)return null
 const [w,h,x,z,k]=g.size
 const tex=new T.DataTexture(delta(unpack(g.raw),idx?4:2),w,h,idx?T.RGBAFormat:T.RGFormat,T.UnsignedByteType)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return {map:tex,where:new T.Vector4(x,z,k/w,k/h)}
}
const readout=`
uniform vec4 kdRegion;
uniform float kdTier;
uniform sampler2D kdSky;
uniform vec2 kdLevel;
float kdOcc(vec3 p,vec2 slope,vec4 channel){
 vec2 uv=(p.xz-slope*(p.y-kdLevel.x)-kdRegion.xy)*kdRegion.zw;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 0.;
 if(kdTier>1.5)return smoothstep(.21,.86,dot(texture2D(kdSky,uv),channel)-p.y);
 // Filter visibility, not the blocker height across the edge of a roof.
 vec2 offset=kdRegion.zw*.28;
 vec4 z=vec4(dot(texture2D(kdSky,uv+offset),channel),dot(texture2D(kdSky,uv-offset),channel),
  dot(texture2D(kdSky,uv+offset*vec2(1,-1)),channel),dot(texture2D(kdSky,uv+offset*vec2(-1,1)),channel));
 return dot(smoothstep(vec4(.17),vec4(.61),z-p.y),vec4(.25));
}
float kdHash(vec2 a){vec3 v=fract(a.xyx*.1031);v+=dot(v,v.zyx+33.33);return fract((v.x+v.y)*v.z);}
float kdNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(kdHash(i),kdHash(i+vec2(1.,0.)),f.x),mix(kdHash(i+vec2(0.,1.)),kdHash(i+1.),f.x),f.y);
}
`
const shading=`
  vec3 kdN=inverseTransformDirection(normal,viewMatrix);
  vec3 kdP=cameraPosition-vViewPosition*mat3(viewMatrix)+kdN*.145;
  float kdD=length(vViewPosition);
  vec3 kdV=vec3(kdOcc(kdP,vec2(.64,.14),vec4(1,0,0,0)),kdOcc(kdP,vec2(-.45,.53),vec4(0,1,0,0)),kdOcc(kdP,vec2(-.13,-.71),vec4(0,0,1,0)));
  float kdCover=dot(kdV,vec3(.333333));
  // Cool open-sky fill with warm ground return. Preserve readable interiors.
  vec3 kdIndirect=mix(vec3(1.035,1.035,1.06),vec3(.416,.46,.52),kdCover);
  kdIndirect+=vec3(.075,.045,.021)*max(0.,1.-abs(kdN.y));
  reflectedLight.indirectDiffuse*=kdIndirect;
  float kdSun=kdOcc(kdP,vec2(50./76.,47./76.),vec4(0,0,0,1));
  float kdEnd=kdLevel.y*(kdTier>1.5?.652:kdTier>.5?.872:1.);
  float kdShadow=mix(.019,.91,smoothstep(kdEnd*.7,kdEnd,kdD));
  reflectedLight.directDiffuse*=1.-kdShadow*kdSun;
  reflectedLight.directSpecular*=1.-kdShadow*kdSun;
`
const surface=`
  vec3 kdCoords=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec2 kdPlane=kdCoords.xz+kdCoords.y*vec2(.619,-.843);
  float kdBig=kdNoise(kdPlane*.355)-.5;
  float kdSmall=kdNoise(kdPlane*3.77)-.5;
  float kdGrain=kdTier<1.5?kdNoise(kdPlane*32.)-.5:0.;
  float kdW=1.-smoothstep(5.,26.,length(vViewPosition));
  diffuseColor.rgb*=1.+kdBig*.162+kdSmall*.093+kdGrain*.112*kdW;
  diffuseColor.rgb*=vec3(1.+kdBig*.048,1.,1.-kdBig*.083);
  roughnessFactor=clamp(roughnessFactor+kdSmall*.08+kdBig*.127,.167,1.);
`
export function daylight(c,idx){
 const contact=grade(idx)
 const [w,h,x,z,base,scale]=bakes[idx].size
 const tex=new T.DataTexture(field(idx),w,h,T.RGBAFormat,T.HalfFloatType)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 const uniforms={kdTier:budget,kdSky:{value:tex},kdRegion:{value:new T.Vector4(x,z,scale/w,scale/h)},kdLevel:{value:new T.Vector2(base,[40,30,18][idx])}}
 if(contact){uniforms.kdSurface={value:contact.map};uniforms.kdPatch={value:contact.where}}
 const groundTerms=contact?`
   vec2 kdTile=(kdP.xz-kdPatch.xy)*kdPatch.zw;
   vec4 kdLocal=texture2D(kdSurface,kdTile);
   float kdBase=${idx===0?'0.055':'dot(kdLocal.ba,vec2(256.,1.))*255./48.-15.'};
   float kdLow=1.-smoothstep(.03,3.8,max(.0,kdP.y-kdBase));
   kdLow*=smoothstep(.0,.014,min(min(kdTile.x,kdTile.y),min(1.-kdTile.x,1.-kdTile.y)));
   float kdContact=clamp(kdLocal.g*1.84,.0,.88)*kdLow;
   float kdShade=clamp(kdLocal.r*1.38,.0,.98)*kdLow;
   vec3 kdAmbient=mix(vec3(1.06,1.08,1.09),vec3(.58,.661,.763),kdShade);
   reflectedLight.indirectDiffuse*=kdAmbient*(1.-kdContact*.74);
   reflectedLight.directDiffuse*=1.-kdContact*.27;
   reflectedLight.directSpecular*=1.-kdContact*.53;
  `:''
 const indoor=interiors(idx,uniforms)
 c.insideVolumes=indoor?.volumes
 const seen=new Set(),undo=[]
 c.group.traverse(o=>{
   const m=o.material
   if(!m?.isMeshStandardMaterial||m.transparent||m.alphaTest>0||seen.has(m))return
   seen.add(m)
   const previous=m.onBeforeCompile,cache=m.customProgramCacheKey,old=cache.call(m)
   m.onBeforeCompile=function(shader,renderer){
     previous.call(this,shader,renderer)
     Object.assign(shader.uniforms,uniforms)
     shader.fragmentShader=(contact?'uniform vec4 kdPatch;uniform sampler2D kdSurface;\n':'')+readout+(indoor?.header||'')+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+surface)
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+shading+groundTerms+(indoor?.code||''))
   }
   m.customProgramCacheKey=()=>old+'|YoshidaBaked'+idx+!!contact
   m.needsUpdate=true
   undo.push(()=>{m.onBeforeCompile=previous;m.customProgramCacheKey=cache;m.needsUpdate=true})
 })
 const release=unifyDistance(c)
 const dispose=()=>{release();for(let f of undo)f();tex.dispose();contact?.map.dispose();indoor?.dispose()}
 dispose.focus=indoor?.focus
 if(indoor)dispose.actor=root=>root.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m?.isMeshStandardMaterial||seen.has(m))return
   const previous=m.onBeforeCompile,cache=m.customProgramCacheKey,old=cache.call(m)
   seen.add(m)
   m.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=indoor.header+shader.fragmentShader.replace('#include <aomap_fragment>',`
     #include <aomap_fragment>
     vec3 kdCoords=cameraPosition-vViewPosition*mat3(viewMatrix);
     vec3 kdN=inverseTransformDirection(normal,viewMatrix);
    `+indoor.code)
   }
   m.customProgramCacheKey=()=>old+'|RoomLightActor'
   m.needsUpdate=true
   undo.push(()=>{m.onBeforeCompile=previous;m.customProgramCacheKey=cache;m.needsUpdate=true})
 })
 return dispose
}
