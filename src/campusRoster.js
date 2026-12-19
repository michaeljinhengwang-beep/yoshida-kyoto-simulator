import {cast} from './electivePeopleData.js'
export const additions={
 zhou:{name:'林舟',role:'留学生 · 制作社',goal:'废旧门铃、交通灯和一个被拆开的音箱。他想把路口做成一件谁都能演奏的乐器。'},
 arai:{name:'新井律',role:'校园报 · 记者',goal:'上一次错过招新，只因为没加进学长的群。这回他要亲自给《空一节》挑错。'},
 saki:{name:'水野纱季',role:'药学部 · 兼职前辈',goal:'能背出婚宴上每一桌的忌口。至于自己到底想不想留在实验室，她还在想。'},
 chiharu:{name:'牧野千春',role:'毕业班 · 社团前辈',goal:'想把活动室的钥匙交出去，在毕业以前，坐在台下看完一整场电影。'}
}
export const classmates={...cast,...additions}
export const gallery={...classmates,
 new0:{name:'灰衫新生',role:'你的角色 · 日常装',goal:'把第一周的车票夹进口袋。高马尾系着蓝绿缎带，书包上挂着一只毛毡小狐狸。'},
 new1:{name:'红衫新生',role:'你的角色 · 运动装',goal:'总带着篮球场的钥匙，听歌用的橘色耳机挂在包外。'}
}

// Short, untracked encounters. A few words can change next time even when
// there isn't a task, score or invitation associated with this student.
const rows=[
 ['singer','东山铃','合唱团 · 领唱','午休以前去大樟树下开嗓。练高音时总想往没人的地方躲。','tree','你听到我刚才破音了吧。能不能请你，假装那是一只乌鸦？','上次那句，我终于能唱上去了。好像整棵树都听见了。'],
 ['reserve','小野航','篮球队 · 12 号','总在正式训练前来投左手。希望有一次，大家记住他画在战术板上的那条线。','gym','替补有个好处。坐在这个位置，谁漏防了都看得一清二楚。','我把那条路线改成从左边绕。下回你来传第一球。'],
 ['guide','竹内茜','午间带路人','每天推开连廊的侧门，看看今天的告示有没有被伞遮住。','corridor','贴在腰高的箭头，晴天谁都看得见。下雨就不一定了。','把纸边卷一下，雨才不会沿着胶带流进去。'],
 ['runner','远藤悠','篮球队 · 10 号','提前半小时去球场绕两圈。鞋带最后一扣总让队友帮忙拉紧。','court','有人总把热身当选拔。我是说，别跟我比，我吃完早餐来的。','小野昨天给我留了位置。板凳上和场上各一个。'],
 ['bakery','森下穗','生协 · 面包柜台','食堂午市后清点卖剩的面包。在价签背后画下一季的招牌。','cafe','最后一个红豆包，看起来总是比第一个孤单。','今天我把红豆包放在咖喱包旁边。它们一起卖完了。'],
 ['drummer','岛田奏','轻音部 · 鼓手','休息时到售货机旁边听压缩机，一边敲易拉罐的拉环。','vending','它嗡一阵，停半拍，再接着响。你有带节拍器吗？','原来下一小节是机器掉罐子的声音。'],
 ['cellist','中村弦','交响乐团 · 大提琴','背着琴盒试不同的楼门。他只对能让两个人同时过的走廊放心。','lock','地图上有宽度吗？我背着琴的时候，得算两个人。','我把哪扇门能双开，也写进了我们社团的谱夹里。'],
 ['porter','斋藤直','设施组 · 布场','天刚亮便绕正门检查借还单，最舍不得丢的是那叠旧节目单。','entry','借椅子没关系，归还时别叠得比我还高。','那把缺一只脚垫的椅子，今天修好了。'],
 ['reader','南遥','附属图书馆 · 值班','课间去共享空间收遗失的书签。有时书签比来借书的人待得还久。','stacks','窗边那些人有个默契。铅笔落桌上，另外三个人就会抬头。','今天捡到半张车票当的书签。我拿张旧借书单把它夹起来了。'],
 ['botany','岸本拓','植物观察会','下午在树下写物候笔记。每回同伴说秋天来了，他都要再等一片叶子。','tree','等它自己掉下来才算，摘下来不算。','去年记的第一片落叶，原来在书包里待到春天。'],
 ['clerk','藤野蕾','助教 · 研究室轮值','总是最先到答疑桌，带两种颜色的铅笔，一支写结论，一支圈例外。','office','桐生老师说“有意思”的时候，记得把原始数据拿出来。','他又擦掉了自己的板书。你有把那张表留下来吗？'],
 ['writer','北川凑','校园报 · 校对','中午到图书馆看同行的报道。习惯把所有“大家都说”改成追问。','library','有多少人说过，才能把“有人”改成“大家”？','上一期的勘误比标题还长。不过有个新生说这回他看懂了。'],
 ['theatre','月冈诗','放映组 · 场务','天黑前去教室看一次西晒。左边的第三排是她最喜欢的座位。','room','看电影前我会坐最后一排。有人找不到字幕的时候，我才能发现。','上次那张遮光纸还在。给窗户也留了一条能看外面的缝。'],
 ['painter','长谷光','美术社 · 速写','在正门画忘带伞的人。画到手指时，行人往往恰好走出了视线。','gate','你刚才在找什么？那个回头的动作很好，能再做一遍吗？','画完了。你的脸没来得及画，倒把风衣的褶子记得很清楚。'],
 ['coffee','吉野纮','楠树餐厅 · 晚班','收工前留意最后一桌客人。等到讨论结束才把杯子一起收走。','cafe','还有几分钟打烊。只要你们继续小声地吵，我就先擦另一排桌子。','上次你们算到最后的那道题，我也在收银条上算了一遍。'],
 ['tutor','稻垣清','学习互助会','傍晚在图书馆前等约好的同学。用旧讲义的背面做只有一道题的测验。','library','先合上书，再告诉我你卡在哪一步。说不明白也没关系。','今天换我做题。你来看看，我有没有在哪个地方偷偷跳步。']
]
export const regulars=Object.fromEntries(rows.map(([id,name,role,goal,place,first,again])=>[id,{name,role,goal,place,first,again}]))
export const namesById={...gallery,...regulars}
export const albums=[Object.keys(gallery),Object.keys(regulars).slice(0,8),Object.keys(regulars).slice(8)]
export const varsity=['new0','new1','riku','reserve','runner','drummer','botany','painter','tutor']

