// Kamo. A reflected half-space only for the river. Sky, water and the
// distant hills use the same sun vector and palette as the two actors.
import * as T from 'three'
import {rng} from './space.js'
import {mobile} from './platform.js'
const V=T.Vector3,C=T.Color
const sunlight=new V(-.975,.15,-.191).normalize()
const vert=`
 varying vec3 w;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  w=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
const skyBase=`
 uniform sampler2D grain;
 varying vec3 w;
 uniform float t,gold;
 uniform vec3 sun;
 float n(vec2 p){return texture2D(grain,p*(1./256.)).r;}
 float clouds(vec2 p){
   mat2 a=mat2(1.66,-1.23,1.23,1.66);
   float f=.49*n(p);
   p=a*p;f+=.26*n(p);
   p=a*p;f+=.135*n(p);
   p=a*p;f+=.075*n(p);
   p=a*p;f+=.04*n(p);
   return f;
 }
 vec3 base(vec3 d){
  float alt=max(0.,d.y);
  vec3 pane=mix(vec3(.82,.965,.995),vec3(.016,.317,.68),smoothstep(-.136,.48,alt));
  pane=mix(pane,vec3(.02,.13,.34),smoothstep(.37,1.35,alt));
  vec3 evening=mix(vec3(1.47,.611,.305),vec3(.618,.273,.334),smoothstep(.015,.226,alt));
  evening=mix(evening,vec3(.065,.12,.29),smoothstep(.154,.602,alt));
  return mix(pane,evening,gold);
 }
 vec3 halo(vec3 d){
  float ang=distance(d,sun);
  float glow0=.08/(.072+ang)+.12*exp(-3.66*ang);
  float disc=1.-smoothstep(.026,.029,ang);
  return mix(vec3(1.068,.876,.612),vec3(1.32,.633,.188),gold)*glow0+vec3(3.6,2.8,1.38)*disc;
 }
