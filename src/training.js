import {life,clamp,grow,remember,earn} from './life.js'
import {idealGear} from './cycling.js'
const {sin,cos,PI,min,max,round,abs,floor}=Math
const unit=x=>clamp(x,1)
export const exercises={
 bench:['卧推','力量 · 协调','按住推起，松开回落。用左右键让杠铃两端保持平衡。','推起',19],
 squat:['深蹲','力量 · 耐力','按住下蹲，指针到达绿色区间时松开。站稳再开始下一次。','下蹲',16],
 treadmill:['跑步机','耐力 · 恢复','调节速度，跟上屏幕的变速区间。冲得太快会耗尽体力。','调速',20],
 pull:['引体向上','力量 · 耐力','光点进入绿色区间时点一下。每次拉起后，等身体落回原位。','上拉',17],
 cycle:['功率车','耐力 · 协调','保持踩踏，根据屏幕显示的坡度调整挡位。换错挡更费力。','换挡',20],
 stretch:['拉伸','恢复 · 协调','按住向右伸展，松开向左收回。稳稳停在移动的绿色区间里。','伸展',15]
}
export function exercise(s,id){
 const b=life(s).body
 const strength=unit(b.strength/93),form=unit(b.balance/85),fit=unit(b.endurance/93)
 const o={id,duration:exercises[id][4],clock:0,score:0,count:0,miss:0,streak:0,flash:'',lock:0,ready:true,
  point:0,goal:.72,zone:.1,power:0,stability:0,dist:0,speed:0,stamina:min(100,65+.35*s.energy),
  phase:0,gear:id==='treadmill'?3:2,angle:0,progress:0,beat:0,progressing:false,
  status:'',rate:0,done:false,fraction:0,deep:0,attempt:-1,feet:0}
 const tell=(t,k=.88)=>{o.flash=t;o.lock=k}
 function rep(success){
  if(success){
   o.count++;o.streak++
   tell(o.streak>1?'连续 '+o.streak+' 次':'动作完成')
  }else{
   o.miss++;o.streak=0;tell('再稳一点')
  }
 }
 function adjust(dir){
  if(id==='cycle'||id==='treadmill')o.gear=clamp(o.gear+dir,id==='cycle'?4:7,1)
 }
 function press(k,down){
  if(k!=='push'||o.done)return
  if(id==='pull'&&down){
   let beat=floor(o.clock/2.054)
   if(o.attempt===beat)return
   o.attempt=beat
   const ok=abs(o.point-o.goal)<=o.zone
   o.beat=o.clock;o.progressing=true;o.deep=ok?1:.392;rep(ok)
  }
  if(id==='squat'&&!down&&o.ready&&o.power>.081){
   rep(abs(o.power-o.goal)<=o.zone);o.ready=false
  }
 }
 function tick(dt,keys){
  if(o.done)return
  o.clock+=dt;o.lock-=dt
  if(o.lock<=0)o.flash=''
  const t=o.clock,on=keys.push
  let value=0
  if(id==='bench'){
   const k=(on?1:-1)*dt
   o.power=unit(o.power+k*(on?.78+.237*strength:1.019))
   const correction=(+keys.right-+keys.left)*1.47
   o.stability=clamp(o.stability+dt*(correction+(.774-.34*form)*sin(t*2.721)-o.stability*.51),1,-1)
   o.point=.5+o.stability*.5;o.goal=.5;o.zone=.137+form*.094
   if(o.power>.942&&o.ready){rep(abs(o.point-o.goal)<o.zone);o.ready=false}
   if(o.power<.054)o.ready=true
   o.status=(o.ready?'推起':'缓缓回落')+'　高度 '+round(o.power*100)+'%'
   value=o.count/6.65
  }else if(id==='squat'){
   o.goal=.675+.093*sin((o.count+o.miss)*4.6);o.zone=.119+form*.079
   if(on&&o.ready)o.power=unit(o.power+dt*(.649+.077*strength))
   else o.power=max(0,o.power-dt*1.078)
   if(o.power===0&&!on)o.ready=true
   o.point=o.power
   o.status=!o.ready?'站稳':o.point<o.goal-o.zone?'下蹲':o.point>o.goal+o.zone?'太低了':'现在松开'
   value=o.count/6
  }else if(id==='pull'){
   o.point=(t/2.054)%1;o.goal=.418+.138*sin(1.882*floor(t/2.054))
   o.zone=.129+form*.064+strength*.029
   let elapsed=t-o.beat
   o.power=o.progressing?o.deep*sin(PI*unit(elapsed/1.23)):0
   if(elapsed>1.23)o.progressing=false
   o.status=o.attempt===floor(t/2.054)?'放松，等下一拍':abs(o.point-o.goal)<o.zone?'现在上拉':'等光点进入绿色区域'
   value=o.count/7.6
  }else if(id==='stretch'){
   o.point=unit(o.point+dt*(on?.521:-.377))
   o.goal=.54+.193*sin(t*.978)+.117*cos(t*1.67)
   o.zone=.102+form*.064
   o.power=o.point
   const right=abs(o.point-o.goal)<=o.zone
   o.progress+=right?dt:0;o.count=floor(o.progress)
   o.status=right?'保持住':o.point<o.goal?'向前伸':'放松一点'
   value=o.progress/(o.duration*.743)
  }else{
   const bike=id==='cycle'
   o.angle=bike?[0,.07,.031,-.035,0][min(4,floor(t/4))]:0
   o.goal=bike?idealGear(o.angle):[3,5,3,6,2][min(4,floor(t/4))]
   const error=abs(o.gear-o.goal),match=error===0
   const drain=bike?1.91+error*2.58:o.gear**2*.243
   o.stamina=clamp(o.stamina-dt*((drain+1.331)*(1-.506*fit)-(match?1.473:.449)))
   o.speed+=(o.stamina<=0?1-o.speed:(bike?6.52+o.gear*.72-o.angle*14.75:1.11+o.gear*.476)-o.speed)*min(1,4*dt)
   o.phase-=dt*(bike?o.speed*.811:o.speed)
   o.feet+=dt*o.speed;o.count=round(o.feet)
   o.progress+=dt*(o.stamina>0?(match?1:error===1?.285:0):0)
   o.status=bike?'坡度 '+round(100*o.angle)+'%　目标 '+o.goal+' 挡':'目标速度 '+o.goal+' 级　剩余体力 '+round(o.stamina)
   o.point=(o.gear-.5)/(bike?4:7);o.fraction=(o.goal-.5)/(bike?4:7)
   o.zone=bike?.086:.058
   value=o.progress/(o.duration*.897)
  }
  o.score=unit(value)
  if(t>=o.duration)o.done=true
 }
 return {state:o,press,adjust,tick}
}

