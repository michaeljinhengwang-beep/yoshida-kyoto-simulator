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
  bone.parent.getWorldQuaternion(parent).normalize()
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
 function limbIK(s,x,y,z,dx,dy,dz,leg){
  const p=s+(leg?'Thigh':'UpperArm'),k=s+(leg?'Calf':'Forearm'),w=s+(leg?'Foot':'Hand')
  locate(nodes.get(p),shoulder)
  locate(nodes.get(k),elbow)
  locate(nodes.get(w),wrist)
  const A=shoulder.distanceTo(elbow),B=elbow.distanceTo(wrist)
  target.set(x,y,z);axis.copy(target).sub(shoulder)
  const L=T.MathUtils.clamp(axis.length(),Math.abs(A-B)+.001,A+B-.0005)
  axis.normalize();pole.set(dx,dy,dz);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const along=(A*A+L*L-B*B)/(2*L)
  elbow.copy(axis).multiplyScalar(along).addScaledVector(pole,Math.sqrt(max(0,A*A-along*along)))
  point(p,k,elbow.x,elbow.y,elbow.z)
  locate(nodes.get(k),elbow);target.sub(elbow)
  point(k,w,target.x,target.y,target.z)
 }
 const armIK=(s,x,y,z,dx,dy,dz)=>limbIK(s,x,y,z,dx,dy,dz,false)
 // Fit a palm plane through the index and little knuckles before curling
 // each digit around an axle. Solve in actor space even on a leaning bike.
 const knuckle=new V(),across=new V(),side=new V(),to=new V(),start=new Q(),stop=new Q(),mat=new T.Matrix4()
 function grip(s,f,cycle,key=null){
  const hand=s+'Hand'
  locate(nodes.get(hand),wrist)
  locate(nodes.get(s+'Finger1'),across);locate(nodes.get(s+'Finger4'),knuckle)
  to.lerpVectors(across,knuckle,.5).sub(wrist).normalize()
  across.sub(knuckle).normalize()
  side.crossVectors(across,to).normalize();across.crossVectors(to,side).normalize()
  start.setFromRotationMatrix(mat.makeBasis(across,to,side))
  across.set(-f,0,0)
  if(key)to.set(0,-.068,-.9977)
  else if(cycle)to.set(0,-.167,-.986)
  else to.set(0,.994,-.11)
  side.crossVectors(across,to).normalize()
  stop.setFromRotationMatrix(mat.makeBasis(across,to,side)).multiply(start.invert())
  rotate(hand,stop)
  for(let i=1;i<=4;i++){
   const j=s+'Finger'+i
   if(key){
    const stroke=key.bell?i===1?1:.03:max(0,cos(key.phase*1.391+i*2.709))
    point(j,j+'1',(i-2)*.11*f,-.21-.214*stroke,-.971)
    point(j+'1',j+'2',.09*f,-.32-.43*stroke,-.678)
    tip(j+'2',-.38-.32*stroke)
   }else if(cycle){
    point(j,j+'1',0,-.97,.11)
    point(j+'1',j+'2',0,-.31,1)
    tip(j+'2',-.782)
   }else{
    point(j,j+'1',0,-.133,1)
    point(j+'1',j+'2',0,-1,.44)
    tip(j+'2',.61)
   }
  }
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
   armIK('R_',o.grip??.328,o.carry?1.16:1.193,-.272,.419,-1,.043)
   if(o.carry){
    point('R_Hand','R_Finger1',-.144,.371,-1)
    for(let i=1;i<=4;i++){
     const j='R_Finger'+i
     point(j,j+'1',-.964,.01,-.611)
     point(j+'1',j+'2',-.594,0,.922)
    }
   }
  }else if(mode==='hoop'){
   // Hands follow the same local ball centre as the pass and jump arc.
   const guard=o.guard,high=o.release||0,down=o.sink||0
   tip('Spine1',-.156*down+.046*high)
   tip('Neck',.166*high-.179*down)
   if(down>.002){
    pelvis(0,(o.short?.911:.931)-.152*down,.063*down)
    for(const [i,s] of both.entries()){
     const f=i*2-1
     limbIK(s,f*.216,.104,f*.089-.051,f*.15,-.08,-1,true)
     point(s+'Foot',s+'Toe0',f*.057,-.634,-1)
    }
   }
   for(const [i,s] of both.entries()){
    const f=i*2-1
    if(guard){
     armIK(s,f*(.498-.301*high),1.194+.582*high+.091*sin(phase+f),-.283-.074*f,f,-.2,.398)
     point(s+'Hand',s+'Finger2',f*.622,.595+high,-.271)
    }else if(o.hand){
     const [x,y,z]=o.hand
     const wristOffset=high>.02?.119:.148
     armIK(s,x+f*wristOffset,y-.044-.038*high,z+.105,f*.793,-1,.098)
     point(s+'Hand',s+'Finger2',-f*.282,.317+high*.151,-1)
     for(let j=1;j<=4;j++)point(s+'Finger'+j,s+'Finger'+j+'1',-f*.236,.317+(2-j)*.189,-.934)
    }
   }
  }else if(mode==='photo'){
   const f=o.left?-1:1,s=f<0?'L_':'R_',Vsign=o.sign==='victory'
   const p=locate(nodes.get('Head'),new V())
   armIK(s,p.x+f*(Vsign?.189:.249),p.y-(Vsign?.132:.095),p.z-.229,f,-1,.195)
   const hand=s+'Hand'
   locate(nodes.get(hand),wrist)
   locate(nodes.get(s+'Finger1'),across);locate(nodes.get(s+'Finger4'),knuckle)
   to.lerpVectors(across,knuckle,.5).sub(wrist).normalize()
   across.sub(knuckle).normalize()
   side.crossVectors(across,to).normalize();across.crossVectors(to,side).normalize()
   start.setFromRotationMatrix(mat.makeBasis(across,to,side))
   to.set(.134*f,.986,-.084).normalize()
   across.set(-f,.13,.131).normalize()
   side.crossVectors(across,to).normalize();across.crossVectors(to,side).normalize()
   stop.setFromRotationMatrix(mat.makeBasis(across,to,side)).multiply(start.invert())
   rotate(hand,stop)
   for(let i=1;i<=4;i++){
    const j=s+'Finger'+i
    if(Vsign&&i>2){
     point(j,j+'1',0,.22,-1)
     point(j+'1',j+'2',0,-.94,-.16)
     tip(j+'2',-1.01)
    }else{
     const dx=-f*(Vsign?(i===1?.197:-.319):.306-i*.146)
     point(j,j+'1',dx,1,-.07)
     point(j+'1',j+'2',dx,1,-.155)
    }
   }
  }else if(mode==='speak'){
   // Volume of the gesture is set by the line. Aim the wrist relative
   // to the actual head; adult heights and hand lengths vary by rig.
   const bone=nodes.get('Head'),w=min(1,k*1.07),small=o.small?.93:1
   const hand=(s,goal,palm)=>{
    locate(nodes.get(s+'Hand'),wrist)
    const t=new V(...goal).lerp(wrist,1-w)
    armIK(s,t.x,t.y,t.z,s==='R_'?.93:-.93,-1,.34)
    point(s+'Hand',s+'Finger1',...palm,w)
   }
   tip('Spine1',-.038*k)
   if(o.sign==='question'||o.sign==='glasses'){
    tip('Neck',-.083*k+.026*sin(phase*4.2))
    const p=locate(bone,new V())
    if(o.sign==='glasses'){
     hand('R_',[p.x+.169,p.y-.088,p.z-.225],[-.552,.857,.391])
     point('R_Finger1','R_Finger11',-.511,.667,.693,w)
     for(let j=2;j<=4;j++)point('R_Finger'+j,'R_Finger'+j+'1',-.12,.185,-.942,w)
    }else{
     hand('L_',[-.217,1.177,-.341],[.762,.41,-.5])
    }
   }else if(o.sign==='wipe'){
    const p=locate(bone,new V())
    hand('R_',[p.x+.192-.122*k,p.y-.039,p.z-.223],[-.786,.56,.285])
    tip('Neck',-.138*k)
   }else if(o.sign==='box'||o.sign==='keys'){
    hand('R_',[.113,small*(1.228+.019*cos(phase*3)),-.293],[-.566,.531,-.569])
    if(o.sign==='box')hand('L_',[-.142,1.141,-.34],[.845,.291,-.2])
    tip('Neck',-.105*k)
   }else if(o.sign==='wait'){
    tip('Neck',-.259*k)
    hand('L_',[-.038,1.099*small,-.304],[.921,.116,-.143])
    hand('R_',[.108,1.235*small,-.253],[-.868,-.206,-.24])
   }else if(o.sign==='chest'){
    hand('R_',[.081,1.277*small,-.211],[-.277,.942,.058])
   }else{
    hand('R_',[.234,1.292*small,-.289],[.319,.98,.013])
    hand('L_',[-.21,1.139*small,-.26],[.26,.701,-.3])
   }
  }else if(mode==='cycle'){
   pelvis(0,.921,.014)
   tip('Spine',-.575);tip('Neck',.45)
   for(let [i,s] of both.entries()){
    const f=i*2-1,Z=sin(phase)*.162*f-.121,Y=cos(phase)*.162*f+.389
    limbIK(s,f*.137,Y+.093,Z+.097,.092*f,.225,-1,true)
    point(s+'Foot',s+'Toe0',0,-.623,-1)
    armIK(s,f*.256,1.091,-.508,f*.881,-1,.412)
    grip(s,f,true)
   }
  }else if(mode==='piano'){
   tip('Spine',-.106+.031*cos(phase*.5));tip('Neck',-.164+.077*sin(phase*.46))
   for(const [i,s] of both.entries()){
    const f=i*2-1
    const pad=o.pad,hit=sin(phase*2+i*1.931)
    if(o.bell){
     if(i===1){armIK(s,.022+.102*cos(phase),1.073-.027*cos(phase*2),-.322,.851,-1,.31);grip(s,f,false,{bell:true,phase})}
     continue
    }
    armIK(s,f*((pad?.116:.198)+.049*cos(phase*.52+i*1.3)),(pad?1.031:1.002)+(pad?.019:.008)*hit,-.312,f*.432,-1,.323)
    grip(s,f,false,{phase:phase+i*1.4})
   }
  }else if(mode==='spot'){
   tip('Spine',-.21+.108*k-.15*(o.rest||0));tip('Neck',-.146)
   for(const [i,s] of both.entries()){
    const f=i*2-1
    armIK(s,f*.387,1.014+.082*k,-.446+.078*(o.rest||0),f,-.41,.33)
    point(s+'Hand',s+'Finger1',0,-.467,-1)
   }
  }else if(mode==='flex'||mode==='pull'||mode==='stretch'||mode==='bench'){
   if(mode==='pull')pelvis(0,1.024+.351*k,.117)
   if(mode==='stretch')tip('Spine',-k*.661)
   if(mode==='bench'){
    model.quaternion.premultiply(angle.setFromAxisAngle(X,Math.PI*.5))
    model.updateMatrixWorld(true);pelvis(0,.531,0)
    tip('Spine',-.097*(o.rest||0))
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
     limbIK(s,f*.191,.105,-.555,f*.176,1,-.74,true)
     point(s+'Foot',s+'Toe0',0,-.675,-1)
     const rest=o.rest||0
     armIK(s,f*.244,.681+.233*k+f*.032*(o.tilt||0)+(.291-.233*k)*rest,.403+.157*rest,f,-.195,-.594)
     grip(s,f,false)
    }else{
     point(s+'UpperArm',s+'Forearm',f*.071,-.693,-.725)
     point(s+'Forearm',s+'Hand',-f*.19,-.567,-.8)
    }
   }
  }
 }
 return {reset,apply}
}
