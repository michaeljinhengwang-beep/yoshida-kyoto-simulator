import {classmates as cast} from './campusRoster.js'
import {scopes} from './electiveWeek.js'

export const tracks={
 research:{title:'学术研究',name:'走廊不远',who:'kiryu',place:'room',skill:'academic',task:'给普通步行、雨天排队和搬运乐器分别计时，接受新井的现场质询。',lab:'survey'},
 sport:{title:'体育社团',name:'三个人的第四人',who:'riku',place:'gym',skill:'fitness',task:'排两组阵容，掩护、换人，亲自决定最后一球传给谁。',lab:'ball'},
 film:{title:'影像与声音',name:'京都的十秒钟',who:'mio',place:'studio',skill:'creative',task:'选机位，试录声音，按授权范围重排片尾，放给观众听。',lab:'sound'},
 shop:{title:'打工与经营',name:'吃得起的晚饭',who:'saki',place:'cafe',skill:'talk',task:'看天气备料、定价、排班，留下足够的钱付工钱。',lab:'kitchen'}
}
export const trackIds=Object.keys(tracks)
export const sites={gate:'吉田正门',tree:'大樟树',cafe:'楠树餐厅',office:'桐生的答疑桌',gym:'西部体育馆',court:'球场边',library:'附属图书馆',stacks:'图书馆 · 学习共享空间',
 room:'新生研讨室',lock:'东翼玻璃门',entry:'钟楼正门',vending:'自动售货机',corridor:'雨天连廊',studio:'放映教室',band:'午休舞台',river:'鸭川 · 石阶',willow:'鸭川 · 柳树下',bridge:'鸭川 · 旧桥旁',market:'十一月祭 · 夜市',press:'训练区',expo:'钟楼前广场',fork:'雨中转角'}
export const lineUp={
 research:'公开实验',sport:'三人篮球邀请赛',film:'耳机放映会',shop:'学生餐摊位'
}
const events={
 reunion:['05.08',734,'cafe','走红的那张桌子','aoi'],
 library:['05.12',752,'stacks','午休的图书馆','arai','map'],
 separate:['05.19',717,'tree','缺一截的乐句','zhou'],
 lunch:['05.26',710,'band','午休只有一首歌','aoi','lunch'],
 training:['06.03',933,'press','一个空下来的位置','riku','bench'],
 absence:['06.10',962,'gym','他又没来','chiharu'],
 shift:['06.10',1267,'cafe','消失的健身搭子','riku'],
 quiz:['06.16',595,'room','第一次期中考','kiryu','quiz'],
 class6:['06.22',1077,'room','第六节，谁都可以当老师','riku','teach'],
 research:['07.01',847,'corridor','教授也会犯错','kiryu','survey'],
 project:['07.10',815,'room','有一行空白的讲义','kiryu'],
 offer:['07.22',975,'tree','把笔交给谁','chiharu'],
 direction:['07.28',906,'entry','没有课表的八月','mio','direction'],
 summer:['08.03',590,'gate','给自己留一天','zhou','summer'],
 activity:['08.03',648,'room','空白的日历','mio'],
 visit:['08.21',1126,'bridge','不收录的那一页','mio'],
 stones:['08.21',1139,'river','一辆没有等到的自行车','mio'],
 return:['09.14',750,'cafe','暑假结束以后','arai'],
 deadline:['09.23',960,'office','还有一次换组机会','kiryu','direction'],
 negotiation:['10.02',1000,'room','没有免费的加班','riku'],
 budget:['10.02',1030,'room','三张单据，两笔钱','arai','budget'],
 compromise:['10.09',987,'studio','空出的那一项','mio'],
 interview:['10.19',972,'studio','只有现场可以听','mio'],
 headphones:['10.19',1051,'tree','没有剪掉的笑声','mio'],
 rehearsal:['11.02',743,'entry','雨前的最后一次彩排','chiharu'],
 fair:['11.22',965,'expo','一日限定的街道','chiharu'],
 guide:['11.22',1000,'lock','伞面下的箭头','arai'],
 firstTour:['11.22',1012,'entry','带第一批访客去正门','zhou'],
 consent:['11.22',1040,'market','有一页要撤下','aoi'],
 helpers:['11.22',1070,'expo','我只能去一处','chiharu','helpers'],
 final:['11.22',1073,'expo','开场前三分钟','riku'],
 bell:['11.22',1080,'tree','钟响以后的几分钟','mio','audience'],
 winter:['12.14',937,'stacks','海报背面的字','kiryu'],
 exam:['01.26',793,'room','交卷前一分钟','kiryu','exam'],
 setsu:['02.03',1040,'gate','节分祭的最后一把豆子','zhou'],
 graduate:['03.23',962,'studio','最后一次社团活动','chiharu'],
 spring:['04.06',501,'lock','导航说，你到了','mio'],
 walk:['04.06',512,'entry','陪他走一段','arai'],
 ending:['04.06',530,'tree','第二个春天','mio','ending']
}
export const keys=Object.keys(events)
export const enters=(y,a,b)=>keys.indexOf(y.at)>=keys.indexOf(a)&&keys.indexOf(y.at)<=keys.indexOf(b)
export const chapter=y=>enters(y,'reunion','offer')?'02　春学期':enters(y,'direction','deadline')?'03　没有课表的夏天':
 enters(y,'negotiation','rehearsal')?'04　第一次分歧':enters(y,'fair','bell')?'05　十一月祭':enters(y,'winter','graduate')?'06　散场以后':'尾声　又一个四月'
