import { cast, memories, recalls } from './electivePeopleData.js'
import { portrait } from './electivePeoplePortraits.js'
export { cast, portrait }

const ids = Object.keys(cast)
const placeName = { gate:'校门', tree:'大樟树', lock:'玻璃后门', corridor:'连廊', hall:'研讨教室', room:'研讨教室', court:'球场', gym:'球馆', cafe:'食堂', office:'办公室', home:'校外' }
const stamp = (d,t) => d * 1440 + t
const now = s => stamp(s.d,s.time)
const clock = t => String(Math.floor(t / 60)).padStart(2,'0') + ':' + String(Math.floor(t % 60)).padStart(2,'0')
const date = d => '4月' + (6 + d) + '日 周' + '一二三四五六日'[d % 7]
const timeLabel = a => date(a.d) + ' ' + clock(a.at)
const actor = (s,id) => s.people.cards[id]
const track = (s,id,text,d = s.d,t = s.time) => s.people.notes.push({id,text,d,t})
const active = a => a.status === 'open'
const proposal = a => a.status === 'offered'
const pending = a => active(a) || proposal(a)
const next = (s,id) => s.people.plans.find(a => a.id === id && pending(a))
const late = (s,a) => now(s) > stamp(a.d,a.at) + 10
const slots = [675,735,945,1110] // 11:15, 12:15, 15:45, 18:30
const duration = 30
const invitations = {mio:[1,1000,3,945],riku:[2,985,3,945],aoi:[3,905,4,735],kiryu:[3,1020,4,945]}

export function initPeople(s) {
  s.people ??= {
    cards:Object.fromEntries(ids.map(id => [id,{
      known:false, affinity:0, facts:{}, unread:0, messages:[], lastSeen:-1, spoken:-1, topic:0
    }])),
    notes:[], plans:[]
  }
  return s.people
}

export function ties(s,id) { return s.people?.cards[id]?.affinity ?? 0 }
export function unread(s) { return Object.values(s.people?.cards ?? {}).reduce((n,p) => n+p.unread,0) }
export function socialReport(s) {
  const friends = ids.filter(id => id !== 'kiryu' && ties(s,id) >= 12 && !actor(s,id).miss).length
  return { friends, love: ties(s,'mio') >= 16 && !actor(s,'mio').miss ? '澪给你留了一只耳机' : '刚刚认识' }
}

export function bond(s,id,key,delta = 1) {
  if (!ids.includes(id)) return 0
  const p = initPeople(s).cards[id]
  p.known = true
  p.affinity = Math.max(0,Math.min(100,p.affinity + delta))
  if (key && !(key in p.facts)) {
    p.facts[key] = s.d
    if (memories[key]) track(s,id,memories[key])
  }
  return p.affinity
}

function write(s,id,text,mine = false,d = s.d,t = s.time) {
  const p = initPeople(s).cards[id]
  p.messages.push({mine,text:String(text),d,t})
  if (p.messages.length > 80) p.messages.shift()
  if (!mine) p.unread++
}

export function tell(s,id,text) {
  if (ids.includes(id)) write(s,id,text)
}

function introduce(s,id) {
  const p = actor(s,id)
  if (!p.known) {
    bond(s,id,'intro',1)
    track(s,id,'互相介绍了自己。')
    tell(s,id,cast[id].hello)
  }
}

export function appointments(s,d = s.d) {
  return (s.people?.plans ?? []).filter(a => a.d === d && active(a)).sort((a,b) => a.at-b.at)
    .map(a => ({at:a.at,end:a.at + duration,id:a.id,label:cast[a.id].name + ' · ' + cast[a.id].prompt,
      place:cast[a.id].place,code:'people:attend:' + a.uid}))
}

function busy(d,t) {
  return d === 0 && t < 900 || d === 2 && t >= 720 && t < 780 || (d === 1 || d === 3) && (t >= 540 && t < 630 || t >= 810 && t < 900)
}

