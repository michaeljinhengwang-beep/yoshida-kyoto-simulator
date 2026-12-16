import * as T from './term.js'
import {siteNames,spotAction} from './campusStory.js'
const {options,days,plans,tests,months,slots,dayInfo,eventAt,nextEvent,dates,chapter}=T
export const safe=str=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
  day:'M4 5h16v15H4z M8 3v4m8-4v4M4 10h16M9 14h1v2H9z M14 14h1v2h-1z',
  chat:'M20 11a8 8 0 0 1-11.4 7.25L4 20l1-4.88A8 8 0 1 1 20 11z M8.5 11h.1m3.4 0h.1m3.4 0h.1',
  stat:'M4 11l4 .1L11 4l3 15 2.5-8H21 M4 20h4 M18 20h3',
  book:'M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1zM12 6v14',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M10 5h4 M11.5 19h1',
  path:'M3 17a3 3 0 1 1 6 0 3 3 0 0 1-6 0 M15 6a3 3 0 1 1 6 0 3 3 0 0 1-6 0 M9 17h6q5-1 4-4M15 6H9q-4 0-4 4',
  pause:'M6 4h3v16H6z M15 4h3v16h-3z',
  play:'M7 4l13 8-13 8z',
  close:'M5 5l14 14 M5 19L19 5',next:'M5 12h14 M13 6l6 6-6 6',
  back:'M18 12H5m6-6-6 6 6 6',send:'M3 10l18-7-7 18-3-8z M11 13L20 4',skip:'M5 5l9 7-9 7z M18 5v14',
  sound:'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
  mute:'M4 9h4l5-4v14l-5-4H4zM17 10l5 5m-5 0 5-5',
  pin:'M12 21q-7-8-7-12a7 7 0 1 1 14 0q0 4-7 12z M10 9a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
  ok:'M4 13l5 4L20 6',plus:'M4 12h16M12 4v16',swap:'M4 8h15l-4-4m5 12H5l4 4',
  sun:'M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10'
}
export const icon=k=>'<svg class="wi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
export const btn=(key,html,css='',name='')=>'<button type="button" '+(name?'aria-label="'+safe(name)+'" ':'')+'class="'+css+'" data-w="'+key+'">'+html+'</button>'
export const watch=p=>['09:00','14:30','18:10','21:40'][p]
export const date=d=>dayInfo(d).date+' · 周'+days[d%7]
export const name=e=>options[e]?.[0]||T.answers[e]||T.eventNames[e]||({cancelled:'临时取消',mid:'期中考试',final:'期末考试',night:'夜谈',marks:'查成绩',pledge:'新约定',invite:'见面'})[e]||''
export const titles={day:'日程',chat:'消息',stat:'状态',book:'手记'}
const evcopy={
 board:'公告栏上新贴了一张浅色的纸。',contact:'落款旁边留了联系方式。',mid:'先做三道随堂小题，再交卷。平时的练习也会计入成绩。',final:'把书包放在讲台旁，收起手机。',cancelled:'「今天不跑了。抱歉。」',night:'夜里九点四十，学習室24 还亮着灯。',pledge:'一本习题集，一张蓝色车票。我们还剩下三周。',marks:'收件箱里多了一封来自教务处的邮件。',rain:'雨点落在手机屏幕上，凛发来了消息。',after:'天还没有黑。要一起去坐一会儿吗？',wed:'出町柳，河边的长椅。',five:'最后一个星期三。',invite:'别让她等太久。'
}
const actionList=(items,key='do',hot=false)=>'<div class="action-grid">'+items.map((a,i)=>btn(key+':'+a,'<strong>'+name(a)+'</strong>'+(options[a]?'<span>'+options[a][2]+'</span>':''),hot&&!i?'selected':'')).join('')+'</div>'
function agenda(s,info){
 const e=eventAt(s),u=dayInfo(s.d),next=nextEvent(s),empty=s.d>=dates.empty,final=s.finished
 const {at,feedback}=info
 const head='<div class="dayline"><div><p class="label">'+(final?'学期结束':months[chapter(s)])+'</p><h2>'+u.date+'<span>'+u.week+'</span></h2></div>'+btn('places',icon('pin')+' 地点','pill')+'</div>'
 let week='<div class="week">'
 for(let j=0;j<7;j++){
  const d=s.d-u.w+j,day=dayInfo(d),promise=d%7===2&&d<=dates.last&&d>=0
  const exam=d===dates.final||d===dates.mid
  const marked=promise||s.invite?.d===d||exam
  week+='<div class="'+(d===s.d?'now ':'')+(marked?'marked ':'')+(exam?'exam':'')+'"><i>'+days[j]+'</i><b>'+day.t+'</b></div>'
 }
 week+='</div>'
 const current='<div class="subhead"><span>'+slots[s.p]+'　'+watch(s.p)+'</span><small>'+(s.d===44?'大雨':s.p===3?'晴夜':'京都')+'</small></div>'
 const status=feedback?'<div class="feedback">'+safe(feedback)+'</div>':''
 if(final)return head+week+'<div class="daycard"><small>第一学期</small><h3>'+T.finales[s.ending]+'</h3><p>你们一起跑了 '+s.runs+' 次。手机里留下了 '+s.messages.length+' 条消息。</p>'+btn('book','翻开手记 '+icon('book'),'solid')+'</div>'+btn('leave','继续在校园散步','wide')
 let main=''
 if(e){
  const race=e==='wed'||e==='five'
  const title=e==='invite'?name(s.invite.id):name(e)
  const message=evcopy[e]+(race?' 今天的目标是 '+T.target(s).toFixed(2)+' 公里。':'')
  const direct={board:['readBoard','读招募纸'],contact:['chat','联系浅野凛'],rain:['chat','读消息'],cancelled:['chat','回复她'],mid:['exam','开始答题'],final:['exam','开始答题']}
  const b=direct[e]
  main+='<div class="daycard"><h3>'+title+'</h3><p>'+message+'</p>'+
   (b?btn(b[0],b[1]+icon('next'),'solid'):actionList(T.choices(s),'choose',true))+'</div>'
  const m={board:'board',night:'night',after:'commons',pledge:'commons',mid:'hall',final:'hall',invite:s.invite&&options[s.invite.id][3]}[e]
  if(m&&m!=='bank')main+=btn('go:'+m,icon('pin')+' 先到'+siteNames[m]+'看看','trace')
 }else{
  if(next){
   const title=next.e==='wed'||next.e==='five'?'和凛去鸭川跑步':next.label
   main+='<div class="nextslot"><span><small>'+date(next.d)+'　'+slots[next.p]+'</small><b>'+title+'</b></span>'+btn('fast',icon('skip')+' 到这天','solid')+'</div>'
  }
  const quick=spotAction[at],items=T.available(s)
  if(quick&&items.includes(quick)){items.splice(items.indexOf(quick),1);items.unshift(quick)}
  if(empty&&s.p===3)main+='<p class="hand">天黑了。明天也没有课。</p>'
  else{
   if(empty)main+='<div class="blank-day">'+slots.map((t,i)=>'<span class="'+(i===s.p?'now':'')+'">'+watch(i)+'　 '+t+'</span>').join('')+'</div>'
   main+='<div class="subhead"><span>自由安排</span><small>消耗一个时段</small></div>'+actionList(items,'do',quick===items[0])
  }
  if(!empty){
   main+='<div class="twin">'+btn('plans',icon('swap')+' 计划 · '+plans[s.plan][0],'wide')+btn('untilMorning','按计划过完今天','wide')+'</div>'
   if(!next)main+=btn('fast','到本周三','trace')
  }else main+=btn('endCheck','结束第一学期','trace')
 }
 const nextDetail=s.invite&&e!=='invite'?'<p class="feedback">'+date(s.invite.d)+' '+slots[s.invite.p]+'　已约好'+name(s.invite.id)+'</p>':''
 return head+week+status+current+main+nextDetail
}
function messages(s,info){
 const e=eventAt(s),busy=s.pending,ready=T.hasContact(s),during=s.d>=dates.empty&&s.results&&!s.finished
 const avatar='<img class="badge" src="'+info.avatar+'" alt="凛">'
 let h='<div class="contact">'+avatar+'<div><strong>浅野 凛</strong><p>'+(busy?'正在输入…':!ready?'尚未添加':T.busyRin(s)?'正在自习':T.ink(s))+'</p></div>'+(!ready||!T.inviteOK(s)?'':btn('invite',icon('plus')+' 邀约','pill'))+'</div>'
 let last='';h+='<div class="thread" id="rinThread">'
 if(!s.notice)return '<div class="nobody">'+icon('chat')+'<h3>还没有聊天记录</h3>'+btn('readBoard','去读公告栏上的招募','solid')+'</div>'
 if(!ready)h+='<p class="hand">每周三下午，到鸭川跑步。<br>作为交换，我可以教你微积分。</p>'
 for(const o of s.messages){
  const when=date(o.d)+'　'+watch(o.p)
  if(last!==when)h+='<div class="when">'+when+'</div>'
  last=when
  h+='<div class="bubble '+(o.me?'right':'')+'">'+(o.me?'':avatar)+'<div>'+safe(o.body)+'</div></div>'
 }
 if(busy)h+='<div class="bubble">'+avatar+'<div class="dots">•••</div></div>'
 h+='</div><div class="writebox">'
 if(e==='contact')h+=btn('reach','你好，请问是你在找跑伴吗？'+icon('send'),'solid')
 else if(e==='rain'||e==='cancelled')h+=actionList(T.choices(s),'choose',true)
 else if(info.invite&&T.inviteOK(s)){
  h+=actionList(T.datesOut,'ask')+btn('invite','先不约','trace')
 }else{
  if(during){
   const last=['今天下午有空吗？','我知道。',s.final>=60?'也没有。':'有。但今天不想问题。','因为我想见你。'][s.replyStep]
   h+=btn('last:'+s.replyStep,last+icon('send'),'reply')
  }else if(e==='invite')h+=btn('day','赴约 · '+name(s.invite.id)+icon('next'),'reply')
  else h+='<div class="quick">'+['在忙什么？','一起加油','吃饭了吗？','今天跑步吗？','晚安'].map((a,i)=>btn('say:'+i,a,'chip')).join('')+'</div>'
  h+='<form id="rinMessage"><input aria-label="发消息给浅野凛" type="text" name="message" placeholder="发消息给凛…" maxlength="120" autocomplete="off" enterkeyhint="send" value="'+safe(info.draft)+'"><button type="submit" aria-label="发送" '+(busy?'disabled':'')+'>'+icon('send')+'</button></form>'
 }
 return h+'</div>'
}
function stats(s){
 const f=(label,value,c)=>'<div class="stat-line"><span>'+label+'</span><meter min="0" max="100" value="'+Math.round(value)+'" style="--tone:'+c+'"></meter><b>'+Math.round(value)+'</b></div>'
 let h='<h2>我的状态</h2><div class="subhead">学业与体能</div>'
 for(const [key,label] of [['know','知识理解'],['solve','独立解题'],['fit','体能'],['energy','精力'],['food','营养'],['stress','压力'],['fatigue','疲劳']])h+=f(label,s[key],({stress:'#cc794d',fatigue:'#b86259',energy:'#589059',food:'#a48b54'})[key]||'#357989')
 const words=s.energy<32||s.fatigue>65?'今晚早点睡。精力太低会影响学习和跑步。':s.stress>68?'给自己留半天。散步、运动或者吃顿饭都能缓解压力。':s.know-s.solve>30?'看得懂了，合上书还能写出来吗？试试独立刷题。':'今天精神不错，运动和用脑交替比较容易坚持。'
 h+='<p class="feedback">'+words+'</p><div class="subhead">成绩单</div><div class="scores"><span>随堂测验<b>38</b></span><span>期中<b>'+(s.mid??'—')+'</b></span><span>期末<b>'+(s.results?s.final:'—')+'</b></span></div>'
 if(s.mid!==null)h+=btn('sheet:0','期中试卷 · 查看解析'+icon('next'),'trace')
 if(s.results)h+=btn('sheet:1','期末试卷 · 查看解析'+icon('next'),'trace')
 if(s.met){
  h+='<div class="subhead">两个人的进度</div><div class="paper-note"><b>'+T.ink(s)+'</b><p>一起跑了 '+s.runs+' 次，上次 '+s.lastKm.toFixed(2)+' 公里。<br>一起自习 '+s.studied+' 次，课余见面 '+s.dates+' 次。<br>提前请假 '+s.excused+' 次，失约 '+s.missed+' 次。</p></div>'
  if(s.pledge)h+='<div class="ticket-list"><p>'+(s.ran5?'☑':'□')+'　她一个人跑完五公里</p><p>'+(s.results&&s.final>=60?'☑':'□')+'　我独立通过期末</p></div>'
 }
 return h
}
function sheet(s,id){
 const q=tests[id],a=id?s.finalSheet:s.midSheet
 if(!a||id&&!s.results)return ''
 return q.map(([x,y,k,c],j)=>'<div class="paper-note"><b>'+(j+1)+'　'+x+'</b><p>'+(k===a[j]?'答对了。':'你选了 '+y[a[j]]+'。')+'答案是 '+y[k]+'。</p><p>'+c+'</p></div>').join('')
}
function book(s,{album,records,endings,slotsFull}){
 let h='<div class="dayline"><h2>我的手记</h2>'+btn('records','回到某一天','pill')+'</div>'
 if(s.bookmark)h+='<div class="blue-ticket"><b>出町柳</b><span>鴨川　　04 — 08</span><em>'+s.runs+' 次</em></div>'
 h+='<div class="subhead">留下的瞬间</div>'
 if(!album.length)h+='<p class="feedback">过场会自动收在这里。</p>'
 for(let i=album.length-1;i>=0;i--){
  const m=album[i]
  h+=btn('replay:'+i,'<small>'+dayInfo(m.d).date+'</small><b>'+safe(m.title)+'</b>'+icon('play'),'record')
 }
 h+='<div class="subhead">五个结局　'+endings.length+' / 5</div>'
 for(let j=0;j<5;j++)h+='<div class="achievement '+(endings.includes(j)?'got':'')+'">'+(endings.includes(j)?icon('ok'):'○')+'　'+(endings.includes(j)?T.finales[j]:'未收录')+'</div>'
 if(s.note.length)h+='<div class="subhead">页边笔记</div>'+s.note.slice().reverse().map(n=>'<p class="timeline"><b>'+dayInfo(n.d).date+'</b>'+safe(n.body)+'</p>').join('')
 if(s.log.length)h+='<div class="subhead">最近的安排</div>'+s.log.slice(-12).reverse().map(n=>'<p class="timeline"><b>'+dayInfo(n.d).date+' '+slots[n.p]+'</b>'+(name(n.what)||({out:'赴约',night:'夜谈',marks:'拆成绩单'})[n.what]||'自由安排')+'</p>').join('')
 return h+btn('title','返回标题','wide')+'<p class="quiet">'+(slotsFull?'本机空间不足，新的进度仅保留在当前页面。':'进度自动保存在本浏览器。')+'</p>'
}
function arrange(s){
 let h='<p class="feedback">快速安排会按选中的计划执行。遇到邀约、周三和考试，就会停下来等你决定。</p>'
 for(let [k,[a,b]] of Object.entries(plans))h+=btn('plan:'+k,'<strong>'+a+'</strong><span>'+b+'</span>',s.plan===k?'plan-row active':'plan-row')
 if(s.plan==='own')for(let p=0;p<4;p++){
  let choices=p===3?['sleep','late']:[...(p?[]:['lecture']),'read','practice','review','jog','gym','meal','rest']
  h+='<label class="custom">'+slots[p]+'<select data-period="'+p+'">'+choices.map(k=>'<option value="'+k+'" '+(s.custom[p]===k?'selected':'')+'>'+name(k)+'</option>').join('')+'</select></label>'
 }
 return h+btn('day','用这份计划','solid')
}
function recordsPage(info){
 const records=info.records.slice().reverse()
 if(!records.length)return '<p>玩到第一个约定后，这里会自动留下存档。</p>'
 return '<p class="feedback">回到之前的进度会替换当前日程。已收录的结局和片段都会保留。</p>'+records.map(({label,d},i)=>btn('saveCheck:'+(records.length-1-i),'<small>'+dayInfo(d).date+'</small><b>'+safe(label)+'</b>'+icon('back'),'record')).join('')
}
export function phone(s,info){
 const {tab}=info,head=({plans:'我的计划',records:'书签存档',places:'校内地点',sheet:'试题解析'})[tab]
 const page=tab==='day'?agenda(s,info):tab==='chat'?messages(s,info):tab==='stat'?stats(s):tab==='book'?book(s,info):tab==='records'?recordsPage(info):tab==='sheet'?sheet(s,info.sheet):
  tab==='places'?'<p class="feedback">前往地点不消耗时间。靠近座位、讲台或柜台可以直接安排活动。</p>'+Object.entries(siteNames).filter(([k])=>!['home','rain','screen','sunset','bank','gate'].includes(k)).map(([k,v])=>btn('go:'+k,icon('pin')+'<b>'+v+'</b>'+icon('next'),'record')).join('')+btn('river','去鸭川散步 '+icon('next'),'solid'):arrange(s)
 const top='<div class="handset-top">'+(head?btn(tab==='records'?'book':tab==='sheet'?'stat':'day',icon('back')+head,'','返回'):'<b>'+watch(s.p)+'<i></i> '+date(s.d)+'</b>')+'<div>'+btn('sound',icon(info.mute?'mute':'sound'),'tin',info.mute?'开启剧情音效':'关闭剧情音效')+btn('leave',icon('close'),'tin','放下手机')+'</div></div>'
 const bottom='<nav>'+Object.keys(titles).map(k=>btn(k,icon(k)+titles[k]+(k==='chat'&&s.unread?'<i>'+Math.min(s.unread,99)+'</i>':''),tab===k?'active':'')).join('')+'</nav>'
 return '<div class="phone-shade" data-w="leave"></div><section class="handset '+(tab==='chat'?'chatpage':'')+'" role="dialog" aria-label="手机">'+top+'<div class="handset-body">'+page+'</div>'+bottom+'</section>'
}
