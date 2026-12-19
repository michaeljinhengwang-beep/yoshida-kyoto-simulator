import {icon,dayName,minute,note,section} from './electiveStudyTools.js'
import {stopCut} from './electiveStudyAudio.js'
import {startLab,labView,labAction,labResult} from './electiveStudyLabs.js'

// All times are local minutes in this fictional trial week.
// d, start, end, short name, first assignment, assessment, stat, contact
const catalog={
 psych:[0,645,720,'心理学','看懂场边的停顿','观察记录','talk','riku'],
 photo:[0,900,990,'摄影课','留住转角和入口','组照讲评','creative','mio'],
 seminar:[1,540,630,'新生研讨课','一张能带路的照片','提交初稿','academic','kiryu'],
 cs:[1,645,720,'计算机科学','写个入口推荐器','程序实测','academic','kiryu'],
 econ:[1,810,900,'生活经济学','定价与备货','摊位账本','academic','riku'],
 sound:[1,810,900,'声音采集','球赛最紧张的十秒','片段盲听','creative','mio'],
 group:[3,540,630,'分组汇报','给第一次来的人','现场答辩','talk','kiryu'],
 social:[3,645,720,'社会学','谁还没有被问到','采访纪要','talk','aoi'],
 sport:[3,810,900,'运动与体能','三个人的第四人','两局试阵','fitness','riku'],
 design:[3,810,900,'信息设计','隔着人群看路牌','入口实测','creative','mio'],
 lit:[4,540,630,'日语文学','午休的三行短诗','朗读会','charm','aoi']
}
const mandatory=['seminar','group']
const ids=Object.keys(catalog)
const options=ids.filter(id=>!mandatory.includes(id))
const statNames={fitness:'体能',talk:'沟通',creative:'创造力',academic:'学术',charm:'魅力'}
const clash={econ:'sound',sound:'econ',sport:'design',design:'sport'}
const lunch=['组队走访','球馆试训','午间演出 / 球馆约练','教授答疑','自主安排']
const title=id=>catalog[id][3]
function slot(id){
 const [d,a,z]=catalog[id]
 return dayName(d)+' '+minute(a)+'–'+minute(z)
}
export function initStudy(s){
 return s.study??={selected:[],works:{},team:null,last:null,attendance:{}}
}
export function classesAt(s,d=s.d){
 const t=initStudy(s)
 return ids.filter(id=>catalog[id][0]===d&&(mandatory.includes(id)||t.selected.includes(id))).map(id=>{
  const [,at,end,label]=catalog[id]
  return {at,end,id,label,place:id==='sport'?'gym':'hall',code:'learn:course:'+id}
 })
}
export function studyReport(s){
 const t=initStudy(s)
 const all=Object.values(t.works)
 const passed=all.filter(w=>w.score>=60).length
 return {credits:0,passed,failed:all.length-passed,average:all.length?Math.round(all.reduce((sum,x)=>sum+x.score,0)/all.length):0}
}
export function studyDay(s,ctx){
 initStudy(s)
 if(ctx?.ui?.study?.id)ctx.ui.study=null
 stopCut()
}
function offer(s,id){
 const t=s.study,[d,at,end,,,,stat]=catalog[id]
 const gym=id==='sport',fixed=mandatory.includes(id)
 const booked=t.selected.includes(id)||fixed
 const sameDay=d===s.d
 const checked=!!t.attendance[id]
 const scheduled=sameDay&&booked&&s.time<end&&!checked
 const cost=gym?12:6
 const prior=t.works[id]
 const level=!prior?(scheduled?3:2):scheduled?1:0
 const label=scheduled?'到课':gym&&s.d===2&&s.time>=720&&s.time<780&&!s.flags?.wed?'球馆约练':prior?'重练':fixed?'复盘':'自主试听'
 // A class includes waiting time if opened from the morning schedule.
 const minutes=scheduled?end-s.time:(gym?40:25)
 const interrupted=classesAt(s).filter(a=>a.id!==id&&!t.attendance[a.id]&&a.end>s.time&&a.at<s.time+minutes).map(a=>a.label)
 const place=gym?'gym':'hall'
 const effects={energy:-cost,[stat]:level}
 return {scheduled,level,label,place,minutes,effects,interrupted,detail:minutes+' 分钟 · 精力 −'+cost+(level?' · '+statNames[stat]+' +'+level:' · 不重复加点')+(scheduled&&s.time<at?' · 含等候':'')}
}
function header(ctx,tab){
 return '<div class="els-tabs">'+[['home','我的课表'],['select','试听与换课']].map(([key,txt])=>
  ctx.btn('learn:'+key,txt,'els-btn '+(tab===key?'picked':''))).join('')+'</div>'
}
function plan(s,ctx){
 const t=s.study
 const add=(code,inner,style='')=>ctx.btn('learn:'+code,inner,'els-btn '+style)
 return header(ctx,'home')+section('第一周 · 4 月 6 日至 12 日',t.selected.length+' 门选修 · 2 次共同课')+
  '<div class="els-plan">'+lunch.map((midday,d)=>{
   const rows=classesAt(s,d)
   function entry(r){
    const attended=t.attendance[r.id]
    return add('course:'+r.id,'<small>'+minute(r.at)+'–'+minute(r.end)+'</small><strong>'+r.label+'</strong>'+(attended?icon('tick'):icon('next')),'slot'+(attended?' checked':''))
   }
   const am=rows.filter(a=>a.at<720),pm=rows.filter(a=>a.at>=780)
   const empty=(period)=>'<div class="els-gap">'+period+'空堂</div>'
   return '<div class="els-day'+(s.d===d?' today':'')+'"><div><small>04 / '+String(6+d).padStart(2,'0')+'</small><strong>'+dayName(d)+'</strong></div><div>'+
      (am.map(entry).join('')||empty('上午'))+'<div class="els-noon"><small>午间</small>'+midday+'</div>'+
      (pm.map(entry).join('')||([1,3].includes(d)?add('select',d===1?'＋ 经济 / 录音':'＋ 体能 / 设计','slot free'):empty('下午')))+'</div></div>'
  }).join('')+'</div>'+
  note('周三没有课','可以约陆打两局球，也可以把午休留给葵。周六、周日自由安排。')+
  (t.last?note('上次练习 · '+title(t.last.id)+'　'+t.last.score+' 分',t.last.summary,'review'):'')+
  (s.d===2?add('course:sport',icon('sport')+'球馆半场练习 · 40 分钟','wide-cta'):'')
}
function select(s,ctx){
 const t=s.study
 return header(ctx,'select')+
   note('试听周 · 可以换课','同一时段只留一门。退选不清除作品。未选也可以自主练习，课表内签到能多获得 1 点能力。')+
   [['周二下午 · 二选一',['econ','sound']],['周四下午 · 二选一',['sport','design']],['其他时段',options.filter(id=>!clash[id])]].map(([heading,list])=>
    section(heading)+
    '<div class="els-tiles">'+list.map(id=>{
      const on=t.selected.includes(id),replace=t.selected.includes(clash[id])
      const [, , ,name,project,exam,key]=catalog[id]
      const act=(op,txt,style='')=>ctx.btn('learn:'+op+':'+id,txt,'els-btn '+style)
      return '<article class="els-card'+(on?' active':'')+'"><div class="els-cartouche">'+icon(id)+'<b>'+name+'</b></div>'+
        '<small>'+slot(id)+' · '+statNames[key]+'</small><div>'+project+'</div><small>考核 · '+exam+(t.works[id]?'　已练 '+t.works[id].score:'')+'</small>'+
        '<div class="els-pills">'+act('course','体验')+
        act('toggle',on?'已选 · 退选':replace?'替换'+title(clash[id]):'＋ 选课',on?'remove':'picked')+'</div></article>'
     }).join('')+'</div>').join('')
}
function exercise(s,ctx,u){
 const {id,x}=u,t=s.study
 const b=(code,html,css='')=>ctx.btn('learn:work:'+code,html,'els-btn '+css)
 const o=offer(s,id)
 const body=labView(id,x,s,b)
 const answer=labResult(id,x,s)
 const later=catalog[id][0]>s.d&&mandatory.includes(id)
 return '<div class="els-tools">'+ctx.btn('learn:'+(u.back||'home'),icon('back')+'返回','els-btn back')+
    '<div><b>'+title(id)+'</b><small>'+slot(id)+'</small></div></div>'+
    '<div class="els-title">'+icon(id)+'<strong>'+catalog[id][4]+'</strong></div>'+
    '<div class="els-cost">'+o.label+' · '+o.detail+'</div>'+
    (o.interrupted.length?note('时间重叠','提交后会占用「'+o.interrupted.join('、')+'」的时间。'):'')+
    (later?note('还没开课','可以预演，到了'+dayName(catalog[id][0])+'再正式提交。'):'')+body+
    (answer.ready&&!later?ctx.btn('learn:submit:'+id,icon('tick')+(o.scheduled?'交作业并签到':id==='sport'?'结束训练':'保存作品')+' · '+o.minutes+' 分钟','els-btn wide-cta'):
      !later?'<div class="els-pending">'+(answer.hint||'完成练习后可以提交')+'</div>':'')+
    (t.works[id]?'<p class="els-hint">本周最佳 '+t.works[id].score+' 分 · 保留最好成绩</p>':'')
}
export function studyView(s,ctx){
 initStudy(s)
 const u=ctx.ui.study||{}
 const body=u.id&&ids.includes(u.id)?exercise(s,ctx,u):u.tab==='select'?select(s,ctx):plan(s,ctx)
 return '<div class="els">'+body+'</div>'
}
function submit(s,ctx,u){
 const {id,x}=u, t=s.study
 const result=labResult(id,x,s), o=offer(s,id)
 if(!result.ready||mandatory.includes(id)&&catalog[id][0]>s.d)return
 if(s.time+o.minutes>=1440){ctx.tip('今天留给练习的时间不够了。');return}
 stopCut()
 const first=!t.works[id]
 const row={id,d:s.d,score:result.score,summary:result.summary,details:result.details}
 t.last=row
 if(first||result.score>=t.works[id].score)t.works[id]=row
 if(result.team)t.team=result.team
 if(o.scheduled)t.attendance[id]=true
 ctx.ui.study={tab:'home'}
 const memory={sport:'workout',sound:'record',seminar:'seminar'}[id]||'course-'+id
 if(first)ctx.bond?.(catalog[id][7],memory,result.score>=75?2:1)
 ctx.finishCourse(id,result.score)
 ctx.done(title(id)+' · '+result.score+' 分',result.summary,o.minutes,o.effects,o.place)
}
// The shell replaces the panel on every input. Keep the player's eyes
// and keyboard focus on the active controls, especially on small screens.
function repaint(ctx){
 const doc=globalThis.document
 const panel=()=>doc?.querySelector('.el-content .els')?.closest('.el-content')
 const top=panel()?.scrollTop
 const key=doc?.activeElement?.dataset?.e
 ctx.refresh()
 const next=panel()
 if(!next)return
 if(top!=null)next.scrollTop=top
 if(key)Array.from(next.querySelectorAll('[data-e]')).find(el=>el.dataset.e===key)?.focus({preventScroll:true})
}
export function studyAction(s,code,ctx){
 const t=initStudy(s),[op,sub,arg]=code.split(':')
 const u=ctx.ui.study||{}
 if(op==='work'&&u.id&&ids.includes(u.id)){
  labAction(u.id,u.x,sub,Number(arg),s,ctx)
  repaint(ctx);return true
 }
 if(op==='submit'&&u.id===sub&&ids.includes(sub)){submit(s,ctx,u);return true}
 if(op==='toggle'&&options.includes(sub)){
  const remove=t.selected.includes(sub)
  t.selected=t.selected.filter(v=>v!==sub&&v!==clash[sub])
  if(!remove)t.selected.push(sub)
  ctx.ui.study={tab:'select'}
  ctx.save();repaint(ctx)
  return true
 }
 stopCut()
 if(op==='course'&&ids.includes(sub)){
  ctx.ui.study={id:sub,x:startLab(sub,s),back:u.tab==='select'?'select':'home'}
 }else if(op==='select'||op==='home'||op==='exam'){
  ctx.ui.study={tab:op==='select'?'select':'home'}
 }else return false
 ctx.go('learn')
 return true
}