// Each time block ends at the minute indicated. A settled plan overrides the routine.
const routines = new Map()
function routine(s,id) {
  const key = s.d * 2 + (s.rain ? 1 : 0)
  if (!routines.has(key)) routines.set(key,Object.fromEntries(ids.map(who => [who,makeRoutine(s,who)])))
  return routines.get(key)[id]
}

function makeRoutine(s,id) {
  const weekend = s.d === 5 || s.d === 6
  const outside = s.rain ? 'corridor' : 'tree'
  const court = s.rain ? 'gym' : 'court'
  const classRoom = s.d === 1 || s.d === 3 ? 'hall' : outside
  if (weekend) {
    if (s.d === 5 && id === 'mio') return [[610,'home'],[720,outside],[840,'hall']]
    if (id === 'riku') return [[570,'home'],[745,court],[840,'gym']]
    return []
  }
  const lunch = s.d === 2
  return ({
    mio:[[505,'home'],[540,s.rain?'corridor':'gate'],[660,classRoom],[720,outside],[795,lunch?'hall':'cafe'],[920,'hall'],[1080,outside],[1140,'hall']],
    riku:[[500,'home'],[540,court],[640,classRoom],[720,'gym'],[790,lunch?'court':'cafe'],[905,'hall'],[1020,court],[1050,'gym']],
    kiryu:[[530,'home'],[650,'hall'],[720,'office'],[790,'cafe'],[910,'hall'],[1080,'office']],
    aoi:[[515,'home'],[540,s.rain?'corridor':'gate'],[670,'hall'],[720,outside],[795,'cafe'],[910,'hall'],[990,s.rain?'hall':'cafe'],[1040,'gate']]
  })[id] ?? []
}

export function whereIs(s,id) {
  if (!ids.includes(id)) return 'home'
  if (s.d === 7 && id === 'aoi') return 'cafe'
  if (s.d === 0) {
    if (s.step < 2 && id === 'mio') return 'lock'
    if (s.step < 2 && id === 'riku') return 'court'
    if (s.step === 2 && (id === 'mio' || id === 'kiryu')) return 'hall'
    if ((s.step === 3 || s.step === 5) && id === 'mio') return 'lock'
  }
  if (s.people?.plans.some(a => a.id === id && a.d === s.d && (active(a) || a.status === 'met') && s.time >= a.at - 5 && s.time < a.at + duration)) return cast[id].place
  // If the invitation was declined the others use a different recording spot, court or lunch table.
  const alternative = s.people?.plans.find(a => a.id === id && a.d === s.d &&
    ['declined','cancelled','expired'].includes(a.status) && s.time >= a.at && s.time < a.at + duration)
  if (alternative) return {mio:'hall',riku:'gym',aoi:'cafe',kiryu:'office'}[id]
  return routine(s,id).find(([until]) => s.time < until)?.[1] ?? 'home'
}

function reason(s,id,d,t) {
  if (d < 0 || d > 6 || !Number.isInteger(d) || !slots.includes(t) || stamp(d,t) < now(s) || busy(d,t)) return '这个时间不合适，换个时段吧。'
  if (id === 'aoi' && t >= 1080) return cast.aoi.reject
  if (id === 'riku' && t >= 1020) return '那时我在洗碗，晚班不能翘。下午三点多来球场就行。'
  if (id === 'kiryu' && ![675,945].includes(t)) return '请在答疑时段来。工作日 11:15 或 15:45，我在办公室。'
  if (whereIs({...s,d,time:t,step:6},id) === 'home') return ({
    aoi:'周末我不进城，工作日的午休就很好。',mio:'那会儿我不在学校。周六午后得把声音剪出来，周日要交。',riku:'周末下午排了班，上午能一起练。',kiryu:'周末不开放办公室。请在工作日来。'
  })[id]
  if (id === 'aoi' && t !== 735) return '我把小键盘借到了一点钟，课间来不及。十二点一刻行吗？'
  if (id === 'mio' && t === 735) return '午休时走廊里全是闲聊声，不方便录。我们等人少一点吧。'
  return ''
}

