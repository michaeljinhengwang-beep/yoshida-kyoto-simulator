import * as T from 'three'
import {figurePaint} from './figurePaint.js'
import {lens} from './yearLens.js'
import {mobile} from './platform.js'
import {group,pad,prop} from './yearProps.js'
import {courtSound} from './yearAudio.js'

const {min,max,sin,cos,PI,sqrt,atan2}=Math
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const blend=(a,b,t)=>a+(b-a)*t
const span=6.83
const release=3.24,flight=1.08,ring=release+flight
const names=['你','大野陆','远藤','小野']
const v=(...args)=>new T.Vector3(...args)
const yaw=(a,b)=>atan2(a.x-b.x,a.z-b.z)
const toWorld=(p,a,body)=>v(...body).applyAxisAngle(up,a).add(p)
const up=v(0,1,0)
const key=(k,n,disabled=false)=>'<button data-e="y:'+k+'"'+(disabled?' disabled':'')+'>'+n+'</button>'

// A possession is replayed from the drill record, including the actual
// receiver, substitution, makes and misses. No score is recalculated.
export function gameFilm(host,area,sheet){
 const cam=new T.PerspectiveCamera(41,1,.049,780)
 const focus=lens(host.renderer),cache={}
 const court=group(host.scene)
 court.name='11.22 • 招待試合'
 court.visible=false
 let gym,roll,shadow,step,from,past,trace,offence,pass,scored,cast,s,progress,sub,banner,ended
 let start=0,prior=-1,wide=false,side=1,recap=false,atRest=false
 const who=(id)=>{
  if(!cache[id]){
   const p=host.student('kit/'+id)
   p.backpack(false);p.root.visible=false
   court.add(p.root)
   const mark=pad(court,0,.025,0,1.263,.826)
   cache[id]={p,mark}
  }
  return cache[id]
 }
 function begin(state){
  s=state;area.hide()
  const y=s.year
  gym=host.world().sports
  court.position.set(...gym.world(0,gym.level,gym.hoop))
  court.rotation.y=gym.angle
  court.updateMatrixWorld(true)
  court.visible=true
  if(!roll){
   roll=prop(court,'MatchBall')
   roll.material=figurePaint()
  }
  shadow??=pad(court,0,.022,0,.58,.476)
  trace=(y.lab?.team||y.team)?.trace
  recap=y.at==='bell'&&y.track!=='sport'
  if(recap||!trace?.length)trace=[{shot:3,id:3,pass:1,from:1,third:3,made:true}]
  step=trace.length-1
  sheet.innerHTML='<section class="yr-live yr-court"><div><span></span><h2></h2><small></small></div><div class="yr-encore">'+
   (trace.length>1?key('lastplay','上一球')+key('nextplay','下一球'):'')+key('angle','换机位')+key('again','重看')+
   key('curtain',y.lab?'回到战术板':y.at==='bell'?'回到祭典':'继续')+'</div><i></i></section>'
  progress=sheet.querySelector('i');sub=sheet.querySelector('.yr-live small')
  banner=sheet.querySelector('.yr-live h2')
  wide=false
  repeat()
 }
 function repeat(){
  for(const {p,mark} of Object.values(cache))mark.visible=p.root.visible=false
  const r=trace[step],student='new'+s.player.look
  const players=[student,'riku','runner','reserve']
  pass=r.pass>0
  from=pass?r.from??(r.id?0:1):r.id
  offence=r.id;scored=r.made
  const spare=[0,1,r.third].filter(id=>id!==offence&&id!==from)
  cast=[players[offence],players[pass?from:spare.pop()],players[spare[0]],'botany','painter','tutor']
  if(recap)cast[2]='drummer'
  cast=cast.map(id=>{
   const actor=who(id)
   actor.p.root.visible=actor.mark.visible=true
   actor.p.distance(0);return actor
  })
  side=r.shot%2?1:-1
  past=-1;ended=false;atRest=false;prior=-1
  sheet.querySelector('.yr-live span').textContent=s.year.date+'　 /　 '+(recap?'最后一攻':'半场 · 第 '+(r.shot+1)+' 回合')
  banner.textContent=pass?names[from]+'　→　'+names[offence]:names[offence]+'的出手'
  sub.textContent=recap?'场边的几分钟':r.third===3?'12 号小野替换 10 号远藤上场':'06　/　07　/　10'
  for(const [id,no] of [['lastplay',step===0],['nextplay',step===trace.length-1]]){
   const b=sheet.querySelector('[data-e="y:'+id+'"]')
   if(b)b.disabled=no
  }
  start=performance.now()
 }
 function change(k){
  if(k==='angle'){wide=!wide;atRest=false;return}
  step=min(trace.length-1,max(0,step+(k==='lastplay'?-1:1)))
  repeat()
 }
 function stop(){
  court.visible=false;s=null;focus.release()
  if(gym)gym.ball.set(0,-999,-999)
 }
 function draw(now){
  if(!s||atRest&&cam.aspect===host.view().aspect||now-prior<(mobile?42:32))return
  const dt=prior<0?.425:min(.09,(now-prior)*.001)
  prior=now
  const t=min(span,max(0,(now-start)*.001))
  const playing=t>past&&past>=0
  progress.style.transform='scaleX('+t/span+')'
  const fly=ease(t,.981,1.853),go=ease(t,.042,1.677)
  const ready=ease(t,2.25,2.647),lift=ease(t,2.627,release)
  const settle=ease(t,3.68,4.598),follow=lift*(1-settle)
  const jumpTime=t-2.958,h=max(0,3.112*jumpTime-4.905*jumpTime*jumpTime)
  const landing=sin(PI*ease(t,3.52,3.93))
  const down=ready*(1-ease(t,2.695,3.051))+.34*landing
  const shoot=v(side*(1.592+1.776*(1-go)),h,3.94+(1-go)*1.21)
  const point=v(-2.647*side,0,6.086),target=v()
  const ss=yaw(shoot,target),ps=yaw(point,v(1.592*side,0,3.94))
  const turn=1-ease(t,1.74,2.285)
  const a=ss+(pass?turn*atan2(sin(yaw(shoot,point)-ss),cos(yaw(shoot,point)-ss)):0)
  const hand=[.06*side,1.27-.179*down+.565*follow,-.367+.127*follow]
  const phand=[.064,1.239,-.387-.199*ease(t,.77,1.094)]
  const receiver=toWorld(shoot,a,hand),giver=toWorld(point,ps,phand)
  const actor=(i,pos,angle,stance={},activity=0,smile=false)=>{
   const {p,mark}=cast[i]
   mark.position.x=pos.x;mark.position.z=pos.z
   p.root.position.copy(pos);p.root.rotation.y=angle
   p.update(dt,{time:t+i*.321,speed:activity,joy:smile,framed:true,stance:{mode:'hoop',short:p.figure==='new0',phase:t*5+i,...stance}})
  }
  actor(0,shoot,a,{hand:t<4.21&&(!pass||t>1.322)?hand:null,release:follow,sink:down},t<1.65?sin(go*PI)*2.365:0,scored&&t>5.282)
  actor(1,point,pass?ps:yaw(point,target),pass&&t<1.58?{hand:phand}:{},0,t>5.727&&scored)
  const wing=v(-3.32*side+.57*sin(t),0,2.134+.694*cos(t*.82))
  actor(2,wing,yaw(wing,shoot),{},.48)
  const def=v(-1.67*side+.445*sin(t*1.16),0,4.137-.252*fly)
  actor(3,def,yaw(def,point),{guard:true,sink:.59,release:.283+.291*sin(t*3)})
  const block=v(side*(.52+.593*ready),h*.36,2.077+.856*lift)
  actor(4,block,yaw(block,shoot),{guard:true,sink:1-follow*.84,release:follow})
  const help=v(-1.59*side,0,1.281)
  actor(5,help,yaw(help,wing),{guard:true,sink:.57,release:.146})
  const ball=roll.position
  const hit=(tick,type,gain)=>{if(playing&&past<tick&&t>=tick)courtSound(type,gain)}
  if(pass&&t<1.853){
   const u=T.MathUtils.clamp((t-.981)/.872,0,1)
   ball.lerpVectors(giver,receiver,u)
   if(u>0&&u<1){
    const left=u<.532,stage=left?1-u/.532:(u-.532)/.468
    ball.y=blend(.119,left?giver.y:receiver.y,stage)+.161*stage*(1-stage)
   }
   hit(1.445,'floor',.47);hit(1.853,'catch',.29)
  }else if(t<release)ball.copy(receiver)
  else{
   const origin=toWorld(v(side*1.592,.488,3.94),ss,[.06*side,1.835,-.24])
   const dest=v(scored?-.017*side:.314*side,3.05,scored?.007:.202)
   const u=(t-release)/flight
   ball.lerpVectors(origin,dest,u)
   ball.y+=4.905*flight*flight*u*(1-u)
   if(t>=ring){
    if(!ended){
     if(scored)gym.net(-.37*side,-1)
     ended=true
    }
    hit(ring,scored?'net':'rim',.45)
    const off=t-ring,vy=(dest.y-origin.y)/flight-4.905*flight
    let y=3.05,speed=vy,rem=off,clock=ring
    if(!scored)speed=1.531
    for(let n=0;n<4&&rem>0;n++){
     const fall=(speed+sqrt(speed*speed+19.62*(y-.119)))/9.81
     if(rem<fall){y+=speed*rem-4.905*rem*rem;break}
     speed=(9.81*fall-speed)*.614;y=.119
     rem-=fall;clock+=fall;hit(clock,'floor',.49*.693**n)
    }
    ball.y=max(.119,y)
    if(scored){
     ball.x=dest.x-.416*side*off
     ball.z=dest.z-.99*(1-Math.exp(-off*2.15))
     if(off>.529)ball.z+=2.145*(off-.529)
    }else{
     ball.x=dest.x+side*1.91*off;ball.z=dest.z+1.875*off
    }
   }
  }
  past=t
  roll.rotation.set(t*4.71,.664*t,side*.83*cos(t))
  shadow.position.set(ball.x,.027,ball.z)
  gym.ball.copy(ball).applyMatrix4(court.matrixWorld)
  if(t>ring+.17)sub.textContent=scored?'篮网动了一下。两分。':'球碰了一下篮圈，弹了出去。'
  const aspect=cam.aspect=host.view().aspect
  const port=aspect<1
  const fit=port?min(2.32,1.02/aspect):1
  function place(p,look,fov=38,adjust=1){
   if(fit>1)p.lerp(look,(1-fit)*adjust)
   cam.position.copy(p.applyMatrix4(court.matrixWorld))
   cam.lookAt(look.applyMatrix4(court.matrixWorld))
   cam.fov=fov
  }
  if(wide){
   place(v(-7.23,3.373,9.683),v(.19,1.86,3.21),port?53:46,.836)
  }else if(t<1.75){
   const k=ease(t,0,1.94)
   const goal=pass?point:shoot
   const look=v(goal.x,1.264,goal.z).lerp(ball,.208+.79*fly)
   place(v((pass?-4.766:4.52)*side+.298*k,1.506-.491*k,3.681-.312*k),look,37,.555)
  }else if(t<3.29){
   const k=ease(t,1.731,3.512)
   place(v(shoot.x+side*(1.314+.719*k),.946+.316*k,shoot.z-1.705-.437*k),v(shoot.x,1.106+h+.195*k,shoot.z-.077),43,.36)
  }else if(t<4.912){
   place(v(-3.186*side,2.214,2.35),v(ball.x*.57,2.678+.526*(ball.y-2.28),.03+.364*ball.z),44,.592)
  }else{
   const goal=shoot.clone().add(v(0,1.274,0))
   place(v(shoot.x+side*(1.10+.49*(t-4.912)),1.434,2.402-(t-4.912)*.35),goal,36,.388)
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  host.filmFrame(cam,dt,false,()=>focus.render(host.scene,cam),
   {d:s.year.day,p:s.p,time:s.time,month:s.year.month},false)
  if(t>=span)atRest=true
 }
 return {begin,draw,repeat,change,stop}
}
