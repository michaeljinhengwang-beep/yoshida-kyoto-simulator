import * as T from 'three'
import {makeSky} from './air.js'
import {lens} from './yearLens.js'
import {mobile} from './platform.js'
import {group,prop,batch,pad,box,label,barbell,bike,add,packBlocks} from './yearProps.js'
import {cap} from './yearRecord.js'

const {PI,sin,cos,min,max,abs}=Math
function setStage(outdoors){
 const scene=new T.Scene()
 scene.background=new T.Color(outdoors?0xade0ef:0xa5bdd2)
 scene.fog=new T.FogExp2(outdoors?0xc9d6dd:0xdad7d1,outdoors?.0236:.041)
 add(scene,new T.DirectionalLight(0xffeed3,outdoors?2.37:2.04),-4,7,3)
 add(scene,new T.DirectionalLight(0xb3dcff,1.64),2,3,-5)
 scene.add(new T.HemisphereLight(0xe8f8ff,0xffceab,1.69))
 return scene
}
function weights(){
 const scene=setStage(false)
 const amber=0xfbb844,navy=0x253c4d
 // A parquet gym with a rubber island, separate safety arms and weight storage.
 box(scene,0,-.06,0,19,.1,16,0x956341)
 for(let i=0;i<48;i++){
  box(scene,0,-.029,(i-23)*.298,18,.044,.294,[0xd7a970,0xc28953,0xd79e6b,0xe1ab70,0xd39c61][i%5])
 }
 for(let side of [-1,1]){
  box(scene,side*3.76,0,0,.071,.012,14,0xefeadb)
  box(scene,0,0,side*4.157,16,.012,.066,0xf0e4c9)
  box(scene,0,2.91,side*6.117,17,6,.26,0xd4ccad)
  box(scene,0,1.036,side*5.947,17,2.11,.109,navy)
  for(let i=-7;i<8;i++){
   box(scene,i,1,side*5.895,.016,1.98,.08,0x132b41)
   box(scene,i,3.38,side*5.944,.857,2.036,.112,0xe1ffff,false)
   box(scene,i,3.03,side*5.84,1,.1,.083,navy)
  }
  for(const h of [2.09,4.54])box(scene,0,h,side*5.85,17,.079,.22,0xa1663a)
  box(scene,side*7.24,2.99,0,.16,6.2,12.1,0xd8e0d6)
  for(let j=-4;j<=4;j++){
   const z=j*1.26
   box(scene,side*7.04,2.629,z,.245,5.3,.159,0x445568)
   box(scene,0,5.17,z,14.29,.151,.142,0x263c4d)
  }
  label(scene,'西 部 体 育 館','YOSHIDA   •   STRENGTH & CONDITIONING',side*6.88,2.41,0,5.66,1.54,'#ffebbb','#193d50',-side*PI*.5)
 }
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
  box(scene,i*.78,.009,j*.78,.777,.032,.777,(i+j)%2?0x2f4048:0x30404b)
 for(const side of [-1,1]){
  for(const k of [-1,1]){
   box(scene,side*1.62,.03,k*1.607,.339,.008,.032,amber)
   box(scene,side*1.774,.03,k*1.507,.032,.008,.235,amber)
  }
  const other=group(scene,4.42*side,0,2.7,side*.4)
  prop(other,'Bench');barbell(other,1).position.set(0,1.049,.579)
  pad(other,0,.014,0,3.38,2.27)
  const storage=group(scene,4.84*side,0,-3.47)
  box(storage,0,.55,0,1.82,.097,.24,navy)
  for(const f of [-1,1])box(storage,f*.78,.36,0,.071,.71,.452,navy)
  for(let i=-7;i<=7;i++)prop(storage,i%4?'Plate20':'Plate10',i*.103,.719,0)
  pad(storage,0,.019,0,3.24,1.235)
 }
 packBlocks(scene)
 const rig=group(scene,0,.026,0)
 prop(rig,'Bench');pad(rig,0,.004,.269,2.14,2.38)
 pad(rig,0,.005,1.081,1.15,.871)
 for(const f of [-1,1])pad(rig,.192*f,.008,-.648,.549,.68)
 const bars=[0,1,2].map(c=>barbell(rig,c))
 let spot,student,lastId
 return {scene,prepare(host,id){
  if(!spot){
   spot=host.student('riku');spot.backpack(false)
   add(rig,spot.root,0,0,1.121)
  }
  if(lastId!==id){
   if(student){rig.remove(student.root);student.dispose()}
   lastId=id;student=host.student(id);student.backpack(false)
   rig.add(student.root)
  }
 },draw(cam,x,t,dt,m){
  const h=m.h,loading=x.weight,side=m.tilt,rest=m.rack
  bars.forEach((bar,i)=>{
   bar.visible=i===loading
   if(bar.visible){
    bar.position.set(0,.757+.233*h+(.29-.233*h)*rest,.415+.157*rest)
    bar.rotation.z=side*.122
   }
  })
  student.update(dt,{time:t,mood:m.great?.49:-.14,stance:{mode:'bench',weight:h,tilt:side,rest}})
  spot.update(dt,{time:t+.43,look:-.26,talking:m.talk>0,joy:m.great&&m.talk>.35,
    stance:{mode:'spot',weight:h,rest,safety:m.tilt}})
  const vert=cam.aspect<.91,pan=.54+.037*sin(t*.62)
  const radius=(vert?3.89:3.46)/min(1,cam.aspect*1.12)
  cam.position.set(-radius*cos(pan),1.483+.116*cos(t*.532),-radius*sin(pan))
  cam.lookAt(0,vert?.637:.835,.243)
 }}
}
function course(){
 const scene=setStage(true),lane=group(scene),sky=makeSky()
 sky.scale.setScalar(.64);scene.add(sky)
 box(lane,0,-.103,-14,43,.176,93,0x698249)
 box(lane,0,-.011,-14,6.1,.02,90,0x696a69)
 const trees=[],houses=[[],[],[]],stands=[]
 for(let s of [-1,1]){
  box(lane,s*3.15,.065,-14,.37,.14,90,0xe6dbc7)
  box(lane,s*2.774,.002,-14,.072,.003,90,0xfff6de)
  box(lane,s*4.18,.052,-14,1.9,.109,90,0xd9be98)
  for(let j=-3;j<7;j++){
   const z=-8.3*j-1.6
   trees.push([s*(7.46+.266*sin(j*43)),0,z,4.86*j,.734+.056*sin(j*9+2),1.14,.777])
   houses[(j+3)%3].push([s*12.64,0,z,-s*PI*.5,1.201,.749+.136*cos(j*17),.938])
   pad(lane,s*3.68,.151,z,6.34,6.48)
   stands.push([s*3.638,.128,z+3.75,-s*PI*.5])
  }
  for(let i=0;i<=48;i++)box(lane,s*4.16,.112,8-i,1.63,.007,.018,0xc7a988)
  for(let i=0;i<=10;i++){
   const z=-i*3
   box(lane,s*2.829,.566,z,.038,1.11,.038,0x413d36)
   box(lane,s*2.834,.892,z,.082,.332,.249,i%2?0x1f6260:0xe86938)
  }
  for(const z of [1,-30]){
   box(lane,s*2.683,1.981,z,.131,3.97,.162,0x294556)
   box(lane,s*2.672,1.619,z-.057,.237,1.109,.286,0xd3562a)
  }
 }
 for(const end of [-1,1]){
  const base=end<0?-58:26.7
  for(let j=-3;j<=3;j++){
   houses[(j+3)%3].push([j*6.59,0,base+sin(13*j)*1.01,end<0?0:PI,1,.851+.07*cos(j),1.031])
   if(j%2)trees.push([j*4.06,0,base-end*6.652,j*.747,1.01,1.119,.848])
   const hill=add(lane,new T.Mesh(new T.SphereGeometry(1,13,10),new T.MeshStandardMaterial({color:0x496143})),j*15,-2,base+end*(19+sin(j)*9))
   hill.scale.set(16+1.3*j,11+5*cos(j*1.735),14)
  }
  for(let i=-3;i<4;i++){
   box(lane,i*5.14,1,base-end*5.91,5.073,2,.354,0xab966f)
   box(lane,i*5.14,2.022,base-end*5.91,5.152,.138,.52,0x3f4447)
  }
 }
 batch(lane,'Willow',trees);batch(lane,'ParkBench',stands)
 for(const [j,key] of ['House','Machiya','Terrace'].entries())batch(lane,key,houses[j])
 for(const z of [0,-30]){
  for(let j=0;j<18;j++)for(let i=0;i<2;i++)box(lane,(j-8.5)*.289,.005,z+i*.245,.288,.008,.247,(j+i)%2?0xffeed8:0x222f36)
  const y=z||1
  box(lane,0,3.529,y,5.48,.782,.062,0x21444a)
  for(let s of [-1,1])label(lane,z?'FINISH　/　30 m':'最 遅 自 転 車 王','YOSHIDA  •  AUGUST',0,3.531,y+.038*s,5.251,.739,'#ffebce','#175559',s<0?PI:0)
 }
 for(let i=-3;i<=20;i++)box(lane,0,.002,-2*i,.051,.002,.978,0xf9ddb5)
 for(let i=1;i<6;i++){
  const n=group(lane,2.831,0,-5*i,.38)
  prop(n,'Placard');label(n,i*5+' m','30 m  /  SLOW RACE',0,1.55,.033,.919,.538)
 }
 packBlocks(lane)
 const team=[group(lane),group(lane)],rides=team.map(v=>bike(v)),actors=[]
 team.forEach(v=>pad(v,0,.012,0,1.02,2.351))
 const crew=group(lane,2.14,.028,-30.836,PI)
 crew.add(new T.HemisphereLight(0xffffff,0xe3c78e,.265))
 let lastId
 return {scene,prepare(host,id){
  if(id===lastId)return
  lastId=id
  for(let i=0;i<2;i++){
   if(actors[i]){rides[i].frame.remove(actors[i].root);actors[i].dispose()}
   const rider=actors[i]=host.student(i?'zhou':id)
   rider.backpack(false);rides[i].frame.add(rider.root)
  }
 },draw(cam,x,t,dt,m){
  for(let i=0;i<2;i++){
   const dist=i?min(x.time*1.825,34):x.distance,b=i?.14*sin(t*2.698):x.balance
   team[i].position.set((i?1.17:-1.17)+b*.719,0,-dist)
   rides[i].frame.rotation.z=-b*.182
   const phase=-dist*3.54
   actors[i].update(dt,{time:t,speed:0,wind:.139,stance:{mode:'cycle',phase}})
   rides[i].roll(dist,phase)
  }
  const vert=cam.aspect<.9,offset=team[0].position
  const lead=team[0].position.z-team[1].position.z
  const apart=T.MathUtils.smoothstep(abs(lead),.682,3.088)
  const separation=team[1].position.x-offset.x
  const dist=vert?T.MathUtils.lerp(max(7,(separation+.913)/(.632*cam.aspect)),4.818,apart):4.382-.337*apart
  const drift=vert?.719+.174*apart:.76+.264*apart
  const aim=separation*(1-apart)*(vert?.456:.423)+apart*(vert?.073:.338)
  cam.position.set(max(-2.29,offset.x-drift),vert?1.798:1.59,offset.z-dist)
  cam.lookAt(offset.x+aim,vert?.731:.882,offset.z-.114-min(1.13,max(0,lead*.41))*(1-apart))
  sky.position.copy(cam.position)
 }}
}

