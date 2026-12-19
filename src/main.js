import {mobile} from './platform.js'
import {touchControls} from './touch.js'
import {scanLoader} from './scanLoader.js'
import {scanInfo} from './cladding.js'
import {training,loadCourt} from './practice.js'
import {unloadCourt} from './ballPhysics.js'
import {followLight,pacer} from './frame.js'
import {basin} from './basin.js'
import {clearSeason,season} from './campusSeason.js'
import {makeSky,prepareSky,skyStats,airUniforms} from './air.js'
import {portrait} from './portraits.js'
import {daylight} from './daylight.js'
import probes from './probes.js'
import {graphicsPanel,instruments} from './display.js'
import {reliefQuality} from './cladding.js'
import {setSurfaceSize} from './scanLoader.js'
import {setMaterialBudget,secondaryStats} from './texbank.js'
let clearProbe=null,clearDaylight=null,reflect=false
import {presence} from './presence.js'
import {heroes,battle} from './arts.js'
import {finishing} from './finish.js'
import {collisions} from './collision.js'
import * as T from 'three'
import {space,texturesReady,shadowMaterial} from './space.js'
import {makeStudent} from './student.js'
import {quality} from './quality.js'
import {visibility} from './visibility.js'
import campus from './campus.js'
import {elective} from './elective.js'
import {stockProps} from './yearProps.js'
import {onBank,extendRiver} from './yearRiver.js'
let term=null
import {libAt} from './upperLibrary.js'
import kiyo from './kiyo.js'
import inari from './inari.js'
import {rideScene,stops,connections,stationFor} from './transit.js'
import {walkers,pathFrom} from './trails.js'
import {mapDraw} from './plan.js'