export const festival=y=>enters(y,'fair','bell')
export const anniversary=y=>enters(y,'spring','ending')
export const dateText=d=>d.replace('.',' 月 ')+' 日'
export const dates=['08.03','08.09','08.14','08.20']
export const extraTrips={
 wedding:{title:'婚宴上的第七桌',name:'多出的一把椅子',who:'saki',place:'cafe',task:'帮纱季恢复座次，再应付临时缺席。',lab:'wedding'},
 cycling:{title:'全校最慢自行车赛',name:'最后一个到',who:'zhou',place:'gate',task:'轻踩、滑行、稳住重心。最后到终点的人赢。',lab:'cycle'},
 hometown:{title:'回家两天',name:'冰箱里的便当',who:'chiharu',place:'gate',task:'给家里带一张明信片，留两天不设闹钟。',lab:'home'}
}
export function cue(s,id=s.year.at){
 const y=s.year,f=y.facts,track=tracks[y.track]||tracks.research
 let [date,time,place,title,who,lab]=events[id]
 if(id==='reunion'&&s.scope!=='public')who=s.scope==='group'?'arai':'zhou'
 if(id==='summer'||id==='activity'){
  date=dates[Math.min(3,y.trips.length)]
  if(id==='activity'){
   const v=tracks[y.trip]||extraTrips[y.trip]
   ;({place,who,lab}=v);title=v.name
   time=({film:1088,shop:971,sport:623,cycling:766,wedding:987,research:823,hometown:596})[y.trip]
  }
 }
 if(id==='return'&&s.scope!=='group')who=s.scope==='public'?'aoi':'zhou'
 if(id==='quiz'&&f.missingQuiz)title='一场补测'
 if(id==='compromise'){
  const lost=f.cut
  ;[who,place,title]=({screen:['mio','studio','小教室的放映'],court:['riku','gym','没有大场地的比赛'],print:['arai','gate','一张拿不走的地图'],none:['saki','cafe','封底只有一行字']})[lost]||['riku','gym','剩下的场地']
 }
 if(id==='final'){
  title=lineUp[y.track]
  place=({research:'expo',sport:'gym',film:'studio',shop:'market'})[y.track]
  who=track.who;lab=track.lab
 }
 if(id==='bell'){title='';who=''}
 const rain=['research','guide','firstTour','consent','helpers','final'].includes(id)||id==='bell'&&!y.relax.length
 const month=+date.slice(0,2)
 const dayOfYear=[0,275,306,334,0,30,61,91,122,153,183,214,244][month]+ +date.slice(-2)
 const day=month===4?0:dayOfYear-6
 return {id,date,title,time,place,who,lab,rain,day,month}
}
export function intro(s){
 const y=s.year,f=y.facts,m=y.mem,sc=s.scope,t=tracks[y.track],h=y.record
 const group=sc==='group',publicity=sc==='public'
 const say=(body,line,choices=[],mood=.35,options={})=>({body,line,choices,mood,...options})
 switch(y.at){
 case 'reunion':
  if(publicity)return say('离下课还差两分钟，餐厅靠窗的六把椅子上已经各有一只书包。门边的葵换了两只手端她的餐盘。','其实，我当时只是想带你来这里。',[
   ['ask','把托盘接过来，先问她想怎么办'],['share','把座位改成分时拼桌，先问问吃饭的人'],['keep','先去数数这条指引帮到了多少人']],-.57)
  if(group)return say('原来那张桌子还空着。新井把手机翻过来，一边是群里的路线图，一边是没进群的新生发来的求助。','你们用得这么顺手，我是怎么才知道有这张图的？',[
   ['ask','和他一起走一遍，记录没有群聊时的盲点'],['share','在门口贴一份只写时段的纸图'],['keep','留在群里，免得破坏大家的午休']],-.22)
  return say('一个男生从隔壁楼进来，第二次问你有没有见过两扇一样的门。他叫林舟，手里提着焊台。','你写了西边。我从西门走过来，两栋楼都是东边。',[
   ['ask','请他在图上标出自己站的位置'],['share','带他找路，把两处入口都画出来'],['keep','先沿用区域提示，让他们自己找找看']],.13)
 case 'library':return say('中午十二点半，学习共享空间有两组人在排练。快到闭馆时，窗下只剩铅笔的沙沙声。','一个图钉，能把这两种时候都说清楚吗？')
 case 'separate':return say('葵在长椅上敲出进站铃的节拍。几步远的林舟正把坏门铃焊到一块旧电路板上。','我总算听清楚最后那三个音了。你认识弹这首的人吗？',[
  ['introduce','把两人介绍给对方，借一根音频线'],['evening','约他们晚上七点去社团试音'],['listen','坐在长椅另一端，把这段听完']])
 case 'lunch':return say(f.separate==='evening'?'昨晚葵的座位空着。现在琴盒在窗边，林舟递过来一张手画的课表。':'葵和林舟已经把门铃接成了小键盘。桌上有三张课表和一张只写了十五分钟的插座借条。','我五点前一定得赶车。能不能把一首歌，放进午休里？')
 case 'training':return say('两次练习之间，陆的手机震了四回。他把屏幕扣在长凳上，示意你先试一组。','先找个稳得住的节奏。今天我早点走，你别替我跟队长吹牛。',[],.7)
 case 'absence':return say('两次约练，他都没有来。训练表上陆的名字被铅笔划掉了。千春在门边把一只饭盒递给你。','上次闭店我看见他还在厨房里。要是顺路，把这个捎给他吧。',[
  ['visit','等到收店，把饭盒送去'],['text','发条消息，问他什么时候方便'],['play','先练完这场，夜里再去吃饭']],.08)
 case 'shift':return say('隔着传菜口，你听见一个熟悉的声音在背经济学名词。陆用手背擦了一下鼻子，围裙前面全是肥皂泡。','一小时的工钱够我吃三顿饭。你说少上一班，少的是哪三顿？',[
  ['ask','“你还想打吗？想的话，几点方便？”'],['dawn','跟他一起把训练挪到早上'],['meal','“先吃夜宵吧。比赛明天再说。”'],['pay','直接替他交报名费　¥ 600',s.money<600?'生活费不足':''],['quit','建议他把名额交给替补']],-.28,{apron:true})
 case 'quiz':return say('考卷最后只剩下两道小题。第一问要你读数据，第二问问你没法证明什么。','交卷前看清楚，纸上有的和脑子里猜的，隔了几步。',[],0)
 case 'class6':return say('没有课号的第六节。陆用空杠铃片讲杠杆原理，上个星期的讲师刚刚失恋，题目叫《机会成本》。','给你三分钟。讲台借给你，黑板擦也借给你。',[],.8)
 case 'research':return say('前门到教室，一条穿过球场边，一条沿有顶连廊。桐生翻到讲义第四页。','连廊长二十米。你说它更快，试过几次？',[],.03)
 case 'project':return say(f.proof?'你把三组原始记录投到幕上。第三行亮起来，教授却把讲义翻到了最后一张白纸。':'你的照片很好看。桐生把投影退了两页，停在有两个空格的表里。',f.proof?'我这张讲义要改。上来，把推翻它的那一组画给大家看。':'下雨那天的十个人，能代替平时走路的人吗？',[
  ['defend','划掉「一定」，讲清楚结论成立的条件'],['redo','请新井按相同步速复测一次'],['poster','把最快的一次做成海报标题']],f.proof?.27:-.15)
 case 'offer':return say('七月的最后一场小组会。千春带来十一月祭的邀请，陆手里还有一张小店的赞助单，条件是每张地图正面都印店名。','你做的《空一节》，要不要带着真人走一回？也可以把编辑权交出来，去忙你的事。',[
  ['keep','继续做主编，把现场资料给新井留一份'],['give','把图交给新井，秋天回来帮忙'],['pause','先把不该公开的位置收起来，暑假再决定']])
 case 'direction':return say('四个社团都留了一个空位。试过之后，十月再确定你亲自负责的项目。','我准备去找校园里起得最早的人。要不要顺路一起？')
 case 'summer':return say('一页空白日历。你可以在不同社团之间来回，也可以把时间还给自己。','今天的事，自己挑吧。')
 case 'activity':{
  const v=tracks[y.trip]||extraTrips[y.trip]
  return say(v.task,({research:'这次把计时器交给我，变量你来选。',sport:'练两局。我想看看小野如果换到左边，谁能把球传过去。',shop:'哪怕天黑一份都卖不出去，帮厨的工资也要算在账上。',film:'我拿着话筒。你来听，哪里才像你记得的京都？',wedding:'桌号掉地上了，离开场还有一首歌的时间。',cycling:'冠军可以让全社的人替他洗车。麻烦你慢一点。',hometown:'我帮你浇窗台那盆花。路上留心。'})[y.trip])}
 case 'visit':return say('河堤上，澪等一辆刹车特别响的自行车。等了很久，车一直没来。她把录音机的电池取出来，放进你手心。','今天不录了。上次坐的石阶，你还记得怎么走吗？',[
   ['walk','把手机收好，一起沿水边走'],['stay','就在桥边歇一会儿'],['leave','“我有点累，先回去了。”']],.56)
 case 'stones':return say(f.crossed?'最后一块踏石上，澪险些踩空。两个人笑了一阵，她才说家里把招聘网页设成了她电脑的首页。':'她说家里把一家公司的招聘网页设成了她电脑的首页。河对面亮起第一盏路灯。','如果毕业之后，我们都没有成为自己想成为的人，怎么办？',[
  ['honest','“那天也一起吃饭吧。我也很怕。”'],['joke','“先把招聘网页换成拉面店的菜单。”'],['quiet','不说话，陪她看水面'],['ask','“如果明天没人问就业，你最想拍什么？”']],-.37,{shy:true})
 case 'return':return say(publicity?'暑假后，门口那张桌子前又排起了队。有人把旧版截成图片，连同座位号贴了出来。':group?'新井找到了当初没进群的那位新生。他拿到了一张没人更新的旧图。':'林舟用两种字体写下两栋楼的名字。你终于从反面看清它们有多像。',publicity?'我不想把这里变成秘密基地。我只是偶尔想和你们吃顿饭。':group?'如果是第一次来的人，难道先得认识我们？':'我可以给两扇门做不同的声音。那没带耳机的人呢？',[
   ['revisit','把新版拿给当事人试走，记录哪里还会卡住'],['share','只分享开放区域和安静时段，撤掉座位细节'],['solo','把旧卡下架，暂时不再推荐这里']],.08)
 case 'deadline':return say('明天要交负责人名册。你仍可以换方向，暑假的试阵、底稿、录音和账本全都留下。','想明白哪一件事，在最忙的那一天，你会亲自跑过去。',[],0)
 case 'negotiation':return say('你在名单上写下了「'+t.title+'」。新井要公开路线，澪把录音卡装回口袋，陆看着那张赞助单。','不印广告也可以。可上次撤场到十二点，最后两小时怎么算？',[
  ['credit','先列工钱，提出店名只印在封底'],['small','不接广告，缩小规模，保留轮班'],['crew','请社团各派两人轮值，向大家说明报酬']],-.17)
 case 'budget':return say('投影仪租借、球场时段、全校免费纸图。三张单据，每张一万日元。' +(f.sponsor?'店家同意在封底署名。加上赞助，正好三万。':'活动室只剩两万。'),f.sponsor?'三个地方都能顾上了。要不要把余下的钱留下备用？':'被删掉的那一项，谁来想办法？',[],.11)
 case 'compromise':
  if(f.cut==='screen')return say('窗帘拉上以后，侧墙只够放十六把椅子。澪量了两次屏幕的宽度。','我可以重新剪一个适合小教室的版本。你今晚留下吗？',[['help','留下调声，把字幕放大'],['handoff','联系千春，分两批入场'],['alone','先去赶自己的进度']],.02)
  if(f.cut==='court')return say('陆用两条粉笔线在室内小场地标出新的边界。','只够一场。你还记得，我们为什么要凑齐三个人吗？',[['help','把淘汰赛改成轮换计分'],['handoff','让替补小野重排赛程'],['alone','取成绩最好的两组决赛']])
  if(f.cut==='print')return say('新井把大地图贴到了门口。刚走远三步，他回头看了看。','我倒是记住了。来参观的人能不能带走一份无障碍路线？',[['help','和他折一批小开本路线单'],['handoff','交出路线草图，留一名同学带路'],['alone','只留一张能拍照的大图']])
  return say('店长用红笔在封底圈出一行。正面的空白留给无障碍路线，工钱也单列了。','他答应了。你要把省下的时间留给谁？',[['help','跟纱季把晚班排好'],['handoff','陪林舟试投影线'],['alone','去图书馆，留给自己']])
 case 'interview':return say('片子里最动人的一分钟，受访者只同意在现场播放。澪把那一轨单独静音了。','如果有人拿着手机录下来呢？我不愿意把原声交给赞助商。',[
   ['live','只在耳机席播放，本人到场再开启'],['again','请本人重录一段另行授权的环境声'],['cut','撤掉原轨，保留一分钟安静'],['split','保留分歧，两人各剪一版无原声的作品']],-.26)
 case 'headphones':return say(f.crossed?'耳机里的水声从左边走到右边。澪说，笑场的那条她一直没舍得删。':m.mio.includes('river')?'耳机里，桥下那辆迟到的自行车终于经过。后面有人笑得停不下来。':'她把一只耳机递过来。片尾没剪干净，留着她笑场的声音。','要听刚才那段吗？',[
   ['love','“听完以后，我还有一句喜欢你，想当面说。”'],['friends','戴上耳机，和最好的朋友继续走'],['partner','一起听完，再商量怎样署名'],['apart','听完这次，接下来各自去忙']],.6,{give:1})
 case 'rehearsal':return say('千春把备用钥匙搁在桌边，伸手拿回去，又放下了。','你能把入口教给另一个人吗？我怕那天谁也走不开。',[
   ['teach','请新井亲自领一组，你跟在后面'],['route','和林舟试掉电后的备用路线'],['class','把备用教室的钥匙交给值班同学'],['myself','自己记熟全程，提早到场']])
 case 'fair':return say('摊灯一盏接一盏亮起。路边的纸旗被风吹到同一边。节目单上，四项活动都画在五点五十分那个格子里。','我去搬椅子。第一批来访的同学，先带他们走一段吧。',[
  ['map','拿起纸图去东翼'],['sound','试一下入口的扩音喇叭，再出发']])
 case 'guide':return say('第一批访客撑起雨伞，贴在腰高的箭头全看不见了。有人背着大提琴，拐不进排队的楼梯。','你在队伍最前面。先过来看看，最后一个人能看到什么？',[
   ['raise','把路标移到高处，留出转弯空间'],['inside','走连廊，绕过露天台阶'],['split','分成两批，让大件行李先走']],-.19)
 case 'firstTour':return say(f.guide==='inside'?'最后一把伞收好了。琴盒上只有一点水。':'队尾的人也赶到了。纸图在边角洇开了一片蓝。','有个女生说，她在下个站点等你，有件事想跟你商量。',[['next','收好纸图，去夜市见她']])
 case 'consent':return say('雨打在摊位的顶棚上。午间那位带路的同学临时收回许可，葵当着你的面摘下了座位照片。','她说，今天不想让这么多人知道自己平常坐在哪儿。',[
   ['remove','删除这一站、坐标、照片和原声'],['tone','撤下座位，只重新录下摊外雨声'],['replace','换到面向所有人的开放教室']],-.34)
 case 'helpers':return say('放映机进水、球赛要换场地、实验组门口排起了长队，餐摊还在接单。你已经接下「'+lineUp[y.track]+'」。','我手里还有一把备用钥匙。你问问看，谁愿意接下剩下的事？',[],.05)
 case 'final':return say(({
  research:'来宾问雨天哪条路最快。展示原始数据，把你亲眼见到的和猜想分开。',
  sport:f.cut==='court'?'临时小场地只能打半场。两局轮换，替补也在场边等你。':'屋檐漏雨，邀请赛改到室内。先决定阵容，再打最后两局。',
  film:'投影已经接好。有人撤回了许可，最后一轨必须重新排。公开版不会包含那段采访和午休地点。',
  shop:'雨越下越大。你只能亲自盯一个窗口，从备料到停单都得算上大家的工资。'
 })[y.track],({research:'新井在第一排。他挑出来的那一行，你要怎么解释？',sport:'看我的手。球给谁，你说了算。',film:'留给你的十秒，准备好了吗？',shop:'工钱的信封已经装好了。今晚想让多少人吃上热饭？'})[y.track],[],.4)
 case 'bell':return say('钟声过去，雨小了。没有人叫你去下一个地方。','')
 case 'winter':return say('摊位都拆了，广场还留着几条胶带印。你翻过最后一张海报，背面有人写了两行复盘。','下学期没必要每个人都继续原来的事。你最想补上的是什么？',[
  ['review','订正错题，准备期末和补考'],['repair','主动接下一件朋友不想独自做的事'],['research','把原始证据整理成第一篇短报告'],['rest','收好海报，给自己放一天假']])
 case 'exam':return say(f.midterm<60?'你认识了另一名来补测的学生。她把橡皮推到桌子中间。':'期末论文附着一张地上捡来的、边角发皱的地图。','最后两问。我想看你怎么读一份自己也参与过的记录。',[],.04)
 case 'setsu':return say('节分祭散场前，大家在校门口分最后一袋豆子。林舟把一只会响的小盒子放到桌上。','我录了三种笑声。你猜哪一声是你的？',[
  ['band','跟午间乐队去听街边的鼓'],['team','和陆、小野去吃拉面'],['screen','陪澪和纱季看散场的人'],['solo','把零钱换成一杯热茶，独自回去']],.74)
 case 'graduate':return say('最后一次社团活动。千春把四年的钥匙从自己的钥匙圈上拆下来，桌面只响了一声。','我还从没在台下看过一部完整的片子。',[
   ['seat','接过钥匙，请她坐第一排'],['pass','把钥匙交给轮值表上的下一位'],['portrait','先拍毕业合照，一起收拾活动室']],.19)
 case 'spring':return say((f.legacy==='sign'?'连廊里多了一块抬高的双语指示牌。':f.legacy==='guide'?'去年你带过路的同学站在门边，正向人群招手。':'一张被雨水泡皱的纸还贴在原来的玻璃门上。')+'一个新生低头看手机，又试着推了一下锁着的门。',({
   love:'还记得第一天吗？我在正门等你。顺便，今天想和你一起拍第二张。',friend:'第二张照片轮到我来拍了。你要不要也站进去？',partner:'我把我们两个人的名字都写上了。要不要来录片尾最后一句？',apart:'那张图，我留着。今天也祝你顺利。',gentle:'新片剪完了。你方便的时候，来听一遍吧。'})[f.relation]||'一年过去了。这扇门，还是没开。',[
  ['walk','收起手机，亲自陪他走到正门'],['send','把自己做的指引发给他'],['go','今天有课，让他自己试一试']],.55)
 case 'walk':return say('他跑到前面，指着一块小小的门牌。路过那台售货机时，他忽然又走慢了。','原来你刚来的时候，也有人陪你一起迷路。',[['finish','把第一年的地图折好，收进口袋']],.67)
 case 'ending':return say('同一条连廊，新学年又开始了。','')
 }
}
export function report(s){
 const y=s.year,f=y.facts,t=tracks[y.track]
 const labels={
  love:'澪把另一只耳机留给了你。下次约会那格是空白的，因为你们打算到了再挑路走。',
  friend:'你和澪抢着把相机举起来。第二张合照里，两个人都只露出半张脸。',
  partner:'片尾滚过两个人的名字。新学年的第一段声音，你们约好分别去录。',
  gentle:'她想先做朋友。隔了一阵子，你们又能像以前那样，坐在长椅上交换新片了。',
  apart:'偶尔在校园里遇到，澪会点点头。她的作品已经寄到了工作坊。'
 }
 const project=({
  research:f.projectWin?'公开实验被写进下一届讲义。桐生在投影上亲手划掉了「总是」。':'你把有缺口的原始记录交给下一届。表格里多了一栏，专门记下失效的条件。',
  sport:f.projectWin?'小野在球场边挂了你的 06 号背心。晨练通知上，你们并排写下了名字。':'你们没拿下决赛，小野还是在球场边给你留了背心。',
  film:f.projectWin?'片子在十六副耳机之间传了一整晚。公开母带里没有那段被撤回的采访。':'试映比原计划短了些。你们各自留下了一个剪辑版本，没有发走未获授权的原声。',
  shop:f.projectWin?'摊位的账本合上了。每个人都拿到了整份工资，还有人托纱季带话，问明年还开不开。':'工钱按约定付清，备多的食材让账本成了赤字。下次你知道该在哪一刻停单了。'
 })[y.track]
 const own=f.grade>=60?(f.paper&&f.proof?'桐生的推荐信夹在讲义里。下学期，你的名字第一次出现在助研名单上。':'你通过了冬季考核。下学期的课表留着一格，暂时不填。'):'成绩栏里多了一门重修课。第一个加你的同学，正是当时借你橡皮的那个人。'
 const last={walk:'你们抵达正门时，上课铃已经响了。这次换你记住了新生的名字。',send:'转弯以后，他发来一张清清楚楚的门牌照。',go:'有人停下来，有人赶着上课。这一次，你先走了。'}[f.spring]
 return [[t.title+'　/　'+t.name,project],['白石澪',labels[f.relation]||labels.apart],['大野陆',f.rikuTeam?'大野陆把新一季的晨训表递给你。最晚的一班，给了那家需要人的餐厅。':'他依旧要值晚班。有时下了班，你们会在便利店门口吃一碗面。'],['你的下一学期',own],['东翼的那扇门',last]]
}
