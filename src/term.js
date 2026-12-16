// First semester. A day advances only on a deliberate action. All transitions
// are local and serialisable, including unfinished invitations and replies.
import {workoutResult,exercises} from './training.js'
import {reviseEvent,planned,execute,incident,resolveIncident,evening} from './termBlocks.js'
import {finishRain} from './rainWalk.js'
import {placeAt} from './cycling.js'
import {course,learn,preparedness,mistake,sketches,targetUnit,tree} from './calculus.js'
import {life,rememberRun,bond,remember,grow,chatMemory,dailyMessage} from './life.js'
export const year=2026
export const slots=['上午','下午','傍晚','夜间']
export const hours=[9*60,14*60+30,18*60+10,21*60+40]
export const months=['不太顺利的大学生活','逐渐成为习惯','第一次挫折','各自努力的夏天','没有理由的星期三']
export const finales=['每周三，鸭川见','最好的朋友','全优生','一起补考吧','渐行渐远']
export const days=['一','二','三','四','五','六','日']
export const dates={rain:44,mid:64,cancel:65,pledge:93,last:114,final:116,marks:119,empty:121}
export const plans={
 balance:['平衡','听课、练习和运动交替，周末多休息。'],
 solver:['备考','每天留时间独立解题，夜里准时睡。'],
 tutor:['听讲','课堂和听解说排得很满，几乎不动笔。'],
 runner:['运动','晨练、上课，课后去健身房。'],
 together:['相伴','尽量留时间与凛散步、吃饭。'],
 own:['自定义','按你排好的四个时段过日子。']
}
export const options={
 lecture:['听课','课堂','理解概念，积累例题','hall'],
 read:['读教材','阅览','补足基础，稍微减压','books'],
 practice:['独立刷题','刷题','动笔练习，增强解题能力','shelf'],
 review:['整理错题','复盘','把以前的错误重新做一遍','silent'],
 jog:['河边轻跑','慢跑','训练耐力，放松心情','bank'],
 gym:['健身房','训练','六项器械与拉伸','gym'],
 meal:['吃份定食','午餐','恢复精力，改善下次训练状态','cafe'],
 rest:['放空一会儿','放松','恢复精力，缓解压力','tree'],
 sleep:['回家睡觉','睡觉','睡到明天早上','home'],
 late:['熬夜复习','熬夜','多一轮练习，减少睡眠','night'],
 coach:['听凛讲题','听讲','她会带着你推导例题','commons'],
 teach:['把题讲给凛','互教','合上答案，自己从头推导','commons'],
 screening:['独自看短片','放映厅','去附图三楼，看一部无声动画','screen'],
 film:['一起看电影','电影','去三楼挑一部老电影','media'],
 walk:['去鸭川散步','散步','沿着河堤走一段路','bank'],
 dinner:['一起吃饭','吃饭','找一张靠窗的双人桌','cafe'],
 team:['一块儿自习','自习','各做各的，最后交换笔记','books'],
 run:['按约定去跑步','赴约','沿鸭川跑一段，配合她的节奏','bank'],
 cancel:['提前请假','请假','告诉凛，今天没法一起跑','home'],
 miss:['不去赴约','失约','没有提前告诉她','home'],
 free:['自己安排','独处','留一点时间给自己','tree']
}
export const datesOut=['dinner','walk','film','team']
export const datesText={dinner:'一起去吃饭吗？我想坐靠窗的位子。',walk:'要不要沿河散散步？今天不计时。',film:'三楼有场老电影，要去看吗？',team:'一起自习吗？我带了两份空白试卷。'}
export const tests=[
 [
  ['设 f(x) = x² + 3x。f′(2) 等于多少？',['4','7','10'],1,'先求导得到 2x + 3，再把 2 代进去。'],
  ['当 x 趋近于 0 时，sin(x) / x 的极限是？',['1','0','不存在'],0,'用弧度表示角度，这是一个基本极限。'],
  ['曲线 y = x² 在 x = 1 处的切线是哪条？',['y = x','y = 2x + 1','y = 2x − 1'],2,'斜率是 2，直线经过 (1, 1)。']
 ],[
  ['从 0 到 2，函数 3x² 的定积分是多少？',['6','4','8'],2,'一个原函数是 x³，上下限代入后相减。'],
  ['f(x) = e 的 2x 次方。f′(0) 等于多少？',['2','1','0'],0,'链式法则还要乘上内层函数的导数 2。'],
  ['面积函数 A(t) = ∫₀ᵗ (1 + x²) dx。A′(1) 是？',['4/3','2','1'],1,'由微积分基本定理，A′(t) = 1 + t²。']
 ]]