function plan(s,id,d,at,status) {
  const a = {uid:s.people.plans.length + 1,id,d,at,status}
  s.people.plans.push(a)
  return a
}

export function peopleTick(s,ctx,oldDay,oldMinutes) {
  initPeople(s)
  const before = stamp(oldDay,oldMinutes), after = now(s)
  if (after <= before) return
  const due = []
  const queue = (d,t,fn) => {
    const at = stamp(d,t)
    if (at > before && at <= after) due.push({at,fn})
  }
  for (const id of ids) {
    const [d,t,day,at] = invitations[id], p = actor(s,id)
    queue(d,t,() => {
      if (!p.known || p.miss || next(s,id) || appointments(s,day).some(a => a.at === at) || p.lastOuting === d) return
      plan(s,id,day,at,'offered')
      write(s,id,cast[id].invite,false,d,t)
    })
    // An NPC carries on with the original plan even when the invitation went unanswered.
    queue(day,at+duration,() => {
      const a = s.people.plans.find(v => v.id === id && v.d === day && v.at === at)
      if (!a || a.status === 'met' || a.status === 'missed' || active(a)) return
      if (proposal(a)) a.status = 'expired'
      p.solo = true
      p.lastWords = cast[id].alone
      p.heard = false
      write(s,id,cast[id].alone,false,day,at+duration)
    })
  }
  for (const a of s.people.plans.filter(pending)) {
    const {d,at,id} = a, c = cast[id]
    queue(d,at-15,() => {
      if (active(a)) write(s,id,'一会儿在' + placeName[c.place] + '见。' + (id === 'riku' ? '我把球打好气了。' : ''),false,d,at-15)
    })
    queue(d,at+11,() => {
      if (proposal(a)) a.status = 'expired'
      if (!active(a)) return
      a.status = 'missed'
      const p = actor(s,id)
      p.miss = a.uid
      bond(s,id,'missed'+a.uid,-4)
      track(s,id,'约好去' + placeName[c.place] + '，你却没有出现。',d,at+11)
      write(s,id,c.absent,false,d,at+11)
    })
  }
  due.sort((a,b) => a.at-b.at).forEach(event => event.fn())
}

function recall(p) {
  const key = Object.keys(p.facts).reverse().find(k => recalls[k] && !('recalled-'+k in p.facts))
  return key || ''
}

function reply(s,id,line) {
  const c = cast[id], p = actor(s,id)
  if (p.miss) return '先把上次没能赴约的事说清楚吧。'
  if (({
    mio:/公开|上传|直接发|发到网/,riku:/义务|免费|白干/,kiryu:/没测|编数据|随便写|最快/,aoi:/晚上|夜里|晚饭|夜宵/
  })[id].test(line)) return c.reject
  if (/谢谢|谢啦|辛苦/.test(line)) return {mio:'那下次换你戴耳机，我拿包。',riku:'下回给我传个漂亮球就行。',aoi:'那就请我听首你喜欢的歌吧。',kiryu:'不客气。收好你的笔记。'}[id]
  if (/再见|回头见|拜拜|晚安/.test(line)) return id === 'kiryu' ? '下节课见。' : '回头见。' + (id === 'aoi' ? '我的车也快到了。' : '')
  const a = next(s,id)
  if (/时间|有空|去哪|一起|约|在哪|几点/.test(line)) {
    if (a) return timeLabel(a) + '，' + placeName[c.place] + '。' + (proposal(a) ? '你能来吗？' : '到时见。')
    return (whereIs(s,id) === 'home' ? '我现在不在学校。' : '我这会儿在' + placeName[whereIs(s,id)] + '。') +
      {mio:'录音的话，避开午休吧。',riku:'晚班之前都行。',aoi:'最好约在工作日午休。',kiryu:'工作日 11:15 和 15:45 可答疑。'}[id]
  }
  const key = recall(p)
  if (key) {
    p.facts['recalled-'+key] = s.d
    return recalls[key]
  }
  if (/你好|在吗|早上好/.test(line)) return c.hello
  if (/雨|下雪|天气/.test(line)) return {mio:'伞下面听到的雨点，和屋檐下一点都不一样。',riku:'下雨就去球馆。地板一湿，球鞋准打滑。',aoi:'雨天我会提早去赶车。',kiryu:'观察笔记上别忘了记天气。'}[id]
  if (p.lastWords && !p.heard) {
    p.heard = true
    return p.lastWords
  }
  return [c.reply,c.answer,{mio:'你的话让我想起了另一段录音。下次见面拿给你听。',riku:'好家伙，差点坐过站了。明天见面再聊？',aoi:'我得去换乘啦。留到午饭再聊吧。',kiryu:'下次请带着观察记录来办公室。'}[id]][p.topic++ % 3]
}

