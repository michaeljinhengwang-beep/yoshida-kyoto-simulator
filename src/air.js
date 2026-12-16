import * as T from 'three'
import {mobile} from './platform.js'
import hdri from './skyRadiance.js'
// Angular LUT. One WebGPU dispatch before spawn, no frame-by-frame readback or
// cross-device copies while walking. Integrate extinction along sun and eye paths.
const WGSL=`
const earth = 6360.0;
const outer = 6460.0;
const pi = 3.14159265359;
const sun = vec3f(0.487, 0.741, 0.458);
const molecular = vec3f(.005802,.013558,.033100);
const haze = vec3f(.0052,.0052,.0052);
const ozone = vec3f(.000650,.001881,.000085);
struct Scatter { src:array<vec4f> };
@group(0) @binding(0) var<storage,read_write> values:Scatter;
fn travel(a:vec3f,dir:vec3f)->f32{
 let u=dot(a,dir);
 return max(0.,sqrt(max(0.,u*u+outer*outer-dot(a,a)))-u);
}
fn profile(p:vec3f)->vec3f{
 let h=max(0.,length(p)-earth);
 return vec3f(exp(-h/8.),exp(-h/1.43),max(0.,1.-abs(h-25.)/15.));
}
fn loss(rho:vec3f)->vec3f{
 return rho.x*molecular+rho.y*haze*1.118+rho.z*ozone;
}
fn sunLight(p:vec3f)->vec3f{
 let stepLen=travel(p,sun)/9.;
 var sum=vec3f(0.);
 for(var j=0;j<9;j++){
  let t=f32(j)/9.;
  let d=(f32(j)+.5)/9.;
  sum+=profile(p+sun*(d*d*9.*stepLen))*(stepLen*(2.*t+1./9.));
 }
 return exp(-loss(sum));
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) xy: vec3u){
 let uv=(vec2f(xy.xy)+vec2f(.5))/vec2f(192.,96.);
 let theta=uv.x*pi;
 let e=uv.y*uv.y*pi*.5;
 let d=vec3f(cos(theta)*cos(e),sin(e),sin(theta)*cos(e));
 let s=vec3f(length(sun.xz),sun.y,0.);
 let a=dot(d,s);
 let phaseR=3./(16.*pi)*(1.+a*a);
 let g=.777;
 let phaseM=3./(8.*pi)*(1.-g*g)*(1.+a*a)/((2.+g*g)*pow(max(.005,1.+g*g-2.*g*a),1.5));
 let origin=vec3f(0.,earth+.18,0.);
 let len=travel(origin,d);
 var trans=vec3f(1.);
 var radiance=vec3f(0.);
 for(var k=0;k<28;k++){
  let t=(f32(k)+.5)/28.;
  let x=origin+d*(t*t*len);
  let bio=profile(x);
  let dt=2.*t*len/28.;
  let ext=loss(bio);
  let direct=sunLight(vec3f(length(x.xz)*a,x.y,0.));
  let inscatter=bio.x*molecular*phaseR+bio.y*haze*phaseM;
  let stepT=exp(-ext*dt);
  let src=(direct*inscatter+(.024*molecular*bio.x))*(vec3f(1.)-stepT)/max(ext,vec3f(.0000001));
  radiance+=trans*src;
  trans*=stepT;
 }
 values.src[xy.y*192+xy.x]=vec4f(radiance*12.,1.);
}`

