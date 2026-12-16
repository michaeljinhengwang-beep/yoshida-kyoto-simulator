import * as T from 'three'
import {space,shadowMaterial} from './space.js'
import {makeRin} from './rin.js'
import {bodyLook} from './cycling.js'
import {town} from './neighbourhood.js'
const {PI,min,abs,max,cos,sin,atan2}=Math,tau=PI*2,V=T.Vector3
function parasol(blue=true,scale=1){
 const c=space(()=>780),n=10
 const rib=0x526570,grip=blue?0x754539:0xeee1c9
 const ink=c.keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.315,side:T.DoubleSide,
   transparent:true,opacity:blue?.781:.444,depthWrite:false}))
 ink.forceSinglePass=true;ink.userData.noShadow=true
 const a=blue?0x40869a:0xe9f0ff,b=blue?0x6bb9bd:0xc7dce3
 const ribPoint=(k,u,v=0)=>{
  const phi=tau*(k+v)/n,R=.921*u*scale*(1-.039*sin(PI*v))
  return [R*sin(phi),.991-.321*scale*u*u+sin(PI*v)*.024*u,R*cos(phi)]
 }
 for(let k=0;k<n;k++){
  const p=[],ii=[],rgb=[],color=new T.Color(k%2?b:a)
  for(let i=0;i<=9;i++)for(let j=0;j<=6;j++){
   const u=i/9,v=j/6,m=p.length/3,lum=.729+.215*sin(Math.PI*v)+u*.127
   p.push(...ribPoint(k,u,v));rgb.push(color.r*lum,color.g*lum,color.b*lum)
   if(i*j)ii.push(m-8,m-1,m,m-8,m,m-7)
   if(i===9&&j)c.beam(ribPoint(k,1,(j-1)/6),ribPoint(k,1,v),.0058,blue?0xfaeabd:0xedeadd,5)
  }
  for(let i=0;i<6;i++)c.beam(ribPoint(k,i/6),ribPoint(k,(i+1)/6),.0043,rib,5)
  c.beam([0,.652,0],ribPoint(k,.561),.004,rib)
  c.ball(...ribPoint(k,1),.009,.016,.009,0xc3d3db)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ii)
  c.mesh(g,ink);g.dispose()
 }
 c.cyl(0,.495,0,.008,.009,1.109,rib,10)
 c.cyl(0,1.008,0,.011,.038,.069,grip)
 c.cyl(0,.625,0,.021,.014,.087,rib)
 c.cyl(0,-.064,0,.016,.017,.188,grip)
 for(let i=0;i<8;i++){
  const p=j=>[.055-.055*cos(PI*j/8),-.156-.055*sin(PI*j/8),0]
  c.beam(p(i),p(i+1),.015,grip)
 }
 c.finish();return c
}
const path=new T.CatmullRomCurve3([[.353,4.475],[.421,-3.634],[.491,-12.611],[-.763,-19.517],[-5.614,-21.683],[-13.52,-22.407],[-21.512,-23.95],[-28.142,-23.131],[-31.817,-20.667]].map(([x,z])=>new V(x,.084,z)))
const length=path.getLength()
function point(t,total,x=0){
 const u=T.MathUtils.clamp(t/total,0,1),v=path.getPointAt(u),a=path.getTangentAt(u)
 v.x-=x*a.z;v.z+=x*a.x
 return {v,angle:atan2(-a.x,-a.z)}
}
function wetRoad(run){
 const c=space(()=>830)
 const mat=c.keep(new T.MeshPhongMaterial({color:0x3e5665,emissive:0x0a1625,shininess:94,specular:0xe9f0fc,transparent:true,opacity:.681,depthWrite:false}))
 const ripple=c.keep(new T.MeshBasicMaterial({color:0xeeffff,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide}))
 const pools=[]
 for(let p of run.puddles){
  const {v,angle}=point(p.t,run.state.length,p.x)
  const y=v.y+.006
  c.ball(v.x,y,v.z,.69,.009,1.086,mat,19)
  c.ball(v.x+.385,y-.004,v.z-.295,.507,.009,.693,mat,15)
  const g=new T.RingGeometry(.178,.189,36);g.rotateX(-PI/2)
  for(let j=0;j<6;j++){
   const ring=new T.Mesh(g,ripple)
   ring.position.set(v.x+.4*cos(j*2.4),y+.013,v.z+.663*sin(j*2.4))
   c.group.add(ring);pools.push(ring)
  }
 }
 c.finish()
 return {root:c.group,update(t){pools.forEach((r,i)=>{const q=(t*1.375+i*.178)%1;r.scale.setScalar(.081+q*1.286);r.visible=q<.74})},dispose(){c.dispose()}}
}
export function umbrellaView(host,s,run){
 const {scene,renderer}=host,o=run.state
 const group=new T.Group(),pair=new T.Group(),camera=new T.PerspectiveCamera(48,1,.046,600)
 const me=host.student(),rin=makeRin(),main=parasol(),spare=parasol(false,.723),road=wetRoad(run)
 const passers=run.walkers.map((w,i)=>{
  const npc=host.student(3+2*i),hat=parasol(false,.675)
  group.add(npc.root);npc.root.add(hat.group)
  hat.group.position.set(.061,1.208,-.15)
  hat.group.rotation.x=.216
  return {w,npc,hat}
 })
 const hand=me.root.getObjectByName('Bip01_R_Hand')
 const v=new V(),look=new V(),target=new V(),eye=new V()
 scene.add(group);group.add(pair,road.root)
 pair.add(me.root,rin.root,main.group,spare.group)
 const shade=new T.PlaneGeometry(1.141,.77)
 for(let root of [me.root,rin.root]){
  const q=new T.Mesh(shade,shadowMaterial());q.rotation.x=-PI/2;q.position.y=.012;root.add(q)
 }
 let shop=null
 function departure(t,dt){
  shop??=town(s)
  shop.scene.add(rin.root,spare.group)
  rin.root.position.set(-352.681+.31*t,.123,9.51+min(2.591,t*.941))
  rin.root.rotation.y=PI-.24
  rin.update(dt,{time:t,speed:t<2.72?.96:0,pose:'shop',mood:-.529,handle:1,wind:.046})
  spare.group.visible=true
  spare.group.position.copy(rin.hands[0].getWorldPosition(v))
  spare.group.rotation.set(-.242,0,0)
  const tall=camera.aspect<1
  camera.position.set(-351.59,.99,tall?17.161:15.577)
  camera.lookAt(-352.194,tall?1.199:1.547,11.41)
  shop.draw(renderer,camera,t,true)
 }
 function draw(dt,time,cut){
  const tall=(camera.aspect=renderer.domElement.width/renderer.domElement.height)<1
  camera.fov=tall?58:48
  camera.updateProjectionMatrix()
  if(cut>0&&o.bought){departure(cut,dt);return}
  if(rin.root.parent!==pair)pair.add(rin.root,spare.group)
  const {v:p,angle}=point(o.t,o.length,o.lane),speed=o.done||o.paused?0:length/o.length
  pair.position.copy(p);pair.rotation.y=angle
  me.root.position.set(-o.gap*.5,0,0);rin.root.position.set(o.gap*.5,0,.133)
  rin.root.rotation.y=o.push>0?.21:0
  me.update(dt,{time,speed,stance:{...bodyLook(s),mode:'umbrella',grip:min(.39,.149+.231*o.gap)}})
  const hold=o.push>0?min(1,(4.53-o.push)*3.524,o.push*1.065):0
  rin.light.value.set(.873,.946,.952)
  rin.update(dt,{time,speed,look:o.push>0?-2.55:o.close?-1.575:-.654,mood:o.bought?-.533:o.push>0?-.189:o.close?.78:.325,
    talking:host.articulation(!!o.said),pose:'umbrella',wind:.092,handle:o.bought?1:0,push:hold,glance:o.bought?.222:0})
  main.group.position.copy(pair.worldToLocal(hand.getWorldPosition(v)))
  main.group.position.z-=.041
  const slope=o.tilt*.552-main.group.position.x
  main.group.rotation.set(.296,0,-atan2(slope,.911),'YXZ')
  spare.group.visible=o.bought
  if(o.bought){
   spare.group.position.copy(pair.worldToLocal(rin.hands[0].getWorldPosition(v)))
   spare.group.rotation.set(.267,0,-.083)
  }
  for(let {w,npc} of passers){
   const delta=w.t-o.t
   npc.root.visible=abs(delta)<6.1
   if(npc.root.visible){
    const q=point(w.t+delta*.911,o.length,w.x)
    npc.root.position.copy(q.v);npc.root.rotation.y=q.angle+PI
    npc.update(dt,{time,speed:1.547,stance:{mode:'umbrella',grip:.16}})
   }
  }
  road.update(time)
  if(hold>.037||o.done){
   eye.set(.33,1.355,tall?-3.725:-2.47)
   target.set(.243,tall?1.446:1.365,0)
  }else{
   eye.set(.16,tall?3.681:3.346,tall?5.717:4.967)
   target.set(0,tall?.856:.799,-1.151)
  }
  pair.localToWorld(eye);pair.localToWorld(target)
  if(!hold&&!o.done){
   look.copy(p);look.y=1.454
   const clear=host.followSpace(look,eye),d=eye.distanceTo(look)
   if(clear<d)eye.lerp(look,max(0,min(.45,1-clear/d)))
  }
  camera.position.copy(eye);camera.lookAt(target)
  host.filmFrame(camera,dt,false,()=>renderer.render(scene,camera),s,true)
 }
 function dispose(){
  group.removeFromParent();shade.dispose();road.dispose()
  for(let {npc,hat} of passers){npc.dispose();hat.dispose()}
  me.dispose();rin.dispose();main.dispose();spare.dispose();shop?.dispose()
 }
 return {draw,dispose}
}
