import {libAt} from './upperLibrary.js'
import {dining} from './camphora.js'
import {eventAt,wallTime} from './term.js'
const {PI,sin,cos}=Math,Q=PI/2
const poster=(u=.112,v=2.111)=>[7.274+.7757*u-.6311*v,-7.631+.6311*u+.7757*v,.683,-.11,.064]
export const siteNames={hall:'百周年钟楼 · 讲堂',tree:'正门 · 大楠树',gate:'吉田校区',rack:'楠树餐厅旁 · 自行车架',board:'正门 · 学生公告栏',home:'吉田 · 出租屋',night:'附属图书馆 1F · 学習室24',shelf:'附属图书馆 2F · 开架',books:'附属图书馆 2F · 阅览席',commons:'附属图书馆 1F · 学习共享空间',media:'附属图书馆 3F · 媒体共享空间',silent:'附属图书馆 3F · 安静区',library:'附属图书馆',cafe:'楠树餐厅 · 窗边',rain:'正门 · 雨中',gym:'西部构内 · 综合体育馆',bank:'鸭川 · 出町柳',sunset:'鸭川三角洲',screen:'附属图书馆 3F · 媒体放映厅'}
export const intro={place:'gate',title:'不太顺利的大学生活',opening:true,
 shots:['gate','home','hall','home','tree','board'],
 lines:['四月六日。拿着录取通知书走过这道门的时候，我以为最难的事已经过去了。','搬来吉田第三天，书还在纸箱里。自行车停在楼下，骑到学校要爬一段坡。','第一堂微积分，老师说随堂测验很简单。','三十八分。我把试卷翻到背面，发现自己连第二题也忘了写。','推着车上坡的时候，我决定，明天一定开始锻炼。','就在那时，我看见一张用蓝笔写的招募纸。']}
export const firstMeet={place:'bank',meet:true,pair:true,run:true,title:'跑到桥下就好',lines:['出町柳。长椅前有个人站起来，把手里的蓝色车票夹进了书里。','凛|你好。我是浅野凛。比我想的还要早到。','我|怕你等太久。今天往哪边跑？','凛|桥下有阴凉。先到那里，行吗？']}
export function point(place,world){
 const halls=world?.views?.find(v=>v[0]==='体育馆 · 主场')
 const locations={
  rack:[-40.68,-24.51,-2.131,-.057],board:poster(),gate:[.12,6.61,-.04,.13],hall:[-4.031,-81.084,-.058,.017,.719],
  tree:[13.673,-24.581,-.452,.167],library:[-70.716,-125.229,-1.625,.214],
  night:libAt(-6.48,-3.18,-.926),books:libAt(1.933,-5.667,-2.619,-.077,2),
  shelf:libAt(-3.244,-26.012,0,-.06,2),commons:libAt(3.531,-29.342,.217,-.081),
  screen:libAt(-9.139,-7.613,-2.613,-.086,3),media:libAt(10.559,-9.883,-3.004,-.086,3),silent:libAt(15.898,-8.668,2.224,-.06,3),
  cafe:dining(5.253,-3.728,2.453),rain:[-31.69,-19.961,2.943,.014],
  gym:halls?.slice(1)
 }
 return locations[place]??locations.tree
}
export const seating={
 cafe:[...dining(7.196,-2.008,-Q),true],
 gift:[...dining(4.319,-2.008,-Q),true],
 night:[...libAt(-7.389,-4.629,-Q),true],
 commons:[...libAt(4.876,-33.04,PI),true],
 books:[...libAt(.581,-4.239,PI,0,2),true],
 media:[...libAt(10.434,-7.313,.11,0,3),false]
}
export function companion(s){
 const e=eventAt(s)
 if(e==='night')return 'night'
 if(e==='after'||e==='pledge')return 'commons'
 if(e==='invite')return {walk:'bank',team:'books',film:'media',dinner:'cafe'}[s.invite.id]
 if(!e&&s.p<3&&s.met&&s.d<116&&s.d%3===1&&!(s.d>=65&&s.d<=68))return s.p===0?'books':'cafe'
 return ''
}
export const spotAction={
  signup:'board',library:'library',camphora:'meal',dining:'meal',order:'meal',seminar:'lecture',
  commons:'read',study24:'late',paperbacks:'read',stacks:'practice',foreign:'read',katada:'read',
  desk2:'practice',reading3:'read',groups:'practice',silent:'review',computers:'review',media:'film',theatre:'screening',
  serials:'read',gym:'gym',weights:'gym',camphor:'rest',rin:'rin'
}
export const pinPlace={board:'signup',contact:'signup',mid:'seminar',final:'seminar',pledge:'commons',night:'study24',after:'commons',marks:'seminar'}
export const storyClock=s=>s?wallTime(s):558
export const openingPoster=poster(.112,1.271)