function conflict(s,d,at) {
  return appointments(s,d).find(a => a.at < at+duration && a.end > at)
}

function confirmPlan(s,a) {
  a.status = 'open'
  const {id} = a
  for (const other of s.people.plans) if (proposal(other) && other.d === a.d && other.at === a.at) {
    other.status = 'declined'
    write(s,other.id,'这个时间已经有约了，下次再一起吧。',true)
    tell(s,other.id,cast[other.id].cancel)
  }
  tell(s,id,timeLabel(a) + '，' + placeName[cast[id].place] + '见。' + (id === 'aoi' ? '我来带小键盘。' : ''))
}

export function peopleAction(s,code,ctx) {
  initPeople(s)
  const [op,who,value,n] = code.replace(/^people:/,'').split(':')
  const target = s.people.plans.find(a => a.uid === Number(who))
  const id = target?.id || who
  const p = actor(s,id), c = cast[id]
  const show = (page,opts={}) => {
    ctx.ui.people = {page,id,...opts}
    if (page === 'chat') p.unread = 0
    ctx.save()
    ctx.go('people')
    return true
  }
  const settle = (...args) => {
    ctx.ui.people = {page:'chat',id}
    ctx.done(...args)
    return true
  }
  const note = text => { ctx.tip(text); return true }
  if (op === 'list' || op === 'stories') return show(op)
  if (!ids.includes(id)) return false
  if (op === 'chat') return show('chat')
  if (op === 'wednesday') {
    if (s.step >= 6 && s.d === 2 && s.time < 780 && !s.flags.wed) ctx.go('wed')
    else ctx.tip('周三午休才能赴约。')
    return true
  }
  if (op === 'meet') return show('meet')
  if (op === 'date') return show('date',{day:Math.min(6,Math.max(s.d,Number(value) || 0))})
  if (op === 'route') {
    const loc = target ? c.place : whereIs(s,id)
    if (loc === 'home') return note(c.name + '现在不在学校。')
    if (ctx.visit(loc) !== false) ctx.close?.()
    else ctx.tip('这个地方暂时不能直接抵达。')
    return true
  }
  if (op === 'greet') {
    const loc = whereIs(s,id)
    if (loc === 'home') return note(c.name + '已经离校，给对方发一条消息吧。')
    if (p.lastSeen === s.d) return show('chat')
    const k = recall(p), words = k ? recalls[k] : p.lastWords || c.greet
    introduce(s,id)
    if (k) p.facts['recalled-'+k] = s.d
    p.lastSeen = s.d
    bond(s,id,'saw'+s.d,2)
    return settle(c.name + ' · ' + placeName[loc],words,5,{talk:1},loc)
  }
  if (op === 'repair') {
    if (!p.miss) return show('chat')
    if (s.time + 20 >= 1440) return note('明天留出二十分钟来补上吧。')
    const loc = whereIs(s,id)
    if (loc === 'home') return note('对方已离校，等下次在校园见面时再补上。')
    const uid = p.miss
    write(s,id,'上回没能赴约，也没提前说。对不起。',true)
    p.miss = null
    bond(s,id,'repair'+uid,2)
    track(s,id,'补上了上次的失约。' + c.amend + '。')
    tell(s,id,c.fixed)
    return settle(c.amend,c.fixed,20,{discipline:1,energy:-2},loc)
  }
  if (op === 'send' || op === 'quick' || op === 'intro' || op === 'risk') {
    const line = (op === 'send' ? globalThis.document?.getElementById('el-people-message')?.value?.trim().slice(0,100) :
      op === 'risk' ? c.taboo : op === 'intro' ? '你好，我也选了这门研讨课。' : value === 'second' ? c.topic : c.ask)
    if (!line) return note('先写几句话吧。')
    write(s,id,line,true)
    if (!p.known) introduce(s,id)
    if (op !== 'intro') {
      const answer = op === 'quick' && !p.miss ? (value === 'second' ? c.answer : c.reply) : reply(s,id,line)
      tell(s,id,answer)
      if (answer === c.reject && !('refused' in p.facts)) {
        bond(s,id,'refused',0)
        track(s,id,c.reject)
      }
      if (op === 'quick') p.facts[value === 'second' ? 'asked2' : 'asked1'] = s.d
    }
    if (p.spoken !== s.d && !p.miss && p.messages.at(-1).text !== c.reject) {
      bond(s,id,'text'+s.d,1)
      p.spoken = s.d
    }
    return show('chat')
  }
  if (op === 'book') {
    if (p.miss || next(s,id)) return show('chat')
    const d = Number(value), t = Number(n)
    if (d < s.d || d > 6 || !Number.isInteger(d) || !slots.includes(t) || stamp(d,t) < now(s) || busy(d,t)) return note('请重新挑个空档。')
    const clash = conflict(s,d,t)
    if (clash) return note('这个时间已经约了' + cast[clash.id].name + '。')
    if (p.lastOuting === d || s.people.plans.some(a => a.id === id && a.d === d && a.status === 'met')) return note('当天已经见过面了，换一天吧。')
    introduce(s,id)
    write(s,id,date(d) + ' ' + clock(t) + ' 有空吗？一起去' + placeName[c.place] + '吧。',true)
    const no = reason(s,id,d,t)
    if (no) {
      tell(s,id,no)
      p.suggestion = d
      if (!('schedule' in p.facts)) {
        bond(s,id,'schedule',0)
        track(s,id,no)
      }
    } else {
      delete p.suggestion
      confirmPlan(s,plan(s,id,d,t,'open'))
    }
    return show('chat')
  }
  if (!target) return false
  if (!pending(target)) return show('chat')
  if (op === 'cancel') {
    if (active(target) && now(s) >= stamp(target.d,target.at)) return note('约定的时间已经到了，去见对方或者稍后当面道歉。')
    const invited = proposal(target)
    write(s,id,invited ? '这次有事。先别等我啦。' : '抱歉，那天有别的事，想提前跟你说一声。',true)
    target.status = invited ? 'declined' : 'cancelled'
    tell(s,id,c.cancel)
    track(s,id,invited ? '婉拒了这次邀请。' : '赴约前就告诉了对方，你这次去不了。')
    return show('chat')
  }
  if (op === 'accept' && proposal(target)) {
    if (late(s,target)) return note('对方已经走了。')
    if (conflict(s,target.d,target.at)) return note('这个时间你已另有约。')
    write(s,id,'好，到时见！',true)
    confirmPlan(s,target)
    return show('chat')
  }
  if (!active(target)) return show('chat')
  if (op === 'attend') return show('attend',{uid:target.uid})
  if (op === 'wait') {
    const mins = stamp(target.d,target.at)-now(s)
    if (target.d !== s.d || mins <= 0) return show('attend',{uid:target.uid})
    if (appointments(s).some(a => a.at < target.at)) return note('你还约了别人，先看看今天的日程。')
    ctx.ui.people = {page:'attend',id,uid:target.uid}
    ctx.done('在' + placeName[c.place] + '等候',c.name + '准时到了。',mins,{},c.place)
    return true
  }
  if (op === 'join') {
    const choice = c.choices[value]
    if (!choice || !['0','1'].includes(value) || target.d !== s.d || target.at > s.time || late(s,target)) return note('还没到见面时间，先确认一下约定。')
    target.status = 'met'
    target.choice = Number(value)
    p.lastOuting = p.lastSeen = s.d
    p.lastWords = choice[2]
    p.heard = false
    bond(s,id,'joined'+target.uid,5)
    track(s,id,choice[0] + '。' + choice[2])
    tell(s,id,choice[2])
    return settle(c.prompt,choice[1],duration,choice[3],c.place)
  }
  return false
}

