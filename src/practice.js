import * as T from 'three'
import {courtPhysics,loadCourt,step,ballRadius,hoopY} from './ballPhysics.js'
import {shootingPose} from './shooter.js'
import {mobile} from './platform.js'
const {PI,abs,sin,cos,max,min,hypot,atan2}=Math
const {clamp,smoothstep:smooth}=T.MathUtils
const stations=[
 [0,-8.17,'罚球线',0,2],
 [3.912,-9.121,'右侧短角',-.284,2],
 [-4.847,-9.021,'左翼跳投',.224,2],
 [0,-5.617,'弧顶三分',.174,3],
 [4.724,-7.187,'右翼三分',-.197,3]
]
function leather(){
 const g=new T.SphereGeometry(ballRadius,48,28)
 const m=new T.MeshStandardMaterial({roughness:.63,color:0xcd5927,emissive:0x3a1004})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vSeams;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSeams=position;')
  s.fragmentShader='varying vec3 vSeams;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 seamP=normalize(vSeams);
    float aa=max(.0007,length(fwidth(seamP))*.32);
    float grain=fract(sin(dot(floor(seamP*96.),vec3(10.717,19.213,23.383)))*4581.);
    float line=min(abs(seamP.z),abs(seamP.x));
    line=min(line,abs(abs(seamP.y)-.57+.237*pow(abs(seamP.z),2.)));
    float k=1.-smoothstep(.018-aa,.019+aa,line);
    diffuseColor.rgb*=.969+.34*(grain-.5)*(1.-smoothstep(.005,.061,aa));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.023,.012,.008),k);
    totalEmissiveRadiance*=1.-.893*k;
   `)
 }
 const ball=new T.Mesh(g,m)
 ball.name='Jolt / 7号球';ball.castShadow=true;ball.receiveShadow=true;ball.renderOrder=6
 return ball
}
export function shotVelocity(start,target,duration,delta){
 const dx=target.x-start.x,dz=target.z-start.z,d=hypot(dx,dz)
 const dy=hoopY-start.y,t=duration
 // Meter sensitivity rolls off at the release mark. Apply spin, launch
 // velocity and gravity only once: no course correction on the way down.
 delta=delta*(.435+Math.min(.84,Math.abs(delta)*3.31))+.0074
 const horizontal=(1+.009*t*.5)*(1+delta*.227)/t
 const vertical=dy/t+4.905*(t+step)+.009*(.5*dy+9.81*t*t/12)
 return [dx*horizontal,vertical*(1+delta*.065),dz*horizontal]
}
export function shotPath(u,v,hoop){
 const theta=atan2(-u,v-hoop),forward=[sin(theta),-cos(theta)],right=[cos(theta),sin(theta)]
 const d=hypot(u,v-hoop)
 const seconds=.842+.078*d
 return {right,forward,theta,d,seconds,ideal:.475+.026*d,margin:.061*4.7/d}
}
export {loadCourt}
// The court owns its input while the normal movement controls are hidden.
// Each thumb can be lifted independently. A cancelled drag never counts as a shot.
function courtPad(ui,nudge,charge,cancel,leave){
 ui.dataset.touch=''
 ui.insertAdjacentHTML('beforeend',`
   <button type="button" class="leave" aria-label="离开投篮训练">离场</button>
   <div class="steer" role="group" aria-label="瞄准">
    <button type="button" data-aim="-1" aria-label="向左瞄准"></button>
    <button type="button" data-aim="1" aria-label="向右瞄准"></button>
   </div>
   <button type="button" class="throw" aria-label="按住蓄力，在绿色区间松手投篮"><span>投篮</span><small>按住蓄力</small></button>`)
 const fire=ui.querySelector('.throw'),arrows=[...ui.querySelectorAll('[data-aim]')]
 const held=new Map()
 function lift(button,aborted){
  if(!held.has(button))return
  held.delete(button)
  button.classList.remove('pressed')
  if(button===fire){
   if(aborted)cancel()
   else charge(false)
  }
 }
 function reset(){
  for(const button of held.keys())lift(button,true)
 }
 for(const button of [...arrows,fire]){
  button.onpointerdown=e=>{
   if(e.button!==0||held.has(button)||ui.classList.contains('shoot'))return
   e.preventDefault()
   if(e.isTrusted)button.setPointerCapture(e.pointerId)
   held.set(button,{id:e.pointerId,age:0})
   button.classList.add('pressed')
   if(button===fire)charge(true)
   else nudge(Number(button.dataset.aim)*.035)
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
   if(held.get(button)?.id===e.pointerId)lift(button,e.type!=='pointerup')
  }
 }
 ui.querySelector('.leave').onclick=leave
 ui.oncontextmenu=e=>e.preventDefault()
 const hide=()=>{if(document.hidden)reset()}
 window.addEventListener('blur',reset,true)
 document.addEventListener('visibilitychange',hide)
 return {
  tick(dt){
   for(const button of arrows){
    const touch=held.get(button)
    if(!touch)continue
    touch.age+=dt
    if(touch.age>.15)nudge(Number(button.dataset.aim)*.414*min(dt,touch.age-.15))
   }
  },
  get firing(){return held.has(fire)},
  reset,
  dispose(){
   reset()
   window.removeEventListener('blur',reset,true)
   document.removeEventListener('visibilitychange',hide)
  }
 }
}
export function training({J,sports,scene,player,P,camera,contact,keys,finish,sound}){
 const solver=courtPhysics(J,sports.hoop)
 const pose=shootingPose(player)
 const ball=leather()
 const kit=player.root.getObjectByName('CampusKit'),pack=kit?.geometry
 if(kit){kit.geometry=pack.clone();kit.geometry.setDrawRange(0,pack.userData.shoes||0)}
 sports.mark(0)
 const ui=document.createElement('div')
 ui.id='drill'
 ui.innerHTML=`<section><small>西部構内　/　BASKETBALL</small><strong></strong><div class="scoreline"></div></section>
 <aside><b></b><small>训练得分</small></aside><div class="hoop"><div></div></div>
 <div class="release"><div class="hint"></div><div class="range"><i></i><em></em></div>
 <div class="tip"><kbd>A</kbd><kbd>D</kbd> 瞄准　<kbd>空格</kbd> 按住蓄力，移到绿区松开　<kbd>Esc</kbd> 离场</div></div>`
 document.body.append(ui)
 const $=s=>ui.querySelector(s)
 const score=$('aside b'),label=$('strong'),dots=$('.scoreline'),hint=$('.hint'),zone=$('.range i'),slider=$('.range em'),aimMark=$('.hoop')
 const dotList=stations.map((s,i)=>{const e=document.createElement('i');e.textContent=i+1;dots.append(e);return e})
 const original={fov:camera.fov}
 const stand=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3(),focus=new T.Vector3(),look=new T.Vector3(),pos=new T.Vector3(),vel=new T.Vector3(),previous=new T.Vector3(),oldV=new T.Vector3()
 const quat=new T.Quaternion(),qWorld=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),sports.angle)
 const localTo=(p,x,y,z)=>p.set(...sports.world(x,y+sports.level,z))
 const origin=P.clone()
 let index=-1,points=0,made=0,streak=0,best=0,prize=0
 let stance,center,power=0,direction=1,aim=0,age=-1,settle=0,rest=0,elapsed=0,scored=false,hit=false,active=true,thrown=false
 let phase='ready',count=0,error=0,noises=0,landing=0
 const results=[]
 const pad=mobile?courtPad(ui,
   step=>{aim=clamp(aim+step,-.937,.937)},
   down=>key('Space',down),
   ()=>{
    if(phase!=='charge')return
    phase='ready';power=0;direction=1;slider.style.left='0%';ui.classList.remove('green')
   },()=>end(false)):null
 camera.fov=mobile?54:47;camera.updateProjectionMatrix()
 scene.add(ball)
 player.root.visible=true
 function message(t){if(hint.textContent!==t)hint.textContent=t}
 function prepare(){
  index++
  if(index>=stations.length){end(true);return}
  power=0;direction=1;age=-1;settle=0;rest=elapsed=0;hit=scored=thrown=false;phase='ready';noises=0;landing=0
  const [u,v,name,offset]=stations[index]
  aim=offset
  stance=shotPath(u,v,sports.hoop)
  const {theta,d,forward:[dx,dz],right:[rx,rz],ideal,margin}=stance
  localTo(stand,u-rx*.118,0,v-rz*.118)
  center={x:0,z:sports.hoop}
  P.copy(stand);player.root.position.copy(stand);player.root.rotation.y=sports.angle-theta
  forward.set(dx,0,dz).applyQuaternion(qWorld)
  side.set(rx,0,rz).applyQuaternion(qWorld)
  localTo(focus,0,3.094,sports.hoop)
  contact.position.copy(stand);contact.position.y+=.018;contact.visible=true
  label.textContent=name+'　'+d.toFixed(1)+' m'
  dotList[index].className='current'
  score.textContent=String(points).padStart(2,'0')
  zone.style.left=((ideal-margin)*100)+'%';zone.style.width=margin*200+'%'
  ui.className=''
  slider.style.left='0%'
  aimMark.hidden=false
  message(index?'左右移动准星，对准篮筐':mobile?'按住投篮，绿区松手':'对准篮圈，按住空格蓄力')
  sound?.('catch',.55)
 }
 function key(k,down){
   if(k==='Escape'&&down){end(false);return}
   if(k!=='Space'||!down&&pad?.firing)return
   if(down&&phase==='ready'){phase='charge';power=0;direction=1}
   else if(!down&&phase==='charge'){
    phase='shot';age=0;elapsed=0;ui.className='shoot';aimMark.hidden=true
    pad?.reset()
    error=power-stance.ideal
    message(abs(error)<stance.margin?'出手平稳':error>0?'出手稍重':'出手稍轻')
   }
 }
 function release(){
  const [x,z]=sports.local(ball.position.x,ball.position.z)
  const y=ball.position.y-sports.level
  const p=pos.set(x,y,z)
  center.x=aim*stance.right[0]
  center.z=sports.hoop+aim*stance.right[1]
  const trajectory=shotVelocity(p,center,stance.seconds,error)
  const rpm=[stance.right[0]*-8.19,0,stance.right[1]*-8.19]
  solver.release(p.toArray(),trajectory,rpm)
  vel.set(...trajectory)
  thrown=true;rest=0;elapsed=0
  sound?.('throw',.61)
 }
 function simulation(dt){
  elapsed+=dt;rest+=dt
  noises=max(0,noises-dt)
  while(rest>=step){
   rest-=step;previous.copy(pos);oldV.copy(vel)
   solver.advance()
   solver.read(pos,quat,vel)
   const basket=hypot(pos.x,pos.z-sports.hoop)
   const jump=oldV.distanceTo(vel)
   if(jump>.62&&noises<=0){
    const floor=pos.y<.26
    if(!floor&&!scored)hit=true
    if(floor)landing++
    sound?.(floor?'dribble':pos.z<sports.hoop-.236&&pos.y>3.22?'board':'rim',min(1,jump*.113))
    noises=.061
   }
   // Discrete downward crossing of the rim plane. A ball which has touched
   // the floor, hit the bottom of the net or skimmed the outside cannot score.
   if(!landing&&!scored&&previous.y>=hoopY&&pos.y<hoopY&&basket<.157&&vel.y<0){
    scored=true;sports.net(vel.x,vel.z);solver.catchNet(vel.x,vel.y,vel.z);made++;streak++;best=max(streak,best)
    prize=stations[index][4];points+=prize;sports.mark(points)
    score.textContent=String(points).padStart(2,'0')
    message((hit?'擦筐入网':'空心命中')+'　+'+prize+(streak>1?'　'+streak+' 连中':''))
    ui.className='shoot success'
    sound?.('swish',1)
   }
  }
  ball.quaternion.copy(qWorld).multiply(quat)
  localTo(ball.position,pos.x,pos.y,pos.z)
  if(phase==='shot'&&(elapsed>2.413||landing>=1&&elapsed>1.473||pos.y<0)){
   if(!scored){
    streak=0
    message(hit?'弹框而出':abs(aim)>.09?(aim>0?'偏右了，下次向左调':'偏左了，下次向右调'):(error>0?'投长了，早一点松手':'投短了，晚一点松手'))
   }
   results.push({made:scored,distance:stance.d,side:aim,power,aimAt:stance.ideal,rim:hit})
   dotList[index].className=scored?'scored':'miss'
   dotList[index].textContent=scored?'✓':'×'
   phase='pause';count=.647
  }
 }
 function tick(dt,clock){
  settle=min(1,settle+dt*5.1)
  if(phase==='ready'||phase==='charge'){
   pad?.tick(dt)
   const lateral=+keys.has('KeyD')-keys.has('KeyA')+ +keys.has('ArrowRight')-keys.has('ArrowLeft')
   aim=clamp(aim+lateral*dt*(keys.has('ShiftLeft')?.321:.593),-.937,.937)
   if(phase==='charge'){
    power+=dt*direction*(.911+.0335*index)
    if(power>=1){direction=-1;power=max(.9,2-power)}
    if(power<0){direction=1;power=-power}
    slider.style.left=(power*100).toFixed(2)+'%'
    const green=abs(power-stance.ideal)<=stance.margin
    if(pad)ui.classList.toggle('green',green)
    message(green?'松手投篮':mobile?'进入绿区时松手':'蓄力中')
   }else if(pad)message(abs(aim)<.068?'按住投篮，绿区松手':aim<0?'向右微调准星 →':'← 向左微调准星')
   else message(abs(aim)<.068?'按住空格，绿区松开':'用 A / D 将准星移到篮圈')
  }else age+=dt
  const actorBall=pose.animate(dt,clock,stand,max(0,min(1,power*2.763)),settle,thrown?age:min(.187,age))
  if(!thrown){
   ball.position.copy(actorBall)
   ball.quaternion.copy(player.root.quaternion)
   if(age>=.187)release()
  }else simulation(dt)
  sports.ball.copy(ball.position)
  const lift=thrown?clamp(pos.y-3,0,2)*.28:0
  // Reduce the shoulder offset on narrow displays to keep both the player
  // and the entire aiming range in frame, including after rotating a phone.
  camera.position.copy(stand).addScaledVector(forward,mobile?-3.705:-3.287)
    .addScaledVector(side,mobile?min(1.371,1.04*camera.aspect):1.371)
  camera.position.y+=1.82+.09*lift
  look.copy(focus).addScaledVector(side,-.17)
  look.y-=1.324-lift
  camera.lookAt(look);camera.updateMatrixWorld(true)
  if(!thrown){
   const q=look.copy(focus).addScaledVector(side,aim).project(camera)
   aimMark.style.left=(50+q.x*50)+'%';aimMark.style.top=(50-q.y*50)+'%'
   const diameter=mobile?max(23,innerHeight*.497/(stance.d+3.705)):max(29,innerHeight*.574/(stance.d+3.24))
   aimMark.style.width=diameter+'px';aimMark.style.height=diameter+'px'
   aimMark.classList.toggle('okay',abs(aim)<.07)
  }
  if(phase==='pause'){
   count-=dt
   if(count<=0)prepare()
  }
 }
 function cleanup(){
  if(!active)return
  active=false;pad?.dispose();pose.restore()
  if(kit){kit.geometry.dispose();kit.geometry=pack}
  solver.dispose()
  scene.remove(ball);ball.material.dispose();ball.geometry.dispose()
  sports.ball.set(0,-999,-999);camera.fov=original.fov;camera.updateProjectionMatrix()
  ui.remove()
 }
 function end(done){
   if(!active)return
   cleanup();finish({done,points,made,best,origin,results})
 }
 prepare()
 return {tick,key,cancel:()=>end(false),dispose:cleanup,status:()=>({aim,power,index,ideal:stance.ideal,delta:stance.margin,phase,points,results,shoulder:pose.shoulder,loc:pos.toArray()})}
}
