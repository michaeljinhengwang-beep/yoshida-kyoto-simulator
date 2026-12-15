import * as T from 'three'
import {vehicle} from './car.js'
import {space,rng} from './space.js'
export const stops=['京大正门前','东山三条 · 东山站','清水道','京都站','乌丸御池','稻荷大社前']
const jp=['京大正門前','東山三条','清水道','京都駅前','烏丸御池','稲荷大社前']
export const stationFor=[0,2,5]
export function connections(from){
 const L=[]
 function route(to,kind,code,label,detail,minutes,sign){
  L.push({from,to,kind,code,label,detail,minutes,sign})
 }
 if(from===1||from===4)route(5-from,'T','T','地铁东西线',from===1?'东山 T10　›　三条京阪　›　京都市役所前　›　乌丸御池 T13':'乌丸御池 T13　›　京都市役所前　›　三条京阪　›　东山 T10',6,from===1?'太秦天神川':'六地蔵')
 if(from===4||from===3)route(7-from,'K','K','地铁乌丸线',from===4?'乌丸御池 K08　›　四条　›　五条　›　京都 K11':'京都 K11　›　五条　›　四条　›　乌丸御池 K08',6,from===4?'竹田':'国際会館')
 if(from===3||from===5)route(8-from,'bus','南 5','市巴士',from===3?'京都站前　›　九条　›　稻荷大社前':'稻荷大社前　›　九条　›　京都站前',17,from===3?'南5　竹田駅東口':'南5　京都駅前')
 if(from<4)for(let to of [1,2,0,3])if(to!==from){
  const points=[0,1,2,3].filter(n=>n>=Math.min(from,to)&&n<=Math.max(from,to))
  if(from>to)points.reverse()
  const mins=[0,12,24,42]
  route(to,'bus','206','市巴士',points.map(i=>stops[i]).join('　›　'),Math.abs(mins[from]-mins[to]),to>from?'206　京都駅前':'206　北大路バスターミナル')
 }
 return L
}
export function rideScene(c,ride){
 const {kind,sign,from,to}=ride,car=vehicle(c,kind,sign),bus=kind==='bus',half=car.width*.5,L=bus?164:150,sets=[]
 const rnd=rng(492),pi=Math.PI,q=pi/2,subName=n=>n===1?'東山':n===3?'京都':jp[n],accent=kind==='K'?0x37915f:0xbb4837
 function section(f,off=0){
  const b=space(c.clock);f(b);b.finish();c.group.add(b.group);sets.push([b,off]);b.group.position.z=off
 }
 if(bus){
  section(({box:b,tree,beam,cyl,label,bush})=>{
   b(3,-.16,-L/2,49,.29,L+120,'asphalt')
   for(let z=45;z>=-L-48;z-=6){b(1.91,.002,z,.115,.009,3.1,0xf6e8ba)}
   for(let side of [-1,1]){
    const u=side===1?5.26:-half-.19,a=side===1?-q:q
    b(u-side*.314,.005,-L/2,.105,.012,L+96,0xf5efe1)
    b(u+side*2,.047,-L/2,4,.17,L+100,'paving')
    b(u+side*.061,.092,-L/2,.17,.173,L+100,'stone')
    let n=0
    for(let z=35;z>-L-38;z-=10.6){
     const x=u+side*4.33,h=5.8+Math.floor(rnd()*5)*2.68
     const mat=['concrete','brick','plaster','sand','plaster'][n%5]
     b(x+side*5,h/2,z,9.95,h,10.48,mat)
     b(x+side*5,h,z,10.42,.28,10.53,'iron')
     for(let y=1.7;y<h-.83;y+=2.68){
      for(let j=-2;j<=2;j++){
       b(x,y,z+j*1.914,.11,1.65,1.38,'glass')
       b(x-side*.068,y,z+j*1.914,.07,1.68,.06,'iron')
       b(x-side*.09,y-.86,z+j*1.914,.17,.12,1.52,'concrete')
      }
      if(y<2||n%3===1)b(x-side*.35,y+1.03,z,.98,.135,10.34,'concrete')
     }
     const fg=[0x735441,0x174945,0x873226,0x122e44][n%4]
     label(['京　茶　房','和菓子','手打ち蕎麦','書　店','町家珈琲','生　花'][n%6],x-side*.886,2.99,z,4.32,.61,a,'#fff2d9',fg)
     if(n%2===0){if(side>0)tree(u+side*.84,.16,z+1,6.6+rnd()*2.2,n%6===2?'maple':'broad',n);if(side>0||Math.abs(z)>14&&Math.abs(z+L)>14)bush(u+side*.87,.16,z+1,1.2,.59,4.78)}
     else {const A=u+side*.605;cyl(A,3.1,z,.056,.105,6,0x484945);beam([A,6,z],[A-side*2,6.47,z],.059,'iron');b(A-side*2,6.47,z,.9,.13,.33,0xfaf6ed)}
     n++
    }
   }
   for(const [z,id] of [[-5.9,from],[-L-5.9,to]]){
    const x=-half-1.95
    cyl(x,1.21,z,.037,.045,2.23,'iron')
    cyl(x,2.26,z,.32,.32,.068,0x287457,26,0,0,q)
    label('市バス',x,2.26,z-.044,.55,.17,pi,'#fffbe9','#206347')
    b(x,1.24,z,.55,1.13,.1,'plaster');label(jp[id],x,1.55,z-.055,.54,.18,pi,'#faf8ef','#206347')
   }
  })
 }else{
  const rail=kind==='T'?-.88:-1.10,ph=half+.055
  section(({box:b,cyl})=>{
   b(0,rail-.16,-L/2,17,.27,L+108,'concrete')
   for(const x of [-.7175,.7175])b(x,rail,-L/2,.10,.16,L+105,'iron')
   for(let z=42;z>-L-43;z-=.67)b(0,rail-.059,z,2.56,.09,.20,0x464845)
   b(0,4.41,-L/2,17,.29,L+108,0x354049)
   b(2.84,1.64,-L/2,.23,5.81,L+108,0x4f585c)
   b(-2.59,1.63,-L/2+1,.26,5.74,L-55,0x343a42)
   for(let z=38;z>-L-42;z-=4.8){
    b(2.61,1.62,z,.24,5.68,.2,0x242935)
    b(2.57,2.2,z,.19,.117,1.9,0xffffed)
    if(z<-27&&z>27-L){
     b(-2.36,1.46,z,.13,5.47,.27,0x24292c)
     b(-2.36,1.84,z,.13,.088,1.47,0xfff4cd)
    }
   }
   for(let h of [.06,.22,.38,.54,.78])cyl(2.446,h,-L/2,.051,.051,L+96,0x1a2629,8,0,0,q)
  })
  for(const [offset,id] of [[0,from],[-L,to]])section(({box:b,label,cyl})=>{
   const name=subName(id)
   b(-ph-3.78,-.27,0,7.56,.54,55,'paving')
   b(-ph-3.78,3.61,0,7.56,.25,55,0xcad0cd)
   b(-ph-7.12,1.77,0,.46,3.65,55,'plaster')
   b(-ph-6.84,1.58,0,.09,.22,55,accent)
   b(-ph-.56,.013,0,.381,.026,55,0xfac854)
   for(let z=-26;z<27;z+=.315)b(-ph-.56,.029,z,.39,.006,.018,0xb79738)
   for(let i=-3;i<=3;i++){
    let z=i*8.2
    b(-ph-4.84,1.77,z,.66,3.5,.61,'plaster')
    b(-ph-4.84,1.29,z,.69,.32,.66,accent)
    b(-ph-4.84,.15,z,.68,.29,.67,'iron')
    for(let dx of [1,4.3])b(-ph-dx,3.37,z,.33,.065,7.75,0xffffe8)
    b(-ph-3.68,2.79,z,2.34,.625,.126,0x1b2b33)
    label(name,-ph-3.68,2.79,z-.074,2.18,.498,pi,'#f8f9f4',0x1b2b33)
    for(let dx of [-.81,.81])cyl(-ph-3.68+dx,3.27,z,.022,.022,.54,'iron')
    label(name,-ph-6.748,1.94,z+3.8,3.723,.79,q,'#1c3037','#fffff4')
    label(kind+(kind==='K'?(id===3?'11':'08'):(id===1?'10':'13')),-ph-4.49,1.77,z,.53,.34,q,'#ffffff',accent)
   }
  },offset)
 }
 const release=c.dispose;c.dispose=()=>{for(const [b] of sets)b.dispose();release()}
 function update(t,out,cam){
  const s=T.MathUtils.smoothstep(t,.116,.89)
  for(let [b,o] of sets)b.group.position.z=s*L+o
  car.doors(1-T.MathUtils.smoothstep(t,.032,.106)+T.MathUtils.smoothstep(t,.903,.975))
  if(out){
   cam.position.set(bus?-3.89:-5.33,bus?1.68:1.46,-car.length*.5-(bus?4.43:4.58))
   cam.lookAt(0,1.21,-car.length*.28)
  }else{
   const [x,y,z,a]=car.inside
   cam.position.set(x,y+.012*Math.sin(106*t)*Math.sin(pi*s),z)
   cam.rotation.set(-.109,-a,.004*Math.sin(t*62),'YXZ')
  }
 }
 return {...car,update}
}
