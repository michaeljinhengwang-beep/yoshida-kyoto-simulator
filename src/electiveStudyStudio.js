import {cap,svg,label,pills,section,note,safe,dial} from './electiveStudyTools.js'

// Exercises share an observation / choice / immediate feedback loop.
// Tuesday's hypothesis can be quoted in Thursday's report.
const tea='#165954', paper='#fff7df'
function fieldNotes(s){
 const f=s.flags||{}
 const route=s.path==='court'?'球场边':s.path==='corridor'?'雨廊侧门':'未踏勘'
 const scope={public:'公开到座位',group:'只发给同组',area:'只写区域与时段'}[s.scope]||'尚未发布'
 const proof=f.helped?'带新生走到门口':f.reshoot?'补拍了转角':f.photoQuality===3?'新生看图找到了转角':'尚未确认转角'
 const companion=f.partner||'白石澪'
 const wed=f.wed==='practice'?'在球馆碰见了陆':f.wed==='lunch'?'和同学吃了午饭':'没有预约'
 const spare=f.helpRiku?'和陆一起搬过球筐':f.dry?'走过雨廊，鞋子没湿':'还需要一次实地走访'
 const sign=f.sign||'当时的入口'
 return {route,scope,proof,companion,wed,spare,sign,quality:f.photoQuality||0}
}
const pitch=[
 ['第一次来，转角在哪里？','画面里要同时看见路标和下一个转角。'],
 ['下雨时要绕多远？','比较两条路线全程暴露在雨里的时间。'],
 ['为什么绕到体育馆了？','看看球声和招牌会把第一次来的人引到哪里。']
]
function seminar(s,x,b,final){
 const n=fieldNotes(s)
 const prior=s.study.works.seminar?.details?.topic
 const photo=/^data:image\/(png|jpeg|webp);base64,/.test(s.photo||'')?
   '<img alt="周一拍下的路标" src="'+safe(s.photo)+'">':''
 const brief='<div class="els-brief">'+photo+'<div><b>'+safe(n.route)+'　→　'+safe(n.sign)+'</b>'+
  '<small>同行 · '+safe(n.companion)+'　照片 '+n.quality+' / 3</small><small>'+safe(n.proof)+' · '+safe(n.scope)+'</small>'+
  (final?'<small>周三 · '+safe(n.wed)+'</small>':'')+'</div></div>'
 const question=final?'“你已经知道这栋楼长什么样。没来过的人呢？”':'“如果明天还有个新生走到那扇门前，你能留给他什么？”'
 const options=final?[
   ['演示证据',[n.proof,n.spare,n.wed]],
   ['提醒读者',['公开后可能挤满人','没进群的人看不到','两个相似的门容易走错']],
   ['下一次实测',['给新生看图，不提示','让组员再走一遍','统计帖子点击量']]
 ]:[
  ['确定要解决的问题',pitch.map(v=>v[0])],
  ['带上哪份证据',['带转角的现场照','雨廊和球场的草图','听到球声的位置']],
  ['准备怎样验证',['自己沿原路再走一次','请没来过的同学试走','请熟悉校园的学长看图']]
 ]
 const picks=[x.a,x.b,x.c]
 const hint=x.a<0?'':final?'现场记录 · '+options[0][1][x.a]:pitch[x.a][1]
 return note('桐生教授',question)+brief+
  (final&&prior?note('周二的初稿',prior):'')+
  options.map(([head,list],i)=>section('0'+(i+1)+'　'+head)+pills(b,['a','b','c'][i],list,picks[i])).join('')+
  (hint?note(final?'汇报卡':'研讨笔记',hint,'review'):'')
}
function report(s,x,final){
 if([x.a,x.b,x.c].includes(-1))return {ready:false,hint:'完成三项选择，整理成一页讲义'}
 const n=fieldNotes(s),f=s.flags||{}
 const evidence=f.helped||f.reshoot||f.photoQuality===3
 if(!final){
  const fit=x.a===x.b
  const proof=[evidence,f.dry||s.path==='corridor',f.helpRiku||s.path==='court'][x.b]
  const score=37+(fit?27:0)+(proof?14:3)+[4,22,9][x.c]
  const comment=fit?proof?'这份现场笔记直接回答了你的问题。':'证据方向对了，还缺一次现场复查。':'这份证据很难说明你的问题，试着把它们一一对应。'
  return {ready:true,score,summary:'「'+pitch[x.a][0]+'」'+comment+(x.c===1?'找第一次来的人验证，能避开记忆的干扰。':'熟悉路线的人可能已经记住转角了。'),details:{topic:pitch[x.a][0],evidence:x.b,verification:x.c}}
 }
 const valid=[evidence,f.helpRiku||f.dry,f.wed==='practice'||f.wed==='lunch'][x.a]
 const warned=x.b===({public:0,group:1,area:2}[s.scope])
 const record=[n.proof,n.spare,n.wed][x.a]
 const score=32+(valid?20:4)+(warned?25:0)+[23,9,3][x.c]
 return {ready:true,score,summary:'你向全班说明了「'+record+'」。'+(valid?'同学把这个细节记在了页边。':'桐生追问，谁能替你验证这一步？')+(warned?'也交代了「'+n.scope+'」的局限。':'桐生指着发布范围，问还有哪些人没被考虑到。'),details:{record,warned,trial:x.c}}
}

