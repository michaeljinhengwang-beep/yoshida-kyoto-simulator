import {timetable} from './yearIntervals.js'
import {stream} from './yearAudio.js'
import {cue,sites,festival,anniversary} from './yearScript.js'
import {classmates,regulars,onShift} from './campusRoster.js'
import {kamo,onBank,onRiver,riverOrigin,riverHeight,riverWalkable} from './yearRiver.js'
import {group,prop,label,pad,barbell,bike} from './yearProps.js'
import {fairground,fairPoints} from './yearFair.js'
import {dining as cafeView} from './camphora.js'
import {hall} from './electiveCampusSet.js'
import {mobile} from './platform.js'

const {abs,PI,cos,sin,hypot,min,max,atan2}=Math
const dining=(u,v,yaw)=>{const [x,z,a,,h]=cafeView(u,v,yaw);return [x,z,a,h]}
const plan={...fairPoints,...onRiver,stacks:[-119.03064,-124.57845,-1.376,-.04,.719]}
export const audience={
 band:['听完那首歌','压轴只有一首。最后三拍是林舟焊好的进站铃，葵看了一眼表，笑着领大家又弹了一遍。','aoi'],
 market:['去吃最后一份炒面','摊上的铁板已经关火。你和纱季分完最后一份炒面，她取下围裙，第一次站到顾客这边看招牌。','saki'],
 gym:['看一会儿球','终场前的一次击地传球。球穿过两名后卫，替补席早早站了起来。','riku'],
 room:['去空教室等雨停','门外的脚步渐渐少了。空教室里，白幕慢慢卷回去，窗外的雨还没停。','mio']
}
const around=([x,z,yaw,,h],side=.298,dist=1.825)=>[x+cos(yaw)*side+sin(yaw)*dist,z+sin(yaw)*side-cos(yaw)*dist,yaw+PI,h]
const staticSpot=(id,at,title,action,r)=>({id:'ya-'+id,title,action,x:at[0],z:at[1],y:(at[4]??0)+1.32,radius:r})
export function yearWorld(host,set,actor){
 const points={...set.points,...plan,studio:set.points.room,press:set.points.gym,fork:set.points.corridor}
 const marks={
  singer:[.95,1.59],botany:[.95,1.59],reserve:[1.184,1.51],runner:[-1.525,.953],
  guide:[.51,1.383],drummer:[.793,1.591],cellist:[.971,1.447],porter:[1.424,.282],
  reader:[.922,1.28],writer:[1.795,1.032],tutor:[1.795,1.032],
  clerk:[.625,1.585],theatre:[-1.32,.354],painter:[1.136,1.324]
 }
 const work=dining(5.544,-3.465,PI/2)
 const locals=Object.entries(regulars).map(([id,r])=>[id,r.place,marks[id]?around(points[r.place],...marks[id]):work])
 const extras=group(host.scene),parts={},visitor={}
 const cols=[],near=[]
 const point=key=>points[key]||null
 let scene=null,bank=null,festivalSet=null,mode='',wasAt='',lastWorld=null,t=0,walking=null
 function target(s){
  const y=s.year,q=cue(s)
  if(y.at==='bell')return
  const name=y.pending?.title||q.title
  const v=points[q.place]
  return staticSpot('scene',v,name,y.pending?'回应':y.follow?'带路':y.at==='ending'?'翻开':'听听',q.place==='river'?4.34:q.place==='entry'?4.08:3.14)
 }
 function destination(s){
  const y=s.year
  if(y.at==='bell'||y.at==='stones'&&y.facts.visit==='walk')return null
  const goal=target(s)
  if(!goal)return null
  if(y.drift){
   const meet=y.promise
   if(meet?.due===y.serial&&!meet.done&&y.drift===meet.place)return staticSpot('meet',points[meet.place],classmates[meet.id].name,'见面',3.2)
   if(points[y.drift])return staticSpot('return',points[y.drift],sites[y.drift],'前往',3)
  }
  return goal
 }
 function activate(name,available,setup,x,z,w,d,h,low=0){
  let root=parts[name]
  if(!available){if(root)root.visible=false;return}
  if(!root){
   root=parts[name]=group(extras)
   root.name='Setup / '+name
   setup(root)
  }
  root.visible=true
  if(w)cols.push([x,z,w,d,h,low])
  return root
 }
 function hide(){
  stream(-1)
  if(!scene)return
  scene=null;extras.visible=false;cols.length=near.length=0
  if(festivalSet)festivalSet.root.visible=false
  if(bank)bank.root.visible=false
  for(const a of Object.values(visitor))a.root.visible=false
  document.body.classList.remove('yr-river')
  walking=null
 }
 function setup(s,p,dt,bankSide,q){
  const y=s.year,f=y.facts
  stream(bankSide?hypot(p.x-min(riverOrigin+30,max(riverOrigin+4.37,p.x)),p.z+71):-1)
  if(bankSide){
   bank??=kamo(host.scene)
   bank.root.visible=true;bank.update(t)
  }else if(bank)bank.root.visible=false
  extras.visible=!bankSide
  const fair=festival(y),may=y.at==='lunch'
  mode=fair?'november':may?'may':''
  cols.length=0;near.length=0
  if(mode&&!festivalSet)festivalSet=fairground(host)
  if(festivalSet)cols.push(...festivalSet.update(mode,p,t))
  if(bankSide)return
  const xyz=(v,k)=>hypot(p.x-v[0],p.z-v[1])<k
  const [lx,lz]=hall(28.445,-17.544)
  const atDoor=xyz(points.lock,39)
  const sign=anniversary(y)&&f.legacy==='sign'||fair&&f.guide==='raise'
  activate('sign',atDoor&&sign,g=>{
   const a=group(g,lx,.081,lz,.166)
   prop(a,'Placard');label(a,'正 門　→','MAIN ENTRANCE   /   01',0,1.55,.033,.93,.533)
  },lx,lz,.512,.162,1.96)
  activate('paper',atDoor&&anniversary(y)&&f.legacy==='paper',g=>{
   const v=hall(29.54,-17.37)
   const a=group(g,v[0],1.45,v[1],.058)
   const sheet=label(a,'研討室　→','雨天は右の通路へ',0,0,.022,.44,.279,'#314141','#dccda3')
   sheet.rotation.z=-.149
  })
  const studio=xyz(points.studio,22)&&((q.place==='studio'||q.id==='project'||q.id==='negotiation'||q.id==='budget'||q.id==='class6'||fair))
  activate('studio',studio,g=>{
   const a=group(g,-3.37,.718,-86.67,.085)
   prop(a,'Projector')
   label(a,'空 一 節','YOSHIDA    /    10 SECONDS',0,1.406,.031,1.201,.693,'#ffe1a0','#153342')
   prop(a,'Deck',0,0,1.938,PI)
   pad(a,0,.012,1.938,2.23,1.11)
  },-3.37,-86.67,.661,.212,2.55,.64)
  if(studio)cols.push([-3.21,-84.731,.676,.357,1.622,.64])
  const [gx,gz,gdir,,gH]=points.press
  const [bx,bz]=around(points.press,-2.24,1.65)
  activate('press',xyz(points.press,36)&&['training','absence'].includes(y.at),g=>{
   const a=group(g,bx,gH,bz,-gdir)
   prop(a,'Bench');barbell(a,1).position.set(0,1.047,.57);pad(a,0,.01,.171,2.92,2.11)
  },bx,bz,.921,1.16,gH+1.26,gH-.1)
  activate('bikes',xyz(points.gate,42)&&q.lab==='cycle'&&!f.wash,g=>{
   for(const i of [-2.39,-1.67]){
    const a=group(g,i,.067,3.94,-.19)
    bike(a);pad(a,0,.023,0,1.046,2.457)
   }
  },-2.03,3.94,.768,1.037,1.22)
  const polished=activate('polished',xyz(points.gate,36)&&f.wash,g=>{
   const h=group(g,-1.93,.066,4.345,.714)
   const bikeSet=bike(h)
   bikeSet.frame.rotation.z=-.096
   prop(h,'Bucket',.502,0,.32)
   pad(h,.08,.023,0,1.73,1.83)
   prop(h,'Placard',-1.084,0,-.36)
   label(h,'最 遅 賞','30 m  ／  スローサイクル',-1.084,1.55,-.326,.926,.536,'#ffe5b4','#256565')
  },-2.079,4.428,1.059,1.028,1.973)
  if(polished)near.push(staticSpot('souvenir:wash',[-1.161,5.476,0,0,.067],'车轮上还有几颗泡沫','看看',2.19))
  activate('setsu',xyz(points.gate,37)&&y.at==='setsu',g=>{
   const a=group(g,-3.68,.064,4.241,.817)
   prop(a,'Scarlet')
   for(const x of [-1.21,1.21]){prop(a,'Shade',x,1.83,1.01);prop(a,'Wire',x,1.83,1.01)}
   label(a,'節 分 祭','',0,1.856,1.011,1.868,.316,'#ffe9c4','#981e18')
   label(a,'福 豆','',0,.53,1.068,1.77,.338,'#962838','#fff0ca')
  },-3.68,4.241,1.88,1.88,3.03)
  const [bx2,bz2]=hall(23.292,-7.189)
  const reserved=anniversary(y)&&(f.rikuTeam||y.track==='sport')
  const kit=activate('jersey',atDoor&&reserved,g=>{
   const a=group(g,bx2,.074,bz2,PI+.255)
   prop(a,'AwaySix')
   prop(a,'MatchBall',.231,.119,-.065)
   pad(a,0,.012,0,1.552,.945)
   label(a,'朝練  7:00','',0,.67,.048,.53,.129,'#ffecbc','#23405a')
  },bx2,bz2,.47,.281,1.846)
  if(kit)near.push(staticSpot('souvenir:team',[bx2,bz2,0,0,.074],'为你留下的 06 号背心','看看',2.97))
 }
 function route(s,p,dt,used,name,variant,v,pose={}){
  if(!v)return
  const [x,z,a=0,h]=v,dx=p.x-x,dz=p.z-z,ds=dx*dx+dz*dz
  const hero=typeof variant==='string',annual=!!pose.story
  if(ds>(pose.regular?(mobile?12:19)**2:hero?(mobile?29:47)**2:(mobile?16:27)**2))return
  // Only the riverbank and the temporary stage use their own floor. On
  // the portico the step under an actor can differ from the warp point.
  const y=onBank(x)||pose.stance?.mode==='piano'?h:host.world().height(x,z,h??p.y)
  if((!pose.passing||pose.regular)&&ds<.193&&abs(p.y-y)<1.52)return
  const person=hero?actor(variant):visitor[name]??=host.student(variant)
  person.passing=!!pose.passing
  const r=person.root
  if(!hero&&!r.parent){
   pad(r,0,.026,0,1.132,.816)
   host.scene.add(r)
  }
  const fresh=!r.visible||wasAt!==s.year.at||lastWorld!==host.world()
  if(variant==='cellist'&&!person.instrument){person.instrument=prop(r,'Cadenza',-.024,.373,.227);person.instrument.rotation.z=.171}
  r.visible=true
  used.add(name)
  r.position.set(x,y,z)
  const angle=!pose.locked&&ds<20?atan2(-dx,-dz):-a
  r.rotation.y+=atan2(sin(angle-r.rotation.y),cos(angle-r.rotation.y))*(fresh?1:1-Math.exp(-dt*6.3))
  const rate=ds<79||pose.speed?.012:ds<262?.072:.126
  person.aux=(person.aux||0)+dt
  if(fresh||person.aux>=rate){
   person.distance?.(ds,hero?0:1,ds<211)
   person.backpack?.(variant!=='cellist'&&!pose.apron&&!pose.stance&&!(pose.work||pose.seated))
   person.update(fresh?.52:person.aux,{time:t+variant.toString().charCodeAt(0)*.089,framed:hero&&ds<7.26,wind:s.rain?.225:.12,mood:.28,...pose})
   person.aux=0
  }
  if(!hero)return
  if(pose.regular){
   if(ds<4.45&&abs(p.y-y)<1.12)near.push(staticSpot('regular:'+variant,[x,z,0,0,y],regulars[variant].name,'打招呼',2.11))
   return
  }
  if(ds<6.31&&abs(p.y-y)<1.22&&!annual&&s.year.at!=='bell'&&!s.year.follow)
   near.push(staticSpot('face:'+variant,[x,z,0,0,y],classmates[variant].name,'聊聊',2.48))
 }
 function cast(s,p,dt,bankSide,q){
  const used=new Set(),y=s.year,f=y.facts
  const booked=new Set()
  const named=(id,v,o)=>{if(!booked.has(id)){booked.add(id);route(s,p,dt,used,id,id,v,o)}}
  const festivalNow=mode==='november'
  const now=q.who
  if(bankSide){
   if(q.place==='river'&&f.visit==='walk'&&!y.pending){
    const u=p.x-riverOrigin
    const side=u<-1.48||u>32.48&&u<35.221?1:-1
    let tx=u<3.672?max(-1.48,min(2.55,u+1.082*side)):u>32.437?max(32.808,min(36.793,u+1.061*side)):u-1.167
    let tz=min(-32.6,max(-93.91,p.z+.318))
    if(!walking||hypot(p.x-walking.x,p.z-walking.z)>6.27)walking={x:tx+riverOrigin,z:tz,dir:.04,sign:1,lastX:u}
    if(abs(u-walking.lastX)>.031){
     walking.sign=Math.sign(u-walking.lastX);walking.lastX=u
    }
    if(u>2.795&&u<33.71&&abs(p.z+71)<2.301){
     tx=u-1.176*walking.sign
     tz=-71+.22*sin(.64*max(0,min(18,Math.round((tx-4.37)/1.396))))+(p.z<-71?.296:-.296)
    }
    if(u>32.91&&y.at==='stones'){
     f.crossed=true
     near.push(staticSpot('scene',[p.x,p.z,0,0,p.y],q.title,'聊聊',1.1))
    }
    tx+=riverOrigin
    if(!riverWalkable(tx,tz)&&u>32.47){tx=riverOrigin+35.041;tz=p.z-.937}
    const dx=tx-walking.x,dz=tz-walking.z,d=hypot(dx,dz)
    const step=min(6.038,d*7.16)
    if(d>.024){
     const r=min(d,step*dt)
     walking.x+=dx/d*r;walking.z+=dz/d*r
     if(d>.13)walking.dir=atan2(dx,-dz)
    }
    if(u>3.33&&u<33.189&&abs(p.z+71)<1.97){
     const v=walking.x-riverOrigin,i=min(18,max(0,Math.round((v-4.37)/1.396)))
     const center=-71+.22*sin(.64*i)
     walking.z=min(center+.327,max(center-.327,walking.z))
    }
    named('mio',[walking.x,walking.z,walking.dir,riverHeight(walking.x,walking.z)],{story:true,passing:true,speed:step,locked:d>.151,wind:.259})
   }else{
    walking=null
    const v=onRiver[q.place]||onRiver.willow
    const [x,z,dir]=around(v,.935,1.81)
    named('mio',[x,z,dir,riverHeight(x,z)],{story:true,shy:y.at==='stones',wind:.174})
   }
   return used
  }
  walking=null
  const stand=(place,o=.393,d=1.89)=>around(points[place],o,d)
  const meet=y.promise
  if(meet&&meet.due===y.serial&&!(meet.id===now&&meet.place===q.place)){
   const center=points[meet.place]
   if(center&&hypot(p.x-center[0],p.z-center[1])<8.94){
    const at=({cafe:dining(3.919,-3.33,PI/2),room:[-2.464,-82.067,2.8,.719],office:[-4.818,-72.01,2.29,.719],tree:stand('tree',-1.336,1.985)})[meet.place]||stand(meet.place,-.8,1.59)
    named(meet.id,at,{wave:!meet.done,joy:meet.done,mood:.61,story:!meet.done})
   }
  }
  if(now&&q.id!=='bell'&&!(q.id==='lunch'&&y.pending)){
   const pos=({cafe:dining(3.186,-2.986,PI/2),room:[-2.337,-82.612,2.8,.719],
    studio:[-2.337,-82.612,2.8,.719],office:[-4.818,-72.01,2.29,.719],
    stacks:stand('stacks',.859,1.589),market:[6.648,-21.96,0,.069],
    band:[-12.32,-23.47,1.571,.064],
    lock:[24.936,-75.215,2.61,.086],
    entry:stand('entry',1.326,.303),expo:[.604,-19.076,3.012,.064],
    press:stand('press',.616,1.447),
    tree:stand('tree',.816,1.523)})[q.place]||stand(q.place)
   const seat=now==='riku'&&y.at==='shift'||now==='saki'&&q.lab==='kitchen'
   named(now,pos,{story:true,apron:seat,mood:y.at==='shift'?-.291:.38,joy:y.at==='ending'&&f.relation==='love'})
  }
  if(q.id==='separate')named('aoi',stand('tree',-1.724,2.414),{look:.68})
  if(q.id==='reunion'||q.id==='return'||q.id==='shift'){
   named('saki',dining(7.43,-3.476,PI/2),{apron:true})
   if(q.id!=='shift')named('mio',dining(4.691,-3.239,PI/2),{reading:true})
  }
  if(q.id==='library'||q.id==='winter')named('kiryu',stand('stacks',-1.314,1.384))
  if(q.id==='project'||q.id==='budget'||q.id==='negotiation'){
   named('kiryu',[-6.94,-88.76,3.1,.719])
   named('riku',stand('room',-.847,.496))
   named('mio',[-5.289,-79.266,.146,.719],{reading:true})
  }
  if(anniversary(y)){
   if(f.rikuTeam||y.track==='sport')named('riku',stand('court',.946,1.219),{wave:true,framed:true})
   if(f.legacy==='guide')named('arai',[25.382,-74.432,2.61,.086],{wave:true})
   if(y.at==='walk')named('mio',stand('entry',-1.33,.385),{wave:true,joy:true})
  }
  const schedule=timetable(s,q)
  if(festivalNow||mode==='may'){
   const phase=t*5.34
   named('aoi',[-16.081,-23.39,PI/2,.472],{locked:true,stance:{mode:'piano',phase},talking:cos(phase*.17)>.4})
   named('zhou',[-16.04,-25.396,PI/2,.472],{locked:true,stance:{mode:'piano',phase:phase+1.27,pad:true}})
   if(festivalNow){
    named('saki',[6.345,-19.475,0,.069],{apron:true})
    named('chiharu',[-1.636,-22.41,2.027,.064])
    named('mio',[-2.44,-82.636,2.978,.719],{reading:true})
    named('riku',stand('gym',-1.215,1.433),{work:true})
    named('kiryu',[6.667,-26.789,3.129,.066])
    if(festivalSet?.root.visible){
     festivalSet.servers.forEach((a,i)=>{
      if(!i&&!used.has('saki'))return
      if(!i&&now!=='saki')return
      route(s,p,dt,used,'seller'+i,a[4],a,{work:true,locked:true,look:sin(t+i)})
     })
     festivalSet.audience.forEach((a,i)=>route(s,p,dt,used,'queue'+i,a[4],a,{locked:true}))
     for(let i=0;i<(mobile?3:7);i++){
      const phase=(t*(1+i*.049)+i*5.309)%48,dir=phase<24?1:-1
      const v=[-9.68+(phase<24?phase:48-phase),-25.329+i*.467,dir*PI/2,.069]
      route(s,p,dt,used,'walker'+i,43+i,v,{speed:1+i*.049,locked:true})
     }
    }
   }
  }else{
   for(const [id,{place,tag,slot}] of Object.entries(schedule.out)){
    if(tag&&tag!=='pair'||booked.has(id))continue
    const pair=tag==='pair'
    const pairMark=i=>place==='cafe'?dining(i?3.812:2.418,i?-2.942:-3.704,PI/2):
      place==='entry'?stand(place,i?.784:-.772,i?.398:.232):stand(place,i?.69:-.76,i?1.695:1.359)
    const mark=pair?pairMark(slot):
      place==='cafe'?dining(id==='saki'?7.43:2.176,-3.209,PI/2):
      place==='room'?[-6.94,-88.76,3.1,.719]:
      place==='office'?[-4.818,-72.01,2.29,.719]:
      place==='lock'?[24.718,-75.25,2.61,.086]:
      place==='entry'?stand('entry',-1.224,.393):place==='court'?stand('court',.55,1.475):stand(place,-1.027,1.377)
    const acting={apron:place==='cafe'&&id==='saki',reading:place==='stacks'||place==='office'}
    if(pair){
     // Both faces turn toward one another until the player steps between them.
     const target=pairMark(1-slot)
     mark[2]=atan2(target[0]-mark[0],mark[1]-target[1])
     acting.locked=hypot(mark[0]-p.x,mark[1]-p.z)>1.98
     acting.talking=sin(t*1.7)*(slot?-1:1)>.127
     acting.look=.26
    }
    named(id,mark,acting)
   }
  }
  if(!festivalNow&&!y.follow&&q.id!=='ending'){
   for(const [id,place,mark] of locals){
    if(place===q.place||place===meet?.place&&meet.due===y.serial||!onShift(s,id))continue
    if(place===schedule.event?.place&&place!=='court'&&place!=='library')continue
    if(place==='room'&&q.place==='studio'||place==='gym'&&q.place==='press'||place==='lock'&&anniversary(y))continue
    const [x,z]=mark
    if((x-p.x)**2+(z-p.z)**2>19**2)continue
    named(id,mark,{regular:true,passing:true,apron:place==='cafe',reading:['reader','clerk','writer','tutor'].includes(id),wave:!!y.echo['met/'+id]&&Math.hypot(x-p.x,z-p.z)<2.4})
   }
  }
  return used
 }
 function update(s,dt,p,actors){
  scene=s;t+=dt
  const y=s.year,q=cue(s),bankSide=onBank(p.x)
  document.body.classList.toggle('yr-river',bankSide)
  setup(s,p,dt,bankSide,q)
  const used=cast(s,p,dt,bankSide,q)
  for(const [k,o] of Object.entries(actors))if(!used.has(k))o.root.visible=false
  for(const [k,o] of Object.entries(visitor))if(!used.has(k))o.root.visible=false
  const dst=target(s)
  if(dst)near.unshift(dst)
  if(q.id==='bell'&&!y.pending)for(const [key,[title]] of Object.entries(audience))
   near.push(staticSpot('watch:'+key,points[key],title,'停留',key==='market'?5.22:4.6))
  if(y.pending&&q.id==='bell')near.unshift(staticSpot('scene',[p.x,p.z,0,0,p.y],'钟声之后','翻页',1))
  const v=y.promise
  if(v&&!v.done&&v.due===y.serial)near.unshift(staticSpot('meet',point(v.place),classmates[v.id].name,'赴约',3.12))
  if(y.at!=='bell'&&y.at!=='ending')for(const [k,v] of [['tree','休息一下'],['gym','练一组'],['cafe','吃饭'],['library','读一会儿书']])
   near.push(staticSpot('life:'+k,points[k],v,'课间',3.19))
  wasAt=y.at;lastWorld=host.world()
  return near
 }
 function closest(s,p){
  let person=null,best=Infinity
  for(const spot of near){
   const d=hypot(p.x-spot.x,p.z-spot.z)
   if(d>spot.radius||abs(p.y+1.32-spot.y)>=1.21)continue
   if(spot.id.startsWith('ya-regular:')||spot.id.startsWith('ya-face:')){
    if(d<best){best=d;person=spot}
   }else if(spot.id.startsWith('ya-life:')){
    if(!person||best>1.62&&d<.25)return spot
   }else return spot
  }
  return person
 }
 function solid(x,y,z,d=.251){
  if(!scene)return false
  if(onBank(x))return !riverWalkable(x,z)
  for(const [u,v,w,h,high,low=0] of cols)if(y<high&&y>low-.242&&abs(x-u)<w+d&&abs(z-v)<h+d)return true
  return false
 }
 function limit(eye,end){
  if(!scene||!cols.length)return
  const dx=end.x-eye.x,dz=end.z-eye.z,dy=end.y-eye.y
  for(let i=0;i<=24;i++){
   const f=i/24
   if(solid(eye.x+dx*f,eye.y+dy*f,eye.z+dz*f,.113)){
    end.lerp(eye,1-max(0,(i-1)/24));return
   }
  }
 }
 return {point,update,hide,limit,solid,destination,closest,
  begin(s){
   const y=s.year
   const where=y.follow?'lock':y.at==='stones'&&y.facts.visit==='walk'?'bridge':cue(s).place
   return point(where)
  }}
}