export const dayInfo=d=>{const v=new Date(Date.UTC(year,3,6+d)),m=v.getUTCMonth()+1,t=v.getUTCDate();return {m,t,w:d%7,date:m+'月'+t+'日',week:'星期'+days[d%7]}}
export const chapter=s=>Math.min(4,dayInfo(s.d).m-4)
const clip=(v,t=100)=>Math.max(0,Math.min(t,Math.round(v*100)/100))
function shift(s,changes){
 for(const [k,v] of Object.entries(changes))s[k]=clip(s[k]+v)
}
export function firstTerm(){
 const s={version:1,d:0,p:0,notice:0,place:'board',plan:'balance',custom:['lecture','practice','rest','sleep'],
   know:24,solve:11,fit:16,energy:86,stress:18,food:0,trust:0,heart:0,rKm:.84,
   runs:0,attend:0,missed:0,excused:0,dates:0,studied:0,hours:0,taught:0,wrong:0,
   fatigue:0,slept:0,late:0,rinLearn:0,mid:null,final:null,rinScore:null,results:false,ran5:false,
   note:[],log:[],messages:[],unread:0,pending:null,nextId:1,casualDay:-1,asks:0,
   invite:null,afterRun:false,rain:false,dinner:false,crisis:'',pledge:false,nightTalk:false,
   lastKm:0,pace:0,freeChats:0,route:'',ending:null,film:null,replyStep:0,open:false,
   paid:false,bookmark:false,met:false,finished:false,planRuns:0,replyCounts:{},lastDate:-9}
 course(s)
 return s
}
export const hasContact=s=>s.notice>=2
export const inviteOK=s=>s.met&&chapter(s)>=1&&s.d<dates.final&&!s.finished
export const busyRin=s=>s.d>=dates.cancel&&s.d<=68||s.d===dates.final||s.d===dates.mid
export const ink=s=>s.finished&&s.ending===0?'明天也见。':busyRin(s)?'正在自习':s.p===3?'静音中':s.d===44?'借一把伞。':s.d>=114?'夏休み':s.pledge?'这次不讲答案。':['找一名跑伴。','练习跑到桥下。','喜欢收集车票。','下雨天也要吃饭。','五公里，练习中。','这个暑假。'][bond(s)]
export const eventAt=(s,d=s.d,p=s.p)=>{
 if(s.finished)return ''
 if(s.notice<2&&!s.independent)return s.notice?'contact':'board'
 if(s.independent&&d!==dates.mid&&d!==dates.final&&d!==dates.marks)return reviseEvent(s,d,p)
 if(d===dates.mid&&p===0)return 'mid'
 if(d===dates.cancel&&p===1)return 'cancelled'
 if(d===dates.cancel&&p===3&&!s.crisis)return 'night'
 if(d===dates.pledge&&p===0)return 'pledge'
 if(d===dates.final&&p===0)return 'final'
 if(d===dates.marks&&p===0)return 'marks'
 if(d%7===2&&p===1&&d<=dates.last)return d===dates.rain&&s.met?'rain':d===dates.last?'five':'wed'
 if(s.invite&&s.invite.d===d&&s.invite.p===p)return 'invite'
 if(s.afterRun&&d===s.d&&p===2)return 'after'
 return reviseEvent(s,d,p)
}
export const eventNames={unlock:'期末倒计时 · 14 天',incident:'计划外的小插曲',evening:'在模拟卷的最后一页',board:'公告栏上的手写招募',contact:'给招募人发消息',mid:'微积分 · 期中考试',cancelled:'被取消的约定',night:'还亮着的那盏灯',pledge:'离期末还有三周',final:'微积分 · 期末考试',marks:'查收成绩',wed:'与浅野凛一起跑步',five:'与浅野凛一起跑步',rain:'雨里的消息',invite:'与凛见面',after:'跑完以后'}
// The walk from the library to the canteen fits between the evening
// and night slots. It never intercepts the player's "next event" button.
export const supperMenu={
 rice:['亲子丼','补充精力'],
 udon:['狐狸乌冬','减轻压力'],
 split:['各点一种，分着吃','多坐一会儿']
}
export const supperOpen=s=>{
 if(s.finished||!s.met||s.p!==3||s.d%7!==2||s.d>=dates.last||s.independent)return false
 const prev=s.log.at(-1),run=s.log.at(-2)
 return prev?.d===s.d&&prev.p===2&&['teach','team','coach'].includes(prev.what)&&run?.d===s.d&&run.what==='run'
}
export const wallTime=s=>{
 const when=supperOpen(s)?19*60:s.afterRun&&s.p===2?17*60:eventAt(s)==='wed'||eventAt(s)==='five'?15*60:hours[s.p]
 return when+Math.min(119,s.life?.bikeMinutes||0)
}
export function supper(s,key){
 if(!supperOpen(s)||!Object.hasOwn(supperMenu,key))return
 const b=life(s),split=key==='split',rice=key==='rice',same=b.lastDish===key
 const k=b.suppers||0,shy=bond(s)<2
 const first=[
  '收起笔记走到餐厅。两份晚饭还冒着热气。',
  '凛|再问一题。你跑了八百米，我也跑了八百米。',
  '我|两个人一共一千六？',
  '凛|不对。请问我们现在，饿不饿？'
 ]
 const dishes={
  rice:['凛|碗边那一小块蛋，不喜欢吃吗？','我|舍不得。习惯把最好的留到最后。','她把自己那一块也夹了过来。'],
  udon:['凛|油豆腐都泡到汤里去了。','我|这样才好吃。','她拿筷子轻轻一按。等到最后，才把那块夹起来。'],
  split:shy?['我|我想尝尝你那份，拿一小碗来换？','她认真地把两份都分成一半。连葱花也分了。']:
   ['凛|上次还拿大碗比，想着怎么分才算公平。','我|现在呢？','凛|你的那份好吃一点。']
 }
 let lines=k===0&&s.runs===1?first:dishes[key]
 if(k>0&&same)lines=[
  '凛|我就知道。还没走到窗口，你就已经在看那边了。',
  '我|上次来，我点的什么？','凛|'+supperMenu[key][0]+'。你连坐的位置都没换。'
 ]
 if(s.d>=70&&s.d<=80&&s.nightTalk)lines=[
  '我们没有把习题册带来。','凛|上个星期，一个人吃的时候，才发现这首曲子好长。',
  '我|今天还长吗？','凛|……咦，已经放完了。'
 ]
 if(s.d>=107)lines=[
  '她把用过的餐券翻过来，在背面写日期。','我|这张也留着吗？',
  '凛|最早那张已经褪色了。我怕记不清，就从四月那张开始，一张一张描过了一遍。'
 ]
 settle(s);stamp(s,'supper')
 b.suppers=k+1;b.lastDish=key;b.district='campus';b.bikeMinutes=0
 shift(s,{energy:rice?27:18,stress:key==='udon'?-18:-8,food:27,trust:same?0:1,heart:split&&!same?1:0})
 remember(s,'supper','一节微积分，一趟鸭川，还有窗边那张两个人的餐桌。')
 s.lastDate=s.d
 return scene('cafe','晚上七点 · '+supperMenu[key][0],lines,{pair:true,supper:key})
}
export function nextEvent(s){
 if(s.finished||s.d>=dates.empty)return null
 for(let d=s.d;d<dates.empty;d++)for(let p=d===s.d?s.p:0;p<4;p++){
  const e=eventAt(s,d,p)
  if(e)return {d,p,e,label:e==='invite'?options[s.invite.id][0]:eventNames[e]}
 }
 return null
}
export function line(s,me,body,kind=''){
 const item={id:s.nextId++,d:s.d,p:s.p,me,body,kind}
 s.messages.push(item)
 if(!me)s.unread++
 if(s.messages.length>300)s.messages.splice(0,s.messages.length-300)
 return item
}
const memo=(s,body)=>s.note.push({d:s.d,p:s.p,body})
const scene=(place,title,lines,extra={})=>({place,title,lines,...extra})
function stamp(s,what){
 s.log.push({d:s.d,p:s.p,what})
 if(s.log.length>520)s.log.shift()
}
function settle(s){
 if(s.pending){line(s,false,s.pending.body);s.pending=null}
}
function wake(s){
 const b=life(s)
 dailyMessage(s,(t,k)=>line(s,false,t,k))
 if(b.midGrade&&s.d>=b.midGrade.day){
  s.mid=b.midGrade.total
  memo(s,'期中 '+s.mid+' 分。'+b.midGrade.note)
  shift(s,{stress:s.mid<60?16:4})
  if(hasContact(s))line(s,false,'期中放榜了，手机的「状态」里可以查。那道切线题，我交卷后才想起要验坐标。')
  b.midGrade=null
 }
 if(s.d===dates.rain&&s.met){
  s.rain=true
  line(s,false,'下得好大。我带的伞在校门口就翻过去了。')
 }
 if(s.d===dates.cancel&&hasContact(s)){
  line(s,false,'今天不跑了。抱歉。')
 }
 if(s.d===30&&s.met)line(s,false,'天气预报说有风。我把书签夹在书里了。上次被吹跑，你追得比跑步还快。')
 if(s.d===79&&s.met&&s.trust>=24)line(s,false,s.nightTalk?'上次你在学習室门外等我，我其实看见了。谢谢你没催我。':'前阵子没好好回你消息。今天慢慢来，好吗？')
 if(s.d===100&&s.pledge)line(s,false,'我把答案页用夹子夹住了。你先讲，我听。')
 if(s.d===114&&hasContact(s))line(s,false,s.runs>=7?'今天我想从第一步跑到最后一步。能帮我拿着表吗？':'最后一个周三了。今天想去河边走走。')
 if(s.d===25||s.d===56||s.d===86) memo(s,months[chapter(s)])
}
function next(s,what,night=false){
 const b=life(s)
 b.district=placeAt(options[what]?.[3]||what);b.bikeMinutes=0
 settle(s);stamp(s,what);s.afterRun=false
 if(s.d>=dates.empty){s.p=Math.min(3,s.p+1);return}
 if(s.p===3||night){
   const awake=what==='late'
   s.late=awake?s.late+1:0
   if(awake)s.slept++
   const recovery=(awake?14:45)+Math.min(13,s.fit*.08+.095*(b.body.recovery-26))+(night&&s.p<3?14:0)
   shift(s,{energy:recovery,stress:awake?6:-11,fatigue:awake?16:-14,food:-17})
   s.d++;s.p=0;s.asks=0;wake(s)
 }else s.p++
 revealWalk(s)
}
export function pinNotice(s){
 if(s.notice===0){s.notice=1;memo(s,'公告栏 · 一张用蓝笔写的招募纸。')}
}
export function independent(s){
 if(s.finished||s.notice>=2)return false
 if(!s.independent)memo(s,s.notice?'先按自己的节奏生活。招募纸上的联系方式，我抄进了笔记本。':'先把自己的生活安排好，过几天再看看公告栏。')
 s.independent=true
 return true
}
export function reachOut(s){
 if(s.notice!==1||s.finished||s.d>=dates.last)return false
 s.notice=2;s.independent=false
 line(s,true,'你好，公告栏上那张找跑伴的纸，是你贴的吗？')
 line(s,false,'是的！我是浅野凛。你也上周一的微积分课吗？')
 line(s,true,'嗯。我刚拿到试卷。我们两个应该很需要对方。')
 line(s,false,'那就星期三下午三点，出町柳那边的河堤。看见蓝色发带就是我。')
 memo(s,'手机里多了一个名字，日程里多了一个星期三。')
 return true
}
export function available(s){
 if(eventAt(s)||s.finished||s.d===dates.empty&&s.p===3)return []
 const m=chapter(s),all=['read','jog','rest','meal']
 if(s.p===0&&s.d%7<5&&s.d<116)all.unshift('lecture')
 if(m>0)all.push('practice','review','gym')
 if(s.p===3)return ['sleep','late']
 all.push('screening')
 if(s.p===2&&s.d<dates.empty)all.push('sleep')
 return all
}
function study(s,n,q,effort,score=0){
 const f=(.56+.44*Math.min(1,s.energy/48))*(1-.0053*s.stress)*(1-.004*s.fatigue)
 shift(s,{know:n*f,solve:q*f,energy:-effort,stress:effort*.42+score})
 s.hours++
}
function eat(s){
 shift(s,{energy:27,stress:-9,food:32})
}
function train(s){
 grow(s,{endurance:.945,balance:.29,recovery:.379,fat:-.041})
 const drained=s.energy<28||s.fatigue>52
 shift(s,{fit:1.23*(drained?.33:1)*(1+s.food*.003),
  stress:drained?6:-8,fatigue:7*(drained?1.4:1),energy:-18+s.fit*.073,food:-9})
}
function regular(s,id,session){
 if(!session?.studied)learn(s,id)
 switch(id){
  case 'lecture':study(s,1.22,.025,11);break
  case 'read':study(s,.75,.025,8,-5);break
  case 'practice':study(s,.21,session?.assisted?.05:1.08,18);if(!session||session.assisted)s.wrong++;break
  case 'review':study(s,.39,session?.assisted?.08:s.wrong?1.34:.53,13,-2);if(!session?.assisted)s.wrong=Math.max(0,s.wrong-1);break
  case 'gym':workoutResult(s,session?.workout);break
  case 'jog':train(s);break
  case 'late':study(s,.56,session?.assisted?.114:.84,23,6);if(!session||session.assisted)s.wrong++;break
  case 'meal':eat(s);break
  case 'screening':shift(s,{energy:13,stress:-16,fatigue:-5});break
  case 'rest':shift(s,{energy:21,stress:-14,fatigue:-8});break
  case 'sleep':break
  default:throw Error('Unknown ordinary action '+id)
 }
}
const ordinary={
 lecture:['教授把一道长题留在了黑板上。','我跟上了这一行。下次要试试，不看笔记能不能自己写出来。'],
 read:['翻到昨天折过角的那一页，终于弄清了那个符号的意思。','合上书，窗外的自行车铃响了两声。'],
 practice:['第一遍写错了。换一张白纸，再算一遍。','做对的那一题，我没翻过一次答案。'],
 review:['红笔划掉了一个老错误。','把漏掉的条件抄到本子最上面。明天记得先看它。'],
 jog:['沿着河堤跑了一圈。汗把刘海贴在了额头上。','跑到桥下的时候，喘气声被车轮声盖住了。'],
 gym:['做完最后一组。明天从楼梯上下来，大概会有点费劲。','把哑铃放回去。镜子里的人看上去精神了不少。'],
 rest:['风把树影吹得晃来晃去。难得没想着下一件事。','和一只麻雀分了十分钟的清闲。'],
 meal:['热汤、米饭、刚出锅的煎鱼。比只喝咖啡好多了。','吃饱了。把温热的茶杯捧在手里。'],
 late:['钟过了十二点。最后一道题算对了，明早的闹钟却只剩五个小时。','看到同一行字第三遍，我终于肯合上书了。'],
 sleep:['把手机翻过去。窗帘的缝里慢慢亮起来。','这一觉睡到了闹钟响起。']
}
export function activity(s,id,session){
 if(!available(s).includes(id))return
 const [, , ,place]=options[id],tired=s.energy<26||s.stress>73
 if(id==='lecture'){
  const unit=targetUnit(s,'lecture'),newTopic=!course(s).units[unit].open
  regular(s,id);next(s,id)
  return scene('hall','微积分 Ⅰ · '+tree[unit][0],[
   newTopic?'教授在黑板上写下新一节的题目。手机的知识树里也多了一页。':'我坐在前排，把今天的例题抄在了左边那页。',
   '教授|'+sketches[unit][2],tired?'回过神来，最后一行已经被擦掉了。':'我在旁边留了一块空白，准备下课自己再做一次。'
  ],{lecture:unit,brief:true})
 }
 if(id==='screening'){
  regular(s,id);next(s,id)
  return scene('screen','各駅停車',['三楼放映厅。今天是学生映像社的无声短片《各站停车》。','小小的电车，经过了很长的桥。','放映结束以后，我把片尾曲的名字写在了车票背面。'],{projection:true})
 }
 const msg=ordinary[id][(s.d+s.p+s.hours)%2]
 regular(s,id,session);next(s,id,id==='sleep')
 if(id==='gym'&&session?.workout){
  const {score,id:kind}=session.workout,rate=Math.round(score*100)
  return scene(place,exercises[kind][0]+' · 练习结束',[
   kind==='stretch'?'肩膀松了下来，好像能睡个好觉。':rate>75?'最后一次和第一次一样稳。刚进学校的时候可做不到。':'擦掉额头上的汗。下一组，还是别这么着急了。',
   '本组完成度 '+rate+'%。'+(tired&&kind!=='stretch'?'太累了，今天训练的收益打了折。':'训练记录已经存到手机「状态」里。')],{brief:true})
 }
 return scene(place,options[id][0],[msg,...(tired&&['lecture','practice','review','gym','late'].includes(id)?['累得有点走神，今天只记住了一小半。']:[])],{brief:true})
}

