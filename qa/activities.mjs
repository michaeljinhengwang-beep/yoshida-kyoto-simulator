// Headless rules, including alternative routes through the same semester.
import assert from 'node:assert/strict'
import * as T from '../src/term.js'
import {life,bond,buy,dailyMessage,chatMemory} from '../src/life.js'
import {pairRun} from '../src/pairRun.js'
import {passNote} from '../src/studyHall.js'
import {course,learn,level,preparedness,assessment,problem,paperClock,explainBack,sketches} from '../src/calculus.js'
import {exercise,exercises,workoutResult,muscleReply,trainedEnough} from '../src/training.js'
import {places,position,idealGear,routes,rideStart,cycleFrame,rideEnd,bodyLook} from '../src/cycling.js'
import {resolveStop,findStop} from '../src/streetEvents.js'
import {rainWalk,finishRain} from '../src/rainWalk.js'
import * as Plan from '../src/termBlocks.js'
import * as River from '../src/riverDay.js'

const again=a=>JSON.parse(JSON.stringify(a))
const init=(d=2,p=1,met=true)=>{
 const s=T.firstTerm()
 T.pinNotice(s);T.reachOut(s)
 Object.assign(s,{d,p,met})
 return s
}
for(const dish of Object.keys(T.supperMenu)){
 const s=init(2,1,false)
 assert.equal(T.wallTime(s),900)
 assert(!T.supperOpen(s));T.runWith(s)
 assert.equal(T.wallTime(s),1020)
 T.arrange(s,'coach')
 const copy=again(s)
 assert(T.supperOpen(copy))
 assert.equal(T.wallTime(copy),1140)
 const {energy}=copy,movie=T.supper(copy,dish)
 assert(movie.supper===dish&&copy.energy>energy)
 assert(!T.supperOpen(copy)&&!T.supper(copy,dish))
 assert.equal(T.wallTime(copy),1300)
 assert(T.fast(copy)>0)
 assert(T.fast(s)>0);assert.equal(s.d,copy.d)
 assert(!T.supperOpen(s))
}
const step=1/60
{
 const s=init(87,0)
 delete s.life;s.hours=87;s.fit=42;s.solve=36;s.know=42
 const copy=again(s)
 assert(life(copy).body.endurance>16)
 assert(course(copy).units.every(x=>x.open))
 assert.deepEqual(again(life(copy)),life(copy))
}
for(let d of [2,30,58,100,114]){
 const s=init(d,1,d!==2)
 const r=pairRun(s,T.target(s)),o=r.pace
 assert.equal(o.month,4+T.chapter(s))
 assert(r.command('rest'));assert(!r.command('sprint'));assert(o.spare)
 for(let i=0;i<210;i++)r.tick(step)
 r.command('talk')
 assert(o.line)
 r.command('look');assert(o.observed)
 r.command('sprint')
 for(let i=0;i<90;i++)r.tick(step)
 assert(o.gap>.3)
 r.command('wait')
 r.command('water');const b=life(s),balance=b.balance
 for(let i=0;i<200;i++)r.tick(step)
 r.command('same')
 o.paused=true
 const seconds=o.seconds
 r.tick(.1);assert.equal(o.seconds,seconds)
 o.paused=false
 let result
 for(let i=0;i<3600&&result===undefined;i++)result=r.tick(step)
 assert(result>.59&&result<=1)
 T.runWith(s,result,o)
 assert.equal(b.balance,balance-180)
 assert(b.feats.includes('其实我还能跑'));assert.equal(s.runs,1)
}
{
 const s=init(2,1,false),r=pairRun(s,.84)
 r.pace.held=true
 for(let i=0;i<1000&&!r.pace.crash;i++)r.tick(step)
 assert(r.pace.crash);assert.equal(r.pace.talkMode,'crash')
 for(let i=0;i<320;i++)r.tick(step)
 assert.equal(r.pace.talkMode,'')
}
for(const [power,a,hit] of [[27,3,'short'],[50,0,'rin'],[64,7,'miss'],[76,2,'neighbor'],[89,0,'floor'],[60,-23,'floor']]){
 const note=passNote(power,a)
 assert.equal(note.hit,hit)
 assert.deepEqual(note.point(4),{x:note.x,y:note.y})
}
for(let i=0;i<8;i++)for(let seed=0;seed<96;seed++)for(const hard of [true,false]){
 const q=problem(i,seed,hard)
 assert.equal(new Set(q.options).size,3,q.text)
 assert(q.explain&&q.options[q.index])
 if(hard){
  const proof=explainBack(q)
  assert.equal(new Set(proof.options).size,3)
  assert(proof.options[proof.index]&&sketches[i]?.every(Boolean))
 }
}
{
 const s=init(1,0,false),b=course(s),u=b.units[0]
 assert.equal(level(u),1)
 learn(s,'read',0);learn(s,'read',0)
 assert.equal(level(u),2)
 for(let i=0;i<6;i++)learn(s,'practice',0,{correct:true,help:true})
 assert.equal(b.asked,6);assert.equal(level(u),2)
 for(let i=0;i<3;i++)learn(s,'practice',0,{correct:true})
 assert.equal(level(u),3)
 learn(s,'teach',0,{correct:true,hard:true})
 assert.equal(level(u),4)
 s.d=10;learn(s,'lecture')
 assert(b.units[1].open)
 learn(s,'practice',1,{correct:false,question:'例题',seed:9})
 assert.equal(b.wrong[0].question,'例题')
 assert(assessment(s,false,T.tests[0]).some(x=>x.retry))
 learn(s,'review',1,{correct:true,hard:true})
 assert.equal(b.wrong.length,0)
 learn(s,'cram',1)
 const short=preparedness(s,1);s.d+=3
 assert(short>preparedness(s,1))
}
for(const id of Object.keys(exercises)){
 const s=init(38,1),q=exercise(s,id),o=q.state
 let on=false
 for(let j=0;j<2000&&!o.done;j++){
  const previous=on
  on=id==='bench'?o.ready:id==='squat'?o.ready&&o.power<o.goal:id==='stretch'?o.point<o.goal:id==='pull'&&Math.abs(o.point-o.goal)<o.zone
  if(previous!==on)q.press('push',on)
  if(id==='cycle'||id==='treadmill')q.adjust(Math.sign(o.goal-o.gear))
  q.tick(step,{push:on,left:o.stability>.032,right:o.stability<-.032})
 }
 assert(o.done&&o.score>.7,id+' '+o.score)
 const b=life(s),initial=bodyLook(s)
 for(let j=0;j<5;j++)workoutResult(s,o)
 assert.notDeepEqual(initial,bodyLook(s))
 assert(trainedEnough(s))
 assert(muscleReply(s,3));assert(!muscleReply(s,1))
 assert.equal(b.fitnessReply,4)
}
function bike(s,plan){
 const r=rideStart(s,plan)
 for(let i=0;i<plan.edges.length;i++){
  r.i=i;r.dist=0
  const e=plan.edges[i],start=position(e,0)
  assert.equal(e.from,i?r.route[i-1].to:plan.edges[0].from)
  assert(Number.isFinite(start.a))
  r.gear=idealGear(e.slope)
  for(let j=0;r.dist<e.length&&j<11000;j++)cycleFrame(s,r,1/30,{go:true,steer:0})
  assert.equal(r.dist,e.length)
 }
 assert(Math.abs(plan.m-r.total)<.001)
 const o=rideEnd(s,r)
 assert.equal(rideEnd(s,r),o)
 assert.equal(life(s).commutes,1)
 return o
}
for(const from of Object.keys(places))for(const to of Object.keys(places)){
 if(from===to)continue
 const s=init(39,0)
 life(s).district=from
 const plans=routes(s,from,to)
 assert(plans.length&&plans.length<=4,from+' to '+to)
 assert.equal(bike(s,plans[0]).to,to)
}
{
 const a=init(35,0),b=init(35,0)
 for(let s of [a,b])life(s).district='home'
 b.fit=84;life(b).body.endurance=87
 const plan=routes(a,'home','campus')[0]
 assert(bike(b,plan).strain<bike(a,plan).strain)
 const r=rideStart(b,routes(b,'bank','store')[0])
 r.encounter='';r.roll=2
 assert.equal(findStop(b,r),'cat')
 resolveStop(b,r,'cat',0)
 assert.equal(life(b).catVisits,1)
 for(let id of ['flat','id','rain','shop','bakery','rin','friend'])assert(resolveStop(b,r,id,0).text)
 assert(life(b).recall.bakery!=null)
}
for(const lean of [1,-1,0]){
 const s=init(44,1)
 if(lean===0){s.heart=27;s.trust=36}
 const a=rainWalk(s)
 for(let i=0;i<2000;i++)a.tick(step,0,lean)
 assert(a.state.done)
 finishRain(s,a.state)
 const effect=life(s).umbrella
 assert(lean===1?effect.returned:lean===-1?effect.bought:effect.close)
}
{
 const s=init(10,0),b=life(s),lines=[]
 dailyMessage(s,v=>lines.push(v))
 assert.equal(b.recall.matcha,10)
 assert(lines.some(v=>v.includes('抹茶')))
 assert.equal(bond(s),1)
 s.d=59;buy(s,'matcha')
 const movie=T.gift(s)
 assert(movie.lines.join().includes('只跟你提过一次'))
 assert.equal(b.bag.matcha,0);assert.equal(T.gift(s),undefined)
 assert(chatMemory(s,'more','抹茶','').includes('勺子'))
 for(let i=0;i<2;i++)chatMemory(s,'praise','你好厉害','')
 assert.match(chatMemory(s,'praise','你好厉害',''),/事情要求我/)
}
for(const end of [false,true]){
 const sample=init(end?116:64,0)
 const happy=paperClock(sample,end);buy(sample,'breakfast')
 assert(paperClock(sample,end).seconds>happy.seconds)
 sample.late=3;sample.stress=82;sample.fatigue=76
 assert(paperClock(sample,end).seconds<happy.seconds)
 assert(paperClock(sample,end).blank)
 const scores=[]
 for(let correct=0;correct<=5;correct++){
  const s=init(end?116:64,0)
  s.know=s.solve=92
  const questions=assessment(s,end,T.tests[+end])
  const choices=questions.map((q,j)=>j<correct?q.index:(q.index+1)%3)
  T.exam(s,choices,{questions,focus:88})
  assert.equal(s[end?'final':'mid'],null)
  const b=life(s),key=end?'final':'mid'
  assert.equal(b[key+'Parts'].writtenScore,correct*10)
  const stress=s.stress
  assert(T.compareExam(s,'guess'))
  assert.equal(s.stress,stress+15);assert.equal(b.rinStress,15)
  assert(!T.compareExam(s,'guess'))
  for(let i=0;i<20&&s.d<b[key+'Grade']?.day;i++){
   const e=T.eventAt(s)
   if(e==='cancelled')T.arrange(s,'check')
   else if(e==='night')T.arrange(s,'find')
   else T.fast(s,1)
  }
  if(end){assert.equal(T.eventAt(s),'marks');assert.equal(s.final,null);T.arrange(s,'results')}
  assert.equal(b[key+'Grade'],null)
  scores.push(s[key])
 }
 assert(scores[0]<60&&scores[5]>=84)
 assert(scores.every((v,j)=>!j||v-scores[j-1]===10))
}
{
 const s=init(102,0),b=life(s)
 assert.equal(T.eventAt(s),'unlock')
 T.arrange(s,'laterPlan')
 const table={}
 assert(!Plan.placeBlock(s,table,102,0,'practice'))
 assert(Plan.placeBlock(s,table,102,1,'meal'))
 assert(Plan.placeBlock(s,table,107,2,'lecture'))
 assert(!Plan.placeBlock(s,table,102,2,'practice',{d:102,k:0}))
 assert(!table[102][0]&&!table[102][1])
 assert(!Plan.placeBlock(s,table,102,3,'erase'))
 assert(!table[102][2]&&!table[102][3])
 assert(Plan.placeBlock(s,table,107,2,'meal'))
 assert(Plan.placeBlock(s,table,114,3,'gym'))
 Plan.suggest(s,table)
 b.plans=table;b.timetable.using=true
 let count=0,decisions=0
 while(s.d<116&&count++<167){
  let e=T.eventAt(s)
  if(e==='incident'){
   const event=Plan.incident(s)
   assert.equal(event.key,Plan.incident(s).key)
   T.arrange(s,decisions++%2?'acceptChange':'keepPlan')
  }else if(e==='evening'){
   T.revealWalk(s)
   assert(s.messages.some(x=>x.body.includes('走走')))
   T.arrange(s,T.choices(s).includes('makeRoom')?'makeRoom':'stroll')
  }else if(e==='wed'||e==='five')T.runWith(s)
  else if(e==='after')T.arrange(s,'free')
  else {assert(!e,e);assert(T.fast(s))}
 }
 assert(decisions>=10&&count<167);assert.equal(T.eventAt(s),'final')
 assert(b.timetable.log.length>=25);assert(b.timetable.walkAnswer)
}
{
 const s=init(),order=River.spacing(s)
 order.sit();assert(life(s).river.spaced)
 for(let j=0;j<2;j++){
  order.tick(3);order.near(1);assert(order.sit())
  assert(!order.sit());assert(order.nearest()[1]>=3.75)
 }
 assert(life(s).feats.includes('鸭川秩序破坏者'))
}
for(let j=0;j<5;j++){
 const s=init(121,0)
 Object.assign(s,{results:true,runs:15,ran5:true,nightTalk:true,trust:88,heart:50,final:77,rinScore:80})
 assert.equal(T.nextEvent(s),null)
 assert(River.benchMessage(s));assert(!River.benchMessage(s))
 const continued=again(s)
 assert.equal(River.benchReply(continued,j),j===4?'return':j===3?'invite':'chat')
 assert(!River.benchReply(continued,j))
 if(j===4){
  River.reunion(continued);River.reunion(continued)
  assert.equal(continued.trust,91)
  T.finish(continued,true);assert.equal(continued.ending,0)
 }else{
  assert(!River.bankState(continued).returned)
  if(j===3)assert(River.askAugust(continued))
  T.finish(continued);assert.equal(continued.ending,1)
 }
}
{
 const s=T.firstTerm()
 T.independent(s);s.plan='solver'
 assert(T.available(s).includes('lecture'))
 T.fast(s);assert.equal(T.eventAt(s),'mid')
 T.exam(s,T.tests[0].map(q=>q[2]))
 T.fast(s);assert.equal(T.eventAt(s),'unlock')
 T.arrange(s,'laterPlan');T.fast(s);assert.equal(T.eventAt(s),'final')
 T.exam(s,T.tests[1].map(q=>q[2]))
 T.fast(s);T.arrange(s,'results');T.fast(s)
 assert.equal(s.d,121);assert.equal(s.messages.length,0)
 assert(!River.benchMessage(s))
 T.finish(s);assert.equal(s.ending,2)
 const fresh=T.firstTerm();T.independent(fresh);T.fast(fresh,15)
 T.pinNotice(fresh);assert(T.reachOut(fresh));assert(!fresh.independent)
 T.fast(fresh);assert.equal(T.eventAt(fresh),'wed')
}
console.log('11 activities OK — 1536 generated question checks, 30 bicycle commutes, 6 gym activities, 3 rain outcomes, 5 summer replies, optional solo term')
