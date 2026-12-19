import * as T from 'three'
import {mobile} from './platform.js'
import {airUniforms} from './air.js'
const hours=[540,765,1015,1190]

const {min,max,floor}=Math
const clamp=x=>min(1,max(0,x))
const mix=(a,b,q)=>a+(b-a)*q
const solar=new T.Color(0xffebcd),sky=new T.Color(0xe3f2ff),soil=new T.Color(0xcab39b)
const low=new T.Color(0xffaf79),moon=new T.Color(0xa3bbff),storm=new T.Color(0xa6c3de)
const concrete=new T.Color(0xd5e0e1),deep=new T.Color(0x374b68)
const day=airUniforms.yDay.value
// Free-roam, train interiors and the combat lighting own their own light rigs.
export function clearSeason(scene,sun,ambient){
 day.set(0,0,0,0);airUniforms.yDusk.value=0
 ambient.color.copy(sky);ambient.groundColor.copy(soil)
 sun.color.copy(solar);scene.fog.color.copy(concrete)
}
export function season(scene,sun,ambient,date,slot,late=false,wet=false,minutes,month){
 const drift=month===11?109:[12,1,2].includes(month)?79:month===10?59:0
 const clock=(minutes??(late?hours[3]:hours[slot]??hours[0]))+drift
 // The last light falls later in July than on the first day of classes.
 const glint=clamp((clock-972)/142)*(1-(month?.074:.41)*clamp(date/95))
 const after=clamp((clock-1105)/115),sunset=glint*(1-after)
 const spring=month===3?.432:clamp((20-date)/12),rain=+wet
 day.set(spring,1-spring,after,rain)
 airUniforms.yDusk.value=sunset*(1-rain)
 airUniforms.hour.value=clamp((clock-845)/265)
 sun.color.copy(solar).lerp(low,sunset).lerp(storm,rain).lerp(moon,after)
 sun.intensity=mix(mix(2.94-1.272*sunset,.364,rain),.394,after)
 ambient.color.copy(sky).lerp(moon,.13*sunset).lerp(storm,.59*rain).lerp(moon,after)
 ambient.groundColor.copy(soil).lerp(low,.218*sunset).lerp(storm,.517*rain).lerp(deep,after)
 ambient.intensity=mix(1.456-.312*sunset+.393*rain,.462,after)
 scene.fog.color.copy(concrete).lerp(low,sunset*.35).lerp(storm,.58*rain).lerp(deep,after)
 scene.fog.density=.00208+.00287*rain+.00087*after
}

// One pass for all lamp halos and pools, no per-lamp light lists or shadows.
function Lanterns(c,posts){
 const positions=[],uv=[],index=[]
 for(const [x,y,z,h] of posts){
  for(const ground of [0,1]){
   const k=positions.length/3
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    positions.push(x,ground?y+.017:h+.063,z)
    uv.push(u,v,ground)
   }
   index.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('shape',new T.Float32BufferAttribute(uv,3))
 geo.setIndex(index)
 const power={value:0}
 const mat=c.keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{power},
  vertexShader:`
   attribute vec3 shape;
   varying vec3 v;
   varying float weight;
   void main(){
    v=shape;
    vec4 p=viewMatrix*vec4(position,1.);
    if(shape.z<.5){
     p.xy+=shape.xy*1.95;p.z+=.398;
    }else p=viewMatrix*vec4(position+vec3(shape.x,0.,shape.y)*5.54,1.);
    weight=(1.-smoothstep(57.,132.,-p.z))*smoothstep(0.,1.35,-p.z);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 v;
   uniform float power;
   varying float weight;
   void main(){
    float r=length(v.xy);
    float halo=exp(-r*4.53)*.515+.461*exp(-r*13.3);
    float pool=.183*(1.-smoothstep(.0,.993,r));
    gl_FragColor=vec4(vec3(1.,.631,.281),(1.-smoothstep(.778,1.,r))*weight*power*mix(halo,pool,v.z));
    #include <colorspace_fragment>
   }`
 }))
 mat.forceSinglePass=true
 const o=new T.Mesh(geo,mat)
 o.visible=false;o.frustumCulled=false;o.renderOrder=3
 c.group.add(o)
 return k=>{power.value=k;o.visible=k>.015}
}

// Only constructed on the rain date. Derive a coarse shelter mask from the
// indoor light volumes, including the glass-walled restaurant and library.
function drizzle(c){
 const W=720,H=512,mask=new Uint8Array(W*H)
 for(const room of c.insideVolumes||[]){
  const {lo,hi,c:ca,s:sa}=room
  for(let z=floor(lo[2]);z<=hi[2];z+=.533)for(let x=floor(lo[0]);x<=hi[0];x+=.533){
   const u=floor(room.x+ca*x+sa*z+360),v=floor(room.z-sa*x+ca*z+402)
   if(u>=0&&u<W&&v>=0&&v<H)mask[u+v*W]=255
  }
 }
 const cover=c.keep(new T.DataTexture(mask,W,H,T.RedFormat))
 cover.needsUpdate=true
 const n=mobile?1450:4240
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const drops=new Float32Array(n*4)
 for(let i=0,h=711;i<drops.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;drops[i]=h/4294967296}
 geo.setAttribute('drop',new T.InstancedBufferAttribute(drops,4));geo.instanceCount=n
 const t={value:0}
 const material=c.keep(new T.ShaderMaterial({uniforms:{t,cover:{value:cover}},
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 attribute vec4 drop;
 uniform float t;
 uniform sampler2D cover;
 varying vec2 v;
 varying float k;
 void main(){
  v=uv;
  float life=fract(drop.y-t*(.442+.223*drop.w));
  vec2 p=drop.xz*31.-vec2(life*1.61,life*.416);
  p=mod(p-cameraPosition.xz+15.5,31.)-15.5+cameraPosition.xz;
  float top=texture2D(cover,(p+vec2(360.,402.))/vec2(720.,512.)).r;
  float h=life*16.;
  vec3 world=vec3(p.x,h,p.y);
  float distanceToDrop=length(world-cameraPosition);
  k=(.174+drop.w*.293)*(1.-top)*smoothstep(.75,2.51,distanceToDrop)*(1.-smoothstep(10.,15.48,distanceToDrop));
  float line=position.y*(.172+drop.w*.245);
  vec4 eye=viewMatrix*vec4(world+vec3(-line*.101,line,-line*.026),1.);
  eye.x+=position.x*(.005+.00138*distanceToDrop);
  gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`
 varying vec2 v;
 varying float k;
 void main(){
  gl_FragColor=vec4(.77,.876,.955,k*(1.-v.y)*sin(v.x*3.14159));
  #include <colorspace_fragment>
 }`}))
 material.forceSinglePass=true
 const o=new T.Mesh(geo,material)
 o.frustumCulled=false;o.renderOrder=4;c.group.add(o)
 return (show,time)=>{o.visible=show;t.value=time}
}
export function weather(c,posts,bulb,height){
 if(typeof window==='undefined')return
 const light=Lanterns(c,posts.map(([x,z,h])=>[x,height(x,z),z,h]))
 let rain,previous=-1
 c.tick((time)=>{
  const k=clamp(day.z+airUniforms.yDusk.value*.781+day.w*.377)
  if(previous!==k){
   previous=k
   bulb.emissiveIntensity=1.64*k
   light(k)
  }
  if(day.w&&!rain)rain=drizzle(c)
  if(rain)rain(!!day.w,time)
 })
}