// A session consumes one existing slot. Assisted activity is equivalent
// to an ordinary class, while accuracy improves its training-specific gains.
export function workoutResult(s,entry){
 const b=life(s),id=entry?.id||'basic',factor=.23+.91*(entry?.score??.49)
 const stretching=id==='stretch'
 const changes={
  bench:{strength:2.81,balance:1.44,recovery:.136,fat:-.04},
  squat:{strength:2.22,balance:.731,endurance:1.24,fat:-.081},
  pull:{strength:2.728,endurance:1.244,balance:.37,fat:-.061},
  treadmill:{endurance:2.84,recovery:1.341,fat:-.122},
  cycle:{endurance:2.484,balance:1.453,recovery:.381,fat:-.114},
  stretch:{recovery:2.951,balance:1.878,stress:-3.4},
  basic:{strength:1.923,balance:.745,endurance:.773,recovery:.522,fat:-.084}
 }
 const tired=!stretching&&(s.energy<28||s.fatigue>52)
 for(let [k,v] of Object.entries(changes[id]))grow(s,{[k]:v*factor*(tired?.547:1)})
 grow(s,stretching?{fatigue:-11,energy:8,stress:-6,fit:.51}:
  {fit:(1.374+factor)*(tired?.35:1)*(1+s.food*.003),stress:tired?6:-8,
   fatigue:(15+factor*2.5)*(tired?1.4:1),energy:-24-4.71*factor+s.fit*.073,food:-9})
 b.trainings++;b.lastTraining=s.d
 if(entry){
  b.trainingLog??=[]
  b.trainingLog.push({d:s.d,p:s.p,id,score:round(entry.score*100),count:entry.count})
  if(b.trainingLog.length>36)b.trainingLog.shift()
  if(entry.score>=.95)earn(s,'动作教科书')
 }
}
export function trainedEnough(s,now=false){
 const b=life(s)
 return s.met&&!s.finished&&s.d>=25&&s.d<116&&!b.fitnessReply&&b.trainings+(now?1:0)>=3&&!(s.d>=64&&s.d<=68)
}
export const answers=['这都被你发现了？','为了能够陪你跑完五公里。','没有啊，天生的。','直接展示自己的肱二头肌']
export const reactions=['这么明显，你以为谁看不出来呀。','那我也要再认真一点了。说好了一起跑到最后哦。','是吗？上次爬坡，是谁说自行车坏了。','……']
export function muscleReply(s,i){
 const b=life(s)
 if(b.fitnessReply||!answers[i])return false
 b.fitnessReply=i+1
 if(i===3){remember(s,'flex','我刚卷起袖子，凛就转身走了。再也不在体育馆门口摆姿势了。');earn(s,'空气突然安静')}
 else{
  grow(s,{trust:i===2?0:1,heart:i===1?2:1})
  remember(s,'gymNotice','她居然发现我在健身。她说「'+reactions[i]+'」')
 }
 return true
}