// Keeping a date changes two schedules. No penalty for a cancelled appointment
// when Rin is studying for her own exam.
const outings={
 dinner:[
  ['凛|要不要一人点一个，然后分我一口？','我|那你先选。','凛|我就知道你会答应。我想两个都吃。'],
  ['凛|上次是你付的。这回轮到我了。','我|说好只是一碗面。','凛|所以甜点是我另外请的。'],
  ['凛|高中的时候，我吃饭都把单词卡立在碗边。','我|现在呢？','凛|现在我想听你说，今天又发生了什么。']
 ],
 walk:[
  ['凛|今天可以走得很慢吧。','我|带表了吗？','凛|特地落在家里了。'],
  ['凛|我每次都在数这里有几只石头乌龟。','我|所以有几只？','凛|有人每次走到一半就跟我讲话，我都得从头数。'],
  ['我|这张车票，背面为什么只写桥名？','凛|等以后读到这一页，就能想起那天吹的是哪边的风。']
 ],
 film:[
  ['凛|这片子一句台词都没有。','我|不喜欢吗？','凛|喜欢。终于有人不用讲话也能把爱说清楚了。'],
  ['凛|可以不急着还耳机吗？','我|还想看一遍？','凛|我想记住片尾那首歌的名字。']
 ],
 team:[
  ['凛|这张纸给你，答案朝下。','我|好。三十分钟以后交换。','她的笔尖停了几次。这一次，等她算完的人是我。'],
  ['我|要不要休息一下？','凛|我以前觉得一起学习总得有人负责讲题。','凛|刚刚安安静静的，也很好。']
 ]
}
function spend(s,id,session){
 const desk=id==='team'
 const together=s.energy>=23
 if(desk){if(!session?.studied)learn(s,'team');study(s,.56,session?.assisted?.086:.74,13,-3);s.studied++;s.rinLearn++}
 else if(id==='dinner')eat(s)
 else shift(s,{energy:id==='walk'?-8:3,stress:-12,fit:id==='walk'?.54:0})
 if(!desk)s.dates++
 if(id==='dinner')s.paid=!s.paid
 shift(s,{heart:together?(desk?2:4):1,trust:together?2:1})
 s.lastDate=s.d
}
export function ask(s,id,custom=''){
 if(!inviteOK(s)||!datesOut.includes(id))return
 settle(s)
 line(s,true,custom?String(custom).slice(0,120):datesText[id])
 const decline=body=>{line(s,false,body);return false}
 if(s.invite)return decline('我们已经约好了呀。先见这一面吧。')
 if(busyRin(s)||s.d>=115)return decline('我还在赶复习进度。等考试结束好吗？')
 if(s.lastDate===s.d||s.asks>1)return decline('今天我想留点时间自己待着。下次见。')
 if(s.missed>=4&&s.trust<12)return decline('前几次我在桥下等了好久。先把周三的事说好，可以吗？')
 s.asks++
 for(let d=s.d;d<=s.d+2;d++){
  if([dates.rain,dates.cancel,dates.mid,dates.final,dates.pledge].includes(d)||d>=116||d%7===2)continue
  for(const p of (id==='dinner'?[2]:id==='film'?[1]:[1,2])){
   if(d===s.d&&p<s.p||eventAt(s,d,p)||planned(s,d,p))continue
   const when=(d===s.d?'今天':d===s.d+1?'明天':dayInfo(d).date)+slots[p]
   s.invite={id,d,p}
   line(s,false,'好呀，'+when+'。'+({dinner:'我会早点去占座。',team:'二楼窗边，我带草稿纸。',film:'我去找放映时间！',walk:'还是在老地方碰头。'})[id],'invite')
   return true
  }
 }
 return decline('接下来两天都有安排。你晚点再问我一次？')
}
function planSlot(s){
 const {d,p,plan}=s,w=d%7,m=chapter(s)
 const study=m?'practice':'read',check=m?'review':'read',campus=w<5?'lecture':'read'
 if(s.p===3)return plan==='own'&&s.custom[3]==='late'?'late':'sleep'
 if(plan==='own'){
  const id=s.custom[p]
  if(available(s).includes(id))return id
  return id==='gym'?'jog':id==='lecture'?'read':study
 }
 if(w===6)return ['rest','meal','jog'][p]
 if(plan==='solver')return [campus,d%2?study:check,d%3?study:'meal'][p]
 if(plan==='runner')return ['jog',campus,m&&w%2===0?'gym':'rest'][p]
 if(plan==='tutor')return [campus,'read',d%2?'read':'meal'][p]
 if(plan==='together')return [w%2===0?'rest':'meal',d%2?'read':'jog',inviteOK(s)&&!busyRin(s)&&s.lastDate<=d-4&&d%3!==0&&s.trust>=9?'out':'rest'][p]
 return [campus,w===5||w===1?(m&&d%2?'gym':'jog'):d%2?check:study,w===4?'jog':d%2?'meal':'rest'][p]
}
export function followPlan(s){
 if(eventAt(s)||!planned(s)||s.finished)return
 const slot=execute(s)
 if(!slot)return
 next(s,slot.late?'late':'schedule')
 if(s.p)life(s).district=placeAt(slot.place)
 return scene(slot.place,'按课表度过',[slot.summary+'。'+(slot.late?'为了赶进度，今天又睡晚了。':'这一段时间用完了。')],{brief:true,pair:slot.subjects.includes('date')})
}
export function fast(s,days=999){
 if(eventAt(s)||s.d>=dates.empty||s.finished)return 0
 const start=s.d
 let n=0
 while(s.d<dates.empty&&s.d-start<days&&!eventAt(s)){
  if(planned(s)){followPlan(s);n++;continue}
  const id=planSlot(s)
  if(id==='out'){
   const type=['walk','dinner','film'][(s.d+s.dates)%3]
   spend(s,type);next(s,type)
  }else{regular(s,id);next(s,id,id==='sleep')}
  n++
 }
 s.planRuns++
 return n
}
const weeks=[
 ['凛|你不是很擅长跑步吗？','我|我也没说过啊。','两个人谁也没力气站起来。过了一会儿，她先笑了。'],
 ['凛|今天过了那棵树。','我|上次是哪棵？','凛|我们上次坐在它前面。还有老远呢。'],
 ['凛|我的书签掉了！','那张蓝色车票打着转，我追了二十来步，差点撞上自行车。','凛|这算今天的冲刺训练吧。'],
 ['我|为什么选星期三？','凛|想找一天，能名正言顺地把习题册留在家里。'],
 ['凛|上周我路过这里，你猜我在想什么？','凛|要是今天就是星期三多好啊。'],
 ['凛|高中三年，课间也在做题。有一回大家一起拍照，我都不知道。','我|这次合照叫上你。','凛|好啊。让我站在你旁边吧。'],
 [],
 ['凛|有点奇怪。以前下雨，少跑一次我就高兴。','我|现在呢？','凛|……我有大一点的伞了。'],
 ['我|昨天有道题你一讲我就懂。回家一看，第一行都写不出。','凛|下次我把笔让给你。'],
 [],
 ['凛|我还以为你不会来。','我|我把速度调慢一点。','凛|嗯。今天我不看表。'],
 ['凛|其实你也会害怕吧？','我|怕啊。怕自己做不出来，怕你等太久。','她停下来，陪我重新系紧了鞋带。'],
 ['凛|蝉开始叫了。','我|这么吵，还听得见我吗？','凛|你喘气的声音最清楚。'],
 ['我|这一次换你听我讲。','凛|我不会提示的。','我|你都把手举起来了。'],
 ['凛|我有一道想问你的题。','我|你说。','凛|如果一个人一直朝另一个人跑，这段距离会越来越短吗？'],
 ['凛|你看那边的桥，等会儿我想自己跑过去。','我|那我在桥头等你。','凛|不。陪我一起跑吧。'],
 ['最后一段，她没有再低头看表。','凛|五公里。一次都没停！','凛|这样的话，我们的约定就快结束了呢。']
]
export function target(s){
 const v=s.d===dates.last?5:Math.min(s.d<25?1.7:s.d<56?3.18:4.81,s.rKm)
 return Math.round(v*100)/100
}
export function runWith(s,pace=.78,play=null){
 const e=eventAt(s)
 if(!['wed','five'].includes(e))return
 const last=e==='five',first=!s.met
 const route=Math.floor(s.d/7)
 const ready=s.energy>=24&&s.fit>26&&s.fatigue<84
 pace=clip(pace,1)
 const remarks=play?rememberRun(s,play):[]
 if(!play)grow(s,{endurance:1.18,balance:.26})
 const achieved=last&&s.rKm>=4.55&&s.runs>=8&&ready&&pace>.28
 const km=first?.84:last?(achieved?5:Math.min(4.72,s.rKm)):Math.min(target(s),.86+s.fit*.067+.021*s.energy)
 s.lastKm=Math.round(km*100)/100;s.runs++;s.attend++
 s.met=true;s.pace=pace
 s.rKm=achieved?5:Math.min(4.93,s.rKm+.244+.094*pace+(s.pledge?.05:0))
 shift(s,{trust:3+Math.round(pace*2),heart:1+(s.d>=25&&s.energy>=30?1:0),fit:1.66,stress:-10,energy:-24+s.fit*.125-3*(1-pace),fatigue:7})
 if(first){s.bookmark=true;memo(s,'第一次八百四十米。谁也不擅长跑步。')}
 if(last){s.ran5=achieved;memo(s,achieved?'她第一次一口气跑完了五公里。':'走了最后一段，还是一起到了桥边。')}
 const lines=first?weeks[0]:last&&!achieved?['最后一段我们停下来走了。','凛|还差一点。不过，我已经能跑得比以前远多了。','凛|这样的话，我们的约定就快结束了呢。']:s.missed>=3&&s.trust<18?['凛|今天你来了。','我|对不起，之前让你等了那么久。','凛|下次，来不了就提前和我说吧。']:weeks[route]
 const nick=first?'不到一公里':last?'最后一场例跑':s.lastKm.toFixed(2)+' km'
 next(s,'run')
 if(!last)s.afterRun=true
 const start=play?.crash?['凛|你好厉害啊，跑得这么快。','我|其实我平时经常……','我蹲在了鸭川旁边。凛也蹲下，认真地等我把这句话说完。']:play?.rested&&play.spare?['凛|你是为了等我才说累的吧？','我|……其实我还能跑。']:play?.water?[play.fountain?'在河堤边的饮水台轮流接了水，休息了一会儿。':'便利店的冷气迎面扑过来。我们在屋檐下喝完了水。']:[]
 return scene('bank',nick,[...start,...lines,...remarks],{pair:true,run:true,crash:!!play?.crash})
}
export function turnDown(s,polite){
 if(!['wed','five','invite'].includes(eventAt(s)))return
 if(polite){
  s.excused++;shift(s,{trust:-1,energy:9,stress:-4})
  line(s,true,'今天这次我来不了，对不起，让你调整安排了。')
  line(s,false,'知道啦。谢谢你提前说。我自己去走走。')
 }else{
  s.missed++
  shift(s,{trust:-11,heart:-5,energy:8})
  line(s,false,s.missed>2?'我先回去了。':'我在桥边等了一会儿。你那边还好吗？')
 }
 s.invite=null
 next(s,polite?'cancel':'miss')
 return scene('tree',polite?'改天再约':'落空的下午',[polite?'提前发过消息，空出的一段时间留给了自己。':'手机亮过一次。我看见了，没有点开。'],{brief:true})
}