export const skyStats={method:'GLSL',description:'',elapsed:0}
const w=192,h=96
function fallback(){
 const base=new Uint16Array(4*w*h)
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
  const elev=(y+.5)/h,mu=Math.cos((x+.5)/w*Math.PI),u=Math.sin(elev*elev*Math.PI*.5)
  const a=Math.max(0,.67*Math.sqrt(1-u*u)*mu+.741*u)
  const forward=.111*Math.pow(a,8)+.65*Math.pow(a,51)
  for(let c of [.075+.63*Math.exp(-u*5.2),.209+.48*Math.exp(-u*4.37),.484+.252*Math.exp(-u*3.6)])base[k++]=T.DataUtils.toHalfFloat(c+forward)
  base[k++]=T.DataUtils.toHalfFloat(1)
 }
 return base
}
async function atmosphere(){
 if(mobile||!navigator.gpu)return fallback()
 let dev
 const start=performance.now()
 try{
  const adapter=await navigator.gpu.requestAdapter()
  if(!adapter||adapter.info?.isFallbackAdapter)return fallback()
  skyStats.description=adapter.info?.description||adapter.info?.architecture||''
  dev=await adapter.requestDevice()
  const module=dev.createShaderModule({label:'Kyoto – air mass integral',code:WGSL})
  const obj=await dev.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}})
  const size=4*4*w*h
  const out=dev.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})
  const cpu=dev.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
  const group=dev.createBindGroup({layout:obj.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:out}}]})
  const cmd=dev.createCommandEncoder()
  const pass=cmd.beginComputePass()
  pass.setPipeline(obj);pass.setBindGroup(0,group);pass.dispatchWorkgroups(w/8,h/8);pass.end()
  cmd.copyBufferToBuffer(out,0,cpu,0,size)
  dev.queue.submit([cmd.finish()])
  await cpu.mapAsync(GPUMapMode.READ)
  const a=new Float32Array(cpu.getMappedRange()),data=new Uint16Array(a.length)
  if(!a.every(Number.isFinite)||a[0]<.0001)throw new Error('atmosphere values')
  for(let i=0;i<a.length;i++)data[i]=T.DataUtils.toHalfFloat(a[i])
  cpu.unmap();out.destroy();cpu.destroy()
  skyStats.method='WebGPU / WGSL';skyStats.elapsed=Math.round(performance.now()-start)
  return data
 }catch(e){
  skyStats.description=e.message
  console.warn('大气散射切换到兼容模式',e.message)
  return fallback()
 }finally{dev?.destroy()}
}
export const airUniforms={
 skyScattering:{value:null},
 skyImage:{value:null},
 hazeSun:{value:new T.Vector3(50,76,47).normalize()},
 mist:{value:new T.Color(0xcadbe4)},
 hour:{value:.15},
 // Four independent controls. The legacy free-roam light is the zero vector.
 yDay:{value:new T.Vector4()}, // spring blossoms, summer leaves, night, rain
 yDusk:{value:0}
}
export async function prepareSky(){
 const [scatter,environment]=await Promise.all([atmosphere(),new T.TextureLoader().loadAsync(hdri.map)])
 const t=new T.DataTexture(scatter,w,h,T.RGBAFormat,T.HalfFloatType)
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 if(mobile&&environment.image.width>2048){
  // Keep the original UV span and TextureLoader's Y orientation.
  const sky=document.createElement('canvas')
  sky.width=2048
  sky.height=Math.round(sky.width*environment.image.height/environment.image.width)
  const ctx=sky.getContext('2d')
  if(ctx){
   ctx.drawImage(environment.image,0,0,sky.width,sky.height)
   environment.image=sky;environment.needsUpdate=true
  }
 }
 environment.wrapS=T.RepeatWrapping;environment.anisotropy=mobile?1:4
 airUniforms.skyImage.value=environment
 airUniforms.skyScattering.value=t
}
export const haze=`
 uniform vec3 hazeSun,mist;
 uniform float hour,yDusk;
 uniform vec4 yDay;
 vec3 airLight(vec3 d){
  float u=max(0.,dot(d,hazeSun));
  vec3 sky=mix(mist*vec3(.77,.843,.919),vec3(.863,.768,.632),.51*pow(u,3.)+.027+hour*.261);
  sky=mix(sky,vec3(.965,.464,.24),yDusk*(.42+.28*u));
  sky=mix(sky,vec3(.276,.354,.409),yDay.w);
  return mix(sky,vec3(.061,.082,.14)+vec3(.022,.015,.012)*u,yDay.z);
 }
 vec3 atmosphereMix(vec3 col,vec3 dir,float dist,float altitude){
  // Valley haze has the strongest contrast falloff. Distant ridges remain layered.
  float a=1.-exp(-max(0.,dist-12.)*.00128*smoothstep(3.,191.,dist));
  float f=(1.-exp(-dist*.000082))*exp(-max(0.,altitude-500.)*.00018);
  vec3 remote=mix(vec3(.118,.204,.276),vec3(.242,.289,.326),smoothstep(-.15,.53,dir.y));
  remote*=mix(vec3(1.),vec3(.205,.219,.351),yDay.z);
  vec3 local=mix(col,remote,.49*a);
  return mix(mix(local,airLight(dir)*.92,a*.329),airLight(dir),f);
 }
`
export function makeSky(){
 const m=new T.ShaderMaterial({uniforms:airUniforms,side:T.BackSide,depthWrite:false,depthTest:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
   uniform sampler2D skyImage,skyScattering;
   ${haze}
   void main(){
    vec3 d=normalize(ray);
    float elev=asin(clamp(d.y,-1.,1.));
    vec2 flatRay=d.xz/max(length(d.xz),.00001);
    float az=atan(d.x,d.z)-atan(hazeSun.x,hazeSun.z);
    float u=acos(clamp(dot(flatRay,normalize(hazeSun.xz)),-1.,1.))/3.14159265;
    vec2 uv=vec2(${hdri.sun}+az/6.2831853,1.-(.5-elev/3.14159265)/${hdri.scale});
    vec2 gx=dFdx(uv),gy=dFdy(uv);
    gx.x=fract(gx.x+.5)-.5;gy.x=fract(gy.x+.5)-.5;
    vec3 cloud=exp2(textureGrad(skyImage,uv,gx,gy).rgb*9.-5.);
    vec3 scat=texture2D(skyScattering,vec2(u,sqrt(max(0.,elev*.63662)))).rgb;
    float sun=clamp(dot(d,hazeSun),0.,1.);
    vec3 col=mix(cloud*vec3(1.12,1.26,1.41),scat,.28);
    col=col/(1.+col*.255);
    col*=vec3(1.08,1.035,1.)*mix(vec3(1.),vec3(1.18,.914,.83),hour);
    col+=vec3(1.,.837,.568)*(.14*pow(sun,12.)+.36*pow(sun,358.)+4.*pow(sun,3900.));
    // Preserve the photographed cloud relief as the light changes.
    float cloudL=dot(col,vec3(.23,.68,.09));
    float band=1.-smoothstep(-.13,.75,d.y);
    vec3 dusk=mix(vec3(.077,.144,.312),vec3(.687,.279,.192),band*band);
    vec3 lowSun=normalize(vec3(.759,.117,-.526));
    float west=max(0.,dot(d,lowSun));
    dusk=dusk*(.56+.78*cloudL)+vec3(1.,.608,.31)*(.7*pow(west,32.)+3.7*pow(west,2900.));
    col=mix(col,dusk,yDusk);
    col=mix(col,vec3(.51,.615,.733)*(.19+min(.416,cloudL*.614)),yDay.w);
    if(yDay.z>.001){
     float moon=distance(d,normalize(vec3(.46,.32,-.872)));
     vec3 skyBlue=mix(vec3(.0035,.008,.033),vec3(.082,.11,.21),band*band*band);
     skyBlue*=.76+.492*min(1.,cloudL);
     vec3 grid=d*277.,k=floor(grid);
     float seed=fract(sin(dot(k,vec3(14.91,78.93,17.331)))*47263.21);
     float star=smoothstep(.962,1.,seed)*smoothstep(.11,.561,d.y);
     skyBlue+=vec3(.32,.53,.82)*star*(1.-smoothstep(.035,.325,length(fract(grid)-.5)));
     skyBlue+=vec3(.636,.784,.874)*(1.-smoothstep(.017,.021,moon)+.31*exp(-moon*20.2))*(1.-yDay.w);
     col=mix(col,skyBlue,yDay.z);
    }
    col=mix(airLight(d),col,smoothstep(-.025,.165,elev));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const o=new T.Mesh(new T.SphereGeometry(163,32,20),m)
 o.renderOrder=-12;o.frustumCulled=false;o.name='Kyoto skyline'
 return o
}
