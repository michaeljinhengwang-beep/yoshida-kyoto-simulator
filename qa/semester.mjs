import {strict as assert} from 'node:assert'
import * as T from '../src/term.js'
function term({plan='balance',night='find',attendance=99,face=true,after='coach',correct=2,custom,skip=false,accept=true,score=.77,check=true}={}){
 let s=T.firstTerm()
 T.pinNotice(s);assert.equal(T.eventAt(s),'contact');assert(T.reachOut(s))
 s.plan=plan
 if(custom)s.custom=custom
 let count=0
 const events=[]
 while(s.d<121){
  if(count++>150)throw Error('Loop at '+s.d+' '+s.p)
  const e=T.eventAt(s)
  if(!e){assert(T.fast(s)>0);continue}
  events.push(e)
  let id
  switch(e){
   case 'wed':case 'five':
     if(s.runs<attendance&&(!skip||s.d%3))T.runWith(s,score)
     else T.turnDown(s,false)
     break
   case 'after':T.arrange(s,s.pledge&&after==='coach'?'teach':s.d>=25?after:'coach');break
   case 'rain':T.revealRain(s);T.arrange(s,accept?'rainYes':'rainNo');break
   case 'invite':T.arrange(s,s.invite.id);break
   case 'cancelled':T.arrange(s,'check');break
   case 'night':T.arrange(s,night);break
   case 'pledge':T.arrange(s,after==='coach'||after==='team'?'promise':'alone');break
   case 'mid':case 'final':T.exam(s,T.tests[+(e==='final')].map((t,i)=>i<correct?t[2]:(t[2]+1)%3));break
   case 'unlock':T.arrange(s,'laterPlan');break
   case 'evening':T.arrange(s,face?'stroll':'mock');break
   case 'marks':T.arrange(s,'results');break
   default:throw Error('unknown '+e)
  }
  assert.notEqual(T.eventAt(s),e)
  s=JSON.parse(JSON.stringify(s))
 }
 assert.equal(T.nextEvent(s),null);assert(!s.invite);assert(!s.unread||s.messages.length)
 assert.equal(T.dayInfo(s.d).date,'8月5日')
 assert.equal(T.eventAt(s,s.d,1),'')
 if(face)for(let i=0;i<4;i++)T.finalChat(s,i)
 else T.finish(s)
 assert(s.finished);assert.equal(s.log.filter(a=>a.what==='run').length,s.runs)
 if(check)console.log(plan,'→',T.finales[s.ending],s.mid,s.final,s.rinScore,s.know,s.solve,s.fit,s.rKm,s.ran5,s.runs,s.trust,s.heart,s.dates)
 return s
}
const routes=[{},{face:false},{plan:'solver',attendance:0,night:'stay',correct:3},{plan:'together',after:'dinner'},{plan:'runner',attendance:3,night:'distant'}]
const got=routes.map(r=>term(r).ending)
term({plan:'tutor'});term({plan:'own',custom:['lecture','practice','gym','late']})
term({plan:'balance',skip:true,score:.2})
assert.deepEqual(got,[0,1,2,3,4])
const s=T.firstTerm()
assert(!T.chat(s,'你好'));T.pinNotice(s);T.reachOut(s)
T.chat(s,'今天天气不错。',100)
assert(!T.receive(s,130));assert(T.receive(s,2000));assert(!T.receive(s,2500))
assert(!T.ask(s,'film'));T.fast(s);T.runWith(s)
assert(s.met);assert.equal(T.eventAt(s),'after');T.arrange(s,'coach')
s.d=28;s.p=0
assert.equal(T.ask(s,'film'),true);assert.equal(T.ask(s,'walk'),false)
T.fast(s);assert.equal(T.eventAt(s),'invite');const movie=T.arrange(s,'film');assert.equal(movie.place,'screen');assert.equal(movie.projection,true)
assert.equal(s.invite,null)
console.log('Term progression, five endings, dates and replies OK')
