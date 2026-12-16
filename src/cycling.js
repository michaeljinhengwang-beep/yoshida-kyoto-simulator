import {life,clamp,grow,earn,remember,bond} from './life.js'
const {max,min,abs,round,ceil,hypot,floor}=Math
export const places={campus:'吉田正门',library:'附属图书馆',gym:'综合体育馆',bank:'鸭川',store:'便利店',home:'出租屋'}
export const nodes={
 campus:[0,7.65],library:[-71,-125],fork:[-67,-85],west:[-210,15],cross:[-208,-85],rear:[-198,-161],
 pool:[-317,-209],sports:[-184,-217],gym:[-187,-264],
 store:[-358,15],market:[-447,15],home:[-358,105,-7.8],bakery:[-447,105,-4.35],
 bank:[-493,15],bridge:[-493,-209],temple:[-235,105,-3.25]
}
export const lanes={
 campus:['校园路','经过大楠树、附图和同学的车棚。','#2c836d'],
 shops:['商业街','早点摊和便利店，行人多，请让行。','#c76546'],
 climb:['上坡近道','低挡可以省力，下坡及时刹车。','#a77134'],
 river:['鸭川堤岸','绕一点路，听风声，减轻压力。','#397fa6'],
 quiet:['住宅小路','坡度较缓，巷里藏着一家小店。','#7c65a3']
}
function segment(from,to,kind,city=false,knots=[],secret=false){
 const poly=[nodes[from],...knots,nodes[to]]
 const path=poly.map(([x,z,y=0])=>({x,y,z,walk:0}))
 let length=0
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   b.walk=length+=hypot(a.x-b.x,a.z-b.z)
 }
 return {from,to,kind,city,path,length,secret,slope:(path.at(-1).y-path[0].y)/length}
}
export const links=[
 segment('campus','west','shops',false,[[0,14.2],[-105,14.7]]),
 segment('campus','fork','campus',false,[[0,-7],[-.85,-21],[-13,-22],[-25,-26],[-29,-28],[-37,-32],[-45,-42],[-52,-49],[-63,-67],[-66,-79]]),
 segment('fork','library','campus',false,[[-69,-99]]),
 segment('fork','cross','campus',false,[[-76,-85],[-83,-85],[-154,-81],[-169,-82],[-184,-85],[-197,-85]]),
 segment('west','cross','shops',false,[[-210,-36],[-209,-59]]),
 segment('cross','rear','campus',false,[[-208,-92],[-205,-117],[-201,-141]]),
 segment('rear','sports','campus'),
 segment('sports','gym','campus',false,[[-186,-234],[-187,-252]]),
 segment('sports','pool','campus',false,[[-195,-214],[-206,-212],[-286,-229],[-289,-225],[-293,-213],[-297,-204]]),
 segment('pool','bridge','quiet',true),
 segment('bridge','bank','river',true),
 segment('bank','market','river',true),
 segment('market','store','shops',true),
 segment('store','west','shops',true),
 segment('home','store','climb',true),
 segment('home','bakery','quiet',true),
 segment('bakery','market','quiet',true),
 segment('home','temple','quiet',true),
 segment('temple','west','quiet',true),
 segment('home','west','climb',true,[],true)
]
const outbound={}
for(const e of links){
 const {from,to,path,length,slope}=e
 ;(outbound[from]??=[]).push(e)
 ;(outbound[to]??=[]).push({...e,from:to,to:from,path:path.map(p=>({...p,walk:length-p.walk})).reverse(),slope:-slope})
}
export function connections(s,a){
 return (outbound[a]||[]).filter(e=>!e.secret||life(s).recall.shortcut!=null)
}
export function placeAt(place){
 return ({gym:'gym',bank:'bank',sunset:'bank',home:'home',library:'library',night:'library',books:'library',shelf:'library',commons:'library',silent:'library',media:'library',screen:'library',store:'store'})[place]||'campus'
}
// Riding coordinates match the existing campus. The western district is
// a compressed game map. The two road exits share vertices with campus.
export function position(e,d,drift=0){
 const a=e.path
 let j=1
 while(j<a.length-1&&d>a[j].walk)j++
 const p=a[j-1],q=a[j],span=q.walk-p.walk,t=clamp((d-p.walk)/span,1)
 const X=(q.x-p.x)/span,Z=(q.z-p.z)/span
 return {x:p.x+(q.x-p.x)*t-Z*drift,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t+X*drift,a:Math.atan2(X,-Z),slope:e.slope}
}
export function routes(s,from,to){
 const all=[]
 function visit(u,seen,edges,m){
  if(u===to&&edges.length){
   const types=[...new Set(edges.map(e=>e.kind))]
   const up=edges.reduce((v,e)=>v+max(0,e.slope)*e.length,0)
   const stats=edges.map(e=>e.kind+':'+e.to)
   const minutes=ceil(1+m/62+up*.38+(types.includes('shops')?1:0))
   all.push({edges,m,types,minutes,stats,up,secret:edges.some(e=>e.secret)});return
  }
  if(m>1380||edges.length>14)return
  for(const e of connections(s,u))if(!seen.includes(e.to))visit(e.to,[...seen,e.to],[...edges,e],m+e.length)
 }
 visit(from,[from],[],0)
 all.sort((a,b)=>a.m-b.m)
 const list=[]
 for(const route of all){
  const order=['climb','river','quiet','shops','campus']
  const alternative=order.find(k=>route.types.includes(k)&&!list.some(row=>row.kind===k))
  const alternate=route.edges.some(e=>!list.some(row=>row.edges.some(v=>v.to===e.to&&v.from===e.from)))
  if(!list.length||alternate&&(alternative||list.length<2)||route.secret&&!list.some(row=>row.secret)){
   const kind=alternative||[...route.edges].sort((a,b)=>b.length-a.length)[0].kind
   route.kind=kind
   route.caption=route.secret?'巷尾捷径':alternative?lanes[kind][0]:(route.edges.find(v=>places[v.to]&&v.to!==to)?'经'+places[route.edges.find(v=>places[v.to]&&v.to!==to).to]:lanes[kind][0]+' · 绕行')
   list.push(route)
  }
  if(list.length===4)break
 }
 return list
}
export function bodyLook(s){
 const b=life(s).body
 return {build:clamp((b.strength-18)*.022+(24-b.fat)*.072,1),posture:clamp((b.balance-36)/42+(s.energy-40)*.005-s.fatigue*.007,1,-1)}
}
export function dailySky(s){
 const b=life(s)
 return s.d===44||b.shower===s.d?'大雨':(s.d*43+s.p*13)%17===3?'小雨':s.p===3?'晴夜':s.p===2?'晚晴':'晴'
}
export const idealGear=grade=>grade>.046?1:grade>.011?2:grade<-.023?4:3
export function rideStart(s,plan){
 const b=life(s),roll=(s.d*59+s.p*5+b.commutes*13+17)%41
 const encounter=b.district==='home'&&roll%9===0?'flat':s.p===0&&b.district==='home'&&roll%7===1?'id':
  roll%10===3&&s.d!==44?'rain':''
 return {route:plan.edges.slice(),i:0,dist:0,total:0,speed:0,spin:0,drift:0,phase:0,effort:0,stamina:max(26,s.energy),seconds:0,active:0,speeding:0,
  splits:[],gear:2,choice:0,extra:0,stops:[],wet:dailySky(s).endsWith('雨'),roll,encounter,closed:false,matched:0,avoided:0,
  braking:false,moving:false,cruise:false,warning:'',moods:[],covered:{},bonus:0}
}
export function cycleFrame(s,r,dt,keys,block){
 if(r.closed||r.prompt)return
 const b=life(s),e=r.route[r.i]
 const target=idealGear(e.slope),good=target===r.gear
 const move=keys.go||r.cruise,brake=keys.slow
 const fresh=clamp((b.body.endurance-16)/68+(s.fit-16)*.006,1)
 const slope=e.slope,up=max(0,slope),miss=abs(r.gear-target)
 const loaded=up>.055&&r.gear>1&&fresh<.45
 const fast=(5.98+1.18*fresh+.91*r.gear)*(1-.086*miss)
 const v=max(1.94,(fast-max(0,slope)*46*(1-.44*fresh)+max(0,-slope)*48)*(r.stamina<10?.45:r.stamina<21?.78:1)*(loaded?.59:1))
 const wish=brake?0:move?v*(r.wet?.88:1):max(0,-slope*36)
 if(r.speed>0||move)r.active+=dt
 r.seconds+=dt;r.speed+=clamp(wish-r.speed,(1.82+.41*(5-r.gear)+fresh)*dt,-(brake?(r.wet?5.93:8.17):2.54)*dt)
 r.speed=max(0,r.speed)
 const stride=r.speed*dt,drift=clamp(r.drift+keys.steer*dt*(1.06+b.body.balance*.012),e.city?1.74:1.3,e.city?-1.74:-1.3)
 const d=min(e.length,r.dist+stride),taper=min(1,d/4,(e.length-d)/5)
 let lateral=drift*taper
 for(let k=0;k<6;k++){
  if(!block||!block(e,d,lateral))break
  lateral*=.47
 }
 r.drift=abs(lateral-drift*taper)>.058?lateral:drift
 const travel=d-r.dist
 r.total+=travel;r.dist=d
 r.spin+=travel/.326
 const cost=travel*(.027+up*(2.09+miss*.92)*(1-.782*fresh))*(1-.38*fresh)*(r.wet?1.191:1)*(good?.75:1.184)*(move?1:.105)
 r.effort+=cost
 r.stamina=clamp(r.stamina-cost+(move?0:dt*1.69),max(33,s.energy))
 if(good)r.matched+=travel
 r.moving=!!(move&&!brake)
 r.braking=!!brake
 if(r.moving)r.phase-=max(.65,r.speed*(1.26-r.gear*.164))*dt
 r.speeding+=+(r.speed>(r.wet?8:10.92)&&!brake)*dt
 r.covered[e.kind]=(r.covered[e.kind]||0)+travel
 r.warning=r.stamina<14?'喘不过气了，松开踏板歇一歇':loaded?'爬坡吃力，切到 1 挡':r.wet&&r.speed>8?'路面湿滑，请减速':slope<-.04&&r.speed>10.9?'下坡请刹车':''
 return position(e,d,lateral)
}
export function rideEnd(s,r){
 if(r.closed)return r.result
 const b=life(s),out=[],to=r.route.at(-1).to,d=round(r.total)
 r.closed=true
 const {covered,stops}=r
 const use=max(1,ceil(r.active/7.74+d/129+r.extra))
 const strain=max(1,round(r.effort*.493)),clean=r.matched/max(1,d)>.7
 b.district=to;b.commutes++;b.rideStops=(b.rideStops||0)+1
 b.bikeMinutes=(b.bikeMinutes||0)+use
 b.visits[to]=(b.visits[to]||0)+1
 const river=!!covered.river,bonus=b.rideStops<=3
 grow(s,{energy:-strain,stress:(river&&bonus?-6:0)+(r.speeding>6?3:0),endurance:bonus?min(.86,d*.002):0,balance:bonus&&clean?.55:0,fit:bonus?min(.48,d*.0012):0})
 const late=s.p===0&&s.d%7<5&&s.d<116&&b.bikeMinutes>14&&['campus','library'].includes(to)
 if(late&&!b.lateToday){
  b.lateToday=true
  if(r.roll%3===1){out.push('冲进教室，教授还在停车。早八，我们谁都没赢。');remember(s,'prof','教授迟到了，我也迟到了。')}
  else{grow(s,{stress:6});out.push('迟到了几分钟。第一块黑板已经擦掉了。压力 +6')}
 }
 if(covered.quiet&&remember(s,'shortcut','巷尾有条近道，从出租屋直通吉田十字路口。'))out.push('发现巷尾捷径，下次从家可直接骑到吉田路口。')
 if(clean&&d>=155&&earn(s,'风在背后'))out.push('隐藏成就「风在背后」')
 if(covered.climb&&r.route.some(e=>e.slope>.06)&&!('firstHill' in b.recall)){
  remember(s,'firstHill','第一次骑那条长坡。上到一半，我还以为车闸没有松。')
 }else if(covered.climb&&b.body.endurance>48&&r.route.some(e=>e.slope>.06)&&remember(s,'topHill','同一条坡，今天骑上去还能哼一支歌。'))out.push('坡顶的电线杆还是那一根。今天居然没有喘。')
 const item={d:s.d,p:s.p,to,from:r.route[0].from,distance:d,use,strain,clean}
 b.rides.push(item);if(b.rides.length>35)b.rides.shift()
 return r.result={...item,lines:out,river:river&&bonus,stops}
}
