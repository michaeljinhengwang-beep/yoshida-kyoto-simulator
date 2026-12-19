import assert from 'node:assert/strict'
import {invite,attend,cancelMeet,repair,ping,job,lifeReason,suggest} from '../src/yearSocial.js'
import {startWeek} from '../src/electiveWeek.js'
import {cue,keys,trackIds,intro,report} from '../src/yearScript.js'
import {makeYear,validYear,advanceYear,resolve,remember,helperPool,canAssign,safePublicCut} from '../src/yearRecord.js'
import {prepareLab,changeLab,labResult,labView,recipe} from '../src/yearLabs.js'

export function seed(scope='area'){
 const week=startWeek({origin:1,major:0,fund:1,look:0,nature:0})
 week.scope=scope
 return makeYear(week)
}
export function beat(s,track='film',variation=0,desired={}){
 const y=s.year,q=cue(s),edit=(...commands)=>commands.forEach(c=>changeLab(s,c))
 const alt=variation%2===1
 if(q.lab){
  const x=prepareLab(s)
  switch(q.lab){
  case 'summer':return [desired.trip||['film','sport','wedding','shop'][y.trips.length]]
  case 'direction':return [q.id==='deadline'?track:'research']
  case 'bench':Object.assign(x,{done:true,reps:3});break
  case 'cycle':Object.assign(x,{finished:true,time:18.3,distance:30});break
  case 'map':edit('when:1','reader:1');break
  case 'quiz':edit('ans:0:'+(alt?2:1),'ans:1:'+(alt?0:2));break
  case 'exam':edit('ans:0:'+(alt?1:0),'ans:1:'+(alt?0:1));break
  case 'teach':edit('idea:1');break
  case 'survey':edit('sample:0','record','sample:1','record','sample:2','record','record','claim:'+(alt?'always':'sometimes'));break
  case 'budget':edit('slip:court','slip:print');if(y.facts.sponsor)edit('slip:screen');break
  case 'helpers':edit('give:research:arai','give:film:zhou','give:shop:saki','give:sport:riku');break
  case 'wedding':edit('seat:4','seat:0','seat:1','seat:3','seat:4','seat:2','host','fix:card');break
  case 'sound':if(!x.parts.length)edit('sound:3','sound:2','sound:0');break
  case 'kitchen':edit('menu:0','amount:1','staff:1','open','strategy:rush');break
  case 'ball':edit('format:rotation','pass:1','shoot','next','pick','pass:2','shoot','next','pick','shoot','next','swap','pass:2','shoot');break
  case 'audience':return ['leave']
  default:break
  }
  const result=labResult(s)
  assert.ok(result,q.id+' / '+q.lab+' must be submittable')
  assert(!labView(s).includes('undefined'))
  return ['submit',result]
 }
 const sc=intro(s)
 const available=sc.choices.filter(a=>!a[2])
 const requested=desired[q.id]||({visit:'walk',spring:'walk',headphones:alt?'apart':'love',interview:alt?'split':'cut'})[q.id]
 const k=requested||available[variation%available.length][0]
 return [k,{walked:true}]
}
export function story(track,variation,desired={},until='ending'){
 let s=seed(['public','group','area'][variation%3])
 const history=[]
 for(let i=0;i<60;i++){
  const y=s.year
  assert(validYear(s))
  if(y.at===until)return s
  assert.notEqual(y.at,'ending')
  history.push(y.at)
  const args=beat(s,track,variation,desired)
  assert(resolve(s,...args),y.at+' '+JSON.stringify(args))
  assert.ok(validYear(s),'pending save '+y.at)
  assert.equal(resolve(s,...args),false,'double payment / entry')
  assert(!JSON.stringify(y.pending).includes('undefined'))
  s=JSON.parse(JSON.stringify(s))
  assert(advanceYear(s))
  assert.equal(advanceYear(s),false)
 }
 throw Error(history.join(' '))
}
for(const t of trackIds)for(let i=0;i<9;i++){
 const s=story(t,i)
 assert.equal(s.year.track,t)
 assert.equal(s.year.trips.length,4)
 assert.equal(s.year.facts.relation,i%2?'apart':'love')
 assert.equal(s.year.broadcast.interview,false)
 assert.equal(s.year.broadcast.address,false)
 assert.equal(s.year.broadcast.seatPhoto,false)
 assert(!JSON.stringify(report(s)).includes('undefined'))
}
for(const trip of ['cycling','hometown','research','end']){
 const s=story('film',0,{trip,visit:'leave',spring:'send'})
 assert.equal(s.year.trips.length,trip==='end'?0:4)
 assert(!s.year.mem.mio.includes('river'))
}
const novice=seed()
for(const id of trackIds)assert(!helperPool(novice.year,id).some(a=>a[2]))
remember(novice.year,'chiharu','key')
assert(!canAssign(novice.year,'film','chiharu',{sport:'chiharu'}))
assert(canAssign(novice.year,'film','chiharu',{}))
const step=(s,choices={})=>{
 const q=cue(s)
 assert(resolve(s,...beat(s,'research',0,choices)),q.id)
 assert(validYear(s))
 assert(advanceYear(s))
}
for(const bad of [null,[],{},{year:{}},{year:{at:'bell',version:1}}])assert(!validYear(bad))
{
 const s=seed()
 const before=s.energy
 assert(invite(s,'riku'));assert(!invite(s,'aoi'))
 assert(!attend(s))
 step(s)
 assert(s.year.promise.due===s.year.serial)
 step(s)
 assert(suggest(s,'riku').missed)
 const initial=s.energy
 repair(s,'riku')
 assert(!suggest(s,'riku').missed&&s.energy===initial-12)
 assert(invite(s,'riku'))
 cancelMeet(s)
 assert(!s.year.promise)
 step(s)
 assert(!suggest(s,'riku').missed)
 assert(invite(s,'mio'));step(s)
 assert(attend(s));assert(!attend(s))
 assert.equal(s.year.mem.mio.filter(k=>k==='outing').length,1)
 assert(!ping(s,'mio',' '))
 for(let i=0;i<35;i++)assert(ping(s,'mio','亲爱的朋友，今天有空吗？'))
 assert(s.year.chats.mio.length<=58)
 assert.ok(!lifeReason(s,'tree'));job(s,'tree')
 assert.ok(lifeReason(s,'tree'));job(s,'library')
 assert.ok(lifeReason(s,'cafe'));assert.ok(s.energy>0&&before>0)
 assert(validYear(JSON.parse(JSON.stringify(s))))
}
{
 const source=seed('public')
 delete source.year
 source.player.look=1;source.flags.helpRiku=true
 source.people.cards.mio.affinity=19
 source.photo='data:image/jpeg;base64,abc'
 const old=JSON.stringify(source)
 const s=makeYear(source,true)
 assert(s.year.mem.riku.includes('basket')&&s.year.mem.mio.includes('close'))
 assert(s.year.carry&&s.scope==='public'&&s.player.look===1)
 assert.equal(s.photo,source.photo)
 step(s)
 assert.equal(JSON.stringify(source),old)
 for(const k of ['mem','mistakes','life','cards','issued','chats','week','helpers','journal']){
  assert(!validYear({...s,year:{...s.year,[k]:null}}))
 }
}
console.log('40 year paths, including all projects, consent, invitations, no-shows, recovery, carry-over and save round trips OK')
