import assert from 'node:assert/strict'
import {startWeek,passTime} from '../src/electiveWeek.js'
import {appointments,bond,cast,initPeople,peopleAction,peopleTick,peopleView,portrait,socialReport,tell,ties,unread,whereIs} from '../src/electivePeople.js'

function session() {
  const s = startWeek({origin:0,major:1,nature:2,fund:1})
  initPeople(s)
  const advance = (d,time) => {
    const before = [s.d,s.time]
    s.d = d
    s.time = time
    s.rain = [0,3,6].includes(d)
    peopleTick(s,ctx,...before)
  }
  const ctx = {
    ui:{},save(){},go(page){assert(['people','wed'].includes(page));this.page=page},tip(message){this.tipText = message},
    done(title,body,minutes,effects,place) {
      this.last = {title,body,minutes,effects,place}
      const d=s.d,t=s.time
      passTime(s,minutes,effects)
      peopleTick(s,ctx,d,t)
    },
    visit(place){this.visited = place;return true},
    btn(key,html,css){assert(key.startsWith('people:'));return '<button class="'+css+'" data-e="'+key+'">'+html+'</button>'}
  }
  const view = () => peopleView(s,ctx)
  const act = code => {
    assert(peopleAction(s,code,ctx),'Unexpected action '+code)
    return view()
  }
  return {s,ctx,advance,view,act}
}

{
  const {s,ctx,view,act,advance} = session()
  assert.equal(whereIs(s,'mio'),'lock')
  assert.equal(whereIs(s,'riku'),'court')
  assert.equal(unread(s),0)
  for (const id in cast) {
    assert.match(portrait(id),/^<svg/)
    assert(!portrait(id).includes('undefined'))
    assert(view().includes(cast[id].name))
    assert(act('meet:'+id).includes(cast[id].goal))
    assert(act('chat:'+id).includes('el-people-message'))
    act('intro:'+id)
    assert.equal(s.people.cards[id].known,true)
    assert(act('risk:'+id).includes(cast[id].reject))
    assert(!act('date:'+id+':2').includes(':2:735'))
    act('list')
  }
  s.step = 6
  bond(s,'riku','basket',3)
  assert(act('meet:riku').includes('抬不动'))
  act('greet:riku')
  assert.equal(ctx.last.minutes,5)
  const strength = ties(s,'riku')
  act('greet:riku')
  assert.equal(ties(s,'riku'),strength)
  tell(s,'mio','<img onerror="text">')
  assert.equal(unread(s),1)
  assert(act('chat:mio').includes('&lt;img onerror=&quot;text&quot;&gt;'))
  assert.equal(unread(s),0)
  globalThis.document = { getElementById:() => ({value:'下雨了，你在哪？<img>'}) }
  const input = act('send:mio')
  delete globalThis.document
  assert(input.includes('&lt;img&gt;'))
  assert(input.includes('连廊'))
  assert(!input.includes('onerror="text"'))
  advance(2,720)
  assert.equal(whereIs(s,'mio'),'hall')
  assert(act('chat:aoi').includes('people:wednesday:aoi'))
  act('wednesday:aoi')
  assert.equal(ctx.page,'wed')
  s.flags.wed='practice'
  assert(!act('chat:riku').includes('people:wednesday:riku'))
  assert.equal(whereIs(s,'aoi'),'cafe')
  assert.equal(whereIs(s,'riku'),'court')
  assert.equal(whereIs({...s,time:1120},'aoi'),'home')
  assert.equal(whereIs({...s,d:6},'kiryu'),'home')
  assert.equal(whereIs({...s,d:7,time:450},'aoi'),'cafe')
  assert(act('stories').includes('球筐'))
}

{
  const {s,ctx,act,advance} = session()
  s.step=6
  act('book:aoi:2:735')
  assert.equal(appointments(s,2).length,0)
  assert(act('book:aoi:1:1110').includes('赶车'))
  assert.equal(appointments(s,1).length,0)
  act('book:mio:1:945')
  act('book:aoi:1:735')
  act('book:kiryu:1:945')
  assert.match(ctx.tipText,/白石澪/)
  assert.deepEqual(appointments(s,1).map(a => a.at),[735,945])
  const meeting = appointments(s,1)[0]
  assert.equal(meeting.end,765)
  advance(1,715)
  act('wait:1')
  assert.equal(s.time,715)
  assert(act(meeting.code).includes('等候'))
  assert(act('wait:2').includes('people:join:2:0'))
  assert.equal(s.time,735)
  assert.equal(whereIs(s,'aoi'),'cafe')
  const before = ties(s,'aoi')
  act('join:2:0')
  assert(ties(s,'aoi')>before)
  assert.equal(ctx.last.place,'cafe')
  assert.equal(s.time,765)
  act('join:2:1')
  assert.equal(s.time,765)
  assert.equal(appointments(s).length,1)
  assert(act('stories').includes('微波炉'))
  act('cancel:1')
  advance(1,1000)
  assert(!s.people.cards.mio.miss)
  assert(act('stories').includes('赴约前'))
}

{
  const {s,act,advance} = session()
  s.step = 6
  act('book:riku:1:945')
  advance(1,931)
  assert.equal(unread(s),1)
  assert(act('chat:riku').includes('打好气'))
  advance(1,955)
  assert.equal(appointments(s).length,1)
  advance(1,956)
  assert(!appointments(s).length)
  assert(s.people.cards.riku.miss)
  assert(act('book:riku:2:945').includes('上次没能赴约'))
  assert.equal(appointments(s,2).length,0)
  act('repair:riku')
  assert(!s.people.cards.riku.miss)
  assert.equal(s.time,976)
  act('book:riku:2:945')
  assert.equal(appointments(s,2).length,1)
  advance(3,450)
  assert(s.people.cards.riku.miss)
  assert(act('stories').includes('还球'))
}

{
  const {s,advance,act} = session()
  s.step = 6
  for (const id in cast) bond(s,id,'intro',10)
  advance(2,1010)
  assert.equal(unread(s),2)
  assert.equal(appointments(s,3).length,0)
  assert(act('stories').includes('等你答复'))
  act('accept:1')
  assert.equal(appointments(s,3)[0].id,'mio')
  assert.equal(s.people.plans[1].status,'declined')
  advance(3,945)
  assert.equal(whereIs(s,'mio'),'corridor')
  act('join:1:1')
  advance(4,990)
  assert(s.people.cards.riku.messages.some(m => m.text === cast.riku.alone))
  for (const id of ['riku','kiryu','aoi']) {
    assert(s.people.cards[id].messages.some(m => m.text === cast[id].alone))
    assert(!s.people.cards[id].miss)
  }
  assert.equal(socialReport(s).friends,1)
  assert.deepEqual(s.people,JSON.parse(JSON.stringify(s)).people)
  const restored = JSON.stringify(s.people)
  initPeople(s)
  assert.equal(restored,JSON.stringify(s.people))
}

{
  const {s,advance} = session()
  s.step=6
  for (const id in cast) bond(s,id,'intro',2)
  advance(7,450)
  assert.equal(s.people.plans.filter(a => a.status === 'expired').length,4)
  assert.equal(unread(s),8)
  for (const id in cast) assert(!s.people.cards[id].miss)
}

console.log('Passed · 4 portraits, daily schedules, chat, diary, conflicts, reminders, absence, repair and week rollover')