const keys={Space:'push',KeyW:'push',ArrowUp:'push',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'}
export function minigames(host,sheet,save){
 const cam=new T.PerspectiveCamera(36,1,.029,122)
 const gym={},held=new Map(),focusLens=lens(host.renderer)
 let x=null,stage=null,game=null,m=null,last=0,start=0,ui,bench,first
 const ctl=(id,txt,key)=>'<button type="button" data-held="'+id+'"><b>'+txt+'</b>'+(mobile?'':'<kbd>'+key+'</kbd>')+'</button>'
 function html(lab){
  const b=lab.kind==='bench',spread=[59,44,34][lab.weight]
  return '<div class="yr-sport"><div class="yr-head"><small>'+(b?'06.03　 西部体育馆':'八月　 全校最慢自行车赛')+'</small><strong>'+(b?'卧推　/　'+['轻杆','标准','进阶'][lab.weight]:'最慢的人先赢')+'</strong><p></p></div>'+
   '<div class="yr-play"><small></small><div class="yr-gauge"><span style="left:'+(b?100-spread*.67:39)+'%;width:'+(b?spread*.57:22)+'%"></span><i></i></div><div class="yr-hold">'+
   (b?ctl('push','按住上推','空格'):ctl('left','向左','A')+ctl('push','轻踩','空格')+ctl('right','向右','D'))+
   '</div><button type="button" class="yr-stop" data-e="y:halt">'+(b?'中止并回架':'退出比赛')+'</button></div></div>'
 }
 function begin(lab,id){
  x=lab;game=x.kind;bench=game==='bench'
  stage=gym[game]??=(bench?weights():course());stage.prepare(host,id)
  last=start=0;first=true;held.clear()
  m={h:0,tilt:0,rack:1,move:0,pose:0,wait:.35,talk:0,great:false,locked:false,started:false,lag:0,phase:0,force:0}
  ui={row:sheet.querySelector('.yr-head p'),hint:sheet.querySelector('.yr-play small'),rod:sheet.querySelector('.yr-gauge i'),exit:sheet.querySelector('.yr-stop'),buttons:sheet.querySelector('.yr-hold')}
  updateText()
 }
 const down=id=>Array.from(held.values()).includes(id)
 const finish=()=>bench?x.done:x.finished
 const good=()=>m.move>=1-[.59,.44,.34][x.weight]*.67&&m.move<=1-[.59,.44,.34][x.weight]*.1
 function updateText(){
  const done=finish()
  const hint=bench?(done?'已安全回架':m.wait>0?'准备好再抬起':m.talk>0?m.great?'稳住了！休息一拍。':'陆接住了杆。下次看准绿区。':m.locked?'松开，下一次再试':down('push')?good()?'现在松开！':'盯住绿色区间':'按住上推，在绿色区间内松手'):
   done?x.hits?'脚碰到地面了':x.time>=17?'到得够晚，赢了！':'冲线太快了':!m.started?'轻踩起步，17 秒后到达，脚别落地':m.talk>0?'落脚了，继续骑完吧。':abs(x.balance)>.3?x.balance<0?'向右纠偏 →':'← 向左纠偏':x.speed>1.76?'松开滑行，别冲太快':x.speed<1?'补一脚，别停下来':'保持平衡，等林舟先到终点'
  const row=bench?'第 '+min(3,x.failed+x.reps+1)+' / 3 次　成功 '+x.reps+' 次':x.distance.toFixed(1)+' / 30 m　 '+x.time.toFixed(1)+'″　 落脚 '+x.hits+'　 林舟 '+min(30,x.time*1.825).toFixed(0)+' m'
  if(row!==ui.row.textContent)ui.row.textContent=row
  if(hint!==ui.hint.textContent)ui.hint.textContent=hint
  ui.rod.style.left=cap(bench?100*m.move:50+x.balance*50,0,100)+'%'
  ui.buttons.classList.toggle('is-over',done)
  if(done&&!ui.exit.classList.contains('finish')){ui.exit.textContent='看成绩　→';ui.exit.classList.add('finish')}
 }
 function rep(success){
  if(m.talk>0||x.done||m.locked)return
  if(success)x.reps++
  else x.failed++
  m.pose=m.move;m.move=0;m.great=success;m.talk=.97
  if(x.reps+x.failed>=3)x.done=true
  save()
 }
 function control(id,code,pressed){
  if(!x||!id||finish())return
  const was=down(id)
  if(pressed){
   held.set(code,id)
   if(bench&&!was&&m.wait===0&&m.talk===0&&!m.locked)m.started=true
   if(!bench)m.started=true
  }else{
   held.delete(code)
   if(bench&&was&&!down(id)){
    if(m.started&&!m.locked&&m.talk===0)rep(good())
    m.locked=false;m.started=false
   }
  }
  sheet.querySelector('[data-held="'+id+'"]')?.classList.toggle('pressed',down(id))
 }
 sheet.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-held]')
  if(b&&x){e.preventDefault();b.setPointerCapture(e.pointerId);control(b.dataset.held,e.pointerId,true)}
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(event,e=>{
  if(x&&held.has(e.pointerId))control(held.get(e.pointerId),e.pointerId,false)
 })
 window.addEventListener('keyup',e=>{if(x&&held.has(e.code))control(keys[e.code],e.code,false)})
 window.addEventListener('blur',()=>{
  if(!x)return
  held.clear();m.started=false;m.move=0;m.locked=false;last=0
  for(const b of sheet.querySelectorAll('[data-held]'))b.classList.remove('pressed')
 })
 function keydown(e){
  if(!x||!keys[e.code]||bench&&keys[e.code]!=='push')return false
  e.preventDefault()
  if(!e.repeat)control(keys[e.code],e.code,true)
  return true
 }
 function step(dt){
  m.wait=max(0,m.wait-dt);m.talk=max(0,m.talk-dt)
  if(bench){
   if(!x.done&&down('push')&&m.wait===0&&!m.locked&&m.talk===0){
    m.move+=dt*[.72,.88,1.15][x.weight];m.started=true
    if(m.move>1){rep(false);m.locked=true}
   }
   const r=m.talk
   const pos=r>0?m.great?min(1,r*1.91):m.pose*r*r:m.move
   m.rack=T.MathUtils.damp(m.rack,x.done&&r<.6||m.wait>.16?1:0,7,dt)
   m.h=T.MathUtils.damp(m.h,pos,21,dt)
   m.tilt=r&&!m.great?sin(r*14)*r*.326:.04*sin(17*m.h)*x.weight
  }else if(m.started&&!x.finished){
   // Very slow motion amplifies the lean, alternating small pedal impulses
   // compensate it. Use a fixed step so a low mobile frame rate is fair.
   x.time+=dt
   x.speed=T.MathUtils.damp(x.speed,down('push')?2.957:.711,1.54,dt)
   x.distance=min(30,x.distance+x.speed*dt)
   m.force=T.MathUtils.damp(m.force,(+down('right')-+down('left'))*1.769,10.26,dt)
   const wind=.35*sin(x.time*1.78+.37)+.209*sin(x.time*.729+1)
   x.balance+=dt*(wind+m.force+x.balance*(.62-.19*x.speed))
   if(abs(x.balance)>=1){x.hits++;x.balance=0;x.speed=.67;m.force=0;m.talk=.86}
   if(x.distance>=30){x.finished=true;save()}
  }
 }
 function draw(t){
  if(!stage||!x||last&&t-last<(mobile?29:15))return
  if(!start)start=t
  const dt=last?min(.12,(t-last)/1000):0
  last=t
  const h=host.view().aspect
  if(h!==cam.aspect){cam.aspect=h;cam.updateProjectionMatrix()}
  m.lag+=dt
  while(m.lag>=1/90){step(1/90);m.lag-=1/90}
  stage.draw(cam,x,(t-start)*.001,first?.54:dt,m);first=false
  updateText()
  focusLens.render(stage.scene,cam)
 }
 function stop(){
  if(!x)return
  if(bench)x.done=true
  else x.finished=true
  end();save()
 }
 function end(){focusLens.release();held.clear();stage=x=ui=null}
 return {html,begin,draw,end,keydown,stop}
}
