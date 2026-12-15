import * as T from 'three'
import {cosmicNoise,voidMaterial} from './cosmos.js'
import {approach} from './influx.js'
import {drift,bubbles,bloomFront} from './liminal.js'
import {release} from './arena.js'
export const INTRO=13.2
const V=T.Vector3,M=T.Matrix3,{sin,cos,PI,max,min}=Math
const {lerp,smoothstep}=T.MathUtils
const S=(t,a,b)=>smoothstep(t,a,b)
// Camera marks on the deforming character. Barycentric interpolation uses
// the same animated skull as the eye drawing, even during an idle breath.
export function anchors(root,h=0){
 const face=root.getObjectByName('Face-'+h),uv=face.geometry.attributes.uv
 function point(x,y){
   const a=(.5+x/512)*64,i=Math.floor(a)
   let lower=0
   while(lower<uv.count/65-2&&uv.getY((lower+1)*65)<1-y/288)lower++
   const j=lower*65+i
   let s=a-i,k=(1-y/288-uv.getY(j))/(uv.getY(j+65)-uv.getY(j))
   const coeffs=[(1-s)*(1-k),s*(1-k),(1-s)*k,s*k],marks=[j,j+1,j+65,j+66]
   let p=new V(),z=new V()
   return ()=>{
     p.set(0,0,0)
     for(let k=0;k<4;k++)p.addScaledVector(face.getVertexPosition(marks[k],z),coeffs[k])
     return p.applyMatrix4(face.matrixWorld)
   }
 }
 const L=point(-36,146),R=point(36,146),nose=point(0,174),M=point(0,210)
 const x=new V(),y=new V(),z=new V(),center=new V()
 function update(){
   root.updateMatrixWorld(true)
   const a=L(),b=R()
   center.lerpVectors(a,b,.5)
   x.subVectors(b,a).normalize()
   y.subVectors(center,M()).normalize()
   z.crossVectors(x,y).normalize()
   if(z.dot(nose().sub(center))<0)z.negate()
   y.crossVectors(z,x).normalize()
   return {x,y,z,center}
 }
 return update
}
export function infinity({scene,player,camera,origin,tier,prepare}){
 const root=new T.Group(),model=player.root
 root.name='無量空処'
 const u={pattern:{value:cosmicNoise()},seconds:{value:0},aspect:{value:1.7778},detail:{value:0},
  eye:{value:new V()},toRoom:{value:new M()},scaleY:{value:1080}}
 const sky=voidMaterial(u),opening=approach(u)
 function quad(material){
  const o=new T.Mesh(new T.PlaneGeometry(2,2),material)
  o.frustumCulled=false;o.renderOrder=-84;root.add(o);return o
 }
 const space=quad(sky),skyline=quad(opening)
 const particle=drift(root,u),pearls=bubbles(root,u),veil=bloomFront(root,u)
 const posture=anchors(model)
 const mark=new V(),eye=new V(),up=new V(0,1,0)
 let yaw=0,showing=false
 const applyView=(t,roll=0)=>{
   camera.up.copy(up)
   camera.position.copy(eye);camera.lookAt(mark)
   if(roll)camera.rotateZ(roll)
   camera.fov=t;camera.near=.0082
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   u.eye.value.copy(camera.position).sub(origin).applyMatrix3(u.toRoom.value)
 }
 function view(t){
   if(!showing)return
   model.visible=t<7.852||t>=10.57
   if(t>=7.852&&t<10.57)return
   let {x,y,z,center}=posture()
   up.set(0,1,0)
   const local=(a,b,d)=>mark.copy(center).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d)
   const from=(a,b,d)=>eye.copy(mark).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d)
   const fit=max(1,min(1.51,1.532/camera.aspect))
   if(t<1.42){
    let s=S(t,0,1.79)
    local(.016,-.055+.015*s,.006)
    from(-.219+s*.086,-.023+s*.033,.154+s*.052)
    applyView((39-7.4*s)*fit,-.059+s*.042)
   }else if(t<2.56){
    let s=S(t,1.428,2.64)
    local(.034-.002*s,.001,0)
    from(.018-.011*s,.002,.124+.016*s)
    up.copy(y)
    applyView((16.19+5.216*s)*fit,-.079+.072*s)
   }else if(t<3.31){
    let s=S(t,2.54,3.76)
    local(.003*(1.-s),-.004-.021*s,.001)
    from(.014-.036*s,.004,.22+.138*s)
    up.copy(y)
    applyView((23.18+s*11.37)*fit,.012-.017*s)
   }else if(t<5.27){
    let s=S(t,3.057,5.633)
    local(-.021,-.046-.048*s,-.026)
    from(-.085+.106*s,.032-.091*s,.717+.358*s)
    applyView((39.34-3.41*s)*fit,.017*(1-s))
   }else if(t<6.17){
    let s=S(t,5.176,6.291)
    mark.copy(origin);mark.y+=.734
    eye.set(-2.074-s*2.87,5.29+3.472*s,-2.379+s*.37).applyAxisAngle(up,-yaw).add(origin)
    applyView(55+5*s,-.171+.215*s)
   }else if(t<7.852){
    let s=S(t,6.106,7.29),r=S(t,6.862,7.878)
    local(.008-r*.201,-.079-.342*r,-.071)
    from(.087+.168*s+2.32*r,.008+.279*r,.948+.214*s+1.29*r)
    mark.addScaledVector(x,3.76*S(t,7.163,7.85)).addScaledVector(z,-4.419*S(t,7.163,7.85))
    applyView((36.9+14.45*s)*fit,.024-.138*r)
   }else{
    let s=S(t,10.57,11.692),end=S(t,11.513,INTRO)
    let distance=3.69+1.682*s-.772*end
    const turn=yaw-.423*(1.-s)
    eye.set(-sin(turn)*distance,1.076+.662*s,.0+cos(turn)*distance).add(origin)
    mark.set(sin(turn)*distance,lerp(.002,.023,end)*distance,-cos(turn)*distance).add(eye)
    applyView(51.3+10.19*s-3.49*end,.057*(1.-s))
   }
 }
 function reveal(){
   showing=false;model.visible=true;camera.up.set(0,1,0)
   camera.near=.107;camera.fov=58;camera.updateProjectionMatrix()
 }
 function enter(angle){
   root.position.copy(origin);root.rotation.y=-angle;scene.add(root)
   yaw=angle;showing=true
   u.toRoom.value.setFromMatrix4(new T.Matrix4().makeRotationY(angle))
   update(0)
 }
 function sync(){u.eye.value.copy(camera.position).sub(origin).applyMatrix3(u.toRoom.value)}
 function update(t){
   u.aspect.value=camera.aspect
   sync()
   u.seconds.value=t;u.detail.value=tier()
   u.scaleY.value=min(1080,Math.round(innerHeight*(devicePixelRatio||1)))
   skyline.visible=t<11.483;space.visible=!skyline.visible
   particle(t,tier()===2);pearls(t);veil(t)
 }
 function leave(){
  if(showing)reveal();root.removeFromParent();model.visible=true
 }
 // Compile the RGBA16F variants once per selected character. Keep materials
 // and geometries resident during re-entry, release on costume/map changes.
 prepare(root)
 return {enter,update,view,sync,reveal,leave,cover(on){root.visible=!on},dispose(){leave();release(root)}}
}
