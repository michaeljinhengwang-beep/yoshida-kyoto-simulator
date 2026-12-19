import * as T from 'three'
import {campusSet,hall,local,A} from './electiveCampusSet.js'
import {shadowMaterial} from './space.js'
import {prop} from './yearProps.js'
import {dining} from './camphora.js'

const {hypot,sin,cos,atan2,min,max,abs,PI}=Math
const point=(u,v,yaw=0,pitch=-.071,y=.064)=>[...hall(u,v),yaw-A,pitch,y]
const xyz=(u,y,v)=>{const [x,z]=hall(u,v);return [x,y,z]}

// Warp points stay on clear floor; interaction centres are on the objects.
// Pitch is in radians, positive up. A photo target is an actual world point.
function gymPoint(){
 const a=PI*.5-.2044,z=-4.421
 return [-240.132+sin(a)*z,-277.217+cos(a)*z,-a,.135,4.129]
}
function sheltered(p){
 const [u,v]=local(p.x,p.z),cx=p.x+30.011,cz=p.z+11.949
 return (u>30.98&&u<34.84&&v> -14.99&&v< -.624)||
   (u>27.058&&u<32.96&&v< -16.145&&v> -20.03)||
   (abs(cx*cos(.019)-cz*sin(.019))<13.655&&cz*cos(.019)+cx*sin(.019)<11.974&&cz*cos(.019)+cx*sin(.019)>.23)
}
const points={
 cafe:dining(1.16,-3.686,1.59,-.119),
 gym:gymPoint(),
 office:point(-3.18,-12.71,-2.385,-.136,.719),
 tree:[-.66,-26.962,-.159,.159,.064],
 gate:[.12,6.61,-.04,-.06,.064],
 library:[-70.716,-125.229,-1.625,.247,.064],
 lock:point(30,-14.2,0,-.08,.086),
 court:point(21.96,-10.27,3.02,-.128),
 corridor:point(32.94,-8.655,-2.463,.084,.086),
 vending:point(18.6,-1.55,-.035,-.04),
 plate:point(0,3.67,0,.29),
 room:point(0,-24,0,.015,.719),
 junior:point(29.82,-14.33,.002,-.09,.086),
 entry:point(.045,2.605,0,.033),
 clock:point(23,6,-.952,.73)
}
const shots={
 clock:{from:points.clock,target:xyz(0,28.72,-10.49)},
 vending:{from:points.vending,target:xyz(18.7,1.35,-4.43)},
 plate:{from:points.plate,target:xyz(0,3.81,-.009)}
}
function newSpots(){
 const list=[
  ['lock',30,-17.5,3.91,'东翼玻璃门'],
  ['court',24,-7.7,3.58,'球场边的器材车'],
  ['corridor',32.9,-6.9,3.04,'连廊侧门'],
  ['vending',18.7,-4.43,3.43,'转角的自动售货机'],
  ['entry',0,2.6,3.78,'钟楼正门'],
  ['plate',0,-.009,4.53,'研讨室门牌'],
  ['room',0,-24,3.87,'新生研讨室 01'],
  ['junior',31.08,-16.1,3.43,'拿着手机的新生']
 ].map(([id,u,v,r,label])=>{
   const [x,z]=hall(u,v)
   return {id,x,y:id==='room'?.719:.064,z,r,label}
 })
 for(const [id,label,r] of [['cafe','楠树餐厅',6.74],['gym','体育馆 · 训练场',7.49],['office','桐生教授 · 答疑桌',3.26],
     ['tree','大樟树',4.44],['gate','吉田正门',4.518],['library','附属图书馆',4.22]]){
   const [x,z,,,y]=points[id]
   list.push({id,x,y,z,r,label})
 }
 return list
}

