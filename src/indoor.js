// Bake once from the actual room lights and geometry. A 2D atlas of XY
// slices supports trilinear Z interpolation without resampling older frames.
// Each voxel remains an RGBA8 value. No CPU decompress on a door crossing.
import * as T from 'three'
import {airUniforms} from './air.js'
import rooms from './indoorData.js'
import {unpack,delta} from './offline.js'
import {budget} from './quality.js'
const {cos,sin,min,max,ceil,floor}=Math
const slots=3
const header=`
uniform sampler2D kRoomMap;
uniform int kActive;
uniform vec4 kdEvening;
uniform vec2 kMapStep;
uniform vec4 kRoomAt[3];
uniform vec4 kRoomMin[3],kRoomMax[3],kRoomSpan[3];
vec4 kSlice(vec3 n,vec4 tileSize,float y0,float layer){
  float v=floor(layer/tileSize.w);
  vec2 tile=vec2(layer-v*tileSize.w,v);
  vec2 p=tile*tileSize.xy+vec2(n.x,n.y+y0);
  return textureLod(kRoomMap,p*kMapStep,0.);
}
`
const deltaLight=`
  for(int k=0;k<3;k++){
    if(k>=kActive)break;
    vec4 at=kRoomAt[k],low=kRoomMin[k],high=kRoomMax[k];
    vec2 dir=kdCoords.xz-at.xy;
    vec3 q=vec3(dir.x*at.z-dir.y*at.w,kdCoords.y,dir.x*at.w+dir.y*at.z);
    vec3 edge=min(q-low.xyz,high.xyz-q);
    float wallDist=min(min(edge.x,edge.y),edge.z);
    if(wallDist<=.01)continue;
    vec3 indoorN=vec3(kdN.x*at.z-kdN.z*at.w,kdN.y,kdN.x*at.w+kdN.z*at.z);
    vec4 tileSize=kRoomSpan[k];
    // Use a half-texel margin on all sides. Even oblique lookups cannot
    // bleed in data from an adjacent room or wrap into the following row.
    vec3 n=clamp((q-low.xyz+indoorN*.196)*low.w,vec3(.5),tileSize.xyz-.5);
    float z=n.z-.5,l=floor(z);
    float y0=floor(high.w),fade=fract(high.w)*2.;
    vec4 indoorL=mix(kSlice(n,tileSize,y0,l),kSlice(n,tileSize,y0,min(tileSize.z-1.,l+1.)),z-l);
    vec3 indoorI=indoorL.rgb*indoorL.rgb*4.;
    float indoorAo=indoorL.w;
    float indoorWeight=mix(.49,1.,clamp(.616+.41*indoorN.y,0.,1.));
    float indoorCoverage=fade*smoothstep(.01,.39,wallDist)*mix(.85,1.,smoothstep(.21,.5,indoorAo));
    reflectedLight.indirectDiffuse+=indoorI*diffuseColor.rgb*(indoorWeight*indoorCoverage*(.732+.69*kdEvening.z+.27*kdEvening.w));
    float indoorSmooth=clamp(1.02-roughnessFactor,.045,.986);
    vec3 indoorV=normalize(vViewPosition);
    float indoorGlance=pow(max(0.,1.-max(0.,dot(indoorV,normal))),4.);
    reflectedLight.indirectSpecular+=indoorI*indoorSmooth*(.018+.068*indoorGlance)*indoorCoverage;
    break;
  }
`
// The row layout is selected from the actual rooms. Keep the short edge
// below typical limits even when large departments have multiple floors.
export function packRooms(list){
 let best=Infinity,w=0,h=0
 for(let n=512;n<=4096;n+=64){
   let rows=0
   for(let {size:[X,Y,Z]} of list)rows+=ceil(Z/floor(n/X))*Y
   if(rows>4096)continue
   const cost=n*rows*(1+max(0,max(n,rows)-2048)*.000127)
   if(cost<best){w=n;h=rows;best=cost}
 }
 if(!w)throw Error('Irradiance capacity exceeded')
 const data=new Uint8Array(w*h*4)
 let y0=0
 const packed=list.map(room=>{
    const {size:[X,Y,Z]}=room,cols=floor(w/X),pixels=delta(unpack(room.raw),4)
    if(pixels.length!==X*Y*Z*4)throw Error('Bad irradiance grid '+room.name)
    const rec={...room,cols,y0,c:cos(room.a),s:sin(room.a),distance:0}
    let src=0
    for(let z=0;z<Z;z++){
       let dst=4*((y0+floor(z/cols)*Y)*w+(z%cols)*X)
       for(let y=0;y<Y;y++){
         data.set(pixels.subarray(src,src+X*4),dst);src+=X*4;dst+=w*4
       }
    }
    y0+=ceil(Z/cols)*Y
    return rec
 })
 return {data,w,h,packed}
}
export function interiors(idx,uniforms){
 let list=rooms[idx]
 if(!list?.length)return null
 const {data,w,h,packed}=packRooms(list)
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 tex.name='Room lights / '+idx;tex.generateMipmaps=false
 const vectors=()=>Array.from({length:slots},()=>new T.Vector4())
 const models=vectors(),low=vectors(),high=vectors(),span=vectors(),active={value:0}
 Object.assign(uniforms,{kdEvening:airUniforms.yDay,kRoomMap:{value:tex},kMapStep:{value:new T.Vector2(1/w,1/h)},kActive:active,kRoomAt:{value:models},kRoomMin:{value:low},kRoomMax:{value:high},kRoomSpan:{value:span}})
 const near=[]
 function focus(p){
   let range=budget.value>1.5?26:51
   near.length=0
   for(let v of packed){
     const dx=p.x-v.x,dz=p.z-v.z,u=dx*v.c-dz*v.s,z=dx*v.s+dz*v.c
     const d=max(v.lo[0]-u,v.lo[1]-p.y,v.lo[2]-z,u-v.hi[0],p.y-v.hi[1],z-v.hi[2])
     if(d>=range)continue
     v.distance=d
     near.push(v)
   }
   if(near.length>1)near.sort((a,b)=>a.distance-b.distance)
   const count=min(slots,near.length)
   active.value=count
   for(let j=0;j<count;j++){
     const v=near[j],fade=min(1,max(0,(range-v.distance)/(range*.415)))
     models[j].set(v.x,v.z,v.c,v.s)
     low[j].set(...v.lo,v.k)
     high[j].set(...v.hi,v.y0+.5*fade*fade*(3-2*fade))
     span[j].set(...v.size,v.cols)
   }
 }
 return {header,code:deltaLight,focus,volumes:packed.map(({lo,hi,x,z,c,s})=>({lo,hi,x,z,c,s})),dispose(){tex.dispose();near.length=0}}
}
