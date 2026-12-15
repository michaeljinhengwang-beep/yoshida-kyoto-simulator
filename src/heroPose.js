import * as T from 'three'
const V=T.Vector3, Q=T.Quaternion
const norm=a=>new V(...a).normalize()
const frame=(ahead,palm)=>{
 const x=ahead.clone().normalize(),z=new V().crossVectors(x,palm).normalize()
 const y=new V().crossVectors(z,x)
 return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
const pos=b=>b.getWorldPosition(new V())
const rot=b=>b.getWorldQuaternion(new Q())
const toLocal=(b,q)=>rot(b.parent).invert().multiply(q)

// Pose landmarks are placed in model space once. The elbow is solved as
// the intersection of spheres with radii set by the actual rig lengths.
export function rigPoses(rig,h,clip){
 const nodes={},base={},fist={}
 rig.traverse(node=>{
   if(!node.isBone)return
   const key=node.name.substring(6)
   nodes[key]=node;base[key]=node.quaternion.clone()
 })
 for(const track of clip.tracks){
   if(!track.name.includes('Finger'))continue
   const name=track.name.split('.')[0].slice(6)
   fist[name]=new Q().fromArray(track.createInterpolant().evaluate(0))
 }
 // The source sprint closes the left hand while the right remains
 // partially open. Mirror the closed grip for both hands during strikes.
 for(const key in fist)if(key.startsWith('L_')){
   const q=fist[key]
   fist['R_'+key.slice(2)]=new Q(-q.x,-q.y,q.z,q.w)
 }
 function reset(){
   for(const id in base)nodes[id].quaternion.copy(base[id])
   rig.updateMatrixWorld(true)
 }
 function capture(){
   const out={}
   for(const id in base)if(!nodes[id].quaternion.equals(base[id]))out[id]=nodes[id].quaternion.clone()
   reset()
   return out
 }
 function aim(bone,next,desired){
   const cur=pos(next).sub(pos(bone)).normalize()
   const target=new Q().setFromUnitVectors(cur,desired.clone().normalize()).multiply(rot(bone))
   bone.quaternion.copy(toLocal(bone,target))
 }
 function shift(key,axis,a){
   const b=nodes[key]
   b.quaternion.copy(toLocal(b,new Q().setFromAxisAngle(norm(axis),a).multiply(rot(b))))
 }
 const x=[1,0,0],y=[0,1,0],z=[0,0,1]
 function arm(s,point,bend,direction,side,sign=''){
   const label=s>0?'L_':'R_',arm=nodes[label+'UpperArm'],fore=nodes[label+'Forearm'],palm=nodes[label+'Hand']
   const wrist=new V(...point),pole=norm(bend)
   const a=pos(arm),b=pos(fore),c=pos(palm),l0=b.distanceTo(a),l1=c.distanceTo(b)
   const v=wrist.clone().sub(a),distance=T.MathUtils.clamp(v.length(),Math.abs(l0-l1)+.003,l0+l1-.005)
   v.normalize()
   const t=(l0*l0-l1*l1+distance*distance)/(2*distance)
   pole.addScaledVector(v,-v.dot(pole)).normalize()
   const elbowOffset=v.clone().multiplyScalar(t).addScaledVector(pole,Math.sqrt(Math.max(0,l0*l0-t*t)))
   aim(arm,fore,elbowOffset)
   aim(fore,palm,v.multiplyScalar(distance).sub(elbowOffset))
   const forward=norm(direction),edge=norm(side)
   const old=frame(pos(nodes[label+'Finger2']).sub(pos(palm)),pos(nodes[label+'Finger1']).sub(pos(nodes[label+'Finger4'])))
   const q=frame(forward,edge).multiply(old.invert()).multiply(rot(palm))
   palm.quaternion.copy(toLocal(palm,q))
   for(let i=0;i<5;i++){
     const key=label+'Finger'+i
     if(sign.includes(String(i))&&i>0){
       const line=forward.clone()
       if(sign==='Cross12'){
         // The index rolls over the middle finger with a depth offset.
         line.addScaledVector(edge,i===1?-.318:.344)
         line.addScaledVector(new V().crossVectors(edge,forward).normalize(),i===1?.176:-.139)
       }else if(sign==='V12')line.addScaledVector(edge,i===1?.167:-.178)
       else if(sign==='12')line.addScaledVector(edge,i===1?-.175:.18)
       else line.addScaledVector(edge,i===1?.18:i===4?-.18:0)
       aim(nodes[key],nodes[key+'1'],line)
       aim(nodes[key+'1'],nodes[key+'2'],line)
       nodes[key+'2'].quaternion.identity()
     }else{
       for(const suffix of ['','1','2']){
         const k=key+suffix
         if(fist[k])nodes[k].quaternion.slerp(fist[k],sign==='open'?.19:1)
       }
     }
   }
 }
 const poses={}
 reset()
 for(const s of [-1,1]){
   arm(s,[.41*s,.96,-.025],[s,-.2,-.7],[.31*s,-1,-.12],[.1*s,.03,1],'open')
   const a=s>0?'L_':'R_'
   shift(a+'Thigh',x,s>0?-.32:.13)
   shift(a+'Calf',x,s>0?.55:.16)
   shift(a+'Foot',x,.46)
 }
 shift('Spine1',x,-.086)
 shift('Head',x,.11)
 poses.fly=capture()
 if(h===0){
   arm(1,[.179,1.015,.066],[1,-.06,-.8],[-.33,-.89,-.32],[-.47,-.05,.81],'open')
   poses.rest=capture()
   // Hand-seal beats in the reference. Left hand pulls the collar down,
   // then the right hand comes into frame and crosses two raised fingers.
   const seal=(wrist,sign,nod,lean,grip)=>{
     shift('Spine2',y,.094);shift('Head',y,-.096)
     shift('Head',x,nod);shift('Head',z,lean)
     arm(-1,wrist,[-.36,-1,.18],[.076,1,-.112],[1,-.063,.42],sign)
     arm(1,grip,[.68,-1,-.24],[-.257,.936,-.257],[-.97,-.21,.29])
     return capture()
   }
   poses.grip=seal([-.227,1.132,.205],'',.149,.024,[.082,1.477,.182])
   poses.lift=seal([-.162,1.36,.267],'V12',.073,.013,[.091,1.437,.198])
   poses.split=seal([-.139,1.479,.208],'V12',.015,-.014,[.095,1.424,.198])
   poses.G=seal([-.123,1.478,.213],'Cross12',-.012,-.021,[.083,1.415,.206])
   shift('Spine2',y,.28);shift('Head',y,-.27)
   arm(-1,[-.13,1.506,.56],[-.61,-1,.11],[.12,.11,1],[.44,.86,-.1],'1')
   arm(1,[.32,1.006,.12],[1,-.08,-.4],[.06,-1,.16],[.11,.04,1],'open')
   poses.J=capture()
   shift('Spine1',y,.18);shift('Head',y,-.16)
   arm(-1,[-.184,1.5,.47],[-1,-1,0],[.13,.49,.81],[.88,0,-.13],'1234')
   arm(1,[.042,1.258,.28],[1,-1,-1],[-.89,.31,.27],[.12,.2,.81],'12')
   poses.K=capture()
   shift('Spine1',y,.255);shift('Head',y,-.26)
   arm(-1,[-.028,1.477,.551],[-.64,-1,.066],[.17,.37,1],[.88,.41,-.22],'12')
   arm(1,[.024,1.304,.354],[1,-1,-.5],[-.83,.14,.447],[.34,.89,.28],'open')
   poses.L=capture()
   // Gojo draws both palms together for Blue and swings the active arm
   // up, then cuts across the frame. Red and Purple use a foreshortened wrist.
   const weave=(turn,nod,lean,hand,target,other,secondary,style)=>{
     shift('Spine2',y,turn);shift('Head',y,-turn*.82)
     shift('Head',z,lean);shift('Head',x,nod)
     arm(-1,hand,[-.72,-1,.11],target,[.92,.33,.17],style)
     arm(1,other,[.81,-.89,.38],secondary,[-.59,.353,.708],style==='1234'?'1234':'')
     return capture()
   }
   poses.blue=weave(.177,.217,-.16,[-.166,1.27,.396],[.673,.694,.22],[.147,1.624,.362],[-.715,-.567,.231],'1234')
   poses.raise=weave(.243,-.228,.024,[-.287,1.888,.32],[-.09,.93,.272],[.436,1.289,.215],[.218,-.359,.821],'1234')
   poses.sweep=weave(.43,-.105,.183,[.103,1.659,.47],[.51,.347,.912],[.418,1.127,.071],[.612,-.912,.2],'1234')
   poses.castJ=weave(-.34,.072,-.097,[-.704,1.533,.102],[-.938,.131,.36],[.39,1.06,.127],[.297,-.925,.381],'1234')
   poses.castK=weave(.288,.03,.119,[-.115,1.44,.525],[.313,.51,.87],[.288,1.194,.302],[.073,.432,.681],'12')
   poses.redNear=weave(.131,.009,-.034,[-.021,1.575,.201],[.313,.51,.87],[.32,1.155,.139],[.073,.432,.681],'12')
   poses.castL=weave(.31,-.081,-.161,[-.19,1.478,.495],[.022,.11,.975],[.236,1.265,.166],[-.378,.713,.597],'12')
   poses.flick=weave(.354,-.154,-.236,[-.19,1.5,.561],[.057,.222,1.],[.253,1.21,.209],[-.151,.61,.794],'1234')
 }else if(h===1){
   shift('Spine1',x,.087);shift('Head',x,.056)
   arm(-1,[-.048,1.395,.313],[-.6,-1,.02],[.66,.74,.16],[.23,.13,-1],'14')
   arm(1,[.043,1.399,.364],[.63,-1,.02],[-.61,.71,-.37],[-.05,.55,1],'14')
   poses.G=capture()
   poses.J=poses.G
   const ritual=(y0,z0,wrist,nod,spine,stance)=>{
     shift('Spine1',x,spine);shift('Head',x,nod)
     for(let s of [-1,1]){
       const key=s>0?'L_':'R_'
       shift(key+'Thigh',z,s*stance)
       shift(key+'Thigh',x,-stance*.73)
       shift(key+'Calf',x,stance*1.47)
       shift(key+'Foot',x,-stance*.694)
       arm(s,[s*wrist,y0,z0],[s*.94,-.761,-.251],[-s,.27,.05],[s*.2,.99,.37])
     }
     return capture()
   }
   poses.clasp=ritual(1.371,.276,.128,.047,.054,.16)
   poses.bind=ritual(1.408,.297,.104,.16,.074,.227)
   poses.plunge=ritual(.995,.381,.091,.104,.536,.408)
   poses.glare=ritual(1.157,.329,.098,-.222,.369,.33)
   shift('Spine1',x,.051)
   for(const s of [-1,1])arm(s,[.045*s,1.478+s*.018,.282+s*.039],[s,-.82,-.1],[-.86*s,.488,.21],[s*.23,.42,1],'1234')
   poses.K=capture()
   shift('Spine1',x,.136)
   arm(-1,[-.104,1.452,.364],[-.86,-1,.08],[.75,.66,.17],[.44,.04,-1],'14')
   arm(1,[.081,1.414,.438],[.81,-1,.02],[-.744,.33,-.391],[-.052,.69,1],'14')
   poses.L=capture()
 }else{
   const box=(lead,strong,low)=>{
     shift('Spine1',y,-.17*lead);shift('Spine2',y,-.24*lead)
     shift('Spine1',x,strong?.18:.073);shift('Head',y,.36*lead)
     arm(lead,[.07*lead,low?1.19:1.458,strong?.695:.621],[lead,-1,-.26],[-.14*lead,low?-.33:.18,1],[.89*lead,.52,.03])
     arm(-lead,[-.184*lead,1.38,.213],[-lead,-1,-.03],[lead*.45,.9,.14],[-.36*lead,.2,-.85])
     return capture()
   }
   poses.J=box(-1,false,false)
   poses.K=box(1,false,true)
   poses.L=box(-1,true,false)
   poses.G=poses.L
   shift('Spine1',y,-.14)
   for(const s of [-1,1])arm(s,[s*.152,1.324,.245],[s,-1,-.1],[-s*.43,.89,.08],[s*.13,.09,-1])
   poses.ready=capture()
 }
 return poses
}