const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
const empty = text => `<div class="ep-empty">${text}</div>`
const avatar = id => `<span class="ep-face">${portrait(id)}</span>`
const badge = n => n ? `<b class="ep-badge">${n}</b>` : ''

function daily(s,id) {
  let t = 0, prev = ''
  const blocks = []
  for (const [until,place] of routine(s,id)) {
    if (place !== prev && place !== 'home') blocks.push(`<span class="${whereIs(s,id) === place && s.time >= t && s.time < until ? 'here' : ''}"><b>${clock(t)}</b> ${placeName[place]}</span>`)
    else if (place === prev && s.time >= t && s.time < until && blocks.length) blocks[blocks.length-1] = blocks.at(-1).replace('class=""','class="here"')
    prev = place
    t = until
  }
  return blocks.length ? blocks.join('') + `<span><b>${clock(t)}</b> 离校</span>` : '今天不来学校。'
}

function appointmentCard(s,a,b) {
  const c = cast[a.id]
  const isToday = a.d === s.d, arrived = isToday && s.time >= a.at
  return `<section class="ep-plan">
    <div><small>${proposal(a) ? '等你答复' : arrived ? '正在等你' : '已约好'} · ${timeLabel(a)}</small>
    <strong>${c.name} · ${c.prompt}</strong><small>${placeName[c.place]}　约 30 分钟 · 等到 ${clock(a.at+10)}</small></div>
    <div class="ep-actions">${proposal(a) ?
      b('accept:'+a.uid,'答应','primary') + b('cancel:'+a.uid,'婉拒','ghost') :
      b('attend:'+a.uid,arrived ? '赴约' : '看约定','primary') + (arrived ? '' : b('cancel:'+a.uid,'提前请假','ghost'))}
    </div></section>`
}

