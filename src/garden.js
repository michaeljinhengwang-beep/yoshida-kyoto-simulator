import * as T from 'three'
import {release} from './arena.js'
import {anchors} from './infinity.js'
import {cosmicNoise,universeV,skyCode} from './cosmos.js'
import {gardenStage} from './gardenStage.js'
import {sealHands} from './sealHands.js'
export const GARDEN=9.4
const V=T.Vector3,S=T.MathUtils.smoothstep
const {sin,cos,max,min}=Math
// A sheet of ink thrown through the close-up. The droplets have spherical
// normals, hard specular edges and varying depth relative to the lens.
function inkDrops(root,u){
 const mesh=new T.PlaneGeometry(2,2),geo=new T.InstancedBufferGeometry()
 geo.index=mesh.index;geo.attributes=mesh.attributes
 let seed=19654,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const data=[]
 for(let i=0;i<156;i++)data.push(random()*2-1,random()*2-1,random(),random())
 geo.setAttribute('bead',new T.InstancedBufferAttribute(new Float32Array(data),4))
 geo.instanceCount=data.length/4
 const drops=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,transparent:true,
 vertexShader:`
 uniform float seconds,aspect;
 attribute vec4 bead;
 varying vec2 v;varying float focus,fade;
 void main(){
   float age=seconds-5.15;
   vec2 p=bead.xy*vec2(2.21,1.78);
   p.x-=age*(.164+bead.z*.254);
   p.y+=age*(.39+.43*bead.w)-.117*age*age;
   float r=.014+.093*pow(bead.z,5.);
   r*=1.-.94*exp(-dot(p-vec2(.21,.29),p-vec2(.21,.29))*9.);
   v=position.xy*1.19;focus=bead.z;
   fade=smoothstep(0.,.104,age)*(1.-smoothstep(2.065,2.20,age));
   vec2 d=v*r;
   d.y+=bead.z*.451*d.x;
   vec2 xy=p+vec2(d.x*1.42,d.y);
   gl_Position=vec4(xy.x/aspect,xy.y,.1,1.);
 }`,
 fragmentShader:`
 varying vec2 v;varying float focus,fade;
 void main(){
  float r=length(v);
  float blur=.053+.227*smoothstep(.89,1.,focus);
  if(r>1.+blur)discard;
  float z=sqrt(max(.0,1.-r*r));
  vec3 n=normalize(vec3(v,z));
  vec3 col=vec3(.002,.001,.006);
  float a=dot(n,normalize(vec3(.181,.76,.462)));
  col+=vec3(.99,.012,.004)*smoothstep(.37,.476,a);
  col+=vec3(1.78,.311,.111)*pow(max(0.,a),11.);
  col+=vec3(1.07,.026,.007)*pow(1.-z,3.)*.65;
  col+=vec3(1.476,.831,.274)*pow(max(0.,dot(n,normalize(vec3(.649,.381,.672)))),117.);
  gl_FragColor=vec4(col,(1.-smoothstep(1.-blur,1.+blur,r))*fade);
  #include <colorspace_fragment>
 }`}))
 drops.renderOrder=120;drops.frustumCulled=false;root.add(drops)
 return drops
}
export function garden({scene,player,camera,origin,tier,prepare}){
 const root=new T.Group(),model=player.root
 root.name='嵌合暗翳庭'
 const u={pattern:{value:cosmicNoise()},seconds:{value:0},aspect:{value:1.778},detail:{value:0},
  eye:{value:new V()},toRoom:{value:new T.Matrix3()},feet:{value:new V()},scaleY:{value:1080}}
 const stage=gardenStage(root,u),hands=sealHands(root,model,true),face=anchors(model,1)
 const drops=inkDrops(root,u)
 const front=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthWrite:false,transparent:true,depthTest:false,
 vertexShader:universeV,fragmentShader:skyCode+`
 void main(){
  float t=seconds;
  float shadow=smoothstep(.43,1.61,length(coord*vec2(.93,1.1)));
  float r=smoothstep(4.83,5.156,t)*(1.-smoothstep(7.23,7.51,t));
  float impact=exp(-abs(t-3.2)*18.);
  float wave=smoothstep(2.91,3.23,t)*(1.-smoothstep(3.23,3.53,t));
  float mask=turbulence(coord*1.13+t*.78)+.12*coord.y-.42;
  float lick=smoothstep(.47,.59,wave+mask);
  vec3 v=mix(vec3(.001,.001,.004),vec3(.121,.004,.001),r*shadow);
  gl_FragColor=vec4(v+vec3(1.23,.065,.004)*impact,sat(lick*(.62+.342*impact)+.51*shadow));
  #include <colorspace_fragment>
 }`}))
 front.frustumCulled=false;front.renderOrder=116;root.add(front)
 const eye=new V(),target=new V(),up=new V(0,1,0)
 let yaw=0
 function sync(){
   u.eye.value.copy(camera.position).sub(origin).applyMatrix3(u.toRoom.value)
   u.feet.value.copy(model.position).sub(origin).applyMatrix3(u.toRoom.value)
 }
 function update(t){
   u.aspect.value=camera.aspect;u.seconds.value=t;u.detail.value=tier()
   u.scaleY.value=min(1080,innerHeight*(devicePixelRatio||1))
   drops.visible=t>=5.15&&t<7.35;front.visible=t<9.4
   stage(t,tier()===2);sync()
 }
 function view(t){
   const {x,y,z,center}=face()
   hands.update(t)
   const fit=max(1,min(1.44,1.48/camera.aspect))
   const local=(a,b,d)=>target.copy(center).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d)
   const look=(a,b,d)=>eye.copy(target).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d)
   camera.up.copy(up)
   function shoot(fov,roll=0){
    camera.position.copy(eye);camera.lookAt(target);camera.rotateZ(roll)
    camera.fov=fov*fit;camera.near=.011;camera.updateProjectionMatrix();camera.updateMatrixWorld()
    sync()
   }
   const place=(a,b,c)=>eye.set(a,b,c).applyAxisAngle(up,-yaw).add(origin)
   if(t<1.31){
     let f=S(t,.02,1.49)
     target.copy(hands.tip);target.y+=.001
     place(-.052+.041*f,1.504-.075*f,-.616+.035*f)
     shoot(26.1-3.47*f,-.041+.066*f)
   }else if(t<2.674){
     let f=S(t,1.32,2.749)
     local(.004,-.033+.041*f,0)
     look(.028-.05*f,.016-.047*f,.284-.073*f)
     camera.up.copy(y);shoot(30.74-7.432*f,.029-.084*f)
   }else if(t<3.2){
     const f=S(t,2.69,3.35)
     target.copy(origin);target.y=origin.y+1.14-.291*f
     place(-.17+f*.34,.816+.163*f,-2.37-f*2.096)
     shoot(37+f*5,-.021+.048*f)
   }else if(t<5.15){
     const f=S(t,3.23,5.431),a=3.39-f*.83
     target.copy(origin);target.y+=.51
     place(sin(a)*(4.46+f*11.5),1.597+f*14.237,cos(a)*(4.46+f*11.5))
     shoot(53.6+6*f,.107*(1.-f))
   }else if(t<7.35){
     const f=S(t,5.06,7.457)
     local(.017,-.059+.019*f,.001)
     look(.095-.043*f,-.067+.048*f,.369-.077*f)
     shoot(39.66-3.7*f,.253-.103*f)
   }else{
     const f=S(t,7.346,GARDEN),a=yaw-1.09*(1.-f),d=7.17-f*2.57
     eye.set(-sin(a)*d,3.134-f*1.402,cos(a)*d).add(origin)
     target.set(sin(a)*d,d*(-.26+.283*f),-cos(a)*d).add(eye)
     shoot(64.31-6.31*f,-.081*(1.-f))
   }
 }
 function reveal(){
   hands.group.visible=drops.visible=front.visible=false
   model.visible=true;camera.up.copy(up);camera.near=.107;camera.fov=58;camera.updateProjectionMatrix()
 }
 function leave(){reveal();root.removeFromParent()}
 prepare(root)
 return {view,sync,update,leave,reveal,cover(on){root.visible=!on},dispose(){leave();release(root)},
  enter(angle){
    yaw=angle;root.rotation.y=-angle;root.position.copy(origin);scene.add(root)
    u.toRoom.value.setFromMatrix4(new T.Matrix4().makeRotationY(yaw));update(0)
  }}
}
