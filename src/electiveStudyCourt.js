import {cap,svg,label,note,section,icon} from './electiveStudyTools.js'

// A short half-court trial, two sets of two possessions. The centre
// marker closes out on the passer; a pick then frees the weak side.
// Everything in this drill follows from the displayed fatigue and coverage.
const names=['你','陆','远藤','小野'],nums=['06','07','10','12']
const words=['底角正面都有人。陆从左翼向内切，跟他打一组传切。','他们缩进禁区了。右侧的空位，只够接球后立刻出手。','第二局你们换边了。刚才一直在跑的人开始喘了。','最后一球。你可以自己做决定，也可以把指挥权交给场下的队友。']
const plays=[
 [[254,195],[92,118],[386,160]],
 [[211,167],[141,73],[347,99]],
 [[247,197],[400,117],[138,149]],
 [[247,181],[358,128],[156,83]]
]
const guardOrder=[[0,2],[0,1],[1,0],[0,1]]
const cost=[.4,.54,.68,.43]
const team=(x,slot)=>slot===2?x.third:slot
const outside=x=>x.third===2?3:2
export function newGame(s){
 const bonus=Math.min(9,Math.round((s.stats?.fitness||0)*.1))
 const energy=cap((s.energy??80)*.16,3,14)
 return {round:0,third:2,energy:[Math.min(100,64+bonus+Math.round(energy)),s.flags?.helpRiku?79:65,53,97],holder:0,
  pass:0,pick:false,trace:[],delegated:false,ball:'',shared:false,finalTo:0,notes:'',points:[0,0],changes:0}
}
function covered(x,i){
 const [a,b]=guardOrder[x.round]
 return i===a&&(!x.pick||x.pass<1)||i===b&&!x.pick
}
function margin(x,i,gettingPass){
 const e=x.energy[team(x,i)]-(gettingPass?5:0)
 const press=covered(x,i)?31:0
 const distance=plays[x.round][i][1]
 return Math.round(e*.58+46-press-distance*.112+(x.pass||gettingPass?8:0)+(x.pick&&x.pass?8:0))
}
function verdict(x,i,receiving=false){
 const n=margin(x,i,receiving)
 return n>=67?'稳妥':n>=56?'勉强':'困难'
}
function strongest(x){
 const candidates=[0,1,2].filter(i=>i!==x.holder)
 return candidates.sort((a,b)=>margin(x,b,true)-margin(x,a,true))[0]
}
function marker(slot,x,def=false){
 const active=x.holder===slot
 const id=team(x,slot)
 let [cx,cy]=plays[x.round][slot],n=nums[id]
 if(def){
   cx+=(240-cx)*(covered(x,slot)?.132:.51)
   cy-=covered(x,slot)?32:47
   n=['11','03','05'][slot]
 }
 const fill=def?'#bd542e':active?'#0a5e55':'#327277',line=def?'#efbf97':'#fffbdd'
 const person='<ellipse rx="17" ry="8" cx="0" cy="9" fill="#6e382d25"/>'+
    '<circle r="15" fill="'+fill+'" stroke="'+line+'" stroke-width="2"/>'+label(0,4,n,'#fff8dc',12)
 return '<g transform="translate('+cx+' '+cy+')">'+
  (def?'':active?'<circle r="19" fill="none" stroke="#fff5c8" stroke-width="2"/>':'')+
  person+(def?'':'<rect x="-30" y="17" width="60" height="19" rx="5" fill="#103f3f"/>'+label(0,31,names[id]+' '+x.energy[id],'#fff5dc',12))+'</g>'
}
function court(x){
 const phase=x.round
 const possession=x.trace.at(-1)
 const taken=possession?.shot===phase
 const [cx,cy]=plays[phase][x.holder]
 const endX=taken?possession.made?240:267:cx+19
 const endY=taken?39:cy-2
 let previous=x.from==null?[cx,cy]:plays[phase][x.from]
 if(taken)previous=[cx,cy]
 const path='M'+(previous[0]+18)+' '+(previous[1]-2)+'Q'+(endX+previous[0])/2+' '+(taken?-8:Math.min(previous[1],endY)-27)+' '+endX+' '+endY
 const moving=taken||x.from!=null
 let scene='<defs><pattern id="els-wood" patternUnits="userSpaceOnUse" width="87" height="26">'+
 '<rect width="87" height="26" fill="#cb8a5b"/><path stroke="#d79965" stroke-width="13" d="M0 6.5H87"/><path stroke="#b37c4c" stroke-width=".65" d="M0 13h87M0 0h87M20 0v13m40 0v13"/>'+
 '<path d="M15 4q19 3 34 1M9 20q9-2 28-2" fill="none" stroke="#efb87a9e"/></pattern></defs>'+
 '<rect width="480" height="244" rx="11" fill="#27655e"/><rect x="11" y="9" width="458" height="226" fill="url(#els-wood)"/>'+
 '<path fill="#2f736ab9" d="M166 9h148v110H166z"/>'+
 '<g fill="none" stroke="#fff6d7" stroke-width="1.5">'+
 '<path d="M11 9h458v226H11zM166 9v110h148V9M35 9v32C59 240 421 240 445 41V9M11 69h13m432 0h13M195 235a45 38 0 0 1 90 0"/>'+
 '<circle cx="240" cy="119" r="39"/><path d="M202 43a38 36 0 0 0 76 0"/>'+
 '<path stroke-width="4" d="M209 25h62"/><circle cx="240" cy="37" r="10" fill="#c2734f"/></g>'+
 label(28,31,(phase<2?'上半场':'下半场')+'  /  '+(1+phase%2),'#673719',13,'start')+
 label(453,31,'13 組  vs  17 組','#673719',12,'end')
 if(!taken&&x.pass<2){
  for(let i=0;i<3;i++)if(i!==x.holder){
   const [u,v]=plays[phase][i]
   scene+='<path d="M'+cx+' '+cy+'L'+u+' '+v+'" stroke="#fffadd" stroke-dasharray="5 5" stroke-width="2" fill="none"/>'
  }
 }
 for(let i=0;i<3;i++)scene+=marker(i,x,true)
 if(moving)scene+='<path d="'+path+'" fill="none" stroke="#663c27" stroke-dasharray="4 4" stroke-width="1.8"/>'
 for(let i=0;i<3;i++)scene+=marker(i,x)
 scene+='<g'+(!moving?' transform="translate('+endX+' '+endY+')"':'')+'>'+
   (moving?'<animateMotion path="'+path+'" dur="'+(taken?.59:.37)+'s" fill="freeze"/>':'')+
   '<circle r="9" fill="#fe9c36" stroke="#673719" stroke-width="1.5"/><path d="M-8-2L8 2M2-8L-2 8M-5-7Q-2-3-8 3M7-4Q3 2 4 7" fill="none" stroke="#673719" stroke-width="1.3"/></g>'
 return svg(480,244,scene,"半场篮球示意图，持球者有外圈，衣号下方是体力")
}
export function basketball(x,b){
 const taken=x.trace.at(-1)?.shot===x.round
 const holder=team(x,x.holder)
 const field=court(x)
 const next=outside(x)
 let controls=''
 if(taken){
   if(x.round===3){
    const meetings=[0,1].map(p=>{
      const plays=x.trace.slice(2*p,2*p+2)
      return '<div><b>第'+(p+1)+'局</b>'+plays.map(t=>names[t.id]+(t.made?'命中':'偏出')).join('、')+'</div>'
    })
    controls='<div class="els-traces">'+meetings.join('')+'</div>'
   }else controls=b('next',x.round===1?'交换场地，试第二局':'下一回合 '+icon('next'),'wide-cta')
 }else{
  const passers=[0,1,2].filter(i=>i!==x.holder)
  controls='<div class="els-pills">'+(x.pass<2?passers.map(i=>b('pass:'+i,'传给'+names[team(x,i)]+' · '+verdict(x,i,true))).join(''):'')+
    b('shoot',names[holder]+'出手 · '+verdict(x,x.holder),'highlight')+'</div>'
  controls+='<div class="els-pills">'+(x.pass===0&&x.holder===0?b('swap',icon('swap')+'换上'+names[next]+' '+x.energy[next]):'')+
   (!x.pick?b('pick','叫掩护'):'')+
   (!x.delegated&&x.pass<2?b('coach','请'+names[next]+'指挥传球'):'')+'</div>'
 }
 const headline='<div class="els-cscore"><span>我方　'+x.points[0]+'</span>　·　<span>'+x.points[1]+'　对方</span></div>'
 const hint= taken?'本回合结束':'可传 '+(2-x.pass)+' 次'
 return section(headline,'第 '+(x.round+1)+' / 4 回合　'+hint)+field+
  note(taken?'赛场记录':(x.notes?'陆':'场边'),x.notes||words[x.round])+
  controls+(taken?'':'<p class="els-hint">橙色队员贴身会干扰投篮。球衣下是剩余体力，掩护能给队友腾出空位。</p>')
}
export function playBall(x,op,arg){
 if(x.trace.at(-1)?.shot===x.round){
  if(op!=='next'||x.round===3)return
  x.round++;Object.assign(x,{holder:0,pick:false,pass:0,from:null,notes:''})
  return
 }
 if(op==='swap'&&!x.pass){
  x.third=outside(x);x.changes++;x.from=null
  x.notes='这回合让'+names[x.third]+'上。右手边传，不要砸到后脑勺。'
 }
 if(op==='pick'&&!x.pick){
  x.pick=true;x.from=null
  for(const i of [0,1,2])if(i!==x.holder){const id=team(x,i);x.energy[id]=Math.max(0,x.energy[id]-3)}
  x.notes='掩护到位，瞄准没人跟的那只手。'
 }
 if(op==='coach'&&!x.delegated&&x.pass<2){
  x.delegated=true
  const dest=strongest(x)
  playBall(x,'pass',dest)
  x.notes='好，按'+names[outside(x)]+'的想法来。现在拿球的是'+names[team(x,x.holder)]+'。'
  return
 }
 if(op==='pass'&&[0,1,2].includes(arg)&&x.holder!==arg&&x.pass<2){
  x.from=x.holder;x.holder=arg;x.pass++
  const to=team(x,arg)
  x.energy[to]=cap(x.energy[to]-5,0,100)
  x.notes=to===3?'小野的位置不错，决定要不要让他出手。':covered(x,arg)?'他们跟得很紧，小心封盖。':'球到了。现在可以试投。'
  if(to===3)x.shared=true
 }
 if(op!=='shoot')return
 const id=team(x,x.holder)
 const made=margin(x,x.holder,false)>=([63,56,61,65][x.round])
 const conceded=x.round===1||x.round===3||!made&&!x.pass
 if(made)x.points[0]+=2
 if(conceded)x.points[1]+=2
 x.trace.push({shot:x.round,id,from:x.pass?team(x,x.from):0,pass:x.pass,made,third:x.third})
 for(let i=0;i<4;i++){
  const loss=i===outside(x)?-13:(i===id?15:7)+Math.round(cost[i]*x.pass)
  x.energy[i]=cap(x.energy[i]-loss,0,100)
 }
 x.notes=names[id]+(made?'投进两分。':'没进。')+(conceded?'对方拿下两分。':'我们守住了篮板。')+(x.round===1?'这次能不能让替补上？':'')
 x.finalTo=id
}
export function teamResult(x){
 const won=x.points[0]>x.points[1],even=x.points[0]===x.points[1]
 const benchShot=x.trace.some(t=>t.id===3)
 const score=cap(20+(won?18:even?8:0)+x.points[0]*4+(benchShot?14:0)+(x.delegated?6:0)+(x.trace.some(t=>t.pass)?10:0),0,100)
 const result={won,last:names[x.finalTo],shared:x.shared,benchShot,delegated:x.delegated,points:x.points.slice(),trace:x.trace.slice()}
 const text=(won?'赢了。':even?'打成平手。':'输掉两局的总分。')+(x.finalTo===3?'最后一球交给了替补小野。他把 12 号背心留在下一场的首发堆里。':x.delegated?'暂停时，小野接过战术笔，终于有机会画出他那条绕底线的路线。':x.shared?'小野说，下次想接到球以后自己投一次。':'场边的小野把背心叠好。陆问，下回合不妨让他试试？')
 return {ready:x.trace.length===4,score,summary:x.points.join(' 比 ')+'。'+text,team:result}
}