function roster(s,b) {
  const plans = s.people.plans.filter(pending).sort((a,b) => stamp(a.d,a.at)-stamp(b.d,b.at))
  const close = plans.filter(a => a.d === s.d && active(a))[0]
  const cards = [...ids].sort((a,b) => {
    const last = id => { const p = actor(s,id), m = p.messages.at(-1); return (p.unread ? 1e6 : 0) + (m ? stamp(m.d,m.t) : 0) }
    return last(b)-last(a)
  }).map(id => {
    const p = actor(s,id), c = cast[id], m = p.messages.at(-1), a = next(s,id)
    const loc = whereIs(s,id), label = p.miss ? '上次失约' : a ? (proposal(a) ? '邀请' : '已约') : !p.known ? '同门选修' : ''
    return b('chat:'+id,`${avatar(id)}<span class="ep-lines">
      <span class="ep-baseline"><strong>${c.name}</strong>${label ? '<i>'+label+'</i>' : ''}<small>${m ? (m.d === s.d ? clock(m.t) : date(m.d)) : placeName[loc]}</small></span>
      <span class="ep-baseline"><span class="ep-preview">${m ? (m.mine ? '我　' : '') + escape(m.text) : c.role + '　' + c.goal}</span>${badge(p.unread)}</span>
      </span>`,'ep-contact')
  }).join('')
  return `${close ? appointmentCard(s,close,b) : ''}<div class="ep-list">${cards}</div>
    <div class="ep-muted">新生研讨课师生 · 发消息不占用游戏时间</div>`
}