const $=s=>document.querySelector(s), canvas=$('#world'), hud=$('#hud'), overlay=$('#overlay'), paper=$('#paper'),use=$('#use')
const {sin,cos,atan2,min,max,hypot,abs,PI}=Math,{damp,clamp}=T.MathUtils
const names=['京都大学 · 吉田','清水寺','伏见稻荷大社'],codes=['01　 YOSHIDA CAMPUS','02　 KIYOMIZU-DERA','03　 FUSHIMI INARI']
const tasks=[['gate','camphor','museum','seminar','library','camphora','study24','serials','commons','pool','gym','kinoshita','araki','shinjo','oda','preparatory','fukui','letters','fountain','engineering','stairs','seibu'],['oku','stage','under','spring','pagoda','nio'],['inariGate','inariOku','inariStone','inariPond','inariCross','inariPeak','inariRomon','inariMain']]
const chapters=[campus,kiyo,inari], keys=new Set(), P=new T.Vector3(),dir=new T.Vector3(),temp=new T.Vector3()
const taskCount=tasks.flat().length
let wallet=5000,inventory={}
let crowd=null,physics=null,flight=false,landing=false,launch=null,combat=null,choice=-1,graphicsDetail={}
const eye=new T.Vector3(),headroom=()=>profile===10?1.975:profile>=11?1.84:profile?1.79:1.73
const pacing=pacer()
let practice=null
let trail=null,forced=false,armLength=Infinity,closeUp=false
let encounter=0,shoulderSide=1,partner=''
let world,c,idx=0,spawn,player,cast=[],clock=558,time=0,last=0,mode='',ride=null,transit=null,over=false,nearest=null,goal=null
let yaw=0,pitch=0,heading=0,zoom=3.7,first=false,ground=0,vy=0,air=false,vx=0,vz=0,elevation=0,boom=3.7,profile=0,hold=0
let lastInput=performance.now(),busy=true,limit=mobile?30:0,dirty=true,shadowTick=-1,notify=0,stamp=new Set(),arrived=null,manual=null
try{const s=JSON.parse(localStorage.getItem('yoshida.1')||'{}');graphicsDetail=s.graphicsDetail||{};if(Number.isFinite(s.wallet))wallet=s.wallet;inventory=s.inventory||{};stamp=new Set(s.stamps||[]);profile=[0,1,10,11,12].includes(s.profile)?s.profile:0;choice=[-1,0,1,2].includes(s.graphics)?s.graphics:s.shading===false?2:-1;limit=s.limit===30?30:s.fixedFps&&s.limit===60?60:mobile?30:0}catch{}
function save(){try{localStorage.setItem('yoshida.1',JSON.stringify({wallet,inventory,profile:term?.original??profile,stamps:[...stamp],limit,fixedFps:true,graphics:preset.option,graphicsDetail:preset.changes,shading:preset.tier!==2}))}catch{}}
let pad=null,boxed=false,lost=false
function mobileError(message){
 busy=true;pad?.reset();keys.clear();combat?.pause(true)
 $('#loading').hidden=false
 $('#status').textContent=message
 let b=$('#again')||$('#refreshGame')
 if(!b){b=document.createElement('button');b.id='refreshGame';$('#loading').appendChild(b)}
 b.hidden=false;b.textContent='重新加载';b.onclick=()=>location.reload()
}
if(mobile)canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lost=true;mobileError('图形连接已中断，关闭其他页面后重试')
})
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'default'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.107,36000),sun=new T.DirectionalLight(0xffebcd,2.55),ambient=new T.HemisphereLight(0xe3f2ff,0xcab39b,1.72)
const preset=quality(renderer,choice,graphicsDetail),compose=finishing(renderer,camera)
const monitor=instruments(canvas,compose,renderer,preset)
reliefQuality.value=preset.active.relief
let frameNumber=0,selection=null,culling=true
sun.castShadow=true;sun.shadow.mapSize.set(preset.maxAtlas,preset.maxAtlas)
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:.2,far:219})
sun.shadow.bias=-.000073;sun.shadow.normalBias=.017;sun.shadow.camera.updateProjectionMatrix()
// Three's light counts are part of program cache keys. Reserve one moving
// spill light at startup so opening the combat UI cannot rebuild every wall.
const strikeLight=new T.PointLight(0xffffff,0,9)
scene.add(ambient,sun,sun.target,strikeLight)
scene.fog=new T.FogExp2(0xd5e0e1,.0042);scene.background=scene.fog.color
const sky=makeSky();scene.add(sky)
const contact=new T.Mesh(new T.PlaneGeometry(1.08,.77),shadowMaterial());contact.rotation.x=-PI/2;scene.add(contact)
function resize(){
 const w=max(1,innerWidth),h=max(1,boxed?Math.round(w*.71):innerHeight)
 const a=preset.active,swap=mobile&&h>w
 const r=min(window.devicePixelRatio||1,(swap?a.height:a.width)/w,(swap?a.width:a.height)/h)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r))renderer.setSize(Math.round(w*r),Math.round(h*r),false)
 dirty=true
}
function displayChange(){
 reliefQuality.value=preset.active.relief
 setSurfaceSize(preset.active.mips)
 setMaterialBudget(preset.active.mips)
 if(c&&!ride){
  if(!preset.active.reflections){clearProbe?.();clearProbe=null;reflect=false}
  else if(!clearProbe){selection?.release();reflect=true}
 }
 const size=preset.maxAtlas
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.mapSize.set(size,size)
  sun.shadow.map?.dispose();sun.shadow.map=null
  renderer.shadowMap.needsUpdate=true
 }
 light();resize();idle()
}
function setGraphics(n){preset.set(n);displayChange();save()}
function fitView(){
 const box=!!(mobile&&combat?.cinematic&&innerWidth<innerHeight*.95)
 if(boxed!==box){boxed=box;canvas.classList.toggle('wide-cut',box);resize()}
}
addEventListener('resize',()=>{if(mobile){pad?.reset();fitView()}resize()});resize()
function text(q,msg){const e=$(q);if(e.textContent!==msg)e.textContent=msg}
function toast(msg,ms=2950){text('#note',msg);$('#note').hidden=false;clearTimeout(notify);notify=setTimeout(()=>$('#note').hidden=true,ms)}
function smoothEvening(clock){return min(1,max(0,(clock-824)/257))}
function light(){
 if(combat?.inDomain||combat?.cinematic)return
 clearSeason(scene,sun,ambient)
 const sub=ride&&ride.kind!=='bus'
 airUniforms.hour.value=smoothEvening(clock)
 sun.visible=!sub;sky.visible=!sub;scene.background=new T.Color(sub?0x252c33:0xd5e0e1)
 ambient.intensity=sub?2.8:idx===2&&!ride?1.72:1.456
 scene.fog.density=sub?.023:ride?.014:[.00208,.00195,.0024][idx]
 const r=(ride?16:idx===2?19:idx===1?32:42)*[1,.872,.652][preset.active.shadowMap]
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=[.017,.022,.03][preset.active.shadowMap]
 sun.intensity=idx===2?2.34:2.94
 shadowTick=-1;dirty=true
}
function stopMarker(){
 const [x,z,a]=world.transit,y=world.height(x,z),name=stops[stationFor[idx]]
 c.spot('bus',name,x,y+1.7,z,idx===0?'在这里搭乘 206 路市巴士。':'步行至山下巴士站的路程已压缩。','乘车',5)
 if(idx===0){
 const x0=x-.91
 c.cyl(x0,y+.07,z,.255,.307,.15,'concrete')
 c.cyl(x0,y+1.2,z,.032,.045,2.28,'iron')
 c.cyl(x0,y+2.2,z,.312,.312,.066,0x1b735a,32,0,0,PI/2)
 c.label('市バス',x0,y+2.2,z+.036,.53,.196,0,0xfbfcf4,0x1b735a)
 c.box(x0,y+1.2,z,.42,1.18,.08,0xfafff6)
 c.label('京大正門前',x0,y+1.65,z+.044,.404,.153,0,0xffffff,0x157452)
 c.label('206',x0,y+1.45,z+.044,.33,.154,0,0x202d2a,0xf6f5e8)
 for(let i=0;i<20;i++)c.box(x0,y+1.29-i*.031,z+.043,.34,.007,.005,0x516879)
 c.block(x0,z,.32,.32)
 }
}
function clear(){
 selection?.release();selection=null
 practice?.dispose();practice=null;unloadCourt()
 clearProbe?.();clearDaylight?.();clearProbe=clearDaylight=null;reflect=false
 combat?.dispose();combat=null
 crowd?.dispose();crowd=null
 physics=null;flight=landing=false;launch=null
 trail=null
 if(c){scene.remove(c.group);c.dispose()}
 for(let a of cast){scene.remove(a.root);a.dispose()}
 cast=[];contact.visible=false;keys.clear();nearest=null;goal=null;manual=null
}
function person(v,x,y,z,a,sit=false){
 const p=spawn(v);p.root.position.set(x,y,z);p.root.rotation.y=-a;p.seated=sit
 p.update(.5,{seated:sit,time});cast.push(p);scene.add(p.root);clearDaylight?.actor?.(p.root);return p
}
function go(x,z,a,p=0,level){
 pad?.reset()
 combat?.reset();trail=null;flight=landing=false;launch=null;if(forced)first=forced=false
 const valid=(x,z)=>{
  const y=world.height(x,z,level)
  return surfaceOK(x,z,y)&&!physics.hit(x,y,z,headroom())&&!occupied(x,y,z,true)
 }
 if(!valid(x,z))outer:for(let r=.22;r<5;r+=.22)for(let j=0;j<24;j++){const X=x+r*cos(j*PI/12),Z=z+r*sin(j*PI/12);if(valid(X,Z)){x=X;z=Z;break outer}}
 elevation=ground=world.height(x,z,level);P.set(x,ground,z)
 if(idx===0&&!combat?.inDomain&&!combat?.cinematic)c.group.visible=!onBank(x)
 yaw=heading=a;pitch=p;boom=zoom=idx===2?3.95:4.58;air=false;vx=vz=vy=0
 armLength=Infinity;encounter=0;partner='';closeUp=false;shadowTick=-1;dirty=true;nearest=null;manual=null
}
function visit(i=0,view=0){
 close();arrived=null;idle();hud.hidden=false
 if(!c||i!==idx||ride||view===0&&crowd?.down){
  clear();idx=i;ride=transit=null;c=space(()=>clock);world=chapters[i](c);stopMarker()
  if(i===0)extendRiver(world,()=>!!(term?.active&&term.state?.year))
  for(let a of c.persons)c.contact(a.x,a.y,a.z,.91,.64)
  c.finish();basin(c,i);scene.add(c.group);physics=collisions(c)
  player=person(profile,0,0,0,0)
  for(let [i,a] of c.persons.entries())person(20+(i*7+(a.variant||0))%16,a.x,a.y,a.z,a.yaw,a.seated)
  if(idx===0)walkers(c,world,person,P)
  crowd=presence(c,world,physics,cast,toast)
  selection=visibility(c,idx)
  clearDaylight=daylight(c,idx);for(const a of cast)clearDaylight.actor?.(a.root);reflect=true;attachCombat();light()
 }
 const v=view<0?world.transit:world.views[view]?.slice(1)??world.spawn
 go(...v);if(idx===1&&view===4){first=forced=true;pitch=.475}if(!first)pitch=v[3]??(i===0?[.092,.167,.112,0,0,.076,.015,0]:i===1?[-.025,.15,.36,-.04,.28,.04]:[.04,.099,.05,.03,.04,.03,-.13,.09])[view]??0
 $('#foot').hidden=false;$('#journey').hidden=true
 text('#where',names[i]);text('#region',codes[i]);hudUpdate()
}
function occupied(x,y,z,absolute=false){
 if(term?.hold(x,y,z,P))return true
 for(const a of cast)if(a!==player&&!a.dead){
  const p=a.root.position
  if(abs(p.y-y)>1.58)continue
  let d=(x-p.x)**2+(z-p.z)**2
  if(d<.225&&(absolute||d<(P.x-p.x)**2+(P.z-p.z)**2))return true
 }
 return false
}
function surfaceOK(x,z,ref=ground){
 return (world.stacks?.afloat(x,z,ref)||!c.solid(x,z,.226))&&(!world.walkable||world.walkable(x,z))
}
function canGo(x,z,from){
 if(combat?.inDomain)return hypot(x-combat.origin.x,z-combat.origin.z)<9.3
 const [a,b,d,e]=world.bounds
 if((x<a||z<b||x>d||z>e)&&!(idx===0&&onBank(x)&&onBank(P.x)&&term?.active&&term.state.year))return false
 const g=world.height(x,z,flight?P.y:from),feet=flight?P.y:air?max(P.y,g):g
 if(!flight&&(!surfaceOK(x,z,g)||abs(g-from)>=.49))return false
 if(flight&&feet<g-.09)return false
 if(occupied(x,feet,z))return false
 return !physics.hit(x,feet,z,headroom(),.226,flight?.033:.289)
}
function takeoff(){
 if(profile!==10||ride)return
 if(combat?.inDomain){toast('请先解除领域');return}
 if(!flight){
  if(physics.hit(P.x,P.y+.25,P.z,headroom(),.223,.1)){toast('上方空间不足，请到空旷处起飞');return}
  launch=[P.x,P.z,yaw];flight=true;landing=false;air=false;trail=null;vy=4.8;pitch=-.18
  toast(mobile?'长按上升或下降，点降落自动着陆':'凌空　空格上升 · X 下降 · F 降落 · Z 返回起飞点',4400)
 }else{
  if(!surfaceOK(P.x,P.z)){toast(mobile?'下方无法落脚，请飞向路面或在菜单中返回起飞点':'下方无法落脚，请飞向道路，或按 Z 回起飞点');return}
  landing=!landing
 }
}
function altitude(dt){
 const up=keys.has('Space')||pad?.up,down=keys.has('KeyX')||pad?.down
 if(up||down)landing=false
 const desired=landing?-9:up?8.2:down?-6.3:P.y-ground<1.81?3.42:0
 vy=damp(vy,desired,6.6,dt)
 const n=max(1,Math.ceil(abs(vy)*dt/.107))
 for(let j=0;j<n;j++){
  let Y=P.y+dt*vy/n
  if(Y<=ground+.08&&vy<0&&surfaceOK(P.x,P.z)&&!physics.hit(P.x,ground,P.z,headroom())){
    flight=landing=false;P.y=ground;vy=0;pitch=0;toast('已落地');return
  }
  if(Y>ground+49||Y<ground+.046||physics.hit(P.x,Y,P.z,headroom(),.23,.018)){
    if(landing){landing=false;toast(mobile?'请移到空旷处，或在菜单中返回起飞点':'降落位置有遮挡，移到路面或按 Z 返回')}
    vy=0;break
  }
  P.y=Y
 }
}
function move(dt){
 if(combat?.cinematic){
  // Keep the skinned actor live for macro shots. The camera follows real
  // eye and hand landmarks after the mixer evaluates the current pose.
  player.root.visible=true;contact.visible=false
  player.root.position.copy(P);player.root.rotation.y=-heading
  player.update(dt,{time,cast:1,skill:combat.skill,sequence:combat.cutTime,domain:combat.inDomain})
  idle();return
 }
 const key=k=>+keys.has(k)
 yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*1.8
 pitch=clamp(pitch+(key('ArrowUp')-key('ArrowDown'))*dt*1.28,-1.05,1.04)
 let f=key('KeyW')-key('KeyS')+(pad?.forward||0),l=key('KeyD')-key('KeyA')+(pad?.right||0),len=hypot(f,l)
 if(len)trail=null
 if(trail){
  const step=key('ShiftLeft')||key('ShiftRight')?4.75:1.54
  trail.s=min(trail.length,trail.s+dt*step)
  const q=trail.at(trail.s),b=trail.at(trail.s+1.85)
  if(dt>0){vx=(q.x-P.x)/dt;vz=(q.z-P.z)/dt}
  let a=atan2(b.x-P.x,P.z-b.z)-yaw
  yaw+=atan2(sin(a),cos(a))*(1-Math.exp(-dt*7))
  idle()
 }
 const s=(key('ShiftLeft')||key('ShiftRight')||pad?.run?flight?17:5.42:flight?6.65:1.65)/max(1,len)
 if(!trail){vx=damp(vx,(f*sin(yaw)+l*cos(yaw))*s,15,dt);vz=damp(vz,(-f*cos(yaw)+l*sin(yaw))*s,15,dt)
 if(hypot(vx,vz)<.01)vx=vz=0}
 const x=P.x,z=P.z,n=max(1,Math.ceil(dt*hypot(vx,vz)/.092))
 if(vx||vz)for(let i=0;i<n;i++){
  const X=P.x+vx*dt/n,Z=P.z+vz*dt/n
  if(canGo(X,Z,ground)){P.x=X;P.z=Z}
  else if(canGo(X,P.z,ground))P.x=X
  else if(canGo(P.x,Z,ground))P.z=Z
  ground=combat?.inDomain?combat.origin.y:world.height(P.x,P.z,flight?P.y:ground)
 }
 let speed=hypot(P.x-x,P.z-z)/max(.001,dt)
 if(trail){
   const g=trail.at(trail.s)
   if(hypot(P.x-g.x,P.z-g.z)>.12){trail=null;toast('前方有障碍，已切换为手动步行')}
   else if(trail.s>=trail.length){
    toast(trail.out?(mobile?'到达奥社，点参道漫步返回':'到达奥社 · 再按 R 沿另一条参道返回'):'回到千本鸟居入口')
    trail=null;vx=vz=0
   }
 }
 if(speed>.14){const a=atan2(P.x-x,z-P.z)-heading;heading+=atan2(sin(a),cos(a))*(1-Math.exp(-dt*15))}
 if(flight){ground=world.height(P.x,P.z,P.y);altitude(dt)}
 else if(air){
   vy-=17*dt
   const y=P.y+vy*dt
   if(vy>0&&!combat?.inDomain&&physics.hit(P.x,y,P.z,headroom(),.214,.30))vy=0
   else P.y=y
   if(P.y<=ground){P.y=ground;air=false;vy=0}
 }else P.y=ground
 if(combat?.cast>.16&&combat.skill!=='G')heading=yaw
 elevation=damp(elevation,P.y,air?29:16,dt)
 player.root.position.copy(P);player.root.rotation.y=-heading;player.update(dt,{time,speed:flight?0:speed,air,vy,stance:profile<2?term?.stance:null,cast:combat?.cast||0,domain:combat?.inDomain,fly:flight,skill:combat?.skill})
 contact.position.set(P.x,ground+.027,P.z);contact.visible=!first&&!flight&&!(combat?.inDomain&&profile===10)
 const face=key('KeyQ'),a=face?heading+PI:yaw
 dir.set(sin(a),0,-cos(a))
 // Ease to a two-shot when the player would obscure a classmate's face.
 // Keep the side fixed for one approach, and leave manual zoom and aim alone.
 const other=!first&&!face&&!air&&!len&&profile<2&&!practice&&!term?.cameraOpen&&term?.nearby
 let goal=0
 if(other&&/^(ya-regular:|ya-face:|ew-who-)/.test(other.id)){
  const dx=other.x-P.x,dz=other.z-P.z,forward=dir.x*dx+dir.z*dz,side=-dir.z*dx+dir.x*dz
  if(forward>.27&&Math.abs(side)<.94){
   if(partner!==other.id){shoulderSide=side<-.07?-1:1;partner=other.id}
   goal=(1-T.MathUtils.smoothstep(Math.abs(side),.21,.94))*(1-T.MathUtils.smoothstep(Math.abs(pitch),.31,.61))
  }
 }
 encounter=damp(encounter,goal,goal?6.8:9.8,dt)
 if(encounter<.003&&!goal){encounter=0;partner=''}
 const framing=first||face||combat?0:encounter
 let want=first&&!face?0:face?2.33:(zoom-max(0,zoom-2.315)*framing)*max(.43,cos(pitch))
 boom=want<boom||face?want:damp(boom,want,13,dt)
 const head=headroom()-.141,dy=face?1.42:boom<.56?head:1.46+.077*boom
 camera.position.set(P.x-dir.x*boom,elevation+dy-min(.82,Math.tan(pitch))*.78*boom,P.z-dir.z*boom)
 // Look over the shoulder towards the normal engagement distance.
 // Apply the offset before the wall sweep so that it cannot push the lens through a wall.
 const shoulder=combat&&!combat.inDomain&&!first&&!face?min(1.13,boom*.254)*(mobile?min(1,camera.aspect):1):framing*shoulderSide*min(1.654,boom*.71)
 camera.position.x-=dir.z*shoulder;camera.position.z+=dir.x*shoulder
 eye.set(P.x,elevation+head,P.z)
 const blocked=!combat?.inDomain&&physics.cameraEnd(camera.position,eye)
 term?.limitCamera(eye,camera.position)
 const maxArm=camera.position.distanceTo(eye)
 if(face||first||maxArm<armLength||!Number.isFinite(armLength))armLength=maxArm
 else armLength=damp(armLength,maxArm,12,dt)
 if(armLength<maxArm&&maxArm>.03)camera.position.lerpVectors(eye,camera.position,armLength/maxArm)
 if(!combat?.inDomain&&armLength>.58){
  const safe=camera.near*Math.hypot(1,Math.tan(camera.fov*PI/360)*Math.hypot(1,camera.aspect))+.008
  armLength=physics.nearClear(camera.position,eye,min(.272,safe))
 }
 closeUp=blocked||armLength<(closeUp?.81:.598)
 player.root.visible=boom>.58&&!closeUp
 if(!player.root.visible)camera.position.copy(eye)
 if(term?.cameraOpen){player.root.visible=false;contact.visible=false}
 const drift=player.root.visible&&shoulder?Math.atan2((camera.position.z-P.z)*dir.x-(camera.position.x-P.x)*dir.z,(combat?7.5:.6)+boom):0
 camera.rotation.set(face?-.15:pitch,-a+drift,0,'YXZ')
 if(flight||air||combat?.active||len||key('ArrowLeft')||key('ArrowRight')||key('ArrowUp')||key('ArrowDown'))idle()
}
const beyondCampus=new T.Vector3(10000,2000,10000)
function paintWorld(){
 clearDaylight?.focus?.(combat?.inDomain||combat?.cinematic?beyondCampus:camera.position)
 if(selection&&c.group.visible)selection.select(camera,sun,preset.active.detail,culling)
 compose(scene,camera,preset.tier,preset.active)
 monitor.tick(performance.now())
 if(selection&&c.group.visible)selection.restore()
}
function draw(dt){
 time+=dt
 if(term?.active&&!ride)clock=term.time
 else{clock+=dt*.28;if(clock>=1079)clock=480}
 if(practice){practice.tick(dt,time);idle()}
 else if(!ride){combat?.tick(dt,yaw);if(mobile)fitView();move(dt);combat?.project()}
 else{
   if(!progress(dt))return
 }
 for(const a of cast)if(ride||a!==player){
  if(combat?.inDomain||combat?.cinematic){a.root.visible=false;continue}
  if(a.dead){crowd.step(a,dt);if(a.fall)idle();continue}
  const speed=a.walk?.(time,dt)??0
  const d=a.root.position.distanceToSquared(P)
  a.root.visible=ride!=null||d<preset.active.actors**2
  if(a.root.visible){
   if(!ride)a.distance?.(d,preset.active.detail,d<preset.active.shadow**2)
   // Keep the walk cycle in time, even when sampling small figures less often.
   a.owed=(a.owed||0)+dt
   if(dt===0||!a.began||ride||d<169||a.owed>=(d<812?1/40:1/23)){
     a.update(a.owed,{time,seated:a.seated,speed});a.owed=0;a.began=true
   }
  }else{a.owed=0;a.began=false}
 }
 if(idx===0&&!ride&&!combat?.inDomain&&!combat?.cinematic&&term?.active){
  season(scene,sun,ambient,term.state.year?.day??term.state.d,term.state.p,false,term.state.rain,clock,term.state.year?.month)
 }
 if(c.mathBoard)c.mathBoard.visible=!!term?.active&&!term.state.year
 term?.roam(dt,P,idx===0&&!ride&&!practice&&!combat?.inDomain&&!combat?.cinematic)
 if(c.group.visible&&!combat?.inDomain&&!combat?.cinematic)for(const fn of c.anim)fn(time,dt,camera)
 if(sun.visible&&!combat?.cinematic&&!(combat?.inDomain&&profile<=11)){
  followLight(sun,ride?null:P)
  renderer.shadowMap.needsUpdate=true;shadowTick=time
 }
 sky.position.copy(camera.position)
 if(reflect&&!combat?.inDomain&&!combat?.cinematic){reflect=false;if(preset.active.reflections)clearProbe=probes(renderer,scene,camera,c,idx,P);renderer.shadowMap.needsUpdate=true}
 if(pad&&!practice)pad.sync({flight,landing,combat,ride})
 paintWorld();frameNumber++
 hold-=dt;if(hold<=0||dirty){hudUpdate();hold=mobile?.18:.1}
 dirty=false
}
function loop(t){
 requestAnimationFrame(loop)
 if(DEBUG&&window.qa?.manual){last=t;return}
 if(term?.blocked()){
  if(!document.hidden&&!busy)term.frame(t)
  last=t;pacing.reset(t);return
 }
 if(document.hidden||busy||mode&&!dirty){last=t;pacing.reset(t);return}
 if(!pacing.ready(t,document.hasFocus()||DEBUG?ride||t-lastInput<4500?limit:15:6,dirty))return
 const dt=min(.075,Math.max(0,t-last)*.001)
 last=t
 if(preset.check(t,!mode&&!combat?.cinematic&&t-lastInput<3200&&(!document.hidden&&(document.hasFocus()||DEBUG)),pacing.rate()))displayChange()
 draw(mode?0:dt)
}
function idle(){lastInput=performance.now()}
function hudUpdate(){
 if(practice)return
 const m=Math.floor(clock);text('#clock b',[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':'))
 text('#stamps','旅印　'+stamp.size+' / '+taskCount)
 text('#balance','¥ '+wallet)
 if(ride||combat?.inDomain||combat?.cinematic)return
 const d=s=>hypot(s.x-P.x,s.z-P.z)
 const room=world.stacks?.where(P.x,P.z,ground)
 if(idx===0){
  text('#where',onBank(P.x)?'鸭川 · 河畔':room?'附属图书馆 · '+room.n+'F':names[0])
  text('#region',onBank(P.x)?'夏　 /　 KAMO RIVER':room?'吉田　 /　 MAIN LIBRARY':codes[0])
 }
 nearest=null
 for(const s of c.spots)if(!flight&&d(s)<s.radius&&abs(s.y-1.5-ground)<2.2&&(!nearest||d(s)<d(nearest)))nearest=s
 if(!flight&&idx===0&&term?.nearby)nearest=term.nearby
 const calendar=term?.active&&idx===0&&!manual
 const id=manual||(calendar?term.goal():tasks[idx].find(id=>!stamp.has(id)))
 goal=calendar&&term.destination?.()||c.spots.find(s=>s.id===id)
 $('#stroll').hidden=idx!==2||!trail&&!((P.x-464)**2+(P.z-28)**2<52**2);text('#stroll',trail?(mobile?'停步':'R　停步'):(mobile?'参道漫步':'R　沿千本鸟居漫步'))
 use.hidden=!nearest
 if(nearest)use.innerHTML=nearest.vendor?.dead?'暂停营业　·　'+nearest.title:'<kbd>E</kbd>'+nearest.action+'　'+nearest.title
 text('#task',goal?goal.action+' · '+goal.title+'　'+Math.ceil(d(goal))+' m':calendar?term.storyPrompt():'本区旅印已集齐')
 $('#objective').hidden=calendar&&((!goal&&!term.storyPrompt()))
 $('#arrow').hidden=calendar&&!goal
 $('#arrow').style.transform='rotate('+(goal?atan2(goal.x-P.x,P.z-goal.z)-yaw:0)+'rad)'
 text('#arrow',goal?'↑':'✓')
 if(idx!==0||!onBank(P.x))mapDraw($('#mini'),c,world,P,yaw,stamp,goal,true)
}


