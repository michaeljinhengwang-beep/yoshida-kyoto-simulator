import * as T from 'three'
import {lens} from './yearLens.js'
import {mobile} from './platform.js'
import {playDuo,stopDuo,concertLength,duoGain} from './yearAudio.js'
import {pad} from './yearProps.js'

const {PI,min,max}=Math
const beat=concertLength/32
const smooth=x=>x*x*(3-2*x)
const roles=['上台敲铃','在台边调音','坐在第一排']

// The free-roam stage and actors stay in world space throughout the take.
// One 8-bar performance, edited on the beat, with a repeatable last shot.
export function concert(host,area,sheet){
 const focusLens=lens(host.renderer)
 const cam=new T.PerspectiveCamera(36,1,.04,820)
 let start=0,prev=0,state,mode,guest=null,done=false,progress,control
 let encore=false,level=1
 const key=(code,label)=>'<button type="button" data-e="y:'+code+'">'+label+'</button>'
 function begin(s){
  state=s
  const y=s.year
  encore=y.at==='bell'
  mode=encore?2:y.facts.lunchJob??2
  if(mode===0){
   const id='new'+s.player.look
   if(guest&&guest.figure!==id){guest.root.removeFromParent();guest.dispose();guest=null}
   if(!guest){
    guest=host.student(id)
    pad(guest.root,0,.029,0,1.14,.855)
    guest.root.rotation.y=-PI/2
    guest.root.position.set(-16.076,.472,-24.313)
    guest.backpack(false);host.scene.add(guest.root)
   }
   guest.root.visible=true
  }
  sheet.innerHTML='<section class="yr-live"><div><span>'+(encore?'11.22　 /　 十一月祭 · 安可':'05.26　 /　 午休 · '+roles[mode])+'</span><h2>在下一班车以前</h2>'+
   '<small>高桥葵　 ×　 林舟'+(mode===0?'　 ×　 你':'')+'</small></div>'+
   '<div class="yr-encore">'+(mode===1?key('quiet','返听 −')+'<b>60%</b>'+key('loud','返听 ＋'):'')+
   key('again','重听')+key('curtain',encore?'回到祭典':'回到午休')+'</div><i></i></section>'
  progress=sheet.querySelector('i');control=sheet.querySelector('.yr-encore b')
  repeat()
 }
 function repeat(){
  done=false;prev=start=0;level=3
  const played=playDuo(encore)
  if(control)control.textContent=played?'60%':'静音'
  if(!played)sheet.querySelector('.yr-live small').textContent='此设备暂时没有打开声音'
  start=performance.now()
 }
 function change(step){
  level=min(5,max(0,level+step))
  control.textContent=20*level+'%';duoGain(level/3)
 }
 function stop(){
  state=null;stopDuo();focusLens.release()
  if(guest)guest.root.visible=false
 }
 function draw(t){
  if(!state||done&&cam.aspect===host.view().aspect)return
  if(t-prev<(mobile?45:33))return
  const dt=prev?min(.086,max(0,t-prev)*.001):.065
  prev=t
  const seconds=max(0,(t-start)*.001)
  const pct=min(1,seconds/concertLength)
  progress.style.setProperty('transform','scaleX('+pct+')')
  const s=state,y=s.year,b=pct*32
  area.update(s,dt,host.position())
  if(mode===0){
   guest.distance(0,0,true)
   guest.update(dt,{time:t*.001,stance:{mode:'piano',phase:b*PI,bell:true},joy:seconds>17,mood:.63})
  }
  const a=cam.aspect=host.view().aspect
  const portrait=a<1.05
  // Distance is fit to the two performers on the wide shot, to the
  // lead's hands and face on close-ups. Never scale a rendered frame.
  const fit=portrait?min(3.16,1.19/a):1
  const shot=(dist,x,h,z,focus,off,angle=37)=>{
   cam.fov=angle
   cam.position.set(-16+dist*(b>=8&&b<24?1+(fit-1)*.32:fit)+x,h,-24.133+z)
   cam.lookAt(-15.93,focus,-24.133+off)
  }
  if(b<8){
   const k=smooth(b/8)
   shot(4.51-1.192*k,0,1.46+.322*k,1.51-k*1.37,1.634,portrait?-.249:.118-.225*k,41)
  }else if(b<16){
   const k=smooth((b-8)/8)
   shot(1.91,-.282*k,1.601+.392*k,-.205+1.284*k,1.782+.061*k,.724,31)
  }else if(b<24){
   const k=smooth((b-16)/8)
   shot(1.942,-.106*k,2.162-.338*k,-2.306+1.314*k,1.785+.067*k,-1.188+(mode===0?.88:.084)*k,35)
  }else{
   const k=smooth((b-24)/8)
   shot(3.12+1.885*k,0,1.369+.736*k,-1.25+1.133*k,1.739-.092*k,portrait?-.24:-.203+.024*k,42)
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  host.filmFrame(cam,dt,false,()=>focusLens.render(host.scene,cam),
   {d:y.day,p:s.p,time:encore?1080:732,month:y.month},false)
  if(seconds>concertLength+1.12){
   done=true
   sheet.querySelector('.yr-live small').textContent=encore?'最后三拍，响起了那年五月的进站铃。':'打饭的铃刚好接上最后一个音。'
  }
 }
 return {begin,draw,repeat,change,stop}
}