// Local minutes. The two lunch shifts, two library shifts and two students at
// the tree never occupy one another's marks. No new phone contacts or errands.
const shifts={
 singer:[500,771],reserve:[580,1121],guide:[675,900],runner:[545,1000],
 bakery:[680,935],drummer:[672,1035],cellist:[695,1080],porter:[490,795],
 reader:[543,1136],botany:[771,1091],clerk:[533,980],writer:[676,871],
 theatre:[836,1090],painter:[555,1040],coffee:[935,1291],tutor:[871,1132]
}
export function onShift(s,id){
 const [a,b]=shifts[id]
 return s.time>=a&&s.time<b
}
export function greeting(s,id){
 const y=s.year,key='met/'+id,r=regulars[id],f=y.facts
 const v=y.echo[key]??={first:y.serial,seen:-1}
 if(v.seen===y.serial)return v.line
 v.seen=y.serial
 if(v.first===y.serial)return v.line=r.first
 const news={
  reserve:f.rikuTeam&&'我在板凳上画的那条线，陆拿红笔又添了一条。你猜这次让我从哪边上？',
  drummer:f.lunchOK&&'下次开场我先敲两下。葵说，她在去车站的路上还听见了那两拍。',
  guide:f.guided&&'那个背琴盒的同学教会我一句话，指方向之前，先看看人家两只手空不空。',
  painter:f.wash&&'我原本在画一辆自行车，结果车身太亮，在那上面看见了我的脸。',
  writer:f.consent&&'我把那段采访从校样上拿掉了。空出来那一格，明天印勘误。',
  runner:f.rikuTeam&&'你们晨练那天，陆在球场边给我系了两回鞋带。我现在学会了。',
  clerk:f.proof&&'上次你拿了两份记录去，老师这回连粉笔也带了两种颜色。',
  tutor:f.finalScore>=75&&'成绩单先收好。现在给我讲讲你以前最不会的那道题。'
 }[id]
 if(!v.told&&news){v.told=true;return v.line=news}
 return v.line=r.again
}