let defaultChoice
function close(){
 pad?.reset()
 combat?.pause(document.hidden);mode='';overlay.hidden=true;paper.innerHTML='';defaultChoice=null;idle();keys.clear();dirty=true;hold=0
}
function panel(k,label,title,large=false){
 pad?.reset();paper.scrollTop=0;paper.dataset.panel=k
 combat?.pause(true);keys.clear();mode=k;overlay.hidden=false;paper.className=large?'large':''
 defaultChoice=null
 paper.innerHTML='<header><small>'+label+'</small><button id="cross">关闭　×</button></header><h1>'+title+'</h1>'
 $('#cross').onclick=dismiss
}
function dismiss(){
 if(mode==='display'){pause();return}
 if(mode==='stop'&&ride&&arrived!=null){backToMap();return}
 close()
}
function button(parent,title,action,cl='',primary=false){
 const b=document.createElement('button');b.innerHTML=title;b.className=cl;b.onclick=action;parent.append(b)
 if(primary)defaultChoice=action
 return b
}
function line(parent=paper,cl='row'){const e=document.createElement('div');e.className=cl;parent.append(e);return e}
function para(s){const p=document.createElement('p');p.textContent=s;paper.append(p)}
function option(n,t,d){return '<em>'+n+'</em><b>'+t+'</b><i>'+d+'</i>'}
function lift(){
 panel('lift','京都大学附属図書館　/　EV','附属图书馆')
 para('从电梯出来往里走，可沿后楼梯往返三层。正门旁的楼梯通往二楼。')
 for(const [i,t] of ['学習室24、期刊与学习共享空间','开架、文库本与靠窗阅览席','共同研究室、媒体共享空间与安静区'].entries()){
  button(paper,option((i+1)+'F',t,'→'),()=>{
    close();go(...libAt(14.598,-19.37,-1.04,-.034,i+1));hudUpdate()
  },'choice')
 }
 button(line(),'继续步行',close,'go')
}
function atlas(){
 panel('map','CAMPUS GUIDE　 /　 0'+(idx+1),'步行地图',true)
 const tabs=line()
 names.forEach((t,i)=>button(tabs,(i+1)+'　'+t,()=>visit(i),i===idx?'go':''))
 const a=line(paper,'');a.id='atlas'
 a.innerHTML='<canvas id="map" width="1240" height="800"></canvas><section></section>'
 world.views.forEach(([name,x,z],i)=>button(a.lastChild,option(i+1,name,Math.round(hypot(P.x-x,P.z-z))+' m'),()=>visit(idx,i),'choice'))
 const el=$('#map'),list=mapDraw(el,c,world,P,yaw,stamp,goal,false)
 el.onclick=e=>{
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)*el.width/r.width,y=(e.clientY-r.top)*el.height/r.height
  let p=null,dist=mobile?max(38,el.width/r.width*14):38
  for(const q of list){const d=hypot(x-q.u,y-q.v);if(d<dist){p=q;dist=d}}
  if(p)visit(idx,p.i)
 }
 const foot=line(paper,'aside');foot.textContent='选择编号快速前往　 ·　 橙色为下一枚旅印，蓝色为车站，紫色为店铺，绿色为已到访'
 const f=line();button(f,'前往乘车点',()=>visit(idx,-1),'go');button(f,'我的旅印',journal);button(f,'切换角色',switcher);button(f,'返回步行',close)
}
function journal(){
 panel('log','FIELD NOTES　 /　 '+stamp.size+' OF '+taskCount,names[idx]+'的旅印')
 para('点选地点，把方向和直线距离标在左上角。灰色小径和台阶需要沿路绕行。')
 for(let id of tasks[idx]){
  const s=c.spots.find(p=>p.id===id);if(!s)continue
  button(paper,option(stamp.has(id)?'✓':'○',s.title,s.action+'　↗'),()=>{manual=id;close()},'choice')
 }
 const r=line();button(r,'步行地图',atlas,'go');button(r,'行囊与店铺',bag)
}
function interact(){
 if(!nearest){journal();return}
 const s=nearest
 if(s.id==='bus'){board();return}
 if(s.id.startsWith('lift')){lift();return}
 if(idx===0&&term?.interact(s.id))return
 if(s.id==='basket'){offerPractice();return}
 if(s.id==='signup'){term.front();return}
 if(s.vendor?.dead){toast(mobile?'店员已死亡，在地图中重新进入本区可恢复营业':'店员已死亡　·　按 '+(idx+1)+' 重新进入本区后恢复营业');return}
 if(s.items){shop(s);return}
 const complete=(mins=4,msg='')=>{
  const fresh=!stamp.has(s.id);if(fresh)wallet+=150;stamp.add(s.id);clock+=mins;manual=null;save();close()
  toast((msg?msg+'　':'')+(fresh?'旅印 + ¥150 · ':'再次到访 · ')+s.title,3400)
 }
 panel('act','FIELD NOTES　 /　 '+s.action,s.title);para(s.desc)
 if(s.id==='seminar'){
  para('课堂提问　这座钟楼的设计者是谁？')
  const r=line()
  for(let v of ['伊东忠太','武田五一','辰野金吾'])button(r,v,()=>{if(v==='武田五一')complete(45,'回答正确');else text('#feedback','再读一遍课堂笔记，找找建筑师的名字。')},'go')
  line(paper,'aside').id='feedback'
 }else if(s.id==='camphora'){
  para('午休 30 分钟，选择今天的午餐。')
  const r=line();for(let v of ['咖喱饭','乌冬面','蔬菜定食'])button(r,v,()=>complete(30,v),'go')
 }else if(s.id==='inariStone'){
  const r=line();for(let v of ['学业','平安','旅行'])button(r,v,()=>complete(2,'为'+v+'许愿，圆石'+(Math.random()<.5?'比想象中轻':'沉甸甸的')),'go')
 }else button(line(),s.action+'　↵',()=>complete(s.id==='library'?15:4),'go',true)
}
function offerPractice(){
 panel('practice','CLUB　 /　 BASKETBALL','篮球社 · 五点投篮')
 para(mobile?'点按或按住左右箭头瞄准，按住「投篮」，在绿区松手。':'球馆已经准备好。两记三分和三次中近投，总分 12 分。按 A 或 D 让准星对准篮圈，按住空格蓄力，在绿色区间内松开出手。')
 para('本场目标　命中 3 球。　　个人最佳　'+(inventory.courtBest||0)+' 分')
 const row=line()
 button(row,'开始训练　↵',startPractice,'go',true)
 button(row,'回到场边',close)
}
async function startPractice(){
 const current=world
 panel('trainingLoad','CLUB　 /　 BASKETBALL','准备上场')
 para('正在准备球场和篮架。')
 const token=paper.firstElementChild
 try{
  const J=await loadCourt()
  if(mode!=='trainingLoad'||current!==world||token!==paper.firstElementChild)return
  close();combat?.reset();keys.clear();hud.hidden=true
  vx=vz=vy=0;air=false;trail=null
  practice=training({J,sports:world.sports,scene,player,P,camera,contact,keys,finish(r){
   hud.hidden=false;practice=null;keys.clear()
   go(r.origin.x,r.origin.z,-world.sports.angle,.119)
   if(!r.done){toast('已离开投篮训练');return}
   clock+=19
   const old=inventory.courtBest||0
   inventory.courtBest=max(r.points,old)
   const pay=r.made>=3&&!inventory.courtRibbon
   if(pay){wallet+=280;inventory.courtRibbon=true}
   save()
   panel('results','CLUB　 /　 BASKETBALL','训练结束 · '+r.points+' / 12 分')
   para('命中 '+r.made+' / 5 球　　最长连中 '+r.best+' 球　　最佳 '+inventory.courtBest+' 分')
   para(pay?'完成社团挑战，获得 ¥280 活动补贴。':r.made<3?'还差 '+(3-r.made)+' 球达成目标。对准篮圈，离得越远，蓄力区间越窄。':'今天的手感不错，挑战一下更高的得分。')
   const row=line()
   button(row,'继续逛校园',close,'go',true);button(row,'再来一轮',startPractice)
  }})
  dirty=true
 }catch(e){console.error(e);hud.hidden=false;close();toast('物理引擎加载失败，仍可继续校园活动')}
}
function attachCombat(){
 if(profile<10)return
 let back=null
 combat=battle({scene,strikeLight,physics,crowd,camera,player,P,profile,toast,
   tier:()=>preset.active.detail,
   prepare:group=>compose.prepare(group,scene,camera),
   aim(a,p){yaw=heading=a;pitch=p;trail=null;vx=vz=0},
   focus(on,inside){
     if(on){heading=yaw;trail=null;keys.clear();vx=vz=0}
     c.group.visible=sky.visible=!on&&!inside
     dirty=true;shadowTick=-1
     if(!on&&!inside){renderer.shadowMap.needsUpdate=true;light()}
   },
   barrier(on){
     c.group.visible=!on;sky.visible=!on;hud.classList.toggle('inside',on)
     shadowTick=-1;dirty=true
     if(on){
       $('#note').hidden=true;clearTimeout(notify)
       back={yaw,pitch,heading,zoom,boom,ground,elevation,flight,landing,launch,air,vy,forced,first,armLength,closeUp,near:camera.near,fov:camera.fov,
        sun:sun.color.clone(),sky:ambient.color.clone(),dirt:ambient.groundColor.clone(),cast:sun.castShadow}
       first=forced=flight=landing=air=closeUp=false
       trail=null;launch=null;vy=0;keys.clear();ground=elevation=P.y
       sun.intensity=profile===12?2.4:profile===10?.61:.73
       ambient.intensity=profile===12?1.84:profile===10?1.34:.93
       boom=zoom=armLength=4.6
       if(profile===11){
        sun.color.set(0xff4d28);ambient.color.set(0x96808e);ambient.groundColor.set(0xde4325)
       }
       if(profile===10){
        sun.color.set(0xc5e3ff);ambient.color.set(0xccedff);ambient.groundColor.set(0x827da8)
       }
     }else light()
   },
   restore(origin){
    P.copy(origin);keys.clear();vx=vz=0;hold=0
    if(!back)return
    ;({yaw,pitch,heading,zoom,boom,ground,elevation,flight,landing,launch,air,vy,forced,first,armLength,closeUp}=back)
    camera.fov=back.fov;camera.near=back.near;camera.updateProjectionMatrix()
    sun.color.copy(back.sun);ambient.color.copy(back.sky);ambient.groundColor.copy(back.dirt)
    back=null;renderer.shadowMap.needsUpdate=true
   }
 })
}
function shop(s){
 panel('act','SHOP　 /　 余额 ¥'+wallet,s.title)
 para(s.desc)
 for(let [name,price,desc] of s.items){
  button(paper,'<em>¥ '+price+'</em><b>'+name+'<i>'+desc+'</i></b><span>购买</span>',()=>{
   if(price>wallet){text('#feedback','余额不足。收集新的旅印可以获得旅费。');return}
   wallet-=price;inventory[name]=(inventory[name]||0)+1;manual=null;clock+=2;save();close();toast(name+' 已放入行囊　·　余额 ¥'+wallet)
  },'choice buy')
 }
 line(paper,'aside').id='feedback';button(line(),'我的行囊',bag)
}
function bag(){
 panel('bag','SOUVENIRS　 /　 ¥'+wallet,'我的行囊')
 let list=Object.entries(inventory).filter(([,n])=>n>0)
 if(!list.length)para('靠近店员按 E 选购。每收集一枚新旅印可获得 150 日元旅费。')
 for(let [name,n] of list){const item=line(paper,'choice');item.textContent=name+'　 × '+n}
 const places=c.spots.filter(s=>s.items)
 if(places.length)para('选择本区店铺可标出方向。地图上的紫色圆点是可购物的位置。')
 for(let s of places)button(paper,option('店',s.title,Math.round(hypot(s.x-P.x,s.z-P.z))+' m'),()=>{manual=s.id;close()},'choice')
 const r=line();button(r,'旅印记录',journal,'go');button(r,'步行地图',atlas)
}
let prelinked=false
function select(v,quiet=false){
   if(flight&&launch)go(...launch)
   combat?.dispose();combat=null
   profile=v;if(!quiet){term?.changeLook(v);save()}cast.splice(cast.indexOf(player),1);scene.remove(player.root);player.dispose()
   if(physics.hit(P.x,P.y,P.z,headroom()))go(P.x,P.z,yaw,pitch,ground)
   player=person(profile,P.x,P.y,P.z,heading);attachCombat();close();first=false
   if(!quiet)toast(mobile?(v>=10?'点按术式施放，右侧滑动瞄准':'左侧移动，右侧滑动转向'):v>=10?'G 展开领域　·　J / K / L 直接施放':'按住 Q 从正面查看角色',1700)
 }
