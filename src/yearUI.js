import {gallery, classmates, regulars, greeting} from './campusRoster.js'
import {portrait} from './electivePeoplePortraits.js'
import {stampTime as hm,scopes,startWeek,traits} from './electiveWeek.js'
import {cue,intro,report,chapter,sites,tracks,trackIds,lineUp,dateText,extraTrips,festival} from './yearScript.js'
import {interlude,timetable} from './yearIntervals.js'
import {send,remember,advanceYear,makeYear,resolve,validYear,contacts,has,userName,unreadYear,noHelp} from './yearRecord.js'
import {changeLab,prepareLab,labResult,labView} from './yearLabs.js'
import {keepsake} from './yearPhoto.js'
import {gameFilm} from './yearGame.js'
import {concert} from './yearConcert.js'
import {minigames} from './yearTheatre.js'
import {riverOrigin} from './yearRiver.js'
import {audience} from './yearWorld.js'
import {personal,suggest,invite,attend,cancelMeet,repair,ping,errands,job,lifeReason} from './yearSocial.js'
import {playCut,stopCut} from './electiveStudyAudio.js'
import {mobile} from './platform.js'

export const yearKey='yoshida.electives.year'
export function savedYear(key=yearKey){
 try{
  const s=JSON.parse(localStorage.getItem(key))
  return validYear(s)?s:null
 }catch{return null}
}
const safe=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const B=(key,name,cls='yr-chip',no=false)=>'<button type="button" data-e="y:'+key+'" class="'+cls+'"'+(no?' disabled':'')+'>'+name+'</button>'
const main=(...args)=>B(args[0],args[1],'yr-main',args[2])
const alt=(key,name)=>B(key,name,'yr-alt')
const lead=(small,title,body)=>'<div class="yr-lead"><small>'+small+'</small><h2>'+title+'</h2>'+(body?'<p>'+body+'</p>':'')+'</div>'
const line=(...a)=>'<div class="yr-line">'+a.join('')+'</div>'
const paper=(label,body)=>'<div class="yr-paper"><small>'+label+'</small><div>'+body+'</div></div>'
const item=(key,title,copy,tag='',no=false)=>B(key,'<span><strong>'+title+'</strong>'+(copy?'<small>'+copy+'</small>':'')+'</span><em>'+(tag||'›')+'</em>','yr-item',no)
const dots=n=>n?'<b class="el-count">'+n+'</b>':''
const face=(id,str)=>'<div class="yr-face">'+portrait(id)+'<div><b>'+userName(id)+'</b><span>'+str+'</span></div></div>'
const pic=s=>s.photo?.startsWith('data:image/jpeg;base64,')?'<img src="'+safe(s.photo)+'" class="yr-photo" alt="四月拍下的路标">':''
const tabs={yToday:['today','今天'],yChat:['people','消息'],yMap:['field','空一节'],yBook:['learn','手记'],yLife:['life','生活']}
const labels={map:'一张时段卡',lunch:'对照课表',bench:'训练凳',teach:'自选讲台',survey:'对照实验',exam:'冬季考核',quiz:'期中小测',direction:'我的选择',summer:'空白日历',cycle:'慢骑挑战',kitchen:'菜单与排班',ball:'半场篮球',sound:'声音工作台',home:'明信片',budget:'开支单',helpers:'托付同伴',wedding:'婚宴排座'}
const checkpoints={direction:'暑假之前',deadline:'换组之前',negotiation:'谈预算之前',fair:'十一月祭开幕',winter:'冬季开学',spring:'第二个春天'}
const able=s=>!!s?.finished&&s.step===7&&s.scope&&!s.year
const asTime=s=>dateText(s.year.date)+'　 '+hm(s.time)
const yrSlots=(s,a)=>s.year.chats[a].at(-1)
const neutral=()=>({look:0,major:0,origin:1,fund:1,nature:0})
export function makeSession(host,area,sheet,ctx){
 const {go,close,refresh,tip,save,front,getState,getPage,week,enter,icon,bell}=ctx
 const stage=minigames(host,sheet,save),duo=concert(host,area,sheet),game=gameFilm(host,area,sheet),annual=area.annual
 let movie=duo,returnTo='yReply'
 let contact='mio',quote=null,seek='area',avatar=neutral(),draft=null,prior=null
 let keyToLoad='',access=''
 let print='',pair=false,cutTitle='',skipped=false
 function rememberStart(){
  draft=week();prior=savedYear()
  avatar=draft?.player?{...draft.player}:neutral()
  if(avatar.look>1)avatar.look=0
  seek=draft?.scope||'area';access=able(draft)?'carry':'quick'
 }
 function launch(){
  return lead('空一节　 /　 春 · 夏 · 秋 · 冬','从五月开始',prior?'继续学年存档，或重新选择四月留下的地图。':'从五月的食堂出发，亲手把四月的选择带到明年春天。')+
   (prior?item('resume',prior.year.at==='ending'?'再看一眼第二个春天':'继续　'+dateText(prior.year.date),cue(prior).title||'钟声之后 · 自由时间','读档'):'')+
   (able(draft)?line(B('access:carry','沿用第一周',access==='carry'?'yr-chip on':''),B('access:quick','设定新开局',access==='quick'?'yr-chip on':'')):'')+
   (access==='carry'?paper(gallery['new'+draft.player.look].name,scopes[draft.scope]+'　·　沿用路标照片、课程成绩、朋友的消息和生活费。')+pic(draft):
   '<h4>你在四月发布的指引</h4>'+line(...Object.entries(scopes).map(([k,t])=>B('scope:'+k,t,'yr-chip'+(k===seek?' on':''))))+
   '<h4>操控角色</h4><div class="yr-looks">'+[0,1].map(i=>B('look:'+i,portrait('new'+i)+gallery['new'+i].name,'yr-look'+(avatar.look===i?' on':''))).join('')+'</div>')+
   '<p class="yr-note">第一周与学年独立存档。'+(prior?'新建学年会替换现有学年进度。':'随时按 P 或点屏幕上的手机，可查看日程和回到标题。')+'</p>'+
   main('start',prior?'另开学年　→':access==='carry'?'带着第一周的记忆出发　→':'出发，去五月的食堂　→')
 }
 function portraitState(page,s){
  if(!s?.year)return
  const y=s.year,q=cue(s)
  if(page==='yStory'&&q.who){
   const a=intro(s)
   return [q.who,true,{mood:a.mood,apron:a.apron||q.who==='saki'&&q.lab==='kitchen',shy:a.shy,reading:q.id==='project',give:a.give,phase:y.at}]
  }
  if(page==='yReply'&&y.pending){
   return [y.pending.who||'mio',true,{mood:y.pending.mood,joy:y.pending.joy,apron:y.at==='shift'||q.who==='saki'&&q.lab==='kitchen',phase:y.at,taken:y.at==='headphones',response:true}]
  }
  if(page==='yFace'&&quote)return [quote.who,true,{mood:quote.mood??.47,joy:quote.joy,apron:quote.apron,phase:quote.phase}]
 }
 function titleButton(){
  const v=savedYear()
  return B(v?'resume':'launch',v?'继续学年　'+v.year.date+'<i>↗</i>':'五月至来春　<i>↗</i>','el-again yr-annual-entry')
 }
 function currentLabel(s){
  const q=cue(s),y=s.year
  if(y.at==='bell'&&!y.pending)return ''
  if(y.pending)return '翻到下一页'
  if(y.at==='stones'&&y.facts.visit==='walk')return ''
  return y.follow?'陪他走到钟楼正门':q.title
 }
 function hand(s){
  const y=s.year
  return B('phone',icon('phone')+'<span>'+y.date+' '+hm(s.time)+'</span>'+dots(unreadYear(y))+'<small>'+(mobile?'手机':'P')+'</small>','el-hand')+
   (cutTitle?'<div class="yr-arrive"><small>'+y.date+'　/　'+hm(s.time)+'</small><b>'+cutTitle+'</b></div>':'')
 }
 function arrival(s){
  cutTitle=['bell','stones'].includes(s.year.at)?'':sites[cue(s).place]
  close();cutTitle=''
 }
 function checkpoint(s){
  const y=s.year
  if(!checkpoints[y.at]||y.pending||y.issued.includes(y.at))return
  const key=yearKey+'.'+y.at
  y.issued.push(y.at)
  try{
   const v={...s,photo:'',last:null}
   localStorage.setItem(key,JSON.stringify(v))
  }catch{y.issued.pop()}
 }
 function warp(v,stamp=false){
  host.campus();host.warp(...v)
  if(stamp)host.refresh()
 }
 function poseAt(s){
  const y=s.year
  const q=cue(s)
  const dst=annual.point(q.place)
  if(!dst)return false
  const p=host.position()
  if(q.id==='stones'&&y.facts.crossed&&p.x<riverOrigin+38&&p.x>=riverOrigin+32.91)return true
  return host.region()===0&&Math.hypot(p.x-dst[0],p.z-dst[1])<(q.place==='river'?4.36:q.place==='entry'?4.19:3.181)&&Math.abs(p.y-(dst[4]||0))<1.47
 }
 function launchSave(s,resume){
  if(!s)return
  enter(s)
  quote=null;skipped=!!s.year.skipped
  const saved=s.last?.length>=5&&s.last.every(Number.isFinite)
  warp(resume&&saved?s.last:annual.begin(s),true)
  if(s.year.pending){go('yReply');return}
  if(s.year.at==='ending'){go('yReport');return}
  arrival(s)
  if(!resume)tip(mobile?'点屏幕下方和同学交谈。轻触手机查看日程。':'E 交谈　·　P 手机日程　·　按住 Q 看正脸')
 }
 function stepTo(s,place){
  const y=s.year
  const pos=annual.point(place)
  if(!pos){tip('这个地点需要步行前往。');return false}
  if(y.follow&&place!=='lock'&&place!=='entry'){tip('先陪身后的同学走完这段，或在手机里把纸图交给他。');return false}
  if(y.follow&&place==='entry'){skipped=y.skipped=true}
  warp(pos,true)
  return true
 }
 function arrive(s,fast=false){
  const y=s.year
  y.drift=''
  if(y.pending)return go('yReply')
  if(y.at==='ending')return go('yReport')
  if(y.at==='bell')return go('yWatch')
  const q=cue(s)
  if(y.follow&&!skipped&&!area.set.arrived){
   if(!fast){
    if(getPage())close()
    tip('从侧面绕到钟楼正门，在门前稍等身后的同学。')
    return
   }
   skipped=y.skipped=true
  }
  if(!poseAt(s))stepTo(s,q.place)
  go('yStory')
 }
 function finish(s,k,p){
  const q=cue(s)
  const walked=!!(s.year.follow&&!skipped&&area.set.arrived)
  if(!resolve(s,k,{...p,walked})){tip('先把本页的选择补完。');return}
  save()
  go('yReply')
  if(q.id==='headphones'&&k!=='apart'&&s.year.mix)playCut(s.year.mix.parts,s.year.mix.pos,.47)
 }
 function nextPage(s){
  const y=s.year
  if(!advanceYear(s))return
  y.drift='';skipped=y.skipped=false;quote=null
  area.hide()
  checkpoint(s)
  warp(annual.begin(s),true)
  if(y.at==='ending'){save();go('yReport');return}
  arrival(s)
  if(y.at==='bell')bell()
  if(y.follow)tip('边走边等一等。让他跟你一起到钟楼正门。')
 }
 function story(s){
  const y=s.year,q=cue(s),a=intro(s)
  return lead(chapter(y)+'　 ·　'+sites[q.place],q.title,a.body)+
    '<div class="yr-dialog"><small>'+userName(q.who)+'</small><q>'+a.line+'</q></div>'+
    (q.lab?main('lab',labels[q.lab]+'　→'):'<div class="yr-choices">'+a.choices.map(([key,title,why],i)=>B('choice:'+key,'<i>'+String(i+1).padStart(2,'0')+'</i><span>'+title+(why?'<small>'+why+'</small>':'')+'</span>','yr-action',!!why)).join('')+'</div>')
 }
 function reply(s){
  const y=s.year,p=y.pending,q=cue(s,p.next)
  return lead(dateText(p.date)+'　 ·　'+p.title,userName(p.who))+
   '<div class="yr-dialog"><q>'+p.reply+'</q></div><p class="yr-narration">'+p.detail+'</p>'+
   (y.at==='lunch'&&y.facts.lunchOK?line(B('concert','▷　看午休现场　·　19 秒')):'')+
   (cue(s).lab==='ball'&&y.team?.trace?.length?line(B('game','▷　在体育馆看回放')):'')+
   (y.at==='helpers'?trackIds.filter(k=>k!==y.track).map(k=>paper(lineUp[k],y.helpers[k]?userName(y.helpers[k])+'　·　替你接手':noHelp[k])).join(''):'')+
   (y.promise&&y.promise.due===y.serial&&!y.promise.done?paper('离开前还有一份约定',userName(y.promise.id)+'正在'+sites[y.promise.place]+'等你。')+line(B('visit','去见面'),B('cancel','提前说一声')):'')+
   main('next',p.next==='bell'?'收起手机，听钟声　→':p.next==='ending'?'收好第一年的地图　→':p.next==='stones'&&p.key==='walk'?'沿着河堤走　→':y.follow?'陪他走一段　→':q.date===p.date?'下一幕　'+hm(q.time)+'　→':dateText(q.date)+'　'+sites[q.place]+'　→')
 }
 function moment(s){
  return lead(quote.place||asTime(s),quote.title||userName(quote.who),quote.detail||'')+
    (quote.line?'<div class="yr-dialog"><small>'+(regulars[quote.who]?.name||userName(quote.who))+'</small><q>'+quote.line+'</q></div>':'')+
    (quote.action?main(quote.action[0],quote.action[1]):'')+
    line(alt('back','再走一会儿'),quote.phone?alt('talk:'+quote.who,'打开对话'):alt('phone','看手机'))
 }
 function today(s){
  const y=s.year,q=cue(s)
  if(y.at==='bell'&&!y.pending)return watching(s)
  const p=y.pending,goOn=p?'继续回应':q.id==='ending'?'翻看结局':y.follow?'回到东翼，从门口再走一遍':poseAt(s)?'继续这段故事':'直接去现场'
  const note=y.follow?'从东翼门边出发，等同学跟上你后再从连廊或球场边绕到钟楼正门。':p?p.detail:!q.title?'今天没有安排。':intro(s).body
  const a=y.promise
  return lead(chapter(y),p?.title||q.title||'钟声响过',note)+
    '<div class="yr-ticket"><small>'+y.date+'　/　'+hm(s.time)+'</small><strong>'+sites[q.place]+'</strong><span>'+(!q.who?'':userName(q.who)+'　 ·　')+(s.rain?'雨':'晴')+'</span>'+
    (y.follow?main('restart',goOn)+alt('skip','交给他纸图，在正门会合'):main('scene',goOn))+'</div>'+
    (a&&!a.done?paper(a.due===y.serial?'有人在等你':'下一幕的约定',userName(a.id)+'　·　'+a.action+'　/　'+sites[a.place])+line(a.due===y.serial?B('visit','去赴约'):'',B('cancel','提前说一声')):'')+
    (q.id==='ending'?item('report','回到第二个春天','翻看同伴们的去向'):'')+
    '<h4>课间</h4>'+line(B('back','收起手机'),B('to:'+q.place,'回到现场'),B('contacts','找人聊聊'),B('album','人物图鉴'))+
    '<p class="yr-note">按关键日期推进，每天可安排两次课间活动。第一周的进度单独保存。</p>'+
    item('leave','保存并回到标题','可切换到自由漫步，或继续四月第一周。')
 }
 function watching(s){
  const y=s.year
  return lead('11.22　 /　 18:00','钟声以后','雨渐渐小了。再待一会儿，或者现在回去。')+
   main('back','收起手机　→')+
   Object.entries(audience).map(([k,v])=>item('locate:'+k,v[0],sites[k],y.relax.some(a=>a.at===k)?'再去一次':'去看看')).join('')+
   alt('choice:leave','告别十一月祭，去冬季学期')
 }
 function letters(s){
  const y=s.year
  return lead('MESSAGES　 /　 吉田','消息')+contacts.slice().sort((a,b)=>unreadYear(y,b)-unreadYear(y,a)).map(id=>{
   const m=yrSlots(s,id)
   return B('talk:'+id,portrait(id)+'<span><b>'+userName(id)+'</b><small>'+safe(m?m.text:classmates[id].role)+'</small></span>'+dots(unreadYear(y,id)),'yr-message')
  }).join('')
 }
 function conversation(s){
  const y=s.year,id=contact,a=suggest(s,id)
  const meet=y.echo['askedPlace/'+id]===y.serial&&!y.follow&&y.at!=='bell'&&timetable(s).out[id]
  return line(B('contacts','‹　消息'),'<b>'+userName(id)+'</b>','<small>'+classmates[id].role+'</small>')+
   '<div class="yr-thread">'+(y.chats[id].map(m=>'<div class="'+(m.mine?'mine':'theirs')+'">'+(m.mine?'':portrait(id))+'<div><small>'+m.date+'</small><span>'+safe(m.text)+'</span></div></div>').join('')||paper('打个招呼',classmates[id].goal))+'</div>'+
   '<div class="yr-compose"><input autocomplete="off" maxlength="112" aria-label="发消息" placeholder="给'+userName(id)+'写一句话"><button data-e="y:send">发送</button></div>'+
   line(B('hi','最近在忙什么？'),B('where','你在哪儿？'),meet&&meet.tag!=='stage'?B('to:'+meet.place,'去'+sites[meet.place]):'',a.missed?B('repair',a.help+'　·　精力 12','yr-chip',s.energy<12||!!y.pending||y.at==='ending'):
    B('ask',a.action,'yr-chip',!!a.why))+
   (y.promise?.id===id&&!y.promise.done?line(y.promise.due===y.serial?B('visit','去赴约'):'',B('cancel','提前改约')):'')+
   '<p class="yr-note">'+(a.missed?'上次没能出现。替对方接手一件事，可以修复约定。':a.why||'约在下一幕碰面。临时有事，记得提前说。')+' 消息只保存在本机。</p>'
 }
 function mapView(s){
  const y=s.year,photo=pic(s)
  const v=['gate','tree','lock','entry','room','corridor','court','vending','library','stacks','gym','office','cafe']
  if(festival(y))v.unshift('expo','band','market')
  if(y.at==='visit'||y.at==='stones'||has(y,'mio','river'))v.push('bridge','river')
  return lead('吉田　 /　 我的路标','空一节',y.facts.offer==='give'?'新井接过了编辑工作。你可以再来走一遍。':'给想去同一个地方的人，留下一点有用的东西。')+
   '<div class="yr-jump">'+v.map(k=>B('to:'+k,sites[k])).join('')+'</div>'+
   '<h4>给自己的地图</h4>'+photo+y.cards.map(v=>paper(v.when+'　·　'+v.forWho,v.title+'　/　'+(scopes[v.scope]||'已从活动版撤下')+(v.note?'<br>'+v.note:''))).join('')+
   (y.broadcast?paper('公开版', '没有午休座位、私人照片和原采访。'+(y.broadcast.newRain?'使用重新采集的雨声。':y.broadcast.location?'改在开放教室播放。':''))+alt('play','听公开剪辑　▷'):'')
 }
 function log(s){
  const y=s.year
  const met=Object.entries(regulars).filter(([id])=>y.echo['met/'+id])
  return lead('记录　 /　 '+y.journal.length+' 页','手记')+
   (y.track?paper(tracks[y.track].title,tracks[y.track].name+'　/　'+lineUp[y.track]):'')+
   (y.trips.length?paper('没有课表的八月',y.trips.map(t=>(tracks[t]||extraTrips[t]).title).join('　·　')):'')+
   (y.issued.length?item('rewind','重回一个选择','从已走过的章节重新开始。'):'')+
   (y.mix?alt('play','▷　试听声音底稿'):'')+
   (met.length?'<details class="yr-locals"><summary>路上认识的人</summary>'+met.map(([id,r])=>'<div>'+portrait(id)+'<span><b>'+r.name+'　·　'+sites[r.place]+'</b>'+safe(y.echo['met/'+id].line)+'</span></div>').join('')+'</details>':'')+
   (y.journal.length?y.journal.map(v=>'<section class="yr-jot"><small>'+v.date+'　 /　'+userName(v.who)+'</small><h3>'+v.title+'</h3><p>'+safe(v.reply)+'</p><span>'+safe(v.detail)+'</span></section>').join(''):'<p>到食堂听听第一批读者的意见。</p>')
 }
 function life(s){
  const y=s.year
  return lead('生活费　/　 ¥ '+s.money,'留给自己的空当',y.life.length+' / 2　精力 '+s.energy+'　疲劳 '+s.fatigue+'　饥饿 '+s.hunger)+
   '<div class="yr-stats">'+Object.entries(traits).map(([k,v])=>'<span>'+v+'<b>'+s.stats[k]+'</b></span>').join('')+'</div>'+
   '<h4>课间安排</h4>'+Object.entries(errands).map(([k,a])=>{
    const no=lifeReason(s,k)
    return item('job:'+k,a[0],a[1],no||sites[k==='shift'?'cafe':k],!!no)
   }).join('')+item('launch','另开一个学年','重新选择开局，确认后会替换学年存档。')+item('leave','保存并回到标题','自由漫步与第一周从标题进入。')
 }
 function results(s){
  const y=s.year,f=y.facts
  return lead('第一个学年　 /　 四月六日','第二个春天','那张只用了一周的地图，被你带了一整年。')+
   pic(s)+
   '<div class="yr-grades">'+[['期中',f.midterm],['春季课题',f.springScore],['冬季',f.grade]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
   item('photo','钟楼前的合影','让今年遇到的人都站进镜头里。','拍照')+
   report(s).map(([a,b])=>paper(a,b)).join('')+
   main('back','回吉田，去看看走廊　→')+line(B('tab:yBook','翻看手记'),B('rewind','再做一次选择'),B('leave','回标题'))
 }
 function loadChapter(s){
  const y=s.year
  return lead('学年　/　分岔路','回到哪一天？','回到当时的状态后，将从那里继续记录。四月第一周和人物图鉴随时可用。')+
  y.issued.map(a=>item('check:'+a,checkpoints[a],cue(s,a).date+'　/　'+cue(s,a).title)).join('')+alt('tab:yBook','回到手记')
 }
 function view(page,s){
  const y=s?.year
  switch(page){
   case 'yLaunch':return launch()
   case 'yStory':return story(s)
   case 'yReply':return reply(s)
   case 'yFace':return moment(s)
   case 'yToday':return today(s)
   case 'yWatch':return watching(s)
   case 'yLab':return lead(s.year.date+'　 ·　'+sites[cue(s).place],cue(s).title)+(y.lab?.team?.trace?.length?line(B('game','▷　看上一球')):'')+labView(s)
   case 'yBook':return log(s)
   case 'yChat':return letters(s)
   case 'yTalk':return conversation(s)
   case 'yLife':return life(s)
   case 'yMap':return mapView(s)
   case 'yRewind':return loadChapter(s)
   case 'yConfirm':return lead('读档确认',keyToLoad?'从「'+checkpoints[keyToLoad]+'」继续？':'重新开始这个学年？','将替换现有学年进度。第一周的存档不变。')+
    line(main('overwrite','确认并继续'),alt('abort','先不换'))
   case 'yPhoto':return '<figure class="yr-print"><img src="'+print+'" alt="'+(pair?'两人纪念照':'钟楼前的学年合影')+'">'+
    '<figcaption><a download="吉田四月-'+(pair?'双人':'合影')+'.jpg" href="'+print+'">保存照片</a>'+
    B('photo:'+(pair?'group':'pair'),pair?'看大家的合影':'再拍一张双人照')+B('report','回学年总结')+'</figcaption></figure>'
   case 'yReport':return results(s)
  }
 }
 function render(page,s){
  if(page==='yMovie'){movie.begin(s);return}
  if(page==='yStage'){
   sheet.innerHTML=stage.html(prepareLab(s))
   stage.begin(s.year.lab,s.player.look);return
  }
  const on=page==='yTalk'?'yChat':page
  const pick=!!tabs[on],talk=['yStory','yReply','yFace'].includes(page)
  const copy=view(page,s)
  const head='<header class="el-top"><span>'+(s?.year?asTime(s):'自由选修　 /　 学年')+'</span>'+
   (s?.year&&!talk?'<span>精力 '+s.energy+'　 ¥ '+s.money+'</span>':'')+
   '<button aria-label="关闭" data-e="back" class="el-x">×</button></header>'
  const nav=pick?'<nav>'+Object.entries(tabs).map(([k,[id,name]])=>
    B('tab:'+k,icon(id)+name+(k==='yChat'?dots(unreadYear(s.year)):''),k===on?'chosen':'')).join('')+'</nav>':''
  sheet.innerHTML='<section class="el-panel yr-panel'+(pick?' is-phone':'')+(talk?' yr-conversation':'')+'">'+head+
   '<div class="el-content yr-page">'+copy+'</div>'+nav+'</section>'
  const box=sheet.querySelector('.yr-thread')
  if(box)box.scrollTop=box.scrollHeight
 }
 function talk(s,id){
  contact=id
  for(const m of s.year.chats[id])m.read=true
  save();go('yTalk')
 }
 function meet(s){
  const y=s.year,v=y.promise
  if(!v||v.done||v.due!==y.serial)return
  if(!stepTo(s,v.place))return
  if(!attend(s))return
  quote={title:v.action,detail:suggest(s,v.id).did,who:v.id,line:personal(s,v.id),phone:true,joy:true}
  save();go('yFace')
 }
 function watch(s,k){
  const y=s.year
  if(y.at!=='bell'||!audience[k])return
  const [title,detail,who]=audience[k]
  if(!y.relax.some(a=>a.at===k))y.relax.push({at:k,title})
  s.rain=false
  quote={title,detail,who,place:sites[k],joy:k!=='room',action:k==='band'?['concert','▷　听现场安可　·　19 秒']:k==='gym'?['game',y.track==='sport'?'▷　回看比赛':'▷　去场边看最后一攻']:null}
  save();go('yFace')
  if(k==='room'&&y.mix)playCut(y.mix.parts,y.mix.pos,.46)
 }
 function recreate(){
  const carry=access==='carry'&&able(draft)
  const source=carry?draft:{...startWeek(avatar),scope:seek}
  const next=makeYear(source,carry)
  next.year.code=Math.random().toString(36).slice(2,12)
  launchSave(next,false)
 }
 function choose(code){
  const s=getState(),y=s?.year,page=getPage()
  const a=code.split(':'),op=a[1],k=a[2],h=a[3]
  if(op==='launch'){rememberStart();return go('yLaunch')}
  if(op==='resume'){
   const old=savedYear()
   if(old)return launchSave(old,true)
   rememberStart();return go('yLaunch')
  }
  if(op==='access'){access=k;return refresh()}
  if(op==='look'){avatar.look=+k;return refresh()}
  if(op==='scope'){seek=k;return refresh()}
  if(op==='start'){
   keyToLoad=''
   if(prior)return go('yConfirm')
   return recreate()
  }
  if(op==='overwrite'){
   if(!keyToLoad)return recreate()
   const checkpointSave=savedYear(yearKey+'.'+keyToLoad)
   if(!checkpointSave||checkpointSave.year.code!==y.code)return tip('这个章节没有可用的存档。')
   checkpointSave.photo=s.photo
   launchSave(checkpointSave,false);return
  }
  if(op==='abort')return go(keyToLoad?'yRewind':'yLaunch')
  if(!y)return
  if(op==='leave')return front()
  if(op==='phone'||op==='tab')return go(k||'yToday')
  if(op==='photo'&&y.at==='ending'){
   pair=k==='pair'
   if(host.region()!==0||host.position().x< -3900)warp(annual.point('tree'),true)
   try{
    print=keepsake(host,area,s,pair)
    go('yPhoto')
   }catch(err){
    console.warn('无法生成合影',err);tip('相机没有对好焦，请稍后重试。')
   }finally{host.refresh()}
   return
  }
  if(op==='report'){print='';return go('yReport')}
  if(op==='check'){keyToLoad=k;return go('yConfirm')}
  if(op==='rewind')return go('yRewind')
  if(op==='album'){ctx.showAlbum();return}
  if(op==='back')return close()
  if(op==='restart'){stepTo(s,'lock');return close()}
  if(op==='scene'||op==='skip')return arrive(s,op==='skip')
  if(op==='to'||op==='locate'){
   if(!stepTo(s,k))return
   y.drift=''
   close();return
  }
  if(op==='choice')return finish(s,k)
  if(op==='next')return nextPage(s)
  if(op==='lab'){prepareLab(s);save();return go('yLab')}
  if(op==='edit'){
   if(page!=='yLab')return
   const sc=sheet.querySelector('.el-content')?.scrollTop
   changeLab(s,a.slice(2).join(':'));save();refresh()
   if(sc)sheet.querySelector('.el-content').scrollTop=sc
   return
  }
  if(op==='submit'){
   const score=labResult(s)
   if(!score)return
   return finish(s,'submit',score)
  }
  if(op==='game'){
   if(!['yLab','yReply','yFace'].includes(page))return
   if(y.at!=='bell'&&!y.lab?.team?.trace?.length&&!y.team?.trace?.length)return
   movie=game;returnTo=page
   host.campus()
   return go('yMovie')
  }
  if(op==='angle'||op==='lastplay'||op==='nextplay')return game.change(op)
  if(op==='concert'){
   movie=duo;returnTo=y.at==='bell'?'yFace':'yReply'
   if(!['lunch','bell'].includes(y.at))return
   if(!poseAt(s)&&y.at==='lunch')stepTo(s,'band')
   return go('yMovie')
  }
  if(op==='curtain'){
   if(movie===game){area.update(s,.05,host.position());host.refresh()}
   return go(returnTo)
  }
  if(op==='again')return movie.repeat()
  if(op==='quiet'||op==='loud')return movie.change(op==='quiet'?-1:1)
  if(op==='stage')return go('yStage')
  if(op==='halt'){stage.stop();return go('yLab')}
  if(op==='retry'){
   const w=y.lab.weight
   y.lab=null;prepareLab(s)
   if(w!=null)y.lab.weight=w
   save();return go('yLab')
  }
  if(op==='play'){
   const parts=(page==='yMap'&&y.broadcast?.tracks)||y.mix?.parts||[3,2,0]
   const yes=playCut(parts,y.mix?.pos??1,.68)
   return tip(yes?'正在试听十秒录音。':'请先打开声音。')
  }
  if(op==='contacts')return go('yChat')
  if(op==='where'){ping(s,contact,'你在哪儿？');return talk(s,contact)}
  if(op==='talk')return talk(s,k)
  if(op==='send'||op==='hi'||op==='ask'||op==='repair'){
   const txt=sheet.querySelector('input')?.value||''
   if(op==='ask')invite(s,contact)
   else if(op==='repair')repair(s,contact)
   else if(!ping(s,contact,op==='hi'?'最近在忙什么？':txt))return
   return talk(s,contact)
  }
  if(op==='cancel'){cancelMeet(s);save();return refresh()}
  if(op==='visit'||op==='meet')return meet(s)
  if(op==='regular'&&regulars[k]){
   const r=regulars[k]
   quote={who:k,title:r.name,place:sites[r.place]+'   /   '+r.role,joy:!!y.echo['met/'+k],apron:r.place==='cafe',line:greeting(s,k)}
   save();return go('yFace')
  }
  if(op==='face'||op==='aside'){
   const a=interlude(s)
   if(a&&!a.heard&&(op==='aside'||a.duo.includes(k))){
    const i=op==='face'?0:Number(k)
    if(!a.lines[i])return
    const id=a.duo[i%2],last=i+1===a.lines.length
    quote={who:id,title:a.title,place:sites[a.place]+'　/　'+a.duo.map(userName).join('、'),line:a.lines[i],
     apron:a.place==='cafe'&&id==='saki',phone:last,joy:last&&id!=='kiryu',
     action:last?null:['aside:'+(i+1),'听'+userName(a.duo[(i+1)%2])+'怎么说　→']}
    if(last){
     for(const k of a.duo)remember(y,k,'witness/'+a.k)
     y.echo['overheard/'+a.k]=y.serial
     const sender=a.duo[(i+1)%2]
     send(y,sender,a.after)
     y.journal.unshift({at:'aside',date:y.date,who:sender,title:a.title,reply:a.after,detail:sites[a.place]+'　·　'+a.duo.map(userName).join('、')})
     save()
    }
   }else{
    if(op==='aside'||!classmates[k])return
    quote={who:k,title:userName(k),place:classmates[k].role,line:personal(s,k),phone:true,apron:k==='saki'&&timetable(s).out[k]?.place==='cafe'}
   }
   return go('yFace')
  }
  if(op==='souvenir'){
   const bike=k==='wash'
   quote={title:bike?'没有人抢先':'第六个人',who:bike?'zhou':'riku',place:sites[bike?'gate':'court'],
    detail:bike?'刹车线和轮圈都擦干净了。车筐里放着一张很小的纸条。':'背心已经洗过了，肩上还有晾衣夹的印子。',
    line:bike?'说好最后一个到，全社都替你洗车。下回让我们几个也试试。':y.team?.trace?.at(-1)?.id===3?'小野说你最后那球传得漂亮。六号，明天还来吗？':'我算了下，以后就算我去值晚班也能轮换了。明天七点，别忘了。',phone:true,joy:true}
   return go('yFace')
  }
  if(op==='watch')return watch(s,k)
  if(op==='life')return go('yLife')
  if(op==='job'){
   if(lifeReason(s,k))return
   if(!stepTo(s,k==='shift'?'cafe':k))return
   const info=job(s,k)
   close();tip(info);return
  }
 }
 return {choose,render,portraitState,hand,titleButton,currentLabel,
  leaveRoom(){getPage()==='yStage'?stage.end():movie.stop()},
  frame(t){getPage()==='yStage'?stage.draw(t):movie.draw(t)},keydown:stage.keydown,
  get destination(){return annual.destination(getState())}}
}
