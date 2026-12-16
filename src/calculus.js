import {life,grow,clamp} from './life.js'
export const tree=[
 ['函数基础',[],0,'先看自变量能取到哪些值，再代入。'],
 ['极限与连续',[0],5,'留心分母在趋近点的取值。约分前先排除零点。'],
 ['导数',[1],12,'幂次降一，原来的指数乘到前面。复合函数还需乘内层导数。'],
 ['单调性',[2],21,'在导数为正的区间，函数严格递增。'],
 ['极值问题',[2],29,'驻点还要检查两侧的符号，不能一概当作极值。'],
 ['函数图像',[2],37,'切线的斜率就是这一点的导数，用点斜式。'],
 ['积分',[3,4,5],68,'寻找原函数，代入上限再减去下限。'],
 ['综合应用',[6],85,'上限是变量时先求导，再乘上限自身的导数。']
]
export const levels=['未开课','听过课','理解','掌握','精通']
export const level=u=>!u.open?0:u.insight<2?1:u.solo<2?2:u.solo<4||u.transfer<1?3:4
export const course=s=>{
 const b=life(s)
 if(!b.course){
  const history=s.hours>0
  b.course={focus:0,practice:0,wrong:[],asked:0,cram:-99,last:-1,learned:0,mastered:0,
   units:tree.map(([name,pre,d],i)=>{
    const open=!i||history&&d<=s.d&&s.know>=17+i*3
    return {open,insight:open?history?Math.min(4,(s.know-i*2)/9):1:0,
     solo:history&&open?clamp((s.solve-i*2)/21,3,0):0,transfer:0,review:0,hints:0}
   })}
 }
 return b.course
}
export const upcoming=s=>{
 const c=course(s)
 return tree.findIndex(([,pre,d],i)=>!c.units[i].open&&d<=s.d&&pre.every(n=>c.units[n].open))
}
export function targetUnit(s,method){
 const c=course(s),all=c.units
 if(method==='lecture'&&upcoming(s)>=0)return upcoming(s)
 if(method==='review'&&c.wrong.length)return c.wrong[0].unit
 const opened=all.flatMap((u,i)=>u.open?[i]:[])
 if(['read','coach'].includes(method))return opened.find(i=>all[i].insight<2)??opened.at(-1)
 return opened.sort((a,b)=>(level(all[a])-level(all[b]))*12+all[a].solo-all[b].solo)[0]??0
}
const def={
 lecture:[1.21,.01],read:[.917,.047],coach:[1.67,.03],team:[.72,.701],
 teach:[.45,1.323],review:[.45,.815],practice:[.214,.991],late:[.53,.42],cram:[.45,.312]
}
// Passive review improves recognition. A revealed solution never counts
// toward independent proficiency or transfer to a new problem.
export function learn(s,method,unit=null,result=null){
 if(!def[method])return
 const c=course(s),id=unit??targetUnit(s,method),u=c.units[id]
 if(!u)return
 if(!u.open){
  if(method==='lecture'&&id===upcoming(s))u.open=true
  else return
 }
 const [read,solve]=def[method]
 const gain=clamp((1-s.fatigue*.00347-s.stress*.0028)*(.727+.273*clamp(s.energy/63,1)),1,.24)
 const fresh=level(u)
 if(method==='late'||method==='cram')c.cram=s.d
 u.insight=clamp(u.insight+read*gain,5)
 if(result){
  c.practice++
  if(result.help){
   u.hints++;c.asked++;u.insight=clamp(u.insight+1.212,5)
   if(!result.correct)mistake(s,id,result)
  }else if(result.correct){
   u.insight=clamp(u.insight+.641*gain,5)
   u.solo=clamp(u.solo+Math.max(.991,solve)*gain+.472,9)
   if(result.hard||method==='teach')u.transfer++
   grow(s,{solve:1.12*gain,stress:-2})
   if(method==='review')fix(s,id)
  }else mistake(s,id,result)
 }else{
  u.solo=clamp(u.solo+gain*solve,9)
  if(method==='teach'&&u.solo>3.49)u.transfer++
  if(method==='review'&&s.energy>22)fix(s,id)
 }
 c.focus=id;c.last=s.d
 if(fresh<level(u)&&level(u)>=2)s.note.push({d:s.d,p:s.p,body:'微积分 · '+tree[id][0]+'　'+levels[level(u)]})
 return id
}
export function mistake(s,unit,task){
 const c=course(s)
 c.wrong=c.wrong.filter(w=>w.unit!==unit)
 c.wrong.push({unit,d:s.d,seed:task.seed||0,source:task.source||'练习',question:task.question||tree[unit][0]})
}
function fix(s,id){
 const c=course(s)
 const n=c.wrong.length
 c.wrong=c.wrong.filter(w=>w.unit!==id)
 if(c.wrong.length<n){c.units[id].review++;grow(s,{solve:.732,stress:-3})}
}
export function preparedness(s,unit){
 const c=course(s),u=c.units[unit]
 const boost=s.d-c.cram<=2&&s.d>=c.cram&&u.open&&level(u)<3?1:0
 return clamp(level(u)+boost,4)
}

