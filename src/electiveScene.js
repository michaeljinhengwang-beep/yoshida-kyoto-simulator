import {album} from './electiveAlbum.js'
import {yearWorld} from './yearWorld.js'
import {dining} from './camphora.js'
import {shadowMaterial} from './space.js'
import * as T from 'three'
import {makeMio} from './mio.js'
import {electiveCampus} from './electiveCampus.js'
import {whereIs,cast} from './electivePeople.js'
import {framing} from './electiveWeek.js'
import {mobile} from './platform.js'

function drizzle(){
 const geo=new T.BufferGeometry(),seeds=Array.from({length:mobile?185:465},()=>[Math.random()*24-12,Math.random()*13,Math.random()*22-11])
 const attr=new T.BufferAttribute(new Float32Array(seeds.length*6),3)
 geo.setAttribute('position',attr)
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd7eaff,transparent:true,opacity:.36,depthWrite:false}))
 lines.frustumCulled=false
 lines.tick=(p,t)=>{
  lines.position.copy(p)
  seeds.forEach(([x,h,z],i)=>{
   const y=11-((t*9+h)%13),u=x-y*.172
   attr.setXYZ(i*2,u,y,z);attr.setXYZ(i*2+1,u+.04,y-.21,z)
  })
  attr.needsUpdate=true
 }
 lines.visible=false
 return lines
}
export function street(host){
 const set=electiveCampus(host),actors={},rain=drizzle(),P=host.position
 host.scene.add(rain)
 let elapsed=0,shown=false,lastStep=-1,coverAt=0
 const castIds=['mio','riku','aoi','kiryu']
 function actor(id){
  if(!actors[id]){
   const a=actors[id]=id==='mio'?makeMio():host.student(id)
   a.root.name='吉田 · '+id
   const pad=new T.Mesh(new T.PlaneGeometry(1.165,.765),shadowMaterial())
   pad.rotation.x=-Math.PI*.5;pad.position.y=.026;a.root.add(pad)
   host.scene.add(a.root);a.root.visible=false
  }
  return actors[id]
 }
 const annual=yearWorld(host,set,actor)
 function place(id,s){
  if(id==='mio'&&s.step<2)return [24.898,-75.207,2.61]
  if(id==='riku'&&s.step<2)return [19.798,-67.298,2.85]
  if(s.step===2&&id==='mio')return [-2.33,-82.6,2.8,.04,.719]
  if(s.step===2&&id==='kiryu')return [-6.94,-88.76,3.1,.04,.719]
  if(s.step===3&&id==='mio')return [23.44,-72.72,2.53]
  if(s.step===5&&id==='mio')return [24.898,-75.207,2.61]
  let loc=s.d===7&&id==='aoi'?'cafe':whereIs(s,id)
  if(loc==='home')return
  if(loc==='cafe'){
   const [u,v]=({mio:[3.9,-3.71],riku:[7.33,-3.4],aoi:[2.26,-3.03],kiryu:[.05,-5.14]})[id]
   return dining(u,v,Math.PI*.5)
  }
  if(loc==='hall')return ({kiryu:[-6.94,-88.76,3.1,.04,.719],mio:[-2.33,-82.6,2.8,.04,.719],aoi:[-5.6,-81.62,2.1,.04,.719],riku:[-5.3,-79,1,.04,.719]})[id]
  const source=set.spots.find(q=>q.id===loc),a=set.points[loc]
  if(!a&&!source)return
  const [x,z,yaw=0,pitch,h]=a||[source.x,source.z]
  const offset=castIds.indexOf(id)
  const u=[-1.42,1.39,-1.08,1.19][offset],v=[1.35,1.43,-1.21,-1.35][offset]
  return [x+u*Math.cos(yaw)+v*Math.sin(yaw),z+u*Math.sin(yaw)-v*Math.cos(yaw),yaw+Math.atan2(-u,-v),0,h]
 }
 function update(s,dt,p){
  shown=true;elapsed+=dt
  if(s.year){
   const y=s.year
   const day=['reunion','return','spring'].includes(y.at)?7:y.at==='absence'?1:3
   const scope=y.facts.return||y.facts.consent?'area':s.scope
   set.update({...s,step:y.follow?5:6,d:day,scope,flags:{...s.flags,helping:y.follow}},dt,p)
   rain.visible=false
   return annual.update(s,dt,p,actors)
  }
  annual.hide()
  set.update(s,dt,p)
  rain.visible=s.rain&&!set.sheltered?.(p)&&p.y<.55&&!(Math.abs(p.x+4)<13&&p.z<-57&&p.z>-94)
  if(rain.visible)rain.tick(p,elapsed)
  const spots=[]
  for(const id of castIds){
   const pos=place(id,s)
   const d=pos?Math.hypot(pos[0]-p.x,pos[1]-p.z):1e4
   if(d>(mobile?32:57)){if(actors[id])actors[id].root.visible=false;continue}
   const [x,z,yaw,,h]=pos,a=actor(id),y=host.world().height(x,z,h)
   a.root.visible=true
   a.root.position.set(x,y,z)
   const dir=d<5?Math.atan2(x-p.x,z-p.z):-yaw
   if(lastStep!==s.step)a.root.rotation.y=dir
   else a.root.rotation.y+=Math.atan2(Math.sin(dir-a.root.rotation.y),Math.cos(dir-a.root.rotation.y))*(1-Math.exp(-dt*5))
   a.update(dt,{time:elapsed,wave:d<5&&s.step===0,wind:.09,look:.11,joy:s.step===1})
   if(s.step>=6&&d<2.5&&Math.abs(p.y-y)<1.05)spots.push({id:'who-'+id,x,z,y,r:2.5,label:cast[id].name})
  }
  lastStep=s.step
  return spots
 }
 function hide(){
  if(shown){set.hide();annual.hide();shown=false}
  for(const a of Object.values(actors))a.root.visible=false
  rain.visible=false
 }
 const camera=new T.PerspectiveCamera(48,1,.05,1250)
 function cover(t){
  if(t-coverAt<(mobile?125:72)&&camera.aspect===host.view().aspect)return
  const dt=Math.min(.13,(t-coverAt)/1000);coverAt=t
  camera.aspect=host.view().aspect;camera.updateProjectionMatrix()
  const portrait=camera.aspect<.95
  const x=portrait?-21:-23
  camera.position.set(x+Math.sin(t*.00021)*1.5,portrait?8.4:7.4,-12.8)
  camera.lookAt(portrait?-3.25:-20,portrait?17.7:14,-64.25)
  camera.updateMatrixWorld()
  host.filmFrame(camera,dt,false,()=>host.renderer.render(host.scene,camera),{d:0,p:0},false)
 }
 function grade(id){
  const m=set.shots[id],cam=host.view(),v=new T.Vector3(...m.target)
  const dist=v.distanceTo(cam.position)
  v.project(cam)
  const quality=framing(v.x,v.y,v.z>0&&v.z<1,dist,id)
  return {quality,x:v.x,y:v.y}
 }
 return {set,hide,cover,update,grade,annual,album:album(host,actor),
  block(x,y,z){
   if(!shown)return false
   if(annual.solid(x,y,z))return true
   if(y>3)return false
   if(set.solid(x,z,.33))return true
   return Object.values(actors).some(a=>{
    const p=a.root.position,h=host.position()
    const d=(x-p.x)**2+(z-p.z)**2
    return a.root.visible&&Math.abs(y-p.y)<1.6&&d<(a.passing?.064:.26)&&d<(h.x-p.x)**2+(h.z-p.z)**2
   })
  },
  limit(eye,end){if(shown){set.limitCamera?.(eye,end);annual.limit(eye,end)}}
 }
}