// The viewfinder is a small editable drawing. It doesn't replace the
// in-world landmark photo stored in the player's route notebook.
function photoPreview(x,b){
 const zoom=[.83,1,1.3,1.78][x.lens]
 const view=svg(460,200,
  '<rect width="460" height="200" fill="#9cbebe"/>'+
  '<g transform="translate('+(230+x.shift)+' 103) scale('+zoom+') translate(-230 -103)">'+
   '<path fill="#779474" d="M-60 49l141-29 24 13 148-50 110 34 98-39 52 11v186H-60z"/>'+
   '<path fill="#a9b69e" d="M-110 130H560v110h-670Z"/>'+
   '<path fill="#ddcfaf" d="M-30 255L198 90h80L358 255H-30Z"/>'+
   '<path fill="#c6835b" d="M200 -64h390v186L200 147Z"/>'+
   '<path fill="#895642" d="M218 -28h340v17H218zM216 47l309-8v15l-309 6ZM200-8l12 1v155l-12 1z"/>'+
   '<path fill="#47686a" d="M308 68h55v69l-55 5ZM223 11h69v31h-69zM308 8h93v30h-93z"/>'+
   '<path stroke="#ceb99a" stroke-width="4" d="M257 11v31M357 9v29M336 66v76"/>'+
   '<g fill="#486851"><circle cx="73" cy="30" r="51"/><circle cx="122" cy="12" r="43"/></g>'+
   '<path stroke="#714d37" stroke-width="11" d="M87 39v121"/>'+
   '<path stroke="#7c6144" stroke-width="5" d="M154 70v90"/>'+
   '<rect rx="3" width="98" height="30" x="105" y="66" fill="'+tea+'"/>'+label(154,86,'研讨室　→',paper,14)+'</g>'+
   '<rect width="460" height="200" fill="'+(x.ev>0?'white':'#102538')+'" opacity="'+(Math.abs(x.ev)*.19)+'"/>'+
   '<path fill="none" stroke="#fffcdbbb" d="M153 0v200m154 0V0M0 67h460M0 133h460"/>'+
   '<path stroke="white" stroke-width="2" fill="none" d="M207 92V80h12M241 80h12v12M207 108v12h12M241 120h12v-12"/>'+
   label(14,188,'ISO 200　1/250',paper,12,'start')+label(446,188,'EV '+x.ev,paper,12,'end'),'研讨室门牌实习取景器')
 return section('让路牌落在左侧三分线','别裁掉右边的门')+view+
  '<div class="els-dials">'+dial(b,'shift','平移',x.shift)+dial(b,'ev','曝光',x.ev+' EV')+'</div>'+
   section('焦距')+pills(b,'lens',['24 mm','35 mm','50 mm','70 mm'],x.lens)
}
function photoResult(x){
 const z=[.83,1,1.3,1.78][x.lens]
 const left=230+x.shift-76*z
 const right=230+x.shift+133*z
 const dist=Math.abs(left-153)
 const clipped=right>456||left-49*z<0
 const score=cap(Math.round(100-Math.min(31,dist*.47)-Math.abs(x.ev)*12-(clipped?27:0)),15,100)
 return {ready:x.moved,score,summary:(clipped?'画面裁掉了部分路线。':dist>35?'路牌还可以往三分线靠近一点。':'路牌的位置引导视线走向右边的门。')+(x.ev===0?'阴影里的字也看得清。':'再试一次更中性的曝光。'),hint:'移动取景器、调整焦距或曝光'}
}

