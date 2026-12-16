import * as T from 'three'
// Pose adjustments are applied after the student's clip, in character
// coordinates. Every touched joint is restored before the next mixer tick.
const V=T.Vector3,Q=T.Quaternion,X=new V(1,0,0),{sin,cos,min,max}=Math
const both=['L_','R_']
export function poses(root,model){
 const nodes=new Map(),hips=model.getObjectByName('Bip01_Pelvis')
 model.traverse(b=>{if(b.isBone)nodes.set(b.name.replace('Bip01_',''),b)})
 const touched=new Set(),scale=model.scale.clone(),home=model.position.clone(),rotation=model.quaternion.clone()
 const a=new V(),b=new V(),d=new V(),dir=new V(),q=new Q(),turn=new Q(),parent=new Q(),rootQ=new Q(),inverse=new T.Matrix4()
 function reset(){
  for(let b of touched){const o=b.userData.plainPose;b.quaternion.copy(o.rotation);b.scale.copy(o.scale)}
  if(touched.size){
   model.position.copy(home);model.scale.copy(scale);model.quaternion.copy(rotation)
   touched.clear()
  }
 }
 function store(b){
  if(touched.has(b))return
  const p=b.userData.plainPose??={rotation:new Q(),scale:new V()}
  p.rotation.copy(b.quaternion);p.scale.copy(b.scale);touched.add(b)
 }
 function rotate(n,delta){
  const bone=nodes.get(n)
  if(!bone)return
  store(bone)
  bone.parent.getWorldQuaternion(parent)
  q.copy(parent).invert().multiply(rootQ)
  turn.copy(q).multiply(delta).multiply(q.invert())
  bone.quaternion.premultiply(turn)
  bone.updateMatrixWorld(true)
 }
 function locate(bone,out){out.setFromMatrixPosition(bone.matrixWorld).applyMatrix4(inverse);return out}
 function point(j,child,x,y,z,amount=1){
  const bone=nodes.get(j),next=nodes.get(child)
  if(!bone||!next)return
  locate(bone,a);locate(next,b)
  dir.set(x,y,z).normalize()
  const delta=new Q().setFromUnitVectors(b.sub(a).normalize(),dir)
  if(amount<1)delta.slerp(identity,1-amount)
  rotate(j,delta)
 }
 const identity=new Q(),angle=new Q()
 const shoulder=new V(),elbow=new V(),target=new V(),pole=new V(),axis=new V(),wrist=new V()
 function armIK(s,x,y,z,dx,dy,dz){
  locate(nodes.get(s+'UpperArm'),shoulder)
  locate(nodes.get(s+'Forearm'),elbow)
  locate(nodes.get(s+'Hand'),wrist)
  const A=shoulder.distanceTo(elbow),B=elbow.distanceTo(wrist)
  target.set(x,y,z);axis.copy(target).sub(shoulder)
  const L=T.MathUtils.clamp(axis.length(),Math.abs(A-B)+.001,A+B-.0005)
  axis.normalize();pole.set(dx,dy,dz);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const along=(A*A+L*L-B*B)/(2*L)
  elbow.copy(axis).multiplyScalar(along).addScaledVector(pole,Math.sqrt(max(0,A*A-along*along)))
  point(s+'UpperArm',s+'Forearm',elbow.x,elbow.y,elbow.z)
  locate(nodes.get(s+'Forearm'),elbow);target.sub(elbow)
  point(s+'Forearm',s+'Hand',target.x,target.y,target.z)
 }
 function tip(j,rad){rotate(j,angle.setFromAxisAngle(X,rad))}
 function pelvis(x,y,z){
  locate(hips,a)
  model.position.x+=x-a.x;model.position.y+=y-a.y;model.position.z+=z-a.z
  model.updateMatrixWorld(true)
 }
 function apply(o){
  if(!hips)return
  const {mode='',weight=1,phase=0,build=0,posture=0}=o
  const k=T.MathUtils.clamp(weight,0,1)
  root.updateWorldMatrix(true,true)
  root.getWorldQuaternion(rootQ);inverse.copy(root.matrixWorld).invert()
  if(build||posture){
   model.scale.x=scale.x*(1+.034*build)
   for(const n of ['Spine2','L_UpperArm','R_UpperArm']){
    const part=nodes.get(n)
    if(!part)continue
    store(part)
    const b=n==='Spine2'?.029:.052
    part.scale.y*=1+b*build;part.scale.z*=1+b*build
   }
   model.updateMatrixWorld(true)
   tip('Spine1',.056*posture);tip('Neck',.096*posture)
  }
  if(!mode)return
  if(mode==='crouch'||mode==='squat'){
   const tired=mode==='crouch',depth=k*(tired?.535:.39),shin=(tired?.66:.53)*k
   const thigh=Math.acos(T.MathUtils.clamp((.811-depth-.395*cos(shin))/.418,-1,1))
   pelvis(0,.906-depth,.418*sin(thigh)-.395*sin(shin))
   tip('Spine',-(tired?.71:.31)*k);tip('Neck',tired?-k*.289:.246*k)
   for(let [i,s] of both.entries()){
    const f=i*2-1
    point(s+'Thigh',s+'Calf',f*.132*k,-cos(thigh),-sin(thigh))
    point(s+'Calf',s+'Foot',f*.047*k,-cos(shin),sin(shin))
    point(s+'Foot',s+'Toe0',0,-.221,-1)
    point(s+'UpperArm',s+'Forearm',f*.131,-.873,-.382,k)
    point(s+'Forearm',s+'Hand',-f*.28,tired?-.717:.544,-.677,k)
   }
  }else if(mode==='umbrella'){
   armIK('R_',o.grip??.328,1.193,-.274,.419,-1,.043)
  }else if(mode==='cycle'){
   pelvis(0,.921,.014)
   tip('Spine',-.477);tip('Neck',.352)
   for(let [i,s] of both.entries()){
    const f=i*2-1,Z=sin(phase)*.162*f-.121,Y=cos(phase)*.162*f+.389
    const length=min(.81,Math.hypot(.921-Y,Z))
    const theta=Math.atan2(-Z,.921-Y)+Math.acos(T.MathUtils.clamp((length*length+.418**2-.395**2)/(.836*length),-1,1))
    point(s+'Thigh',s+'Calf',f*.049,-cos(theta),-sin(theta))
    locate(nodes.get(s+'Calf'),d)
    point(s+'Calf',s+'Foot',f*.133-d.x,Y-d.y,Z-d.z)
    point(s+'Foot',s+'Toe0',0,-.308,-1)
    point(s+'UpperArm',s+'Forearm',f*.352,-.72,-.62)
    locate(nodes.get(s+'Forearm'),d)
    point(s+'Forearm',s+'Hand',f*.245-d.x,1.071-d.y,-.576-d.z)
   }
  }else if(mode==='flex'||mode==='pull'||mode==='stretch'||mode==='bench'){
   if(mode==='pull')pelvis(0,1.024+.351*k,.117)
   if(mode==='stretch')tip('Spine',-k*.661)
   if(mode==='bench'){
    model.quaternion.premultiply(angle.setFromAxisAngle(X,Math.PI*.5))
    model.updateMatrixWorld(true);pelvis(0,.531,0)
   }
   for(let [i,s] of both.entries()){
    const f=i*2-1
    if(mode==='flex'){
     point(s+'UpperArm',s+'Forearm',f,.085,-.185,k)
     point(s+'Forearm',s+'Hand',-f*.351,1,-.262,k)
    }else if(mode==='pull'){
     armIK(s,f*.282,1.862,-.009,f,-.55,.852)
     point(s+'Thigh',s+'Calf',0,-1,-.46)
     point(s+'Calf',s+'Foot',0,-.633,.837)
    }else if(mode==='bench'){
     point(s+'Thigh',s+'Calf',.225*f,-.092,-1)
     point(s+'Calf',s+'Foot',0,-1,-.34)
     point(s+'Foot',s+'Toe0',0,-.221,-1)
     armIK(s,f*.254,.69+.233*k+f*.032*(o.tilt||0),.415,f,-.195,-.594)
    }else{
     point(s+'UpperArm',s+'Forearm',f*.071,-.693,-.725)
     point(s+'Forearm',s+'Hand',-f*.19,-.567,-.8)
    }
   }
  }
 }
 return {reset,apply}
}