// Generate related questions instead of handing the player the exact
// same numbers on the day of a test. All variants have one unique answer.
export function problem(unit,seed,hard=false){
 const n=2+((seed*17+unit*3)%5),m=2+((seed+unit*5)%3)
 let text,correct,wrong,explain
 switch(unit){
  case 0:
   text=hard?'函数 √(x − '+n+') 的定义域？':'f(x) = '+n+'x + '+m+'，f(2) 等于？'
   correct=hard?'x ≥ '+n:2*n+m
   wrong=hard?['x ≤ '+n,'全体实数']:[n+m,n]
   explain=hard?'实数范围内，根号里的数不能是负数。':'将 2 代入 x，先乘后加。'
   break
  case 1:
   text=hard?'x 趋近于 0 时，sin('+n+'x) / x 的极限是？':'x 趋近于 '+n+' 时，(x² − '+n*n+') / (x − '+n+') 的极限是？'
   correct=hard?n:2*n;wrong=[0,'不存在']
   explain=hard?'把分母也改成 '+n+'x，再在外面乘 '+n+'。':'分子是平方差。约去公因式之后得到 x + '+n+'。'
   break
  case 2:
   text=hard?'y = ('+n+'x + 1)²，y′(0) 是？':'f(x) = x³ + '+n+'x，求 f′(1)。'
   correct=hard?n*2:n+3;wrong=hard?[1,n]:[3,n+2]
   explain=hard?'先对外面的平方求导，再乘内层的导数 '+n+'。':'f′(x) = 3x² + '+n+'。最后代入 1。'
   break
  case 3:
   text='y = '+(hard?'−':'')+'(x − '+n+')² 在哪个区间严格递增？'
   correct=(hard?'x < ':'x > ')+n;wrong=[(hard?'x > ':'x < ')+n,'整个实数轴']
   explain='导数为 '+(hard?'−':'')+'2(x − '+n+')，取正值时函数递增。'
   break
  case 4:
   text=hard?'y = (x − '+n+')³ 的极小值点是？':'y = (x − '+n+')² + '+m+' 的最小值是多少？'
   correct=hard?'没有极小值点':m;wrong=hard?['x = '+n,'x = 0']:[0,n*n+m]
   explain=hard?'立方函数两侧均递增，驻点并非极值点。':'平方项最小是零，发生在 x = '+n+' 时。'
   break
  case 5:
   text='曲线 y = x² 在 x = '+n+' 处切线的'+(hard?'纵截距':'斜率')+'是？'
   correct=hard?-n*n:2*n;wrong=hard?[n*n,0]:[n,-n]
   explain='切线方程是 y − '+n*n+' = '+2*n+'(x − '+n+')。'
   break
  case 6:
   text=hard?'∫₁^'+n+' 2x dx 的值是？':'∫₀^'+n+' 2x dx 的值是？'
   correct=n*n-(hard?1:0);wrong=hard?[n*n,n-1]:[n,0]
   explain='原函数是 x²。代入上限，减去下限处的值。'
   break
  case 7:
   text='A(t) = ∫₀^('+(hard?n:'')+'t) (1 + x) dx。A′(1) 是？'
   correct=hard?(n+1)*n:2;wrong=hard?[n+1,n]:[0,1]
   explain=hard?'被积函数代入 '+n+'t，再乘上限的导数 '+n+'。':'上限直接是 t，导函数为 1 + t。'
   break
  default:throw Error('Unknown topic '+unit)
 }
 const index=(seed*7+unit+(hard?1:0))%3
 const options=wrong.map(String);options.splice(index,0,String(correct))
 return {text,options,index,unit,explain,seed,hard}
}
export function assessment(s,last,basic){
 const c=course(s)
 const fields=last?[6,2,7]:[2,1,5]
 const q=basic.map(([text,options,index,explain],i)=>({text,options,index,explain,unit:fields[i],seed:i,hard:i===2}))
 const missed=c.wrong.find(v=>!fields.includes(v.unit)&&(!last?v.unit<6:true))||c.wrong[0]
 const u=missed?.unit??(last?5:3)
 q.push({...problem(u,(missed?.seed??7)+11,true),retry:!!missed})
 q.push(problem(last?7:4,17+(last?3:4),true))
 return q
}
export function paperClock(s,last){
 const q=life(s)
 const pressure=s.stress+s.fatigue*.31
 const full=q.breakfast===s.d||s.food>14
 return {seconds:Math.round((last?178:159)-Math.min(33,s.late*7+s.fatigue*.18)-(full?0:14)),
    calm:Math.round(clamp(100-s.fatigue*.38-s.stress*.411,100,38)),full,blank:pressure>=74}
}

