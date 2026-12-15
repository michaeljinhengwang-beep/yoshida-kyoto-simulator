// Positions are calculated from the active skeleton. The right palm follows the
// ball to the release point and the left hand guides it from the side.
import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion
const {max,min,sqrt}=Math
const {clamp,smoothstep:smooth}=T.MathUtils
function point(b){return b.getWorldPosition(new V())}
function rotation(b){return b.getWorldQuaternion(new Q())}
function aim(b,c,vec){
 const before=point(c).sub(point(b)).normalize()
 const world=new Q().setFromUnitVectors(before,vec.clone().normalize()).multiply(rotation(b))
 b.quaternion.copy(rotation(b.parent).invert().multiply(world))
}
function reach(a,b,c,goal,pole,weight){
 if(!(a&&b&&c)||weight<.002)return
 const q1=a.quaternion.clone(),q2=b.quaternion.clone()
 const A=point(a),B=point(b),C=point(c)
 const l=A.distanceTo(B),r=B.distanceTo(C)
 const arm=goal.clone().sub(A)
 const dist=clamp(arm.length(),Math.abs(l-r)+.001,l+r-.003)
 arm.normalize()
 const tangent=pole.clone().addScaledVector(arm,-arm.dot(pole)).normalize()
 const t=(l*l-r*r+dist*dist)*.5/dist
 const elbow=arm.clone().multiplyScalar(t).addScaledVector(tangent,sqrt(max(0,l*l-t*t)))
 aim(a,b,elbow)
 aim(b,c,arm.multiplyScalar(dist).sub(elbow))
 a.quaternion.slerp(q1,1-weight)
 b.quaternion.slerp(q2,1-weight)
}
export function shootingPose(player){
 const root=player.root,bones={},undo=[],legs=[],arms=[]
 root.traverse(b=>{if(b.isBone)bones[b.name.slice(6)]=b})
 for(let s of [-1,1]){
  const limb=(...names)=>names.map(n=>bones[(s===1?'R_':'L_')+n])
  let arm=limb('UpperArm','Forearm','Hand','Finger2')
  let leg=limb('Thigh','Calf','Foot')
  arms.push(arm);legs.push(leg)
  for(let b of [...arm.slice(0,3),...leg])if(b)undo.push([b,b.quaternion.clone()])
 }
 function restore(){
  for(const [b,q] of undo)b.quaternion.copy(q)
  root.position.copy(home)
 }
 const home=root.position.clone()
 const shoulder=point(arms[1][0]).y-home.y
 function animate(dt,clock,place,charge,settle,releaseTime){
  restore()
  root.position.copy(place);home.copy(place)
  player.update(dt,{time:clock})
  for(let [b,q] of undo)q.copy(b.quaternion)
  const shot=releaseTime>=0,age=releaseTime
  const end=shot&&age>.16?smooth(age,.16,.658):0
  const lift=shot?smooth(age,-.013,.187):0
  const bend=(1-lift)*charge
  const follow=shot?smooth(age,.161,.33):0
  const jump=shot&&age<.432&&age>.09?.089*Math.sin((age-.09)/.342*Math.PI):0
  const dip=-.124*bend-.055*(shot?Math.max(0,1-Math.abs(age-.514)*10):0)
  const foots=legs.map(l=>l[2]?point(l[2]):null)
  root.position.y+=jump+dip
  const pt=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion).add(root.position)
  const dir=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion)
  for(let j=0;j<2;j++)if(foots[j]&&dip<-.002)reach(...legs[j],foots[j],dir(j?.22:-.22,-.03,-1),1)
  const level=shoulder-.207+.493*bend+.703*lift
  const forward=.381+.042*bend-.07*lift+.039*follow
  const ball=pt(.118,level,-forward)
  const w=settle*(1-end)
  for(let j=0;j<2;j++){
   let [upper,fore,palm,finger]=arms[j]
   const wrist=j?pt(.16,level-.107-.025*lift,-forward+.109-.118*follow):pt(-.037-.151*lift,level-.061-.216*lift,-forward+.034-.085*lift)
   reach(upper,fore,palm,wrist,dir(j?.39:-.86,-1,-.674),w)
   if(finger){
    let old=palm.quaternion.clone()
    aim(palm,finger,j?dir(-.22,.565-follow*1.6,-1):dir(.321,.631,-.98))
    palm.quaternion.slerp(old,1-w)
   }
  }
  return ball
 }
 return {animate,restore,shoulder}
}