function switcher(){
 trail=null;forced=false
 panel('cast','KYOTO　 /　 01 — 05','选择角色',true)
 const h=line()
 for(let v of [0,1])button(h,(v===profile?'✓　':'')+['灰色短袖 · 牛仔裤','红色运动外套'][v],()=>select(v),v===profile?'go':'')
 para(mobile?'点选下方角色。右手滑动瞄准，点术式施放。命中 NPC 会使其死亡，可在地图中重进本区恢复。':'J / K / L 朝镜头方向施放术式。G 可直接展开领域，再按 G 回到原处。空格跳过演出，蓄力时可直接发射。术式命中 NPC 即死亡，按 1 / 2 / 3 重进本区可恢复。')
 const party=line(paper,'party')
 heroes.forEach(([name,j,k,l,g,desc],i)=>{
   let b=button(party,'<b>'+(profile===i+10?'✓ ':'')+name+'</b><i>'+j+'　/　'+k+'　/　'+l+'</i><strong>'+(mobile?'':'G　')+g+'</strong><span>'+(mobile?['可起飞、升降和悬停','召唤式神，领域内追加一次攻击','逕庭拳带有延迟冲击'][i]:desc)+'</span>',()=>select(i+10))
   b.prepend(portrait(renderer,spawn,i))
   b.style.setProperty('--h',['#a9dcff','#8edac4','#ffad96'][i])
 })
 if(!prelinked&&!mobile){
   const group=new T.Group()
   for(const rig of spawn.actorRoots())group.add(rig)
   compose.prepare(group,scene,camera)
   prelinked=true
 }
}
function optics(){
 graphicsPanel({panel,button,paper,preset,canvas,pause,change:displayChange,setGraphics,save,close,monitor})
}
function pause(){
 panel('pause',document.querySelector('meta[name=release]')?.content||'KYOTO　 /　 AUTUMN TERM','京都大学模拟器')
 para(mobile?(ride?'点视角切换车内外，点到站直接抵达。':'左侧摇杆轻推走路，推到底奔跑。右侧滑动转向，双指缩放。点左上角小地图换景区，走近店铺或景点可直接互动。'):ride?'按 V 看向车内或车外，按回车直接抵达选定的车站。':'鼠标拖动或方向键转动镜头，滚轮缩放。WASD 步行，Shift 奔跑，空格跳跃。E 互动，V 切换第一人称，按住 Q 看正面，H 隐藏界面。在千本鸟居入口按 R 可沿右侧参道漫步，抵达奥社后再按 R 返回。')
 const r=line();button(r,'继续',close,'go',true)
 if(combat)button(r,'术式声音　'+(combat.muted?'关':'开'),()=>{combat.mute();pause()})
 if(combat?.cinematic)button(r,'跳过演出',()=>{combat.press('Space',yaw);close()})
 if(combat?.inDomain)button(r,'解除领域',()=>{combat.press('G',yaw);close()})
 if(!ride&&!combat?.inDomain&&!combat?.cinematic){
  button(r,term?.active?'P　手机日程':'自由选修 · 第一学年',()=>{close();term.open()})
  if(flight&&mobile)button(r,'返回起飞点',()=>{close();press('KeyZ')})
  if(mobile){button(r,'步行地图',atlas);button(r,'乘车',()=>board());button(r,'切换角色',switcher);button(r,'旅印',journal);button(r,'行囊',bag)}else{
  button(r,'M　步行地图',atlas);button(r,'B　乘车',board);button(r,'C　切换角色',switcher);button(r,'旅印',journal);button(r,'I　行囊',bag)
  }
  para(mobile?(combat?'右下方点按术式或领域。演出中点右上角可跳过。':'点角色切换为术师。点行囊查看店铺和导航。'):combat?'J / K / L 朝前施放，G 展开或解除领域。'+heroes[profile-10][5]:'C 可切换为术师。地图上的紫色圆点是商贩，按 I 选择店铺导航，靠近时按 E 选购。')
 }
 button(r,'画面设置　'+preset.name,optics)
 button(r,'帧率　'+(limit||'自动 · 至多 100'),()=>{limit=mobile?(limit===30?60:30):limit===0?60:limit===60?30:0;save();pause()})
 if(document.fullscreenEnabled&&document.documentElement.requestFullscreen)button(r,document.fullscreenElement?'退出全屏':'全屏',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});close()})
 if(!mobile) para('1　京都大学　　 2　清水寺　　 3　伏见稻荷大社')
 const cr=line(paper,'');cr.id='copyright'
 cr.innerHTML='地图　© OpenStreetMap contributors · ODbL 1.0<br>标高　国土地理院「標高タイル」加工使用<br>城市模型　国土交通省 Project PLATEAU 加工使用<br>人物　Microsoft Rocketbox　 /　 材质　Poly Haven<br>植被　Wildfire Games · CC BY-SA 3.0　 /　 渲染　Three.js'
}
function backToMap(){
 const dest=stationFor.indexOf(arrived)
 if(dest>=0)visit(dest,-1)
 else visit(idx,0)
}
function board(at=stationFor[idx]){
 arrived=at
 panel('stop','KYOTO CITY　 /　 TRANSIT',stops[at])
 const dest=stationFor.indexOf(at),onfoot=!ride
 para((at===1?'东山三条与地铁东山站之间步行换乘。':at===4?'换乘乌丸线或东西线。':at===3?'可换乘地铁乌丸线、市巴士 206 路和南 5 路。':onfoot?'从当前位置步行至车站，路程已压缩。':'')+'选择下车站，途中仅展示部分站点。')
 for(const l of connections(at)){
  button(paper,option(l.code,stops[l.to],l.label+'　→'),()=>depart(l),'choice')
 }
 const r=line()
 button(r,onfoot?'返回步行':dest>=0?'下车 · '+names[dest]:'返回出发景区',onfoot?()=>{arrived=null;close()}:backToMap,'go')
}
function depart(line){
 $('#note').hidden=true;close();clear();hud.hidden=false;arrived=null
 c=space(()=>clock);ride={...line,t:0,out:true,duration:line.kind==='bus'?19:16}
 transit=rideScene(c,ride);c.finish();scene.add(c.group)
 person(profile,...transit.seat,true)
 person(4,...transit.driver,true)
 transit.passengers.forEach((p,i)=>person(i+20,...p,true))
 light();$('#foot').hidden=true;$('#journey').hidden=false
 text('#journey h2',line.code+'　'+stops[line.from]+'　→　'+stops[line.to])
 text('#journey span',line.detail)
}
function progress(dt){
 ride.t+=dt
 const t=min(1,ride.t/ride.duration)
 transit.update(t,ride.out,camera);$('#journey i').style.width=(t*100)+'%'
 if(t===1&&mode!=='stop'){
  clock+=ride.minutes;board(ride.to);dirty=false;return true
 }
 return true
}
function press(k){
 if(practice){practice.key(k,true);return}
 if(busy)return
 idle()
 if(mode){
  if(k==='Escape'||k==='KeyM'&&mode==='map'||k==='KeyB'&&mode==='stop')dismiss()
  else if(k==='Enter'||k==='KeyE')defaultChoice?.()
  else if(k==='KeyM'&&!ride&&!combat?.inDomain&&!combat?.cinematic)atlas()
  else if(k==='KeyB'&&!ride&&!combat?.inDomain&&!combat?.cinematic)board()
  else if(k.startsWith('Digit')&&+k[5]<=3&&+k[5]>0)visit(+k[5]-1)
  return
 }
 if(k==='Escape')pause()
 if(k==='KeyH')hud.hidden=!hud.hidden
 if(k.startsWith('Digit')&&+k[5]<=3&&+k[5]>0)visit(+k[5]-1)
 if(ride){if(k==='KeyV')ride.out=!ride.out;if(k==='Enter')ride.t=ride.duration;return}
 if(combat?.cinematic&&k==='Space'){keys.delete(k);combat.press('Space',yaw);return}
 if(combat&&/^Key[JKLG]$/.test(k)){
   combat.press(k.slice(-1),yaw,pitch)
   if(!combat.inDomain&&!air&&!flight)ground=world.height(P.x,P.z,ground)
   return
 }
 if(combat?.cinematic||combat?.inDomain&&!['KeyV','Space'].includes(k))return
 if(k==='KeyI')bag()
 if(k==='KeyM')atlas()
 if(k==='KeyB')board()
 if(k==='KeyE'){hudUpdate();interact()}
 if(k==='KeyV'){first=!first;pitch=0;forced=false}
 if(k==='KeyR'&&idx===2){
  if(trail){trail=null;vx=vz=0;return}
  trail=pathFrom(c,P)
  if(!trail){toast('请先走到千本鸟居入口或奥社参道');return}
  first=forced=true;pitch=.015;toast(mobile?'点停步或推动摇杆接管':trail.out?'右侧通行 · Shift 加速，R 停步':'沿回程参道返回 · Shift 加速，R 停步')
 }
 if(k==='KeyC')switcher()
 if(k==='KeyJ')journal()
 if(k==='KeyF')takeoff()
 if(k==='KeyZ'&&flight&&launch)go(...launch)
 if(k==='Space'&&!air&&!flight){vy=5.38;air=true}
}
addEventListener('keydown',e=>{
 if(term?.keydown(e))return
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='F3'){e.preventDefault();if(!e.repeat){idle();monitor.toggle();dirty=true}return}
 if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Enter')e.preventDefault()
 if(e.repeat)return
 if(e.code==='Enter'&&document.activeElement?.tagName==='BUTTON'&&mode){document.activeElement.click();return}
 keys.add(e.code);press(e.code)
})
addEventListener('keyup',e=>{keys.delete(e.code);practice?.key(e.code,false)})
addEventListener('blur',()=>{keys.clear();practice?.key('Space',false)})
addEventListener('focus',idle)
document.addEventListener('visibilitychange',()=>combat?.pause(!!mode||!!term?.blocked()||document.hidden))
function unlockSound(){if(!document.hidden)combat?.wake()}
for(const type of ['pointerdown','pointerup','touchend','click','keydown','pageshow'])
 addEventListener(type,unlockSound,{capture:true,passive:true})