// The small elective exercises reference the same four campus spaces.
const observation=[
 ['陆第三次看替补席。','“我们打得还行，就是小野一直没机会上。”'],
 ['他没有接过战术笔。','“决定不该总是我来做。”'],
 ['他刚把水瓶递给小野。','小野喝了一口，转过身来看你。']
]
const talk=['你看上去很生气。','要不要听听小野的决定？','能和我说说你刚才在想什么吗？']
const lines=['足音だけが','鐘のあと','廊下行く','昼ごはん']
const translation=['只剩下脚步声','钟鸣以后','穿过回廊','午饭']
const passers=[
 ['新生','我认出钟楼，但后门打不开。',1],
 ['队员','正门走惯了，没留意指示牌。',0],
 ['校友','正门一直在那儿啊。',0],
 ['访客','没有找到正确的入口。',1],
 ['学生会','我参与过设计，很熟悉。',0]
]
const cases=[
 ['晴 · 赶课',false,true],['小雨 · 赶课',true,true],['晴 · 散步',false,false],['小雨 · 散步',true,false]
]
const conditions=['下雨','不赶课','晴天','赶课']
const tests=(a,rain,late)=>[rain,!late,!rain,late][a]
function program(x){
 return cases.map(([n,rain,late])=>{
   const lhs=tests(x.a,rain,late),rhs=tests(x.c,rain,late)
   const covered=x.b?lhs&&rhs:lhs||rhs
   return [n,covered,!!covered===(rain||!late)]
 })
}
function otherStudio(id,x,b){
 if(id==='psych'){
  return note('场边笔记','点选你想追问的动作，先听陆怎么说。')+
   '<div class="els-records">'+observation.map(([txt],i)=>b('a:'+i,txt,x.a===i?'picked':'')).join('')+'</div>'+
   (x.a<0?'':note('陆',observation[x.a][1])+section('怎样接话？')+pills(b,'b',talk,x.b))
 }
 if(id==='lit'){
  return note('朗读练习','按你想听到的顺序选出三句，接成一首五、七、五拍的小诗。再点一次可移除。')+
   '<div class="els-poem">'+[0,1,2].map(i=>'<span>'+(lines[x.seq[i]]||'　·　')+'</span>').join('')+'</div>'+
   '<div class="els-pills">'+lines.map((t,i)=>b('line:'+i,t+' · '+translation[i],x.seq.includes(i)?'picked':'')).join('')+'</div>'+
   section('音拍记录',x.seq.map(i=>[7,5,5,5][i]).join('　／　'))
 }
 if(id==='social'){
   return section('问三个人，入口好找吗？','再点可换访谈对象')+
     '<div class="els-pills">'+passers.map(([who],i)=>b('line:'+i,who,x.seq.includes(i)?'picked':'')).join('')+'</div>'+
     x.seq.map(i=>note(passers[i][0],passers[i][1])).join('')+
     section('该怎样写小结？')+pills(b,'b',['校园里人人都认路','新访客需要单独调查','没有人认识钟楼'],x.b)
 }
 const rows=program(x)
 return note('入口推荐器','只有晴天赶课才走球场抄近路，其余情况都走雨廊。用两项判断把程序修好。')+
   section('如果')+pills(b,'a',conditions,x.a)+
   pills(b,'b',['或　||','且　&&'],x.b)+pills(b,'c',conditions,x.c)+
   section('就走雨廊，否则走球场','通过 '+rows.filter(v=>v[2]).length+' / 4')+
   '<div class="els-tests">'+rows.map(([n,covered,ok])=>'<div class="'+(ok?'good':'bad')+'"><span>'+n+'</span><b>'+(covered?'雨廊':'球场')+'</b>'+(ok?'✓':'×')+'</div>').join('')+'</div>'
}
export function studioSetup(id){
 if(id==='photo')return {lens:2,shift:-60,ev:-1}
 if(id==='cs')return {a:0,b:1,c:3}
 return {a:-1,b:-1,c:-1,seq:[]}
}
export function studioPreview(id,x,s,b){
 if(id==='seminar'||id==='group')return seminar(s,x,b,id==='group')
 if(id==='photo')return photoPreview(x,b)
 return otherStudio(id,x,b)
}
export function studioStep(id,x,op,k){
 if(op==='line'){
  if(x.seq.includes(k))x.seq=x.seq.filter(i=>i!==k)
  else if(x.seq.length<3)x.seq.push(k)
  return
 }
 if(op==='a'&&id==='psych')x.b=-1
 if(['a','b','c','lens'].includes(op))x[op]=k
 if(op==='shift')x.shift=cap(x.shift+30*k,-90,90)
 if(op==='ev')x.ev=cap(x.ev+k,-2,2)
 x.moved=true
}
export function studioScore(id,x,s){
 if(id==='seminar'||id==='group')return report(s,x,id==='group')
 if(id==='photo')return photoResult(x)
 if(id==='psych'){
  return {ready:x.a>=0&&x.b>=0,score:[28,x.a===2?100:80,x.a===2?77:100][x.b],
   summary:x.b===0?'陆摇了摇头。刚才那句话把推测说成了事实。':x.b===1?'小野给你们看了他画在手背上的战术。':'陆说，原来你也注意到替补席上那个人了。',hint:'先观察，再回应'}
 }
 if(id==='lit'){
   const exact=x.seq.join('')==='102'
   return {ready:x.seq.length===3,score:exact?100:x.seq[1]===0?84:55,
     summary:'「'+x.seq.map(i=>lines[i]).join('，')+'」'+(exact?'钟声的余韵正好落进脚步声里。':x.seq[1]===0?'空一拍再读，午休的场景便出现了。':'试试把较长的句子放在第二行。'),hint:'选出三句话，按顺序排列'}
 }
 if(id==='social'){
   const n=x.seq.filter(i=>passers[i][2]).length
   return {ready:x.seq.length===3&&x.b>=0,score:[24,55,28][x.b]+[0,33,45][n],
    summary:'你问到 '+n+' 位刚来的人。'+(n?'老生和新访客对同一个路口有不同记忆。':'只问熟悉校园的人，很容易误判门牌有没有用。'),hint:'访问三位路人，再写小结'}
 }
 const pass=program(x).filter(v=>v[2]).length
 return {ready:x.moved,score:pass*25,summary:pass===4?'四种情况都通过了。下雨赶课的人也能走到檐下。':'通过 '+pass+' 条测试。再检查「且」与「或」的区别。',hint:'试着换一个条件或逻辑运算符'}
}
