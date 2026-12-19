import {apply,scopes} from './electiveWeek.js'
import {initPeople} from './electivePeople.js'
import {initStudy,studyReport} from './electiveStudy.js'
import {classmates as cast} from './campusRoster.js'
import {intro,keys,cue,enters,tracks,trackIds,extraTrips,lineUp,sites,anniversary} from './yearScript.js'
export const contacts=Object.keys(cast)
const empty=fn=>Object.fromEntries(contacts.map(k=>[k,fn(k)]))
export function validYear(s){
 const y=s?.year
 if(y?.version!==1||!keys.includes(y.at)||![0,1].includes(s.player?.look)||!y.facts||!y.week||!s.stats||!s.flags)return false
 if(!Object.hasOwn(scopes,s.scope)||!Number.isInteger(y.serial)||!Number.isFinite(s.time)||!Number.isFinite(s.money)||!Number.isFinite(s.energy))return false
 if(typeof y.date!=='string'||!/^\d\d\.\d\d$/.test(y.date))return false
 for(const k of ['journal','relax','trips','cards','mistakes','issued','life'])if(!Array.isArray(y[k]))return false
 if(!contacts.every(id=>Array.isArray(y.mem?.[id])&&Array.isArray(y.chats?.[id])))return false
 if(y.track&&!trackIds.includes(y.track)||!y.track&&enters(y,'summer','ending'))return false
 const trip=k=>trackIds.includes(k)||Object.hasOwn(extraTrips,k)
 if(!y.trips.every(trip)||y.at==='activity'&&!trip(y.trip)||y.trips.length>4)return false
 if(y.pending&&(!keys.includes(y.pending.next)||!contacts.includes(y.pending.who)))return false
 if(y.promise&&(!contacts.includes(y.promise.id)||!Object.hasOwn(sites,y.promise.place)))return false
 return !!(y.echo&&y.helpers&&y.attempts)
}
export const cap=(x,a=0,b=100)=>Math.max(a,Math.min(b,x))
export function remember(y,id,key){
 const a=y.mem[id]
 if(!a.includes(key))a.push(key)
}
export const has=(y,id,...events)=>events.some(key=>y.mem[id]?.includes(key))
export function send(y,id,text,mine=false){
 const a=y.chats[id]
 if(!a||!text)return
 a.push({text:String(text).slice(0,240),mine,date:y.date,read:mine})
 if(a.length>58)a.shift()
}
export const unreadYear=(y,id)=>id?y.chats[id].filter(m=>!m.read).length:contacts.reduce((n,k)=>n+unreadYear(y,k),0)
export const userName=id=>cast[id]?.name||'你'
export function makeYear(source,carry=false){
 // The new calendar is a copy. A player can always return to the original
 // April save with messages, photograph, appointments and test scores intact.
 const s=JSON.parse(JSON.stringify(source))
 initPeople(s);initStudy(s)
 s.d=s.step=7;s.finished=true;s.flags.helping=false
 s.scope=Object.hasOwn(scopes,s.scope)?s.scope:'area'
 s.path=s.path||'corridor';s.landmark=s.landmark||'clock';delete s.last
 const week=studyReport(s)
 const y=s.year={version:1,at:'reunion',date:'05.08',time:734,day:32,serial:1,carry,
  week,track:'',trip:'',trips:[],mem:empty(()=>[]),chats:empty(()=>[]),facts:{},
  life:[],journal:[],cards:[],scores:{},attempts:{},plan:null,places:{},roles:{},relax:[],
  current:null,pending:null,promise:null,mistakes:[],lab:null,issued:[],sides:{},echo:{},helpers:{},archives:[]}
 if(carry){
  for(const id of contacts){
   const card=s.people.cards[id]
   if(!card)continue
   for(const m of card.messages.slice(-12))y.chats[id].push({date:'04.'+String(6+m.d).padStart(2,'0'),mine:!!m.mine,text:m.text,read:true})
   if(card.miss)y.mistakes.push(id)
   if(card.affinity>=9&&!card.miss)remember(y,id,'week')
   if(card.affinity>=15&&!card.miss)remember(y,id,'close')
  }
  if(s.flags.helpRiku)remember(y,'riku','basket')
  if(s.study.team?.shared||s.study.team?.delegated)remember(y,'riku','reserve')
 }
 y.cards.push({title:'到新生研讨室',when:s.when||'午休',forWho:['迟到的新生','独自吃饭的人','背琴的社员'][s.audience]||'新生',scope:s.scope,place:'lock',photo:!!s.photo})
 configure(s,'reunion')
 send(y,s.scope==='public'?'aoi':s.scope==='group'?'arai':'zhou',s.scope==='public'?'我在餐厅门口。先别急着往里走。':s.scope==='group'?'能不能带一位还没进群的人找到食堂？':'我试着跟你们的地图走了一圈。我在两扇长得一样的门中间。')
 return s
}
function configure(s,key){
 const y=s.year
 y.at=key
 const q=cue(s)
 if(y.date!==q.date){
  s.energy=cap(86+Math.round((s.stats.mind-65)*.21)-Math.floor(s.fatigue*.14),48,100)
  s.hunger=Math.max(13,Math.round(s.hunger*.27));s.fatigue=Math.floor(s.fatigue*.18)
  y.life=[]
 }
 y.date=q.date;y.time=s.time=q.time;y.day=q.day;y.month=q.month
 s.rain=q.rain;s.p=s.time<705?0:s.time<960?1:s.time<1125?2:3
 y.lab=null;y.current=null;y.follow=key==='firstTour'||key==='walk'
 if(key==='bell'){y.follow=false;s.rain=true}
 if(key==='spring')y.facts.legacy=y.facts.proof||y.facts.guide==='raise'?'sign':y.facts.rehearsal==='teach'||s.flags.helped?'guide':'paper'
 if(key==='shift')send(y,'riku',y.facts.absence==='text'?'收工了，在厨房门口等你。':'今天会晚一点。不要拿队服来找我啊。')
 if(key==='visit')send(y,'mio','带双好走路的鞋。今天不用你帮忙收音。')
 if(key==='return')send(y,'arai','放假前那张纸图，还有人在用。你来看看。')
 if(key==='negotiation')send(y,'saki','会议室门开着。店家在等回复，我可以帮你问问。')
 if(key==='fair')send(y,'chiharu','晚些时候会下雨，记得把延长线拿到棚下。')
 if(key==='graduate')send(y,'chiharu','最后一次借教室。我在放映室等，今天别替我搬凳子。')
 if(key==='spring')send(y,'mio',y.facts.relation==='partner'?'把手机调大声，听听我给我们那部片做的新版。':'今天又下了一小阵雨。你还记得那扇门吗？')
 if(key==='summer'&&y.trips.length===1)send(y,'aoi',y.facts.lunchOK?'我们把你试的那段写进了前奏。来听听吗？':'午休有空过来吧。林舟自己焊了个新的门铃。')
}
export function advanceYear(s){
 const y=s.year,p=y.pending
 if(!p)return false
 if(y.promise&&y.promise.due<=y.serial&&!y.promise.done){
  if(!y.mistakes.includes(y.promise.id))y.mistakes.push(y.promise.id)
  send(y,y.promise.id,'我等了一会儿，后来和其他同学先走了。下次来不了提前说一声吧。')
  y.promise=null
 }
 y.pending=null;y.serial++
 configure(s,p.next)
 if(y.promise&&!y.promise.done&&y.promise.due===y.serial)send(y,y.promise.id,'我到了，在'+sites[y.promise.place]+'。不用跑。')
 return true
}
export function helperPool(y,task){
 const bad=id=>y.mistakes.includes(id)
 const hasOne=(id,...moments)=>!bad(id)&&has(y,id,...moments)
 const all={
  research:[['arai','试走和交接',hasOne('arai','editor','route','check','teach','outing')],['kiryu','课堂认可',hasOne('kiryu','proof','paper')]],
  sport:[['riku','调整训练时间',hasOne('riku','dawn','ask','lineup')],['chiharu','备用场地',hasOne('chiharu','key','change','outing')]],
  film:[['zhou','一起接过线',hasOne('zhou','circuit','sound','fallback','outing')],['chiharu','备用教室',hasOne('chiharu','key','change','outing')]],
  shop:[['saki','主持或排过班',hasOne('saki','wedding','paid','schedule','outing')],['aoi','留过午休时间',hasOne('aoi','lunch','seat','outing')]]
 }
 return all[task]||[]
}
export function canAssign(y,task,id,roles){
 return task!==y.track&&helperPool(y,task).some(([k,,ready])=>k===id&&ready)&&
  !Object.keys(roles).some(k=>k!==task&&roles[k]===id)
}
export const noHelp={research:'最后一批客人拿纸图自行参观。',sport:'替补队自行热身，最后的邀请赛缩成了一局。',film:'投影没有亮。澪借来两副耳机，只放了片尾。',shop:'纱季请店员提早停单，结清了工钱。'}
export function safePublicCut(y){
 // A narrator authorising one in-room performance never authorises a file.
 // The lunch address, its photograph and the original interview stay out
 // of every export. A newly captured street sound has a separate identity.
 const f=y.facts
 const tracks=(y.mix?.parts||[3,2,0]).filter(i=>[0,1,2,3,4,5].includes(i))
 return {tracks,location:f.consent==='replace'?'studio':null,newRain:f.consent==='tone',interview:false,address:false,seatPhoto:false,scope:'public'}
}
function schedule(y){
 return ({summer:y.trips.length<4?'activity':'visit',activity:y.trips.length>=4?'visit':'summer',visit:'stones',spring:'ending'})[y.at]||keys[keys.indexOf(y.at)+1]
}
export function resolve(s,k,p={}){
 const y=s.year
 if(!y||y.pending||!keys.includes(y.at)||y.at==='ending')return false
 const f=y.facts,q=cue(s),scene=intro(s)
 if(!q.lab&&(!scene?.choices?.some(([key,,why])=>key===k&&!why)))return false
 let next=schedule(y),who=q.who,reply='',detail='',title=q.title,joy=false,mood=.34
 const say=(line,note='',id=who)=>{reply=line;detail=note;who=id}
 const met=(id,what)=>remember(y,id,what)
 switch(y.at){
  case 'reunion':{
   const old=s.scope
   if(k!=='keep'){
    met('aoi','seat');met('arai','check')
    if(old==='area')met('zhou','route')
   }
   if(k==='share')y.cards[0].note='补上一张门口小图，座位不公开'
   if(old==='public'){
    say(k==='ask'?'先坐下。我其实有点想念，以前不用为了找位子说对不起的时候。':k==='share'?'拼桌的人可以自己决定贴不贴名牌，这样挺好。':'那你数吧。我先去楼梯口吃，下一节赶时间。',k==='keep'?'午餐凉了。那张精确到座位的旧图还在网上。':'葵给你腾了半张桌子。她把「安静」两个字从照片上划掉。')
   }else if(old==='group'){
    say(k==='keep'?'那没有学长的同学，还是没这张图。':k==='ask'?'好，我把手机交给你。现在我就是那个什么都不知道的人。':'这张纸没有入群码。挺好。',k==='keep'?'新井把截图存进了测评文件夹。':'你们在名单上给第一次来的人单开了一栏。')
   }else say(k==='keep'?'我先把琴放下，再试第三扇。':'原来要从售货机那边算西边。我可以在这儿加一个声音。',k==='keep'?'他把门牌号写在纸胶带上。':'你在图上补了一枚「我站在这里」的标记。')
   break
  }
  case 'library':
   if(!p.card)return false
   y.cards.push({...p.card,place:'stacks'})
   f.goodMap=!!p.valid;f.mapScope=p.card.scope
   if(p.valid)met('arai','check')
   say(p.valid?'明白了。我中午来找同伴，黄昏带一本书来。':'我拿着琴去了，大家都在准备考试。再加一句，几点适合谁。',p.feedback)
   break
  case 'separate':
   if(k==='introduce'){met('zhou','circuit');met('aoi','meet')}
   say(k==='introduce'?'她把进站铃弹完了。我今天没插上几句话，但这一句接上了。':k==='evening'?'她发来一张时刻表，最后一班能赶上的车是五点以前。':'你不用帮忙找人了。她刚才自己绕过来，问我能不能把门铃借她。',k==='introduce'?'一周后，他们在台边给你留了一张凳子。':'葵和林舟互留了联系方式，约定自己试试。')
   break
  case 'lunch':
   f.lunchOK=!!p.success;f.lunchJob=p.job??2
   if(p.success){met('aoi','lunch');met('zhou','circuit');joy=true}
   say(p.success?'最后一个音刚落，打饭的铃就接上了。我们下周还在这儿。':'最后一节没赶上。林舟给我留了张纸条，说明天中午还来。',p.feedback)
   break
  case 'training':
   f.reps=p.reps||0
   if(p.reps>=2){met('riku','spot');apply(s,{fitness:3});joy=true}
   say(p.reps?'你落杆的时候，我正好收到今天的排班。明天……我尽量来。':'架子先归位，今天不勉强。你记得吃饭。',p.feedback)
   break
  case 'absence':
   if(k==='text')met('riku','askFirst')
   say(k==='text'?'他回了。你看，愿意开口问他，已经比我们猜来猜去好得多。':k==='play'?'好。我把饭盒留在前台。':'店里没什么空座位，你挑个收店的时间去。','夜里九点零七，餐厅只剩传菜口的灯还开着。')
   break
  case 'shift':
   if(k==='pay'&&s.money<600)return false
   if(k==='pay')apply(s,{money:-600})
   if(k==='meal'&&s.money>=320)apply(s,{money:-320})
   met('riku',k);f.rikuTeam=['ask','dawn'].includes(k)
   if(f.rikuTeam)s.flags.helpRiku=true
   if(k==='pay'||k==='quit')mood=-.28
   say(({ask:'想。明早七点半，叫上小野。别给我留名额，我自己去争。',dawn:'你爬得起来吗？我带两个饭团。七点钟，谁迟到谁收球。',meal:'好，今晚不谈篮球。等我把最后六只碗洗完。',pay:'钱我会还你。可你替我报名的时候，问过我能不能来吗？',quit:'名额可以先给小野。不过退不退出，我想自己跟大家说。'})[k],
    f.rikuTeam?'晨训出现在群聊里。第一条消息来自陆。':k==='pay'?'你付了报名费。陆暂时没有答应参赛。':'替补小野参加下一次合练。')
   break
  case 'quiz':
   f.midterm=p.score
   say(p.score>=60?'你在结论旁边写了「样本只有十人」。留着这句。':'漏掉的条件，在你写得最肯定的那一句。带上订正来，不用从头抄一份。',p.feedback)
   apply(s,{academic:p.score>=60?4:1,mind:p.score>=60?3:-4})
   break
  case 'class6':
   if(p.success){met('chiharu','key');f.classroom=true}
   say(p.success?'后面那个一直在笑的，举手说下周想当讲师。你把教室借下来了。':'你讲到第二分钟，杠铃片滚下讲台。到第三分钟，全班还在找。',p.feedback)
   joy=true;break
  case 'research':
   f.proof=p.valid;y.studyData=p.rows
   if(p.valid){met('kiryu','proof');apply(s,{academic:5})}
   say(p.valid?'把原始计时表带来。下一节，我把讲台空给你。':'问题很好，结论太快。保留那个没跑完的人，别抹掉他。',p.feedback)
   break
  case 'project':{
   if(k==='redo')met('arai','check')
   f.respected=!!(f.proof&&k!=='poster')
   f.springScore=cap(26+(f.goodMap?12:3)+(f.proof?31:7)+(k==='defend'?23:k==='redo'?19:3)+Math.min(8,y.week.passed*3))
   if(f.respected)met('kiryu','paper')
   say(f.respected?'这页讲义确实写错了。我会把勘误发给全班。暑假，愿不愿意回来跟我做观察？':k==='poster'?'我收下海报。报告呢？':'把缺失的条件补上，下一次再来。','春季课题 '+f.springScore+' 分。'+(f.springScore<60?'冬季可以补交。':'七月课题已交。')+'桌子前排不排队，另看当事人的意见。')
   break
  }
  case 'offer':
   if(k!=='pause')met('arai','editor')
   if(k==='give')met('chiharu','key')
   say(k==='pause'?'那我把编辑密码装进信封里，等你来拿。':k==='give'?'明天开始，纸图上的勘误邮件会寄给新井。你也去做点别的吧。':'两个人有钥匙，就有人能先开门了。','暑假可以同时试几件事。十月才确认现场负责人。')
   break
  case 'direction':case 'deadline':
   if(!Object.hasOwn(tracks,k))return false
   if(!y.track)f.firstTrack=k
   y.track=k
   say(y.at==='deadline'?'名字写上了。以前一起做过的事，记得找他们接着商量。':'那你去试试吧。无论去哪儿，都可以回来听听我的片子。',tracks[k].title+' · '+(y.at==='deadline'?'十一月祭负责「'+lineUp[k]+'」。':'暂定方向，十月前可以换。'))
   break
  case 'summer':
   if(k==='end'){
    next='visit';say('好，空白也算一天。桥下见。','你把日历的余下几格留给了自己。','mio')
   }else{
    if(!(tracks[k]||extraTrips[k])||y.trips.length>=4)return false
    y.trip=k;next='activity'
    const v=tracks[k]||extraTrips[k]
    say('那就约在'+sites[v.place]+'。',v.task,v.who)
   }
   break
  case 'activity':{
   const trip=y.trip,act=tracks[trip]||extraTrips[trip]
   if(!act||!p.feedback)return false
   const count=y.trips.filter(a=>a===trip).length
   if(tracks[trip]){
    y.scores[trip]=Math.max(y.scores[trip]||0,p.score||0)
    apply(s,{[act.skill]:count?1:3})
    if(trip==='sport'){
     if(p.team.shared||p.team.delegated)met('riku','reserve')
     if(f.rikuTeam||p.team.benchShot){met('riku','lineup');f.rikuTeam=true}
     y.team=p.team
    }
    if(trip==='film'){
     y.mix={parts:p.parts,pos:p.pos}
     met('mio','edit');met('zhou','sound')
    }
    if(trip==='research'&&p.valid){
     f.proof=true;y.studyData=p.rows;met('kiryu','proof')
    }
    if(trip==='shop'){apply(s,{money:p.pay});met('saki','paid');y.sales=p.ledger}
   }else if(trip==='wedding'){
    if(p.success)met('saki','wedding')
    apply(s,{money:1190,talk:3})
   }else if(trip==='hometown'){apply(s,{mind:14,energy:9});met('chiharu','home')}
   else if(trip==='cycling'){met('zhou','ride');f.wash=p.success;apply(s,{fitness:2})}
   y.trips.push(trip);next=y.trips.length<4?'summer':'visit'
   say(({sport:p.team?.shared?'小野说，下次还想跟你一队。':'这两局的视频我存下来了。',shop:'工钱装在信封里。你拿好。',research:p.valid?'我在这一页旁边写下了你的名字。':'下一次，只改一个条件。',film:'我把你的版本另存了。就算秋天你不做剪辑，也回来听听吧。',cycling:p.success?'我去准备洗车的桶。你真够慢的！':'明年再比。比赛用车可以快，参赛的人不可以。',wedding:p.success?'我以为自己不擅长面对那么多人。刚才握着话筒，我居然没想放下。':'我还是想去试一次麦。',hometown:'你寄来的明信片，已经钉在门口了。'})[trip],p.feedback)
   break
  }
  case 'visit':
   if(k==='leave')next='return'
   else{met('mio','river');if(k==='walk')met('mio','noRecord')}
   say(k==='leave'?'好，到家说一声。我在这儿再坐一会。':k==='stay'?'那就坐在这儿。等那辆车先找到我们。':'我走在你旁边。水声变近的时候，就到石阶了。',k==='walk'?'沿小路往柳树那边走。河堤上没有路线箭头。':'远处传来一声铃。')
   break
  case 'stones':
   met('mio',k)
   say(({honest:'原来你也怕。我每次打开家里发的招聘网页，都会先看看有没有纪录片导演这个选项。',joke:'那我要开一家面馆。店里只放客人没吃完那碗面以前的故事。',quiet:'你听。那辆车……就在我们都没说话的时候过去了。',ask:'想拍刚才那位阿姨。她等狗闻完每一块石头，自己一步也不催。'})[k],'回去时，她把两节电池放回包里，没开机。')
   break
  case 'return':
   if(k==='revisit'){met('arai','route');met('zhou','route');met('aoi','seat')}
   if(k==='share')met('aoi','seat')
   y.cards[0].note=({revisit:'重走入口，标注方向和公开时段',share:'保留区域和时段',solo:'停止推荐'})[k]
   y.cards[0].scope=k==='solo'?'withdrawn':'area'
   say(k==='solo'?'先下架也好，纸上能留一块空白。':k==='share'?'至少，谁也不用把自己的座位交出去。':'下一遍让我站到队尾去看看。','四月原稿留在私人记录里。公开版已经去掉原有座位信息。')
   break
  case 'negotiation':
   f.sponsor=k==='credit'&&(has(y,'saki','wedding','paid','outing')||has(y,'riku','ask','dawn','meal')||s.stats.talk>=42)
   if(k==='crew')met('saki','schedule')
   say(k==='credit'?f.sponsor?'店家答应了。封底一行字，收款和工时分两张单子。':'店家说只印封底不划算。我们还是得从两万里面选。':k==='small'?'把规模缩小一点，我能做到最后一班车。':'把名单发给我。有报酬的班次，我能带一个新人。',f.sponsor?'预算增加 ¥ 10,000，摊位工钱用另一笔经费。':'活动预算 ¥ 20,000。工资另列。')
   break
  case 'budget':
   if(!Array.isArray(p.slips)||new Set(p.slips).size!==p.slips.length||p.slips.some(k=>!['print','court','screen'].includes(k))||p.slips.length<2||p.slips.length>(f.sponsor?3:2))return false
   f.cut=['print','court','screen'].find(x=>!p.slips.includes(x))||'none'
   f.slips=p.slips
   say(({print:'我去找块能立起来的大板子。',court:'我去重新算小场地的时间。',screen:'放映室的窗帘还在吧？',none:'三张都能付。封底我跟印刷店说清楚。'})[f.cut],p.feedback,({print:'arai',court:'riku',screen:'mio',none:'saki'})[f.cut])
   break
  case 'compromise':
   if(k!=='alone'){
    met(who,'change')
    if(f.cut==='print')met('arai','route')
    if(f.cut==='court')met('riku','lineup')
    if(f.cut==='none')met(k==='help'?'saki':'zhou',k==='help'?'schedule':'fallback')
    if(k==='handoff')met('chiharu','change')
   }else apply(s,{academic:2,energy:4})
   say(k==='alone'?'那你先去吧，我们按小一点的方案走。':'这件事就这么定了。我把名字写在排班表上。',p.feedback||({screen:'小教室要分批放映。',court:'赛程改在小场地进行。',print:'入口只有一幅大图。',none:'赞助只出现在封底。'})[f.cut])
   break
  case 'interview':
   if(k!=='split')met('mio','permission')
   say(({live:'我会在耳机台留一把椅子。得等本人到场点头才能放。',again:'她愿意带我们重录一段雨声。这一次，话筒会朝着窗外。',cut:'好。我舍不得这段话，但她的犹豫我也听见了。',split:'好，我们各剪一次。原声我也不会带走。'})[k],'原采访已锁定，不会进入公开音轨。')
   break
  case 'headphones':{
   const ready=has(y,'mio','river','close')&&has(y,'mio','permission','edit','outing')&&!y.mistakes.includes('mio')
   f.relation=({love:ready?'love':'gentle',friends:'friend',partner:'partner',apart:'apart'})[k]
   joy=f.relation==='love'
   say(({love:'这句让我再听一次好吗？我也喜欢你。这一遍，别录。',gentle:'谢谢你愿意告诉我。现在，我想先和你做朋友。下回还一起听吗？',friend:'那你走慢一点，线就这么长。等会儿我们去吃点儿东西吧。',partner:'片尾就写我们两个的名字。明天交换一下各自录的第一段吧。',apart:'嗯。最后这一段听完，我就把耳机收起来。'})[f.relation],'那一晚，作品从头放到了最后。')
   break
  }
  case 'rehearsal':
   if(k!=='myself')met(({teach:'arai',route:'zhou',class:'chiharu'})[k],({teach:'teach',route:'fallback',class:'key'})[k])
   say(k==='myself'?'你还是把归还时间写在手背上吧。':'那天如果我不在门口，你也知道该找谁。','距离十一月祭还有二十天。');break
  case 'fair':
   if(k==='sound')met('zhou','sound')
   say('东翼第一批到了。有个拿着琴盒的学生，麻烦别让他落到最后。','十六点四十分，天突然暗下来。');break
  case 'guide':
   f.guideOK=k!=='raise'||f.proof||f.goodMap
   say(k==='inside'?'我去开连廊侧门。你回头看着那只琴盒。':k==='split'?'好的，我替你挡一下后面的人。':'站到队尾能看到那块牌了。','让来访者跟着你，一起走到钟楼正门。')
   break
  case 'firstTour':
   f.guided=!!p.walked
   if(p.walked)met('arai','route')
   say(p.walked?'这一次走到最后，谁也没掉队。':'我们照纸图走完了，没关系，你先去夜市。','最后一名访客收起了雨伞。');break
  case 'consent':
   for(const a of y.cards)if(a.place==='lock'){a.scope='withdrawn';a.note='午间站点与原声已从活动版删除'}
   met('aoi','permission')
   say(k==='remove'?'谢谢。那我们直接去下一个地方。':k==='tone'?'这场雨倒是很愿意讲话。你听，它在敲棚顶。':'门口还有两排椅子，我去把窗帘拉开。','已撤下座位、照片和原声。自己的四月相册仍保留原始记录。')
   break
  case 'helpers':{
   const assigned={}
   for(const [task,id] of Object.entries(p.roles||{})){
    if(!canAssign(y,task,id,assigned))return false
    assigned[task]=id
   }
   y.helpers=assigned
   for(const task of trackIds)if(task!==y.track){
    const a=assigned[task]
    if(a)send(y,a,'我到了，'+lineUp[task]+'交给我。你去忙自己的事。')
   }
   say('别跑错了。你要去的是「'+lineUp[y.track]+'」。',Object.keys(assigned).length?'已经有人在过去的路上。':'没人接手的场地，会提前收队或缩小活动。')
   break
  }
  case 'final':{
   if(!p.feedback)return false
   const key=y.track
   if(key==='sport'){
    y.team=p.team
    if(p.team?.shared||p.team?.delegated||p.team?.benchShot)met('riku','reserve')
   }
   if(key==='shop')y.sales=p.ledger
   if(key==='film')y.mix={parts:p.parts,pos:p.pos}
   if(key==='research'&&p.valid){f.proof=true;met('kiryu','proof')}
   f.projectWin=!!p.success
   f.finalScore=p.score
   y.broadcast=safePublicCut(y)
   joy=!!p.success
   say(({
    sport:p.success?'终场。先去跟小野击个掌，明年还想让他来。':'没赢。不过下一场，不会只剩三个人了。',
    shop:p.success?'最后一单。来，我们也吃点东西。':'先把工资发完，剩下的账，明天再算。',
    research:p.success?'坐在最后一排的同学，你的问题提得好。请把我的讲义翻到第四页。':'这次就把表格贴在这里，让下一组接着量。',
    film:p.success?'片尾那段没有人说话。他们一直坐到字幕放完。':'把两版都留下吧。至少，答应她的事做到了。'
   })[key],p.feedback+'　钟还有几秒就响了。')
   break
  }
  case 'bell':
   if(k!=='leave')return false
   title='钟声之后'
   say('我把钥匙挂在原来的地方了。明天，不用赶早。',y.relax.length?'你记得'+y.relax.map(a=>a.title).join('、')+'。':'你在原地听完了雨声。','chiharu')
   break
  case 'winter':{
   if(k==='repair'){
    const id=y.mistakes.shift()||'chiharu'
    met(id,'repair');send(y,id,'谢谢你真的过来了。这次我能坐到台下去了。')
    who=id;f.repaired=id
   }
   f.paper=k==='research'&&f.proof&&f.project!=='poster'
   if(f.paper)met('kiryu','paper')
   if(k==='review')apply(s,{academic:5})
   if(k==='rest')apply(s,{mind:8})
   say(({repair:'这叠资料你帮忙还了？那下次我们早点见。',research:f.paper?'摘要有一处要改。改完拿来，我替你写推荐信。':'把记录补齐。研究岗位的事，等下一次。',review:'把错题带来。订正也可以成为你作业的一部分。',rest:'教室钥匙留在门房就行。路上小心。'})[k],'雪停以后，考试周开始了。')
   break
  }
  case 'exam':
   f.grade=p.score;f.caughtUp=p.score>=60&&(f.midterm<60||f.springScore<60)
   say(f.caughtUp?'我看了补交的部分。这一次，通过。':f.grade>=60?'你现在会在结论后面写下一行限制条件了。':'重修表在讲台右边。那边的同学，愿意一起做下一次调查。',p.feedback)
   break
  case 'setsu':
   met(({band:'zhou',team:'riku',screen:'mio',solo:'chiharu'})[k],'setsu')
   say(({band:'那台门铃现在多了一个鼓点。葵敲的。',team:'我不要大份了。小野说想再来一碗，你把菜单给他。',screen:'今天带相机了吗？……没带也好。',solo:'等你喝完茶，车应该就来了。'})[k],'节分祭散场。你往口袋里摸，摸到一粒没吃完的豆子。',({band:'zhou',team:'riku',screen:'mio',solo:'zhou'})[k])
   break
  case 'graduate':
   f.handover=k!=='portrait'||has(y,'chiharu','key','change','repair')
   say(f.handover?'原来坐第一排，能听见换镜头时大家一起吸气。这个位置真好。':'钥匙先放在门房。明天的开门时间，你们自己定。',f.handover?'她坐在第一排看完了整场。':'最后一张照片里，千春还拿着钥匙。')
   break
  case 'spring':
   next=k==='walk'?'walk':'ending'
   say(k==='walk'?'别急。我在正门等你们。':k==='send'?'他收到啦。看，他已经找到转角了。':'好。钟楼前面见。','去年四月的那张照片，又一次回到手机里。')
   break
  case 'walk':say('我记得那条路。谢谢你带他过来。',p.walked?'脚步声从空旷变得很近。':'你们照着旧照片找到了正门。','mio');break
  default:return false
 }
 f[y.at]=k
 y.follow=false
 const entry={at:y.at,title,who,reply,detail,next,mood,joy,date:y.date,key:k}
 y.pending=entry;y.journal.unshift(entry)
 if(p.score!=null)y.attempts[y.at]=p.score
 y.lab=null
 return true
}
