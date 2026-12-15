import * as T from 'three'
import {release as free} from './arena.js'
import {anchors} from './infinity.js'
import {cosmicNoise} from './cosmos.js'
import {sealHands} from './sealHands.js'
import {reversal} from './reversal.js'
import {purpleFlight} from './purpleFlight.js'
import {polarFlight} from './polarFlight.js'
export const beats={
 J:{cut:3.78,travel:.56,tail:2.28,radius:3.673,name:'blue'},
 K:{cut:2.69,travel:.39,tail:2.11,radius:2.49,name:'red'},
 L:{cut:4.72,travel:.93,tail:2.78,radius:3.06,name:'purple'}
}
const V=T.Vector3,S=T.MathUtils.smoothstep,{max,min,PI,sin,cos}=Math
function group(root){const o=new T.Group();root.add(o);return o}
export function limitless({scene,player,camera,tier,prepare}){
 const root=new T.Group(),model=player.root,cut=group(root),flight=group(root)
 const u={pattern:{value:cosmicNoise()},seconds:{value:0},aspect:{value:1.77},detail:{value:0},
  eye:{value:new V()},toRoom:{value:new T.Matrix3()},latch:{value:new T.Vector2()},kind:{value:0}}
 const hands=sealHands(cut,model),posture=anchors(model),palm=model.getObjectByName('Bip01_R_Hand')
 reversal(cut,u)
 const purple=group(flight),redBlue=group(flight)
 const violet=purpleFlight(purple),polar=polarFlight(redBlue)
 const eye=new V(),target=new V(),anchor=new V(),latch=new V(),up=new V(0,1,0)
 const sight=new V(),sx=new V(),sy=new V(),screen=new V(),delta=new V()
 const back={fov:58,near:.107}
 function view(t,kind){
   const {center,x,y,z}=posture()
   hands.update(t,kind)
   const fit=max(1,min(1.62,1.568/camera.aspect))
   const local=(a,b,c)=>target.copy(center).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c)
   const from=(a,b,c)=>eye.copy(target).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c)
   function shoot(angle,roll=0){
     camera.position.copy(eye);camera.up.copy(y);camera.lookAt(target)
     camera.rotateZ(roll);camera.fov=angle*fit;camera.near=.011
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
     latch.copy(anchor).project(camera)
     u.latch.value.set(latch.x,latch.y)
   }
   // Keep the face and the finger at their screen marks while the elbow
   // and neck rotate. Solve the angular error in the actual view basis.
   function framePair(point,range,fov,roll,px,py){
     delta.subVectors(target,point)
     const hand=kind==='L'
     sight.copy(delta).normalize().multiplyScalar(hand?1:-1)
     const factor=Math.tan(fov*fit*PI/360),diff=delta.length()
     for(let i=0;i<5;i++){
       eye.copy(target).addScaledVector(sight,range)
       shoot(fov,roll)
       screen.copy(point).project(camera)
       sx.setFromMatrixColumn(camera.matrixWorld,0)
       sy.setFromMatrixColumn(camera.matrixWorld,1)
       const gain=(hand?1:-1)*factor*eye.distanceTo(point)/max(.01,diff)
       sight.addScaledVector(sx,(px-screen.x)*camera.aspect*gain).addScaledVector(sy,(py-screen.y)*gain).normalize()
     }
   }
   u.seconds.value=t;u.aspect.value=camera.aspect;u.detail.value=tier()
   if(kind==='L'){
     const s=S(t,0,4.222),fire=S(t,4.163,4.688)
     anchor.copy(hands.tip)
     target.copy(anchor).addScaledVector(y,.002)
     framePair(center,.287-.053*s+.149*fire,34.71-2.33*s+8.*fire,-.029+.086*s,.478-.026*s,.402+.039*s)
   }else if(kind==='K'){
     if(t<1.221){
       let f=S(t,0,1.376)
       anchor.copy(hands.tip)
       local(0,-.044,.001)
       framePair(anchor,anchor.distanceTo(target)+.383-.089*f,37.61-3.881*f,PI+.074-.09*f,-.154+.041*f,.314-.089*f)
     }else{
       let f=S(t,1.196,2.693)
       local(0,-.021,.0)
       framePair(hands.tip,hands.tip.distanceTo(target)+.231-.048*f,27.674-1.338*f,PI+.036-.076*f,-.327-.248*f,.208+.085*f)
       u.latch.value.set(.006,-.055)
     }
   }else{
     palm.getWorldPosition(anchor)
     if(t<1.39){
       let f=S(t,.42,1.379)
       local(.021,-.197+.187*f,.042)
       anchor.addScaledVector(y,.165-.072*f).addScaledVector(z,.054)
       from(-.227+.641*f,.054-.177*f,1.168+.131*f)
       shoot(39.52+.629*f,-.221+.372*f)
     }else if(t<2.718){
       let f=S(t,1.389,2.813)
       anchor.addScaledVector(y,.119)
       local(-.128,.093,.092)
       from(.846-.467*f,-.468,.749+.317*f)
       shoot(48.413-6.351*f,.246-.156*f)
     }else{
       let f=S(t,2.72,3.821)
       local(-.139,-.092,.14)
       anchor.addScaledVector(y,.103)
       from(-.473+.437*f,-.101,1.573-.167*f)
       shoot(43.161+5.314*f,-.111+.16*f)
     }
   }
 }
 function begin(q){
   back.fov=camera.fov;back.near=camera.near
   u.kind.value='JKL'.indexOf(q.kind)
   cut.visible=true;flight.visible=false;scene.add(root)
   purple.visible=q.kind==='L';redBlue.visible=!purple.visible
 }
 function release(){
   cut.visible=false;flight.visible=true
   camera.up.copy(up);camera.fov=back.fov;camera.near=back.near
   camera.updateProjectionMatrix()
 }
 function stop(){root.removeFromParent();flight.visible=false}
 function paint(q){
   if(cut.visible)view(q.t,q.kind)
   else if(q.kind==='L')violet(q.t-q.cut,q.start,q.dest,tier()===2)
   else polar(q.t-q.cut,q.start,q.dest,tier()===2,q.kind)
 }
 prepare(root)
 return {begin,paint,release,stop,dispose(){free(root)}}
}