export function choices(s){
 const e=eventAt(s)
 if(e==='incident')return ['acceptChange','keepPlan',...(incident(s).spare?['buffer']:[])]
 if(e==='evening'){
  const t=life(s).timetable
  return ['stroll','mock',...(t.spare||t.finished>=6?['makeRoom']:[])]
 }
 return ({
  unlock:['schedule','laterPlan'],
  wed:['run','cancel','miss'],five:['run','cancel','miss'],
  after:[s.pledge?'teach':'coach',...(s.d>=25?['team','dinner']:[]),'free'],
  rain:['rainYes','rainNo'],cancelled:['check','respect','cold'],night:['stay','find','replan','distant'],
  pledge:['promise','alone'],invite:[s.invite?.id,'cancel','miss'],marks:['results']
 })[e]||[]
}
export const answers={
 schedule:'打开两周课表',laterPlan:'先用原来的计划',stroll:'好，我来陪你走走。',mock:'我想先把模拟卷做完。',makeRoom:'我留出了时间，我们走吧。',buffer:'用一格机动时间',
 rainYes:'好，我带伞来接你。',rainNo:'刚吃过了。下次一起吧。',
 check:'怎么了？要不要聊聊？',respect:'好，想独处一会儿也没关系。',cold:'随你吧。',
 stay:'留在家里，先复习自己的功课',find:'去学習室24找她，听她说完',replan:'带上两个人的课表去找她',distant:'把手机翻过去，不再等她',
 promise:'最后三周，我们换个办法',alone:'剩下的时间，我想自己安排',
 results:'拆开成绩单'
}
export function arrange(s,id,session){
 const e=eventAt(s)
 if(!choices(s).includes(id))return
 if(e==='unlock'){
  life(s).timetable.seen=true
  return scene('books','还有十四天',['收起这张课表。想改计划的时候，可以从日程里再打开。'],{brief:true})
 }
 if(e==='incident'){
  const step=resolveIncident(s,id)
  if(!step)return
  if(step.key==='ping'){
   line(s,true,step.yes?'一会儿见。':'今天有点来不及了。把晚霞拍给我看吧。')
   line(s,false,step.yes?'那就在之前那把长椅。':'好呀，先把你的事做完。')
  }
  if(step.spend){
   const slot=execute(s,true)
   next(s,slot?.late?'late':'schedule')
  }
  return scene(step.key==='ping'&&step.yes?'bank':step.key==='group'&&step.yes?'cafe':'books',step.title,[step.message,id==='buffer'?'用掉了一格机动时间，原来的安排还在。':step.spend?'这件事占去了本时段第一格。':'接着按原来的安排生活。'],{brief:true,pair:step.key==='ping'&&step.yes})
 }
 if(e==='evening'){
  const back=evening(s,id)
  if(!back)return
  line(s,true,answers[id]);line(s,false,back.listen?'我在北边的桥下等你。':'没关系。今晚也早点睡哦。')
  next(s,back.listen?'walk':'practice')
  return scene(back.listen?'sunset':'home',back.listen?'没有戴表的晚上':'模拟卷的最后一页',back.listen?
   [back.text,'凛|其实没有什么特别的事。就是天这么好，想找个人一起走。','我|那就多走一个路口。','凛|下个路口也是这么说的吧。']:[back.text,'夜深了。我终于独自做完了一整套题。'],{pair:back.listen,walk:back.listen})
 }
 if(id==='cancel'||id==='miss')return turnDown(s,id==='cancel')
 if(id==='run')return runWith(s)
 if(e==='rain'){
  s.dinner=id==='rainYes'
  line(s,true,answers[id])
  if(s.dinner){
   line(s,false,'那我在门口等你。你别跑，地上滑。')
   // Hold the evening for the date she initiated, even after fast forward.
   s.invite={d:s.d,p:2,id:'dinner',rain:true}
   shift(s,{heart:6,trust:3})
  }else line(s,false,'好。下回提前问你。')
  const weather=session?.rain?finishRain(s,session.rain):null
  next(s,'rain')
  return scene('rain','一把伞',[weather||(s.dinner?'下午的跑步取消了。傍晚，多了一件从来没约定过的事。':'窗外的雨下到很晚。这是她第一次在约定之外问我有没有空。')],{brief:true})
 }
 if(e==='invite'||e==='after'){
  const rainy=!!s.invite?.rain
  s.invite=null
  if(datesOut.includes(id)){
   const pair=outings[id],story=rainy&&life(s).umbrella?.bought?['门后，隔着一双鞋的距离，靠着两把伞。','我|刚才，我只顾着看脚底下。抱歉。','凛|下次要是挤不下，直说就好了。']:rainy?['她在檐下甩了两下伞。发梢还挂着水珠。','凛|刚才打了好几遍，最后只发出去一句「你吃晚饭了吗」。','我|下次不用等下雨。','凛|嗯。那你也要主动问我。']:id==='dinner'&&s.paid?pair[1]:pair[s.dates===0?0:(s.d+s.dates)%pair.length]
   spend(s,id,session);next(s,id)
   if(id==='film')return scene('screen','各駅停車',['灯灭了。两个人的影子落在同一排座椅上。',...story],{projection:true,pair:true})
   return scene(options[id][3],rainy?'雨停之前':options[id][0],story,{pair:true,rainy})
  }
  if(id==='free'){
   shift(s,{energy:16,stress:-9});next(s,'rest')
   return scene('bank','各自的傍晚',['在车站分手。我沿着河堤走回了吉田。'],{brief:true})
  }
  const teach=id==='teach',enough=s.energy>20
  if(!session?.studied)learn(s,id)
  study(s,teach?.85:2.15,teach&&!session?.assisted?2.64:.09,14)
  shift(s,{trust:enough?2:0,heart:enough?1:0})
  s.studied++
  if(teach&&!session?.assisted){s.taught++;s.rinLearn++}
  if(teach&&session?.assisted){
   next(s,id)
   return scene('commons','留到下次的一题',['我|今天好像还讲不清楚。','凛|没关系。下次换你给我讲，答案先折起来。'],{pair:true})
  }
  const talks=[
   ['凛|我讲得是不是太快了？','我|你刚写完的那一页，可以先别翻吗？','凛|行。我把车票夹在这儿。'],
   ['凛|这里有一处漏了括号。','我|能用蓝笔圈起来吗？','凛|可以。车票上也给你画了一个。'],
   ['凛|你试试看，先把函数图像画出来。','我|原来是这样。','解答好像很简单。我盯着她的笔尖，却没在自己的纸上写一遍。'],
   ['她把椅子挪近了一点，把草稿纸推到我们中间。','凛|先想想你知道什么。别急着看最后一行。']
  ]
  next(s,id)
  return scene('commons',teach?'换我来讲':'一张草稿纸',teach?['我|这一步，先把分子拆开。','凛|然后呢？','我|……别告诉我。让我自己想一下。','她把笔放下，撑着脸等我。']:talks[(s.studied-1)%talks.length],{pair:true})
 }
 if(e==='cancelled'){
  line(s,true,answers[id]);s.route=id
  shift(s,{trust:id==='cold'?-8:3,heart:id==='cold'?-5:1})
  regular(s,'read');next(s,'cancelled')
  line(s,false,id==='cold'?'嗯。':id==='respect'?'谢谢。抱歉，我没考好，想自己待会儿。':'没什么。考试的事。我还在附图，这道题又算错了。')
  return scene('books','没有跑步的周三',['过了很久，消息下面才出现「已读」。','天已经黑了。一楼自习室的灯还亮着。'])
 }
 if(e==='night'){
  s.crisis=id;s.nightTalk=id==='find'||id==='replan'
  if(s.nightTalk){
   shift(s,{trust:id==='find'?19:16,heart:9,stress:-12})
   s.rinLearn+=2
   memo(s,'蓝色车票背面，第一次看到被她划掉的分数。')
   next(s,'night')
   return scene('night','那一行被划掉的数字',[
    '长桌尽头，她用蓝笔把车票背面的分数涂得快破了。我在门边等她收拾书包。',
    '凛|如果连学习都做不好，我好像就没有什么值得别人喜欢的地方了。',
    '我|我第一次想再见到你，是坐在河边喘得说不出话的时候。那时候你还没教过我一道题。',
    '她终于抬起头。',id==='find'?'我|今天不做了。你想说什么，我都听。':'我|先把周三那栏的配速划掉。累了就走，我也有不会做的题。',
    '凛|那……明天能不能也慢一点？'
   ],{pair:true,emotional:true})
  }
  if(id==='distant')shift(s,{trust:-16,heart:-12})
  else {regular(s,'review');line(s,true,'我今天先把错题做完。等你想说的时候，我在。')}
  next(s,'night')
  return scene('home',id==='stay'?'自己的那张桌子':'一段沉默',[id==='stay'?'做完第三题的时候，窗外的雨声停了。':'那句「我没事」以后，屏幕再也没有亮起来。'])
 }
 if(e==='pledge'){
  s.pledge=id==='promise'
  shift(s,{trust:s.pledge?6:-3,heart:s.pledge?3:0})
  if(s.pledge){s.rinLearn++;line(s,false,'最后三周，轮到我听你讲。跑步也一样，最后五公里我想自己跑完。')}
  next(s,'pledge')
  return scene('commons','还有三周',s.pledge?['凛|从今天开始我不动笔啦。你把它讲给我听。','我|那最后一个星期三，我只陪跑。五公里，你来决定速度。','她在车票背面，认认真真地画了两个空方格。']:['我把剩下三周的习题装进包里。','凛|好。那我们的目标，就自己写在心里。'],{pair:true})
 }
 if(e==='marks'){
  const b=life(s)
  if(b.finalGrade){s.final=b.finalGrade.total;s.rinScore=b.finalGrade.rinScore;b.finalGrade=null}
  s.results=true
  memo(s,'期末 '+s.final+' 分。'+(s.ran5?'五公里那一格也打了勾。':s.met?'上一次并肩走到了桥边。':'从四月走到了八月。'))
  const passed=s.final>=60
  next(s,'marks')
  return scene('hall','微积分 · '+s.final+' 分',[passed?'我把试卷翻过来又看了一次。每一步，都是我自己的字。':'差了 '+(60-s.final)+' 分。暑假的第一件事，是把没做完的题带回家。',s.rinScore<60?'凛也要准备补考。我们这段时间，给彼此留了太多空闲。':s.ran5?'车票背面，五公里那个方格里已经打上了勾。':'这学期的课全部结束了。'],{score:s.final})
 }
}
export function revealWalk(s){
 if(s.d===113&&s.p===2&&eventAt(s)==='evening'&&!life(s).timetable.notified){
  life(s).timetable.notified=true
  line(s,false,'你现在有空吗？');line(s,false,'我有点想出去走走。')
 }
 if(eventAt(s)==='incident'&&incident(s).key==='ping'&&life(s).timetable.pingDay!==s.d){
  life(s).timetable.pingDay=s.d
  line(s,false,'河堤那边的天好好看。要不要出来喝杯冰茶？')
 }
}
export function revealRain(s){
 if(eventAt(s)!=='rain'||s.rainSent)return
 s.rainSent=true
 line(s,false,'今天不用跑步了。')
 line(s,false,'……不过，你吃晚饭了吗？','rain')
}
export function exam(s,selected,paper){
 const e=eventAt(s),end=e==='final',quiz=paper?.questions||tests[+end].map(([text,options,index,explain],j)=>({text,options,index,explain,unit:(end?[6,2,7]:[2,1,5])[j]}))
 if(!['mid','final'].includes(e)||!Array.isArray(selected)||selected.length!==quiz.length||!selected.every(v=>Number.isInteger(v)&&v>=-1&&v<3))return
 const count=quiz.filter((q,i)=>q.index===selected[i]).length
 const written=selected.filter(x=>x>=0).length
 const fatigue=Math.max(0,65-s.energy)*.27+s.stress*.083+s.fatigue*.122+Math.min(s.late*2,7)
 const mastery=Math.min(100,s.solve*(end?1.03:1.38))
 const depth=quiz.reduce((v,q)=>v+preparedness(s,q.unit),0)/quiz.length
 // The five visible problems contribute half the mark. An otherwise
 // well-prepared student cannot pass by submitting an empty answer card.
 const focus=paper?Math.max(0,38-(paper.focus??100))*.211:0
 const coursework=Math.round(clip(14+s.know*.314+mastery*.535+(depth-2)*2.34-fatigue-focus)*.50)
 const writtenScore=Math.round(50*count/quiz.length)
 const total=writtenScore+coursework
 const b=life(s);b.paper=null
 b[e+'Parts']={count,written,coursework,writtenScore,unanswered:quiz.length-written}
 s[e+'Sheet']=selected.slice()
 b[e+'Questions']=quiz.map(q=>[q.text,q.options,q.index,q.explain])
 quiz.forEach((q,i)=>{if(q.index!==selected[i])mistake(s,q.unit,{seed:q.seed,question:q.text,source:end?'期末':'期中'})})
 s.wrong+=quiz.length-count
 if(!end){
   b.midGrade={total,day:s.d+3,note:mastery<46?'听懂是一回事，下笔又是另一回事。':'自己做过的题，在考场上认得出来。'}
   memo(s,'期中交卷。周五登录教务处查分。')
 }else{
   const rinScore=Math.round(clip(77+s.rinLearn*1.3-(b.rinStress||0)*.137+(s.nightTalk?3:0)-Math.max(0,s.dates-8)*1.8))
   b.finalGrade={day:dates.marks,total,rinScore}
   memo(s,'期末交卷。下周一，去讲堂查成绩。')
 }
 next(s,e)
 if(s.met){
  b.compare=end?'final':'mid'
  line(s,false,end?'你最后一道大题算出来是多少？':'你觉得那道切线题，截距是正的还是负的？','question')
 }
 return scene('hall','交卷的铃声',[selected.includes(-1)?'时间到了。我把来不及写的地方空着，扣上了笔帽。':mastery<46?(s.met?'有一道题我记得凛怎么讲，却不确定自己写对了没有。':'有一道题，记得教授怎么讲。轮到自己下笔，却写不出来。'):'我把笔盖扣好。每一步都是我自己的字。',end?'走出讲堂的时候，蝉声突然很响。成绩下周一公布。':'讲台上的试卷被收走了。离周五公布成绩还有三天。'])
}
export function endingIndex(s,confess=false){
 if(!s.results||s.d<dates.empty)return null
 if(s.final<60&&s.rinScore<60&&s.dates>=10)return 3
 if(s.final>=85&&(s.trust<40||s.runs<6||s.heart<18))return 2
 if(!s.met||s.trust<37||s.missed>=7)return 4
 if(confess&&s.final>=60&&s.rinScore>=60&&s.ran5&&s.trust>=58&&s.heart>=27&&s.nightTalk)return 0
 return 1
}
export function finish(s,confess=false){
 if(s.finished)return
 const k=endingIndex(s,confess)
 if(k===null)return
 const spoke=s.replyStep>0
 s.ending=k;s.finished=true;s.replyStep=0;s.invite=null
 const last=[
  ['河水把落日切成无数小块。凛踩过最后一块石头，把那张车票递给我。','背面画了两只乌龟，正挨在一起晒太阳。','凛|下一次见面，星期几都可以。','我|那，明天？','凛|明天也好。男朋友这个称呼，我可能还要练习一下。'],
  ['她把最后一张草稿纸折成小船，搁在长椅上。','凛|那就说好了，下学期还一起选课。','后来，我们成了能给彼此保守秘密的朋友。'],
  ['学期成绩单贴在书桌上。从三十八分，到所有课程都拿到优秀。','我把那一行好消息打进聊天框，又一个字一个字地删掉了。'],
  ['我|上次我们坐在同一张桌子前，是什么时候？','凛|两周前。那张桌子上有两碗拉面。','凛|一起补考吧。这回不准把课本忘在家里。'],
  ['我路过出町柳。有人从桥下跑过，鞋声由近到远。','手机里，她还是「浅野凛」。我们偶尔在讲堂碰面，像普通同学那样点头。']
 ][k]
 if(s.independent){
  last[1]=k===2?'这次，先把好消息寄回家。':'公告栏上的招募纸，边角已经磨白了。暑假，我打算开始跑步。'
 }
 if(confess&&k!==0)last.unshift('凛|谢谢你认真告诉我。可是现在，我想先把自己的生活过好。')
 if(!confess&&k===1&&spoke)line(s,true,'想当面谢谢你。这学期，多亏有你。')
 memo(s,finales[k])
 return scene(['sunset','bank','home','commons','bank'][k],finales[k],last,{end:true,pair:[0,1,3].includes(k),emotional:true})
}
export function finalChat(s,id){
 if(s.d<dates.empty||!s.results||s.finished)return
 const step=s.replyStep
 if(id!==step)return
 settle(s)
 if(id===0){
  line(s,true,'今天下午有空吗？')
  line(s,false,s.ran5?'有啊，不过我已经可以自己跑五公里了哦。':'有啊。今天不用再陪我跑了哦。')
 }else if(id===1){
  line(s,true,'我知道。');line(s,false,'那你还有不会的数学题吗？')
 }else if(id===2){
  line(s,true,s.final>=60?'也没有。':'有。但今天不想问题。')
  line(s,false,'那为什么还要见面？')
 }else if(id===3){
  line(s,true,'因为我想见你。')
  return finish(s,true)
 }
 s.replyStep++
}