`
const sky=skyBase+`
 void main(){
  vec3 d=normalize(w-cameraPosition);
  vec3 col=base(d);
  float a=d.y+.038;
  if(a>0.){
    vec2 p=d.xz*(3.63/(a+.062))+t*vec2(.023,.004);
    p*=vec2(.78,1.312);
    float thin=clouds(p*.545+34.);
    float field=clouds(p);
    float boundary=mix(.537,.472,gold);
    float mask=smoothstep(boundary-.039,boundary+.036,field);
    float depth=smoothstep(.456,.672,field);
    vec3 wool=mix(vec3(1.125,1.081,1.056),vec3(.49,.639,.81),depth);
    vec3 ember=mix(vec3(1.62,.784,.331),vec3(.428,.19,.271),depth);
    vec3 tint=mix(wool,ember,gold);
    col=mix(col,mix(col,tint,.366),smoothstep(.49,.68,thin));
    col=mix(col,tint,mask*smoothstep(.017,.178,a)*.91);
  }
  col+=halo(d);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
const water=skyBase+`
 uniform sampler2D mirror;
 uniform mat4 pv;
 uniform float simple;
 float waves(vec2 p){
  vec2 f=vec2(t*.53,-t*.934);
  return n(p*vec2(3.62,11.362)+f)*.46+n(p*vec2(2.149,6.816)-f.yx)*.35+n(p*vec2(13.92,28.56)+f*.69)*.19;
 }
 void main(){
  vec3 v=normalize(cameraPosition-w);
  float dist=length(cameraPosition-w);
  vec2 p=w.xz;
  float a=waves(p);
  vec2 ripple=vec2(a-waves(p+vec2(.061,0.)),a-waves(p+vec2(0.,.024)));
  vec3 norm=normalize(vec3(ripple.x*.374,1.,ripple.y*.627));
  vec3 r=reflect(-v,norm);
  vec4 clip=pv*vec4(w,1.);
  vec2 uv=clip.xy/clip.w*.5+.5;
  vec2 off=ripple*vec2(.041,.159)*clamp(13./dist,.4,1.);
  vec3 clouds=base(r)*.868;
  float edge=max(abs(uv.x-.5),abs(uv.y-.5));
  vec3 top=texture2D(mirror,clamp(uv+off,.005,.995)).rgb;
  top=mix(top,clouds,max(simple,smoothstep(.451,.5,edge)));
  vec3 shoal=mix(vec3(.081,.351,.329),vec3(.107,.159,.176),gold);
  shoal*=.79+.21*n(p*5.32)+.151*n(p*2.276)+.105*n(p*56.);
  float fres=pow(1.-clamp(dot(v,norm),0.,1.),2.55);
  vec3 col=mix(shoal,top,.215+.606*fres);
  col+=vec3(.77,.885,.925)*smoothstep(.827,.892,a)*.334;
  float g=max(0.,dot(sun,r));
  vec3 glint=mix(vec3(.986,.968,.712),vec3(1.,.612,.164),gold);
  col+=glint*(.259*pow(g,47.)+1.07*pow(g,510.)+2.36*pow(g,1900.));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
export function riverSky(scene){
 const rnd=rng(493),bytes=new Uint8Array(256*256)
 for(let i=0;i<bytes.length;i++)bytes[i]=rnd()*256
 const grain=new T.DataTexture(bytes,256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=grain.minFilter=T.LinearFilter
 grain.needsUpdate=true
 const W=mobile?320:608,H=mobile?176:352
 const mirror=new T.WebGLRenderTarget(W,H,{depthBuffer:true,stencilBuffer:false})
 const reflected=new T.PerspectiveCamera()
 const shade={grain:{value:grain},t:{value:0},gold:{value:0},sun:{value:sunlight.clone()},
  mirror:{value:mirror.texture},pv:{value:new T.Matrix4()},simple:{value:mobile?1:0}}
 const vault=new T.Mesh(new T.SphereGeometry(694,36,20),
   new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:vert,fragmentShader:sky,uniforms:shade}))
 vault.renderOrder=-4;vault.frustumCulled=false
 const ribbon=new T.Mesh(new T.PlaneGeometry(212,382),
   new T.ShaderMaterial({vertexShader:vert,fragmentShader:water,uniforms:shade}))
 ribbon.rotation.x=-Math.PI/2
 const sun=new T.DirectionalLight(0xffe8bd,2.908)
 sun.castShadow=!mobile
 sun.shadow.mapSize.setScalar(1024)
 Object.assign(sun.shadow.camera,{near:.2,far:93,left:-19,right:19,top:19,bottom:-19})
 sun.shadow.bias=-.000174;sun.shadow.normalBias=.039
 const air=new T.HemisphereLight(0xecf9ff,0xe0c7ae,1.696)
 scene.add(vault,ribbon,air,sun,sun.target)
 scene.fog=new T.FogExp2(0xe2ece6,.0061)
 const scratch=new V(),lastP=new V(1000,0,0),look=new V(),lastLook=new V()
 let stamp=-5,shadeAt=-6,lastGold=-1,prevFov=0
 const plane=new T.Plane(new V(0,1,0),-.006),P=new T.Vector4(),Q=new T.Vector4()
 function draw(renderer,camera,t,gold,anchor){
  shade.t.value=t;shade.gold.value=gold
  vault.position.copy(camera.position)
  const light=shade.sun.value.set(-.978,.382-gold*.252,-.293).normalize()
  sun.color.set(0xffedcd).lerp(new C(0xffa663),gold)
  sun.intensity=2.614-gold*.24
  air.intensity=1.619-.049*gold
  air.color.set(0xeeffff).lerp(new C(0xe3dcff),gold)
  scene.fog.color.set(0xdde9e9).lerp(new C(0xffb69b),gold)
  scene.fog.density=.0053+gold*.0007
  sun.target.position.copy(anchor)
  sun.position.copy(anchor).addScaledVector(scratch.copy(light).setY(.627-gold*.175),37)
  camera.updateMatrixWorld()
  const moved=lastP.distanceToSquared(camera.position)
  camera.getWorldDirection(look)
  const angle=look.distanceToSquared(lastLook),jump=moved>2||angle>.013||lastGold!==gold||Math.abs(prevFov-camera.fov)>2
  renderer.shadowMap.needsUpdate=!!(sun.castShadow&&(jump||t-shadeAt>.27&&moved>.35))
  if(renderer.shadowMap.needsUpdate)shadeAt=t
  // Render a reflected camera with an oblique near plane at the surface.
  // Low-power mode uses sky colour and specular ripples without a second pass.
  if(!mobile&&(jump||t-stamp>.2&&(angle>.000015||moved>.00056))){
   const target=renderer.getRenderTarget(),pos=camera.position
   reflected.position.set(pos.x,-pos.y,pos.z)
   reflected.up.set(0,1,0)
   reflected.lookAt(scratch.copy(look).setY(-look.y).add(reflected.position))
   reflected.updateMatrixWorld()
   reflected.projectionMatrix.copy(camera.projectionMatrix)
   const clip=plane.clone().applyMatrix4(reflected.matrixWorldInverse)
   P.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
   const m=reflected.projectionMatrix.elements
   Q.set((Math.sign(P.x)+m[8])/m[0],(Math.sign(P.y)+m[9])/m[5],-1,(1+m[10])/m[14])
   P.multiplyScalar(2/P.dot(Q))
   m[2]=P.x;m[6]=P.y;m[10]=P.z+1;m[14]=P.w
   shade.pv.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
   ribbon.visible=false;renderer.setRenderTarget(mirror)
   renderer.render(scene,reflected)
   renderer.setRenderTarget(target);ribbon.visible=true
   stamp=t;lastP.copy(pos);lastLook.copy(look);prevFov=camera.fov;lastGold=gold
  }
 }
 return {draw,sun,air,dispose(){mirror.dispose();grain.dispose();sun.shadow.dispose();for(let o of [vault,ribbon]){o.geometry.dispose();o.material.dispose()}}}
}