// Classroom examples and the explanation Rin asks for. Choosing a number
// correctly and being able to justify it are separate achievements.
export const sketches=[
 ['f(x) = √(x − 2)','x − 2 ≥ 0    ⇒    x ≥ 2','根号里的数不能为负。先画出能代入的那段数轴。'],
 ['lim  (x² − 4) / (x − 2)','x → 2      x + 2 → 4','约去公因式要先排除零点。极限看的是它附近的值。'],
 ['f(x) = (2x + 1)²','f ′(x) = 4 (2x + 1)','外层平方求导后，还要乘上内层导数。'],
 ['f(x) = (x − 2)²','f ′(x) = 2 (x − 2)','导数在 2 的左边为负，右边为正。图像先降后升。'],
 ['f(x) = x³','f ′(x) = 3x² ≥ 0','原点两侧都在递增。导数为零的地方未必有极值。'],
 ['f(x) = x²        x₀ = 2','y − 4 = 4 (x − 2)','把斜率和切点一起带进直线方程。截距是负四。'],
 ['∫₁³  2x dx','3² − 1² = 8','先找一个原函数，再代入上限和下限，顺序不能反。'],
 ['A(t) = ∫₀ᵗ (1 + x) dx','A ′(t) = 1 + t','面积随右端点的变化率，就是曲线在右端点的高度。']
]
const defenses=[
 ['被开方数必须非负','根号里的数必须大于零','只要 x 为正数就行'],
 ['先把分母改成和角度一样的量','把分子和分母都代成零','正弦的极限永远等于一'],
 ['先求外层导数，再乘内层导数','只需要对最外面的平方求导','先代入零，最后对常数求导'],
 ['导数为正的那一侧严格递增','函数值为正就递增','开口向下所以两边都递减'],
 ['检查驻点两侧的导数符号','只要导数为零就有极小值','只看这个点的函数值是不是零'],
 ['用切点和斜率写直线方程','切线一定经过原点','纵截距就是切线的斜率'],
 ['上限处原函数减去下限处原函数','只要在被积函数里代入上限','原函数在上下限的值直接相加'],
 ['先代入积分上限，再乘上限的导数','求导时把上限当成常数','只需把 t 换成一，不用求导']
]
export function explainBack(task){
 const [yes,...options]=defenses[task.unit]
 const index=(task.seed+task.unit*2+2)%3
 options.splice(index,0,yes)
 return {options,index}
}
