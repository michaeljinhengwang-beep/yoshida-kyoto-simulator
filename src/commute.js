import * as T from 'three'
import {town} from './neighbourhood.js'
import {makeRin} from './rin.js'
import {life,clamp} from './life.js'
import {btn,icon,date} from './handset.js'
import {holds,holdButton,fxTime} from './activityInput.js'
import {bicycle} from './bicycle.js'
import {nodes,places,links,lanes,routes,connections,position,rideStart,cycleFrame,rideEnd,idealGear,dailySky,bodyLook} from './cycling.js'
import {whiteSocks,streetStory,findStop,resolveStop} from './streetEvents.js'
import {hours} from './term.js'
import {mobile} from './platform.js'
const {PI,min,max,cos,sin,atan2,round,ceil,abs,hypot}=Math
const V=T.Vector3
const nodeText={...places,fork:'樟树大道',west:'吉田路口',cross:'西侧通路',sports:'西部构内',pool:'泳池小路',bridge:'河堤北口',market:'市场西口',temple:'住宅巷',rear:'西门',bakery:'小巷尽头'}
const mapPoint=(x,z)=>[round(352+x*.596),round(173+z*.51)]
function trail(edge){
 return 'M'+edge.path.map(p=>mapPoint(p.x,p.z).join(' ')).join('L')
}
function map(s,from,to,route,mini=false){
 const colors=lanes[route.kind]
 let svg='<svg viewBox="0 0 408 254" class="district-map" aria-label="校园和鸭川骑行示意图"><rect width="408" height="254" fill="#ebe8d9"/>'+
  '<defs><pattern id="blocks" x="0" y="0" width="26" height="31" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="24" height="29" fill="#f7f4e6" rx="2"/></pattern></defs>'+
  '<path d="M0 0H408V254H0Z" fill="url(#blocks)"/><path d="M31 -6Q12 95 30 145T29 259" stroke="#aad4df" stroke-width="27" fill="none"/>'+
  '<path d="M155 6 249 0 228 83 130 68Z M259 13H405V175H239Z" fill="#c0dbc2"/><path d="M48 0Q30 94 47 152T46 257" stroke="#bed6b8" stroke-width="12" fill="none"/>'
 for(const e of links){
  if(e.secret&&life(s).recall.shortcut==null)continue
  svg+='<path fill="none" stroke="#c5bea8" stroke-linejoin="round" stroke-width="5" d="'+trail(e)+'"/>'
 }
 for(const e of route.edges)svg+='<path fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(mini?8:4.8)+'" stroke="'+colors[2]+'" d="'+trail(e)+'"/>'
 for(const [key,label] of Object.entries(places)){
  const [x,y]=mapPoint(...nodes[key]),spot=key===to||key===from
  const fill=key===from?'#256475':key===to?'#cd5832':'#817b69'
  if(!mini&&spot)svg+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="'+fill+'" opacity=".181"/>'
  svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(spot?6:3.6)+'" fill="'+fill+'" stroke="#fffdf3" stroke-width="1.8"/>'
  if(!mini)svg+='<text x="'+(key==='bank'?x-14:x)+'" y="'+(y+(key==='home'?18:-12))+'" text-anchor="middle" stroke="#faf9ed" stroke-width="4" paint-order="stroke" font-weight="650" font-size="13" fill="'+(spot?fill:'#4d5e54')+'">'+label+'</text>'
 }
 if(!mini)svg+='<text x="294" y="151" font-size="11" fill="#629375" letter-spacing="2">吉 田</text><text x="367" y="32" fill="#697d73" font-size="13">↑ 北</text>'
 else svg+='<circle id="rider-dot" r="12" cx="0" cy="0" fill="#ef5830" stroke="white" stroke-width="4"/>'
 return svg+'</svg>'
}
function selector(s,from,to,list,index,automatic){
 const b=life(s),plan=list[index]
 const toItem=k=>btn('to:'+k,places[k],to===k?'selected':'')
 const routeItem=(q,i)=>btn('via:'+i,'<span><b><i style="background:'+lanes[q.kind][2]+'"></i>'+q.caption+'</b><small>'+lanes[q.kind][1]+'</small></span><span>'+round(q.m)+' m<small>约 '+q.minutes+' 分</small></span>',i===index?'selected':'')
 return '<section class="ride-plan"><div class="route-map"><div class="dayline"><div><small>'+date(s.d)+' · '+dailySky(s)+'　精力 '+round(s.energy)+'</small><h2>'+places[from]+'　<span>出发</span></h2></div>'+btn('abandon',icon('close'),'tin','返回手机')+'</div>'+
  map(s,from,to,plan)+'<small class="map-caption">校外为缩略街区 · 本时段已骑 '+(b.bikeMinutes||0)+' 分钟</small></div>'+
  '<div class="route-list"><div class="stops">'+Object.keys(places).filter(k=>k!==from).map(toItem).join('')+'</div><div class="route-options">'+list.map(routeItem).join('')+'</div>'+
  '<div class="route-bottom">'+btn('commuteMode',automatic?'日常通勤 · 开':'日常通勤 · 关','wide')+btn('ride','出发 '+icon('next'),'solid')+'</div>'+
  '<small>'+(automatic?'安排活动时先骑车前往，赶时间也能跳过。':'平时可从手机叫出单车，开启日常通勤后会在活动前自动问路。')+'</small></div></section>'
}
function hud(s,from,to,plan){
 return '<div class="road-hud"><div class="street-sign"><div><small id="road-next"></small><b id="road-status"></b></div><div class="road-speed"><strong id="velo">0</strong> km/h</div></div><div class="ride-tools">'+btn('coast','巡航','filmkey')+btn('bikePause',icon('pause'),'filmkey','暂停')+'</div>'+
  '<div class="road-map">'+map(s,from,to,plan,true)+'</div><div id="road-breath"><span></span><div><i></i></div></div>'+
  '<div id="bikeHint"></div><div id="junction"></div>'+
  '<div class="ride-row"><div class="steer">'+holdButton('left','◀','A')+holdButton('right','▶','D')+'</div>'+
  '<div class="gears">'+btn('shift:-1','−<kbd>Q</kbd>','filmkey')+'<span id="gear"></span>'+btn('shift:1','+<kbd>E</kbd>','filmkey')+'</div>'+
  '<div class="pedal">'+holdButton('slow','刹车','S')+holdButton('go','踩踏','W','accelerate')+'</div></div></div><div id="interrupt"></div>'
}
function wrap(title,msg,buttons){
 return '<section class="street-dialog"><h2>'+title+'</h2><p>'+msg+'</p><div>'+buttons+'</div></section>'
}
function avatarRig(host){
 const rider=host.student(),rig=new T.Group(),bike=bicycle()
 rig.add(bike.root,rider.root)
 let friend,cat,rin
 const pile=new T.Group(),extras=[]
 const bystander=(id)=>{
  let npc=host.student(id)
  pile.add(npc.root);extras.push(npc)
  return npc
 }
 function render(scene,pos,e,r,dt,time,s,angle,lean){
  if(rig.parent!==scene)scene.add(rig,pile)
  const ground=e.city?pos.y+.037:host.world().height(pos.x,pos.z)+.018
  rig.position.set(pos.x,ground,pos.z);rig.rotation.set(Math.atan(e.slope),-angle,lean,'YXZ')
  bike.turn(r.phase,r.spin)
  rider.update(dt,{time,stance:{...bodyLook(s),mode:'cycle',phase:r.phase}})
  const key=r.prompt?.id
  if(key==='rin'&&!rin){rin=makeRin();pile.add(rin.root)}
  if(key==='cat'&&!cat){cat=whiteSocks();pile.add(cat.root)}
  if(key==='friend'&&!friend){friend=host.student(3);pile.add(friend.root)}
  let subject=null
  if(rin){rin.root.visible=key==='rin';if(rin.root.visible){rin.update(dt,{time,mood:.57,talking:true,wave:.75});subject=rin.root}}
  if(cat){cat.root.visible=key==='cat';if(cat.root.visible){cat.update(time);subject=cat.root}}
  if(friend){friend.root.visible=key==='friend';if(friend.root.visible){friend.update(dt,{time});subject=friend.root}}
  if(subject){
   const f=key==='cat'?-1:1
   subject.position.set(pos.x+1.38*f*cos(angle)+1.851*sin(angle),ground,pos.z+1.38*f*sin(angle)-1.851*cos(angle))
   subject.rotation.y=-angle+PI-.641*f
  }
  let crowd=0,warning=false
  const busy=e.city&&e.kind==='shops'
  if(busy)for(let j=0;j<(mobile?4:7);j++){
   const i=j,walker=extras[i]||bystander(2+j%6)
   const length=e.length
   const way=j%2?-1:1
   const d=(length*(j+.56)/(mobile?4:7)+length+time*1.153*way)%length
   const crossing=j===0||j===3
   const shift=crossing?Math.sin(time*.439+j)*3.095:way*3.945
   const q=position(e,crossing?length*(j===0?.31:.74):d,shift)
   if(abs(d-r.dist)>60&&!crossing){walker.root.visible=false;crowd++;continue}
   walker.root.visible=true
   walker.root.position.set(q.x,q.y+(crossing?.036:.094),q.z)
   walker.root.rotation.y=-q.a+(crossing?(cos(time*.439+j)>0?-PI/2:PI/2):way===1?0:PI)
   walker.update(dt,{time,speed:crossing?abs(cos(time*.439+j))*1.36:1.153})
   if(crossing&&abs(shift-r.drift)<1.08){
    const gap=length*(j===0?.31:.74)-r.dist
    if(gap>-.75&&gap<8){warning=true;r.speed=Math.min(r.speed,max(0,(gap-1.66)*.93))}
   }
   crowd++
  }
  for(let i=crowd;i<extras.length;i++)extras[i].root.visible=false
  return {subject,ground,warning}
 }
 function dispose(){
  rig.removeFromParent();pile.removeFromParent();bike.dispose();rider.dispose()
  for(const npc of extras)npc.dispose()
  rin?.dispose();cat?.dispose();friend?.dispose()
 }
 return {rig,render,dispose}
}
export function commute({s,screen,args,host,music,finish,cancel,tip,save}){
 const b=life(s),from=b.district in places?b.district:'campus'
 let to=args.to&&args.to!==from?args.to:from==='campus'?'bank':'campus'
 let list=routes(s,from,to),index=0,r=null,halt=false,street=null,player=null,clock=0
 let angle=0,lean=0,lastScene,choices=[],lastFork='',showTurn=0
 const camera=new T.PerspectiveCamera(58,1,.056,768),eye=new V(),aim=new V(),ahead=new V()
 const input=holds(screen,{KeyW:'go',Space:'go',ArrowUp:'go',KeyS:'slow',ArrowDown:'slow',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'},(k,on)=>{
  if(r&&on&&k==='slow')cruise(false)
 })
 function pick(){
  screen.innerHTML=selector(s,from,to,list,index,b.commute)
  if(args.next)screen.querySelector('.route-list').insertAdjacentHTML('beforeend',btn('direct','这次直接到场','trace'))
 }
 pick()
 const el=id=>screen.querySelector('#'+id)
 const show=(title,msg,buttons)=>{el('interrupt').innerHTML=wrap(title,msg,buttons)}
 const hide=()=>{el('interrupt').innerHTML=''}
 function hint(text,t=3.4){
  el('bikeHint').innerText=text
  showTurn=t
 }
 function cruise(yes){
  if(!r)return
  r.cruise=!!yes
  const c=screen.querySelector('[data-w="coast"]')
  c?.classList.toggle('on',!!yes)
  if(c)c.innerText=yes?'巡航中':'巡航'
 }
 function begin(){
  const plan=list[index]
  if(!plan)return
  r=rideStart(s,plan)
  screen.innerHTML=hud(s,from,to,plan)
  player=avatarRig(host)
  angle=position(r.route[0],0).a
  hint('按住踩踏出发，转弯自动循路。也可选巡航。',7)
  music.mood(r.wet?'rain':'bank')
 }
 function pause(){
  if(!r||r.prompt||r.closed)return
  halt=!halt;input.clear()
  if(halt)show('临时停车','下一站　'+places[to]+'。中途折返会保留沿路的消费。',btn('bikePause','继续骑','solid')+btn('abandon','折返','wide'))
  else hide()
 }
 function prompt(id){
  input.clear()
  const {title,desc,options}=streetStory(s,id)
  r.prompt={title,id};r.speed=0;music.ring()
  show(title,desc,options.map((text,i)=>btn('respond:'+i,text,i?'wide':'solid')).join(''))
  el('interrupt').classList.toggle('character',['rin','cat','friend'].includes(id))
 }
 function respond(i){
  if(!r.prompt||r.prompt.done||!streetStory(s,r.prompt.id).options[i])return
  const back=resolveStop(s,r,r.prompt.id,+i)
  if(back.retry){tip(back.text);return}
  save()
  r.prompt.done=true
  show(r.prompt.title,back.text,btn('resumeRide','继续骑','solid'))
 }
 function arrive(){
  const v=rideEnd(s,r)
  save();input.clear()
  music.ring()
  show('到达'+places[to],v.distance+' 米　'+v.use+' 分钟　精力 −'+v.strain+(v.river?'　压力 −6':'')+
   (v.lines.length?'<br>'+v.lines.join('<br>'):''),
   btn('park',args.next&&args.to===to?'开始活动':({bank:'去河堤',store:'逛便利店',home:'回出租屋'}[to]||'停车，步行进入'),'solid')+btn('rideDay','查看日程','wide'))
 }
 function options(e){
  const remain=r.route.slice(r.i+1)
  if(!remain.length)return []
  const planned=remain[0],alt=connections(s,e.to).filter(n=>n.to!==e.from&&n.to!==planned.to)
  const out=[{name:nodeText[planned.to],route:remain}]
  for(let q of alt){
   const path=q.to===to?[]:routes(s,q.to,to).map(p=>p.edges).find(es=>es.every(n=>n.to!==e.to))
   if(path&&r.total+path.reduce((m,n)=>m+n.length,0)<2099)out.push({name:nodeText[q.to],route:[q,...path]})
   else if(places[q.to])out.push({name:'改去'+places[q.to],route:[q],to:q.to})
  }
  if(places[e.to])out.push({name:'在此停车',route:[],to:e.to})
  return out
 }
 function fork(e){
  if(e.length-r.dist>59||lastFork===r.i||r.closed)return
  lastFork=r.i;choices=options(e)
  el('junction').innerHTML=choices.length>1?choices.map((q,i)=>btn('turn:'+i,(i+1)+'　'+q.name,i===0?'on':'')).join(''):''
 }
 function changePath(i){
  if(!choices[i])return
  let chosen=choices[i]
  r.route.splice(r.i+1,Infinity,...chosen.route)
  to=chosen.to||argsDestination
  const dom=el('junction')
  Array.from(dom.children).forEach((o,j)=>o.classList.toggle('on',+i===j))
  screen.querySelector('.road-map').innerHTML=map(s,from,to,{...list[index],edges:r.route},true)
  hint('前往'+places[to],1)
 }
 let argsDestination=to
 function action(op,v){
  if(op==='abandon'){save();cancel();return}
  if(!r){
   if(op==='direct'&&args.next){finish({direct:true,to:args.to});return}
   if(op==='commuteMode'){b.commute=!b.commute;save()}
   if(op==='to'&&v in places&&v!==from){to=argsDestination=v;list=routes(s,from,to);index=0}
   if(op==='via'&&list[v])index=+v
   if(op==='ride')begin()
   else pick()
   return
  }
  if(op==='bikePause'){pause();return}
  if(halt)return
  if(op==='respond')respond(v)
  if(op==='resumeRide'&&r.prompt?.done){
   r.prompt=null;hide();el('interrupt').classList.remove('character')
   music.mood(r.wet?'rain':'bank')
  }
  if(r.closed&&(op==='park'||op==='rideDay')){finish({...r.result,day:op==='rideDay'});return}
  if(r.prompt||r.closed)return
  if(op==='coast')cruise(!r.cruise)
  if(op==='shift'){r.gear=clamp(r.gear+(+v),4,1);music.note(57+2*r.gear,.126,.057)}
  if(op==='turn')changePath(+v)
 }
 function blocked(e,d,o){
  if(abs(o)<.053)return false
  for(let offset of [-.717,0,.717]){
   const q=position(e,d+offset,o)
   if(e.city?street?.solid(q.x,q.z,.55):host.cycleBlock(q.x,q.z))return true
  }
  return false
 }
 const val=(id,t)=>{const e=el(id);if(e.innerText!==t)e.innerText=t}
 function updateHUD(e,pos,warning,dt){
  val('velo',String(round(r.speed*3.6)))
  val('gear',r.gear+' 挡 · 建议 '+idealGear(e.slope))
  const m=ceil(e.length-r.dist+r.route.slice(r.i+1).reduce((a,b)=>a+b.length,0))
  const timer=fxTime(hours[s.p]+(b.bikeMinutes||0)+r.extra+ceil(r.total/129+r.active/7.74))
  val('road-status','前往'+places[to]+' · '+m+' m')
  val('road-next',timer+'　'+lanes[e.kind][0]+(abs(e.slope)>.01?' '+(e.slope>0?'+':'')+round(e.slope*100)+'%':'')+(r.wet?' · 雨':''))
  const [x,y]=mapPoint(pos.x,pos.z)
  el('rider-dot').setAttribute('transform','translate('+x+' '+y+')')
  const breath=el('road-breath')
  breath.firstElementChild.innerText='体力 '+round(r.stamina)
  breath.querySelector('i').style.width=r.stamina+'%'
  showTurn-=dt
  if(showTurn<=0||warning)val('bikeHint',warning?'礼让行人，前方已减速':r.warning)
 }
 let last=0,stable=false
 function tick(dt,t){
  if(!r||halt||(r.closed&&stable))return
  clock+=dt
  let e=r.route[r.i],pos
  if(!r.closed&&!r.prompt){
   pos=cycleFrame(s,r,dt,{go:input.has('go'),slow:input.has('slow'),steer:+input.has('right')-+input.has('left')},blocked)
   if(!pos)return
   fork(e)
   const stop=findStop(s,r)
   if(stop)prompt(stop)
   else if(r.dist>=e.length-.0001){
    if(r.i+1>=r.route.length)arrive()
    else{
     r.splits.push(e.to);r.i++;r.dist=0;r.drift=0;choices=[]
     el('junction').innerHTML=''
     e=r.route[r.i];pos=position(e,0)
     if(lastScene!==e.city)hint('进入'+(e.city?'校外街区':'吉田校区'),1.63)
    }
   }
  }
  pos??=position(e,r.dist,r.drift*min(1,r.dist/4,(e.length-r.dist)/5))
  if(e.city&&!street)street=town(s)
  const area=e.city?street.scene:host.scene
  let h=position(e,r.dist+min(3.6,r.speed*.42))
  if(hypot(h.x-pos.x,h.z-pos.z)<.001)h=pos
  const ang=atan2(sin(h.a-angle),cos(h.a-angle))
  if(lastScene!==e.city){angle=h.a;lean=0;lastScene=e.city}
  else angle+=ang*(1-Math.exp(-dt*6.6))
  lean=T.MathUtils.damp(lean,clamp(-ang*r.speed*.035-.051*(+input.has('right')-+input.has('left')),.19,-.19),8,dt)
  const {subject,ground,warning}=player.render(area,pos,e,r,dt,clock,s,angle,lean)
  camera.aspect=host.renderer.domElement.width/host.renderer.domElement.height
  const tall=camera.aspect<1
  const rad=tall?5.03:4.26,dist=rad+r.speed*.064
  camera.fov=tall?63:56
  if(subject){
   const cat=r.prompt.id==='cat'
   const side=.77*(cat?1:-1)
   aim.copy(subject.position).add(ahead.set(0,cat?.14:tall?.76:1.128,0))
   const span=cat?1.54:2.77
   eye.copy(aim);eye.x+=side*cos(angle)-span*sin(angle);eye.z+=span*cos(angle)+side*sin(angle)
   eye.y+=cat?.478:.491
  }else{
   eye.set(pos.x-sin(angle)*dist,ground+2.19+r.speed*.043-e.slope*dist,pos.z+cos(angle)*dist)
   aim.set(pos.x+sin(angle)*2.39,ground+1.068+e.slope*2.39,pos.z-cos(angle)*2.39)
   if(!e.city){
    ahead.set(pos.x,ground+1.21,pos.z)
    const clearance=host.followSpace(ahead,eye)
    if(clearance<dist)eye.lerp(ahead,1-clamp(clearance/dist,1,.283))
   }
  }
  camera.position.copy(eye);camera.lookAt(aim);camera.updateProjectionMatrix()
  if(e.city)street.draw(host.renderer,camera,clock,r.wet)
  else host.filmFrame(camera,dt,s.p===3,()=>host.renderer.render(area,camera),s,r.wet)
  if(t-last>.086||r.closed||r.prompt){
   last=t;updateHUD(e,pos,warning,.09)
   if(r.closed)stable=true
  }
 }
 function key(e){
  if(e.repeat)return
  if(e.code==='Escape'){if(!r)cancel();else pause();return}
  if(e.code==='Enter'){
   if(!r)begin()
   else if(r.closed)action('park')
   else if(r.prompt?.done)action('resumeRide')
   else if(r.prompt)respond(0)
   else action('coast')
   return
  }
  if(!r||halt||r.closed)return
  if(/^Digit[1-5]$/.test(e.code)){action(r.prompt?'respond':'turn',+e.code.slice(-1)-1);return}
  if(r.prompt)return
  if(e.code==='KeyQ'||e.code==='KeyE'){action('shift',e.code==='KeyQ'?-1:1);return}
  input.down(e)
 }
 return {action,tick,key,up:input.up,blur(){if(r&&!r.closed&&!halt&&!r.prompt)pause();input.clear()},
  dispose(){input.dispose();player?.dispose();street?.dispose()},get ride(){return r},get view(){return {camera,player,street,links}}}
}