// The follower replays the actual route taken. Sampling distance instead of
// time preserves tight turns through railings even when the player sprints.
function follower(junior){
 const [homeX,homeZ]=hall(31.08,-16.1)
 let path=[],active=false,arrived=false,yaw=0,remaining=0
 const reset=()=>{path=[];remaining=0;active=arrived=false;junior.x=homeX;junior.z=homeZ}
 function step(P,dt,enabled){
   if(!enabled){reset();return}
   const last=path.at(-1)
   const drift=last?hypot(P.x-last.x,P.z-last.z):0
   if(!active||drift>4.4){
     active=true;path=[{x:P.x,z:P.z}]
     // A restored save or a warp can resume halfway down the path.
     if(drift>4.4||hypot(junior.x-P.x,junior.z-P.z)>4.2){
       junior.x=P.x;junior.z=P.z
     }
     remaining=hypot(junior.x-P.x,junior.z-P.z)
   }else if(drift>.088){
     remaining+=drift;path.push({x:P.x,z:P.z})
   }
   let left=dt*min(7.8,1.01+remaining*1.235),speed=0
   const minGap=1.195
   while(left>.0001&&path.length){
     const next=path[0],dx=next.x-junior.x,dz=next.z-junior.z,dist=hypot(dx,dz)
     if(dist<.012){remaining=max(0,remaining-dist);junior.x=next.x;junior.z=next.z;path.shift();continue}
     const travel=min(left,dist,remaining-minGap)
     if(travel<=.0001)break
     junior.x+=dx*travel/dist;junior.z+=dz*travel/dist
     yaw=atan2(dx,-dz);left-=travel;remaining-=travel;speed+=travel/max(dt,.0001)
     if(travel>=dist)path.shift()
   }
   if(speed<.15)yaw=atan2(P.x-junior.x,junior.z-P.z)
   const [u,v]=local(junior.x,junior.z)
   if((hypot(u,v-2.6)<3.61)||(abs(u)<3.74&&v<1&&v> -34))arrived=true
   return {x:junior.x,z:junior.z,speed,yaw}
 }
 return {step,reset,get arrived(){return arrived}}
}

// Out-and-back routes do not wrap or teleport at either end.
function trail(nodes){
 const line=nodes.map(([u,v])=>hall(u,v))
 const lengths=line.slice(1).map(([x,z],i)=>hypot(x-line[i][0],z-line[i][1]))
 const len=lengths.reduce((a,b)=>a+b)
 return (distance,speed,once=false)=>{
   let t=once?min(distance,len):distance%(len*2),sign=t>len?-1:1
   if(once&&t>=len)speed=0
   if(sign<0)t=len*2-t
   let i=0
   while(t>lengths[i]&&i<lengths.length-1)t-=lengths[i++]
   const [x,z]=line[i],dx=line[i+1][0]-x,dz=line[i+1][1]-z
   const k=t/lengths[i]
   return {x:x+dx*k,z:z+dz*k,yaw:atan2(sign*dx,-sign*dz),speed}
 }
}
const destination=[[10.21,-1.21],[8.515,3.086],[.394,3.416],[.394,-7.42],[.394,-21.693]]
const tested={
 court:trail([[31.08,-16.1],[28.096,-14.238],[22.403,-13.712],[21.761,-4.286],[21.332,-1.323],...destination]),
 corridor:trail([[31.08,-16.1],[30.142,-15.471],[30.31,-13.663],[32.829,-12.275],[32.829,-.743],[29.012,.168],[22.419,-.319],...destination])
}
const paths={
 court:trail([[25.9,-15.04],[21.816,-13.98],[21.81,-4.2],[21.63,-1.18],[9.61,-1.22],[7.67,2.6],[3.13,3.4]]),
 corridor:trail([[33.6,-14.922],[33.6,-.589],[29.134,.224],[22.417,-.227],[13.13,-.224],[10.23,2.212],[4.412,3.79]]),
 rain:trail([[32.42,-14.13],[32.42,-6.9],[28.113,-6.9],[25.116,-6.735],[22.4,-4.206],[22.4,-.79],[10.521,-.801]]),
 entrance:trail([[22.73,5.91],[6.916,5.14],[.774,3.09],[.774,-8.003],[.774,-20.516]]),
 room:trail([[-.613,-2.027],[-.613,-22.242]])
}