const smallTalk=[
 ['weather',/晴|天气|雨|伞|热|冷|风|雲|云|天気|weather|rain/i,['今天河面亮得睁不开眼睛。你那边呢？','风把树叶都吹到正门那边了。我想捡几片夹在书里。','下次你负责看天气。我负责记得带伞。']],
 ['greet',/早|晚上好|中午好|你好|嗨|哈喽|[hH](?:i|ello)|在[吗嘛不]|こんにちは|おはよ/,['在呀。我刚找到一个窗边的位置。','嗨！我刚想给你发消息，你倒是先来了。','我在看窗台上那只麻雀。它又跳进来了。']],
 ['sleep',/晚安|睡|梦|熬夜|おやすみ|good ?night/i,['好，今天一起早点睡。明天见。','刚刚还在想要不要再写一题。那就听你的，合上书啦。','晚安。记得把闹钟放远一点，不然你又会按掉。']],
 ['study',/数学|题|考|作业|课|积分|复习|成绩|笔记|导数|study|math/i,['别急着看答案。先把已知条件写在纸的左边。','试试把题目讲给我听。能讲清楚，就快做出来了。','有一道题我换了三种办法才明白。下次给你看我的草稿。']],
 ['river',/约定|跑|鸭川|鴨川|河|游泳|球|运动|训练|公里|健身|周三|星期三|run/i,['过桥的时候记得放慢一点。我想看看桥下的白鹭。','把鞋放在玄关就不想偷懒了。至少我今天做到了。','河边那几只石头乌龟还在等我们呢。']],
 ['food',/饿|吃|饭|餐|奶茶|喝|咖啡|拉面|甜|冰|玉子|food/i,['我喜欢那家把蛋卷做得有一点甜的店。','我刚在自动贩卖机前犹豫了好久。最后还是选了柠檬茶。','有时候我觉得，晚饭之前那段回家的路最好。']],
 ['hobby',/歌|电影|爱好|喜欢什么|画|音乐|书签|车票|兴趣|照片|摄影/,['我喜欢收集纸车票。背面有空白的那种最好。','想试试拍照。比如图书馆门口，落到台阶上的树影。','有部片子的结尾只有河水的声音。我想再看一次。']],
 ['hard',/累|忙|压力|紧张|难[过受]|伤心|失[落败]|讨厌|撑|不开心|害怕|担心|孤独|焦虑|哭|不好|烦/,['要不要先停一下？我在这儿，可以听你慢慢讲。','我也会这样。今天先做完最小的一件事，好不好？','伸出手，手心朝上。现在假装我在上面放了一颗柠檬糖。']],
 ['thanks',/谢|辛苦|加油|好厉害|好棒|厉害|ありがとう/,['收到。借我一点你的好运。','能帮上忙就好。其实你也帮了我很多。','你夸我我会当真的哦。']],
 ['care',/喜欢|想[见你]|可爱|好看|漂亮|在乎|抱抱|爱你|好美|心动|女朋友|约会|love|❤️|💕/,['……我把这句话读了两次。','你突然这么说，我都忘记刚才算到哪儿了。','有时候我也会想，今天要是能在路上碰见你就好了。']],
 ['place',/哪[里儿]|在哪|图书馆|教室|位置|干嘛|做什么|在干|什么地方|在忙|人呢/,['我在附图一楼。有人在白板上画了一只鸭子，还没擦掉。','刚去二楼还了本书，正在楼梯口找学生证。','在钟楼前那棵楠树下。今天树荫真凉快。']],
 ['sorry',/对不起|抱歉|不好意思|原谅|sorry/i,['谢谢你告诉我。下次早点说，我就不会在那里等了。','我知道啦。还有点不高兴，不过已经好多了。']],
 ['light',/开心|哈哈|笑|嘿|好耶|有趣|好玩|开心|好消息|耶|厉害|[😂🤣😀]/,['我在安静区呢，差点笑出声。','那就记下来吧。给不太好的日子留点好消息。']],
 ['more',/然后|后来|真的|为什么|怎么了|怎么啦|还好|还好吗|你呢|呢[？?]?$/u,['因为有人听我说话，就觉得没那么难了。','说来话长。下次走到桥头我再讲给你听。']],
 ['other',/.*/,['嗯，我在听。你继续说呀。','我还没想好怎么回。下次见面再跟我说说？','刚刚有人来借橡皮。等一下，我再看一遍你说的。','这让我想起一件事。等下次散步的时候讲给你听。']]
]
export function chat(s,input,time=Date.now()){
 if(!hasContact(s))return false
 const msg=String(input).replace(/[\u0000-\u001f]/g,' ').trim().slice(0,160)
 if(!msg)return false
 settle(s)
 const [key,_,pool]=smallTalk.find(([,re])=>re.test(msg))
 const n=s.replyCounts[key]||0
 let body=pool[n%pool.length]
 s.replyCounts[key]=n+1
 if(key==='more'){
  if(s.topic==='hobby')body='上一次的票背面，我在学着画乌龟。画得有点像面包。'
  if(s.topic==='food')body='因为小时候每逢考试，妈妈就会给我做甜蛋卷。'
  if(s.topic==='study')body='写到一半卡住的时候，我就反过来想，自己到底想证明什么。'
  if(s.topic==='river')body='有一天我一个人走到桥下，才发现已经习惯旁边有人跟我说话了。'
 }
 if(key==='care'&&s.trust<22)body='诶？那个……我们先把下次的约定记好吧。'
 if(key==='care'&&s.ending===0)body='我也想见你。以后不用等到星期三啦。'
 if(key==='river'&&!s.met)body='星期三下午两点半。跑得慢一点也没关系吧？'
 if(key==='weather'&&s.rain&&s.d===44)body='外面雨很大。别跑，小心台阶。'
 if(key==='place'&&s.p===3)body='我刚到家。你还在外面吗？'
 if(key==='river'&&s.ran5)body='今天我跑完五公里了。一个人也能跑完，还是想起我们第一次坐在河边。'
 if(key==='study'&&s.pledge)body='我忍住不讲答案。你先写一遍，好吗？'
 body=chatMemory(s,key,msg,body)
 if(s.missed>2&&s.trust<14)body='嗯。今天我自己安排了。'
 if(busyRin(s))body=s.d===65?(s.p===3?'我在学習室24，想先把这一页做完。':'我在复习，晚点再说。'):s.nightTalk?'我在慢慢调整。谢谢你给我时间。':'刚看到消息。这几天没怎么碰手机。'
 s.topic=key
 line(s,true,msg)
 if(life(s).repeats<2&&s.casualDay!==s.d&&s.met&&s.d<116&&!busyRin(s)){
  s.casualDay=s.d
  if(s.freeChats<12)shift(s,{trust:1,heart:chapter(s)>=1&&key!=='sorry'?1:0})
  s.freeChats++
 }
 s.pending={body,at:time+(busyRin(s)?4700:750+Math.min(850,body.length*21))}
 return true
}
export function receive(s,time=Date.now()){
 if(!s.pending||time<s.pending.at)return false
 settle(s);return true
}