if(mobile){
 pad=touchControls({canvas,hud,press,idle,
  blocked:()=>!!(term?.blocked()||busy||practice||mode||ride||combat?.cinematic),
  turn(dx,dy){yaw+=dx;pitch=clamp(pitch+dy,-1.05,1.04)},
  zoom(step){first=false;zoom=clamp(zoom+step,1.22,6.96)}
 })
}else{
canvas.onpointerdown=e=>{idle();canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!e.buttons||practice||busy||mode||ride||combat?.cinematic||!canvas.hasPointerCapture(e.pointerId))return
 yaw+=e.movementX*.0044;pitch=clamp(pitch-e.movementY*.0034,-1.05,1.04);idle()
}
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{if(practice||mode||ride||combat?.cinematic)return;idle();first=false;zoom=clamp(zoom+Math.sign(e.deltaY)*.34,1.22,6.96)}
for(const b of document.querySelectorAll('[data-key]'))b.onclick=()=>{b.blur();press(b.dataset.key)}
$('#moves').onclick=e=>{const b=e.target.closest('[data-move]');if(b){b.blur();press('Key'+b.dataset.move)}}
$('#mini').onclick=()=>press('KeyM');use.onclick=()=>press('KeyE');overlay.onclick=e=>{if(e.target===overlay)dismiss()}
async function init(){
 text('#status','读取人物和本地材质')
 const [fn]=await Promise.all([makeStudent(),stockProps(),prepareSky(),scanLoader(renderer,preset.active.mips?2:0),texturesReady(t=>$('#bar i').style.width=(10+78*t)+'%',renderer,preset)])
 spawn=fn;text('#status','进入吉田校区');$('#bar i').style.width='96%'
 visit(0)
 draw(.016)
 text('#status','准备正门与街道');$('#bar i').style.width='99%'
 await compose.prime(scene,camera,view=>selection.select(view,sun,preset.active.detail),()=>selection.restore())
 if(lost)return
 draw(0);busy=false;$('#loading').hidden=true
 term=elective({
  renderer,scene,position:()=>P,view:()=>camera,region:()=>idx,profile:()=>profile,
  dress(v){if(v!==profile)select(v,true)},
  aim(a,p){yaw=a;pitch=p;dirty=true},refresh(){draw(0)},
  portraitStreet(){
   const was=player.root.visible,shadow=contact.visible
   player.root.visible=contact.visible=false
   try{paintWorld();return renderer.domElement}finally{player.root.visible=was;contact.visible=shadow}
  },
  photo(){
   paintWorld()
   const src=renderer.domElement,c=document.createElement('canvas')
   c.width=Math.min(700,src.width);c.height=Math.round(c.width*src.height/src.width)
   c.getContext('2d').drawImage(src,0,0,c.width,c.height)
   return c.toDataURL('image/jpeg',.83)
  },
  student:(who)=>spawn(who??(profile===1?1:0)),studentId:()=>profile===1?1:0,world:()=>world,notify:toast,press,
  busy:()=>!!(mode||practice||busy||ride||combat?.cinematic||combat?.inDomain),
  campus(){if(idx!==0||ride)visit(0)},
  warp(...at){go(...at);first=false;hud.hidden=false},
  lock(){keys.clear();pad?.reset();combat?.pause(true);dirty=true},
  release(hour){
   keys.clear();pad?.reset();combat?.pause(document.hidden)
   if(hour!=null)clock=hour;else if(clock>1079)clock=558
   light();dirty=true;hold=0;idle();last=performance.now()
  },
  racks:()=>c.cycleRacks||[],
  cycleBlock:(x,z)=>c.solid(x,z,.369)||physics.hit(x,.06,z,1.91,.323,.201),
  followSpace:(a,b)=>physics.rayDist(a,b,.186),
  filmFrame(cam,dt,night,render,movie,wet){
   season(scene,sun,ambient,movie.d??0,movie.p??0,night,wet,movie.time,movie.month)
   if(c.mathBoard)c.mathBoard.visible=false
   time+=dt;player.root.visible=false;contact.visible=false
   for(const a of cast){
    if(a===player||a.dead){a.root.visible=false;continue}
    a.root.visible=a.root.position.distanceToSquared(cam.position)<900
    if(a.root.visible){a.distance?.(a.root.position.distanceToSquared(cam.position),1,false);a.update(dt,{time,seated:a.seated,speed:a.walk?.(time,dt)??0})}
   }
   for(const fn of c.anim)fn(time,dt,cam)
   if(sun.visible){followLight(sun,cam.position);renderer.shadowMap.needsUpdate=true}
   sky.position.copy(cam.position);clearDaylight?.focus?.(cam.position)
   if(selection&&c.group.visible)selection.select(cam,sun,preset.active.detail,culling)
   render()
   if(selection&&c.group.visible)selection.restore()
  }
 })
 term.front()
 if(DEBUG)window.qa={term,secondaryStats,monitor,optics,displayChange,compose,scanInfo,preset,setGraphics,renderer,scene,sun,pacing,skyStats,visit,snap(x,y,z,yaw,pitch){busy=true;camera.position.set(x,y,z);camera.rotation.set(pitch,-yaw,0,'YXZ');player.root.visible=false;contact.visible=false;for(const f of c.anim)f(time,0,camera);sun.target.position.set(x,y,z);sun.position.set(x+50,y+76,z+47);renderer.shadowMap.needsUpdate=true;sky.position.copy(camera.position);paintWorld()},paintWorld,cull(yes){culling=yes;if(!yes)selection?.release()},resume(){busy=false;dirty=true;idle()},stats(){return {...renderer.info.memory,heap:performance.memory?.usedJSHeapSize}},go,pause,atlas,depart,board,connections,press,draw,keys,setyaw(a){yaw=a},get(){return {selection,idx,world,c,crowd,P,air,yaw,camera,player,trail,cast,move,profile,physics,flight,combat,wallet,inventory,practice,frameNumber,render:renderer.info.render,ground,mode,ride,transit,nearest,stamp}}}
 last=performance.now();idle();requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);if(mobile)mobileError('启动未完成，请关闭其他页面后重新加载');else fail(e.message)})