function diary(s,b) {
  const plans = s.people.plans.filter(pending).sort((a,b) => stamp(a.d,a.at)-stamp(b.d,b.at))
  const notes = [...s.people.notes].sort((a,b) => stamp(b.d,b.t)-stamp(a.d,a.t))
  return `<h4>约定与邀请</h4>${plans.map(a => appointmentCard(s,a,b)).join('') || empty('暂时没有约定。')}
    <h4>一起经历过的事</h4>${notes.map(({id,text,d,t}) => b('chat:'+id,`
    ${avatar(id)}<span><small>${date(d)}　${clock(t)} · ${cast[id].name}</small><span>${escape(text)}</span></span>`,'ep-note')).join('') || empty('见过的人，会记得你们一起做过的事。')}`
}

function chat(s,id,b) {
  const p = actor(s,id), c = cast[id], a = next(s,id)
  const messages = p.messages.map((m,i,all) => {
    const prev = all[i-1]
    return `${!prev || prev.d !== m.d || m.t-prev.t > 20 ? '<small>'+date(m.d)+'　'+clock(m.t)+'</small>' : ''}
      <div class="ep-bubble ${m.mine?'me':''}">${escape(m.text)}</div>`
  }).join('')
  const topic = !('asked1' in p.facts) ? b('quick:'+id,c.ask) : !('asked2' in p.facts) ? b('quick:'+id+':second',c.topic) : ''
  const wednesday = (id === 'riku' || id === 'aoi') && s.step >= 6 && s.d === 2 && s.time < 780 && !s.flags.wed
  return `<div class="ep-log" role="log" aria-label="聊天记录"><div>${messages || empty(c.goal)}</div></div>
    ${a ? appointmentCard(s,a,b) : ''}
    ${p.miss ? repair(s,id,b) : ''}
    <div class="ep-actions ep-quick">${wednesday ? b('wednesday:'+id,'周三午休 · 去看看','primary') : ''}${!p.known ? b('intro:'+id,'打个招呼','primary') : ''}
      ${p.miss ? '' : topic + (!('refused' in p.facts) ? b('risk:'+id,c.taboo) : '')}
    </div>
    <div class="ep-entry"><input id="el-people-message" maxlength="100" autocomplete="off" aria-label="发给${c.name}" placeholder="给${c.name}发消息…" />
      ${b('send:'+id,'发送','primary')}</div>`
}

function repair(s,id,b) {
  const c = cast[id]
  return `<div class="ep-plan"><div><strong>上次没能赴约</strong><small>当面道歉 · 20 分钟</small></div>
    ${whereIs(s,id) === 'home' ? '<small>等对方到校再说</small>' : b('repair:'+id,c.amend,'primary')}</div>`
}

function planner(s,id,b,day) {
  const p = actor(s,id), c = cast[id], a = next(s,id)
  if (p.miss) return repair(s,id,b)
  if (a) return appointmentCard(s,a,b)
  if (s.d >= 7) return empty('第一周已经结束。')
  const days = []
  for (let d = s.d; d < 7; d++) days.push(b('date:'+id+':'+d,`<small>${d === s.d ? '今天' : '周'+'一二三四五六日'[d]}</small><strong>${d+6}</strong>`,d === day ? 'selected' : ''))
  const already = s.people.plans.some(a => a.d === day && a.id === id && a.status === 'met')
  const times = slots.filter(t => stamp(day,t) >= now(s) && !busy(day,t))
  const alternatives = times.map(t => {
    const clash = conflict(s,day,t)
    const no = reason(s,id,day,t)
    const line = `<strong>${clock(t)}</strong><small>${clash ? '已约' + cast[clash.id].name : no ? '问问看' : '有空'}</small>`
    return clash ? `<div class="ep-busy">${line}</div>` : b('book:'+id+':'+day+':'+t,line,no ? 'ep-uncertain' : 'light')
  }).join('')
  return `<h4>${c.prompt} · ${placeName[c.place]} · 30 分钟</h4>
    <div class="ep-days">${days.join('')}</div>
    <div class="ep-slots">${already ? empty('这天已经见过面了，挑个别的日子吧。') : alternatives || empty('今天的时段已过。')}</div>
    <div class="ep-muted">选择时间就会发出邀请。已约好的事，记得提前请假。</div>
    ${day === 0 ? '<div class="ep-muted">开学日的前半天留给研讨课和新生地图。</div>' : ''}
    ${day === 2 ? '<div class="ep-muted">周三午休留给共进午餐或约练。</div>' : ''}`
}