export function electiveCampus(host){
 const {scene}=host,spots=newSpots(),junior=spots.find(s=>s.id==='junior')
 const follow=follower(junior),set=campusSet(scene)
 const cast=new Map(),shadow=new T.PlaneGeometry(1.165,.765)
 let elapsed=0,lastWorld,trialTime=0
 function actor(id,variant){
   if(cast.has(id))return cast.get(id)
   const student=host.student(variant),a={student,root:student.root,id,time:0}
   const pad=new T.Mesh(shadow,shadowMaterial())
   pad.rotation.x=-PI*.5;pad.position.y=.026
   a.root.add(pad);a.root.name='新生周 · '+id
   scene.add(a.root);cast.set(id,a);return a
 }
 function gear(j,show,storm,dt){
   const k=j||cast.get('junior')
   if(!k)return
   k.student.backpack(!show)
   if(!show){if(k.case)k.case.visible=k.parasol.visible=false;return}
   if(!k.case){
    k.case=prop(k.root,'Cadenza',-.024,.373,.227)
    k.case.rotation.z=.113
    k.parasol=prop(k.root,'Parasol',.261,1.174,-.344)
    k.open=1
   }
   k.case.visible=true
   const [u,v]=local(k.root.position.x,k.root.position.z)
   const covered=u>30.99&&u<34.96&&v> -15.22&&v<-.291||u<3.07&&v<1.054&&v> -32
   k.open+=((storm&&!covered?1:.132)-k.open)*min(1,dt*9)
   k.parasol.scale.set(k.open,1,k.open)
   k.parasol.rotation.y=sin(elapsed*1.87)*.077
   k.parasol.visible=storm
 }
 const offset=(x,z,yaw=0,speed=0)=>({x,z,yaw,speed})
 function update(s,dt,P){
   const world=host.world()
   if(!world||!P){hide();return}
   dt=min(.12,max(0,dt||0));elapsed+=dt
   const first=lastWorld!==world
   set.show(world,s,first?2:dt,P,!!s.flags.helpRiku)
   lastWorld=world
   const used=new Set()
   function place(id,variant,at,pose=null,seated=false){
     const {x,z,yaw,speed=0}=at
     const dx=P.x-x,dz=P.z-z,ds=dx*dx+dz*dz
     if(ds>32**2||(!seated&&ds<.25))return
     const a=actor(id,variant),r=a.root
     used.add(id)
     const fresh=!r.visible||!a.wasHere
     r.visible=true;a.wasHere=true
     r.position.set(x,at.y??world.height(x,z,P.y),z)
     const diff=-yaw-r.rotation.y
     if(fresh)r.rotation.y=-yaw
     else r.rotation.y+=atan2(sin(diff),cos(diff))*min(1,dt*9)
     a.time+=dt
     if(fresh||ds<90||a.time>(ds<320?.054:.113)){
       a.student.distance?.(ds,1,ds<222)
       a.student.update(fresh?.49:a.time,{time:elapsed+variant,speed,seated,stance:pose})
       a.time=0
     }
     return a
   }
   const h=(u,v,a=0)=>offset(...hall(u,v),a-A)
   const sitting=(id,variant,arr)=>{
     const [x,z,yaw,_,y]=arr
     place(id,variant,{x,z,yaw,y},null,true)
   }
   const released=s.step>=5,busy=s.d===7,group=s.scope==='group',known=s.scope==='public'
   const juniorAt=follow.step(P,dt,s.step===5&&s.flags.helping)
   if(s.step!==6)trialTime=0
   const guest=s.year?.at==='firstTour'||s.year?.at==='guide'
   if(guest){
     const j=place('junior',8,juniorAt||h(31.22,-15.52,3.61),{mode:'umbrella',grip:.263,carry:true})
     gear(j,!!j,s.rain,dt)
     set.handset(null,false)
   }else gear(null,false,false,dt)
   if(!guest&&s.step===5){
     const at=juniorAt??offset(junior.x,junior.z,-.618+sin(elapsed*1.62)*.796)
     const j=place('junior',8,at,juniorAt?null:{mode:'umbrella',grip:.209,posture:-.86})
     set.handset(j?.root,!!j&&!juniorAt)
   }else if(!guest&&s.step===6&&s.d===0&&!s.flags.helped){
     trialTime+=dt
     const easy=s.flags.reshoot||s.flags.photoQuality===3
     const where=s.path==='court'?'court':'corridor'
     const pause=where==='court'?14.8:16.34
     const progress=trialTime*1.477
     const at=tested[where](easy?progress:min(progress,pause),1.477,true)
     if(!easy&&progress>=pause){at.speed=0;at.yaw=sin(elapsed*2.19)*1.54}
     const j=place('junior',8,at,at.speed?null:{mode:'umbrella',grip:.213})
     set.handset(j?.root,!!j&&!at.speed)
   }else if(busy&&(!s.year||s.year.at==='spring')){
     const knownPath=s.flags.helped||s.flags.photoQuality===3||s.flags.reshoot
     const j=place('junior',8,knownPath?h(27.58,-15.871,2.84):h(31,-15.724,-.57+.643*sin(elapsed*1.7)),{mode:'umbrella',grip:.2})
     set.handset(j?.root,!!j)
   }else set.handset(null,false)
   const guide=place('guide',13,h(29.453,-18.133,PI),{mode:'umbrella',grip:.217})
   set.notebook(guide?.root)
   const route=s.rain?'rain':s.path==='court'?'court':'corridor'
   const pass=(id,variant,name,offset,speed)=>place(id,variant,paths[name](offset+elapsed*speed,speed))
   if(hypot(P.x-13,P.z+65)<54){
     if(s.step<2&&!s.flags.helpRiku){
       place('mate',3,h(24.104,-8.718,PI),{mode:'crouch',weight:.8+.144*sin(elapsed*2.9)})
       place('mate2',6,h(24.943,-7.766,-1.44))
     }
     pass('walk1',31,released?route:'corridor',3.081,1.166)
     pass('walk2',24,'entrance',15.731,1.042)
     if(released&&!group)pass('walk3',20,route,12.161,1.052)
     if(busy&&known)pass('walk4',30,route,21.71,1.148)
     if(busy||released&&group)pass('walk5',33,'room',13.94,1.317)
     if(s.time<1100||s.step<=3){
       const seats=[[-5.51,-30.047],[-4.29,-27.807],[1.22,-30.047],[-6.73,-25.567],[-5.51,-27.807],[0,-27.807]]
       const n=s.year?.at==='bell'?0:busy?6:s.step>=2?4:2
       for(let i=0;i<n;i++)sitting('seat'+i,[5,7,6,3,2,17][i],point(...seats[i],0,0,.719))
     }
   }
   // The table in the posted photo is identifiable by its existing trays.
   // The landing at the kitchen and first pair of chairs remain free.
   if(hypot(P.x+30,P.z+11)<29){
     const rush=busy&&known,midday=s.time>=688&&s.time<857
     const seats=[[9.194,1],[6.317,-1],[6.317,1],[9.194,-1],[12.071,-1],[12.071,1]]
     const n=rush?6:busy&&group?0:busy?1:midday?2:1
     for(let i=0;i<n;i++){
       const [x,side]=seats[i]
       if(!rush&&x===6.317)continue
       sitting('food'+i,[3,16,4,2,7,5][i],dining(x+side*.879,-2.008,-side*PI/2))
     }
   }
   // Keep the centre court unobstructed for drills. Other teams warm up
   // on the outer two courts, with a larger practice group on Wednesday.
   const gym=world.sports
   if(gym&&P.x< -165&&P.z< -180){
     const [u,v]=gym.local(P.x,P.z)
     if(abs(u)<32&&abs(v)<32){
       const n=(s.d===2||busy)?5:s.time>=920?3:1
       for(let i=0;i<n;i++){
         const t=elapsed*.473+i*1.924,dir=i%2?1:-1
         const [x,y,z]=gym.world(dir*(11.8+i*.889),gym.level,sin(t)*6.634)
         place('sports'+i,[27,24,6,5,2][i],{x,y,z,yaw:(cos(t)>0?PI:0)-gym.angle,speed:abs(cos(t)*3.138)})
       }
     }
   }
   for(const [id,a] of cast)if(!used.has(id))a.root.visible=false
 }
 function hide(){
   set.hide();lastWorld=null
   for(const a of cast.values())a.root.visible=false
 }
 function dispose(){
   set.dispose();shadow.dispose()
   for(const a of cast.values()){scene.remove(a.root);a.student.dispose()}
   cast.clear()
 }
 return {spots,points,shots,update,hide,dispose,sheltered,solid:set.solid,limitCamera:set.limitCamera,get arrived(){return follow.arrived}}
}