export function compareExam(s,reply){
 const b=life(s),last=b.compare==='final'
 if(!b.compare||!s.met)return
 b.compare=''
 const guess=reply==='guess'
 line(s,true,guess?last?'12。':'−1。':'先别对答案了，吃点东西吧。')
 line(s,false,guess?last?'诶？我怎么是负的？':'我好像漏了前面那个负号……':'嗯。考完就把卷子收起来吧。')
 grow(s,{stress:guess?15:-6})
 b.rinStress=clampRin((b.rinStress||0)+(guess?15:-7))
 if(guess)memo(s,'对答案以后，我们两个的压力都增加了 15 点。')
 return true
}
const clampRin=x=>Math.max(0,Math.min(100,x))
export function gift(s){
 const b=life(s)
 if(!s.met||!b.bag.matcha||s.finished||b.gave===s.d)return
 b.bag.matcha--;b.gave=s.d
 const known=b.recall.matcha!=null&&s.d>b.recall.matcha,repeat=b.recall.gift!=null
 const often=repeat&&s.d-(b.previousGift??0)<6
 b.previousGift=s.d
 const words=often?'你是不是有什么事情要求我？这几天我都快吃成绿色的了。':repeat?'下次我也给你挑点东西，不能总让你请。':
   known?'我好像只跟你提过一次吧？你居然还记得。':'抹茶布丁？我最喜欢稍微有一点苦的。'
 grow(s,{heart:often?0:repeat?1:known?4:2,stress:-3,trust:often?0:known?2:1})
 remember(s,'gift','把抹茶布丁递给凛的时候，她愣了几秒。')
 line(s,false,words,'turtle')
 return scene('cafe','那一点苦味',['我从保冷袋里拿出那杯布丁。','凛|'+words,known&&!repeat?'她低下头去拆小勺子的包装，一直没拆开。':'凛把另一把勺子递给了我。'],{pair:true,pudding:true})
}