function attendance(s,id,b,a) {
  if (!a || !active(a)) return empty('这次约定已经结束。')
  const c = cast[id], t = stamp(a.d,a.at) - now(s)
  return `<h4>${c.prompt} · ${placeName[c.place]}</h4>
    <div class="ep-intro">${timeLabel(a)}　约 30 分钟 · 等到 ${clock(a.at+10)}</div>
    <div class="ep-actions">${t > 0 ? (a.d === s.d ?
      b('wait:'+a.uid,'到场等候 · '+t+' 分钟','primary') : b('route:'+a.uid,'先去认路','light')) + b('cancel:'+a.uid,'提前请假') :
      c.choices.map(([label],i) => b('join:'+a.uid+':'+i,label,i ? 'light' : 'primary')).join('')}</div>`
}

function meeting(s,id,b) {
  const c = cast[id], p = actor(s,id), loc = whereIs(s,id), a = next(s,id)
  const key = recall(p)
  return `<div class="ep-intro">${c.goal}</div>
    ${p.miss ? repair(s,id,b) : a ? appointmentCard(s,a,b) : ''}
    ${loc === 'home' ? empty('这会儿不在学校，可以发消息。') :
    '<blockquote>' + (p.miss ? c.absent : key ? recalls[key] : p.lastWords || c.greet) + '</blockquote>'}
    <div class="ep-actions">${loc === 'home' ? '' : (p.lastSeen !== s.d && !p.miss ? b('greet:'+id,'聊一会儿 · 5 分钟','primary') : '') + b('route:'+id,'去'+placeName[loc])}</div>
    <h4>今天的去处${s.rain ? ' · 雨天' : ''}</h4><div class="ep-dayline">${daily(s,id)}</div>`
}

export function peopleView(s,ctx) {
  initPeople(s)
  const {page,id,uid,day} = ctx.ui.people ?? {}
  const b = (key,html,cls='') => ctx.btn('people:'+key,html,'ep-btn '+cls)
  if (!ids.includes(id) || ['list','stories'].includes(page)) {
    const notes = page === 'stories'
    return `<div class="ep-phone"><div class="ep-tabs">
      ${b('list','消息'+badge(unread(s)),notes ? '' : 'selected')}${b('stories','约定与回忆',notes ? 'selected' : '')}
      <small>${date(s.d)}</small></div>${notes ? diary(s,b) : roster(s,b)}</div>`
  }
  const c = cast[id], p = actor(s,id), loc = whereIs(s,id), a = next(s,id)
  const content = page === 'date' ? planner(s,id,b,Math.max(s.d,day ?? s.d)) :
    page === 'meet' ? meeting(s,id,b) : page === 'attend' ? attendance(s,id,b,s.people.plans.find(v => v.uid === uid)) : chat(s,id,b)
  return `<div class="ep-phone" style="--ep-tint:${c.color}"><header class="ep-profile">
    ${b('list','‹ 消息','ghost')}${avatar(id)}<div><strong>${c.name}</strong><small>${c.role} · ${placeName[loc]}</small></div>
    <div class="ep-tabs">${b('chat:'+id,'聊天'+badge(page === 'chat'?0:p.unread),page === 'chat' ? 'selected' : '')}
      ${b('meet:'+id,'见面',page === 'meet' ? 'selected' : '')}
      ${b('date:'+id+':'+(p.suggestion ?? s.d),a ? '约定' : '邀请',page === 'date' || page === 'attend' ? 'selected' : '')}</div></header>
    ${content}</div>`
}
