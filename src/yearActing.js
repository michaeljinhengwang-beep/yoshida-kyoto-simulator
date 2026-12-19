import * as T from 'three'
import {prop,group} from './yearProps.js'

const {sin,cos,max,min}=Math
const ease=(t,a,b)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const props={box:'PocketRadio',ear:'Earpiece',keys:'AwardKey'}

// Camera space is not used for placement. The little monitor travels
// with the hand until it has actually been accepted by the player.
export function acting(studio){
 const things={},set=group(studio)
 const v=new T.Vector3(),u=new T.Vector3(),mid=new T.Vector3()
 let cord,pts
 const clear=()=>{set.visible=false}
 function pose(id,reply,t){
  if(!reply||!reply.phase)return {}
  const phase=reply.phase,a=reply.response
  if(id==='mio'){
   if(phase==='headphones'){
    const take=a?ease(t,.42,1.47):0
    return {give:a?1-ease(t,.65,1.91):.24+.746*ease(t,.19,1.47),object:'ear',take,
      glance:(1-ease(t,.54,1.552))*.286,shy:!!reply.joy&&t>1.26,wave:false}
   }
   return {glance:max(0,sin(t*.84))*(!a?.166:.093),shy:reply.shy||phase==='stones'||phase==='visit'&&!a}
  }
  const small=['aoi','saki','chiharu'].includes(id)
  const sign=({kiryu:a?'question':'glasses',zhou:phase==='separate'||phase==='setsu'?'box':'question',
    riku:phase==='shift'&&!a?'wipe':a?'chest':'explain',aoi:a?'chest':phase==='lunch'||phase==='reunion'?'wait':'question',
    arai:a?'question':'explain',chiharu:phase==='graduate'||phase==='rehearsal'?'keys':'chest',saki:a?'chest':'explain'})[id]
  const hold=sign==='keys'||sign==='box'
  const end=({wipe:1.21,glasses:1.58,explain:2.284,chest:2.63,question:2.056,wait:1.891})[sign]||3.84
  const weight=(hold?1:ease(t,.053,.783))*(1-ease(t,end,end+.839))
  return {object:hold&&weight>.12?sign:'',stance:weight>.003?{mode:'speak',sign,phase:t,weight,small}:null}
 }
 function cable(from,to,t,take){
  if(!cord){
   pts=new T.BufferAttribute(new Float32Array(42*3),3)
   const g=new T.BufferGeometry()
   g.setAttribute('position',pts)
   cord=new T.Line(g,new T.LineBasicMaterial({color:0xffe7bd}))
   cord.frustumCulled=false;set.add(cord)
  }
  cord.visible=true
  for(let j=0;j<42;j++){
   const k=j/41
   mid.lerpVectors(from,to,k)
   mid.x+=sin(k*Math.PI)*(.116+.04*sin(t*3.237+k))
   mid.y-=(.304+.089*take)*4*k*(1-k)
   mid.z+=sin(k*Math.PI)*.197
   pts.setXYZ(j,mid.x,mid.y,mid.z)
  }
  pts.needsUpdate=true
 }
 function attach(p,r,t){
  clear()
  const key=r.object
  if(!props[key])return
  for(const a of set.children)a.visible=false
  const o=things[key]??=prop(set,props[key])
  set.visible=true;o.visible=true
  p.root.updateWorldMatrix(true,true)
  if(key==='ear'){
   v.set(-.015,-.056,.018).applyMatrix4(p.hand.matrixWorld)
   v.y+=.028;v.z+=.017
   v.x+=r.take*.211;v.y+=r.take*(.224-.73*r.take);v.z+=r.take*.62
   o.rotation.set(.14,-.354,-.162+.186*sin(t*2.9))
   o.position.copy(v);o.scale.setScalar(1.081)
   u.set(.19,.893,-.231).applyMatrix4(p.root.matrixWorld)
   v.y-=.032;cable(v,u,t,r.take)
  }else{
   p.root.getObjectByName('Bip01_R_Finger1').getWorldPosition(v)
   o.position.copy(v)
   if(key==='box'){
    o.rotation.set(.12,-.324,.107)
    o.position.x+=.019;o.position.y+=.012;o.position.z+=.048
   }else{
    o.position.z+=.014;o.position.y-=.017
    o.rotation.set(.031,.565*sin(t*3.46),.151*cos(t*3.756))
   }
  }
 }
 return {clear,pose,attach}
}
