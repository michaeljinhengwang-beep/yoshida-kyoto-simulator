// Renais upper dining hall. Seat shells bend continuously from seat to
// back and are filled from a single reusable section.
import * as T from 'three'
import {rng} from './space.js'
const {PI,abs,sin,cos,sqrt,floor}=Math,Q=PI*.5,both=[-1,1]
const red=0xb13a2d,linen=0xe0d9cb,slate=0x343738,pipe=0x81807e,aluminum=0x9b9c97,redWine=0x873329
function chairGeometry(){
 let p=[],i=[]
 // depth, height, width and seat curvature
 const sections=[[-.218,.422,.173,.004],[-.211,.459,.212,.013],[-.135,.448,.218,.026],[.065,.431,.207,.026],[.139,.448,.202,.021],[.178,.483,.194,.022],[.183,.57,.194,.02],[.172,.651,.205,.029],[.207,.788,.222,.035],[.216,.809,.193,.03]]
 for(let layer of [0,1]){
   const base=p.length/3
   for(let k=0;k<sections.length;k++){
    let [z,y,w,d]=sections[k]
    for(let l=0;l<=6;l++){
     let x=l/3-1,back=k>4
     p.push(x*w,y+(back?-.004:x*x*d)-(!back?.021*layer:0),z+(back?.022*layer-x*x*d:0))
     let a=base+k*7+l
     if(k*l)i.push(a-8,a-1,a-7,a-1,a,a-7)
    }
   }
 }
 let N=sections.length*7
 for(let j=0;j<=6;j++)for(let k=0;k<sections.length;k++){
  let a=k*7+j
  if(j&&(k===0||k===sections.length-1))i.push(a-1,a,a+N-1,a,a+N,a+N-1)
  if(k&&(j===0||j===6))i.push(a-7,a,a+N-7,a,a+N,a+N-7)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 return g
}
export function dining(c,t,f,B,glow,lighting){
 const {ash,marble,occlude,glass,oak,honey,kit}=t
 const chair=chairGeometry(),r=rng(395829)
 const wood=c.mat('wood',0xb48558),white=c.mat('plaster',0xe5e4dd),stone=c.mat('concrete',0xd4d4c9)
 const taskRed=0x932e24
 function bowl(g,x,y,z,d=.11,color=0x402927,dish=0xede4c7){
  g.cy(x,y+.048,z,d,d*.636,.077,color,10)
  g.cy(x,y+.087,z,d,d,.018,0xeee8dd,13)
  g.cy(x,y+.099,z,d*.922,d*.921,.013,dish,11)
  if(d>.118){
   for(let j=0;j<=4;j++){
    let t=j*1.89
    g.orb(x+d*.48*cos(t),y+.114,z+d*.435*sin(t),.047,.025,.036,j%2?0xa16426:0x84601b,6)
   }
   g.orb(x+d*.51,y+.111,z+d*.13,.031,.018,.048,0x758947,6)
  }
 }
 function tray(g,y){
  g.b(0,y,0,.518,.029,.354,0x4a3930)
  g.b(0,y+.014,0,.488,.012,.327,0x86674b)
  for(let s of both)g.b(0,y+.024,s*.166,.514,.029,.009,0x392c22)
  bowl(g,-.093,y+.023,0,.128,0xe3d9c4,0xc99134)
  bowl(g,.128,y+.019,-.065,.077,0x74392a,0x6b4c2b)
  g.cy(.129,y+.057,.065,.039,.032,.091,0xd6d0c6,9)
  for(let d of both)g.b(.067,y+.046,.137+d*.008,.234,.009,.009,0xb9924f)
 }
 function bottle(g,u,v,y){
  let ink=r()<.4?0xb25127:0x679188
  g.cy(u,y+.094,v,.037,.035,.188,ink,9)
  g.cy(u,y+.211,v,.019,.039,.054,ink,9)
  g.cy(u,y+.238,v,.019,.019,.023,0xe7dace,8)
  g.cy(u,y+.099,v,.038,.038,.09,0xe1d297,9)
 }
 function seat(g,hue,variant){
  if(variant)c.npc(...g.v(0,B,.013),-g.a,variant,true)
  c.mesh(chair,hue,...g.v(0,B,0),g.a)
  for(let d of both){
   g.b(.152*d,B+.416,0,.033,.036,.362,pipe)
   for(let h of both)g.b(.166*d,B+.206,.167*h,.024,.405,.024,aluminum,0,-d*.083,h*.095)
  }
  occlude(g,0,B+.016,0,.726,.829)
 }
 let tableId=0
 const diners=[[[1,-1,7],[2,1,6]],[],[[2,1,8]],[],[[3,-1,3]],[],[],[[1,1,4],[2,-1,3]],[],[[0,1,5]],[],[]]
 function table(g,n,color=red,end=false){
   const patrons=diners[tableId++]||[]
   const w=.722*n
   g.b(0,B+.726,0,w,.049,.928,0xede7dc)
   g.b(0,B+.69,0,w-.042,.041,.911,0x97918c)
   g.b(0,B+.651,0,w-.073,.082,.414,aluminum)
   occlude(g,0,B+.014,0,w+.641,1.589,true)
   for(let s of both){
    let x=s*(w/2-.249)
    g.b(x,B+.331,0,.08,.667,.152,pipe)
    g.b(x,B+.034,0,.104,.059,.866,slate)
    if(n>=5)g.b(x*.032,B+.319,.214*s,.08,.646,.109,pipe)
    for(let j=0;j<n;j++){
     let u=(j-(n-1)*.5)*.722
     let a=g.sub(u+r()*.062-.029,s*(.67+r()*.148),(s<0?PI:0)+(r()-.5)*.241)
     const person=patrons.find(([id,d])=>id===j&&d===s)?.[2]
     if(!end||j!==0||s<0)seat(a,r()<.131?linen:color,person)
     if(r()<.08||person)tray(g.sub(u,s*.235,s<0?PI:0),B+.766)
     else if(r()<.12)bottle(g,u,.209*s,B+.75)
    }
   }
   g.b(0,B+.827,0,.185,.144,.154,0xb5a284)
   g.b(.006,B+.915,-.013,.128,.044,.067,linen,0,.117)
 }
 // Keep a wide centre aisle from the entrance to the checkout.
 for(let [x,z,count,a] of [[-5.523,-20.816,4,0],[-6.118,-24.346,6,0],[-6.111,-27.917,6,0],[-6.734,-33.097,4,Q],[-3.331,-33.21,4,Q],[-6.118,-38.341,6,0],[-6.103,-42.145,6,0],[3.93,-22.671,5,Q],[3.919,-27.197,5,Q],[3.843,-33.219,4,0],[4.054,-36.799,4,0],[4.569,-42.256,5,Q]])table(f.sub(x,z,a),count,z< -36?redWine:red,z> -23)
 // High counters and stools facing the north windows.
 for(let j=0;j<3;j++){
  let g=f.sub(8.686,-23.547-j*8.044,-Q)
  g.b(0,B+1.086,0,6.482,.07,.731,wood)
  g.b(0,B+.614,-.275,6.367,.941,.083,0x827e75)
  for(let k=-3;k<=3;k++){
   let x=k*.874
   g.b(x,B+.713,.682,.427,.073,.432,k%3?red:linen)
   g.b(x,B+.373,.682,.331,.652,.291,0xcdc7b9)
   g.b(x,B+.049,.682,.423,.091,.396,slate)
   g.b(x,B+.264,.492,.369,.039,.109,pipe)
   if(r()<.16)bottle(g,x,-.061,B+1.128)
  }
  occlude(g,0,B+.014,.265,6.78,1.373,true)
 }
 for(let x of [-8.997,-1.818,6.562])for(let i=0;i<5;i++){
  let z=-19.142-i*7.671
  const g=f.sub(x,z)
  let tone=x< -4?0xb36d42:x<0?0x8f4235:0x58634f
  g.b(0,B+2.113,0,.449,4.243,.442,tone)
  for(let y of [.116,2.343,3.934])g.b(0,B+y,0,.461,.026,.458,0xbbab94)
  for(let a of [0,PI])g.text(['α','β','γ','δ','ε'][i],0,B+2.597,a?-.229:.229,.328,.346,'#f3dfba','transparent','serif',a)
  if(i<4){
   g.b(0,B+3.771,-3.819,.152,.183,7.616,0x9f9d98)
   g.cy(0,B+3.639,-3.819,.102,.102,7.547,0xe7e6de,9,0,0,Q)
  }
 }
 // Light troughs run above each bay. Warm pendant lamps mark the counter.
 for(let i=0;i<9;i++){
   let z=-18.456-i*4.033
   f.b(-.813,B+3.976,z,19.988,.365,.359,white)
   for(let j=0;j<5;j++){
    let x=-8.063+j*3.785
    f.b(x,B+3.769,z,2.844,.089,.266,aluminum)
    f.b(x,B+3.701,z,2.739,.047,.174,glow)
    lighting?.bar(x,B+3.493,z,2.761,1.25,[1,.928,.828])
   }
   if(i%2===0)for(let x of [-6.737,2.54]){
    f.b(x,B+4.147,z-1.83,1.47,.113,1.284,ash)
    for(let j=0;j<6;j++)f.b(x,B+4.081,z-2.307+j*.171,1.317,.034,.069,pipe)
   }
 }
 const counter=f.sub(.212,-51.256)
 counter.b(-.878,B+2.092,-9.437,20.232,4.176,.338,white)
 counter.b(-.851,B+3.372,-.803,20,.962,2.221,0xaca191)
 const words=['麺 類','丼・カレー','主 菜','小 鉢','お 会 計']
 for(let i=0;i<5;i++){
  let x=-7.648+i*3.463, g=counter.sub(x,0)
  g.b(0,B+.488,0,3.391,.983,1.278,wood)
  g.b(0,B+.927,.067,3.469,.122,1.437,0xdcd8b9)
  for(let k of both)g.b(k*1.588,B+1.177,1.061,.047,.457,.057,pipe)
  for(let j=0;j<4;j++)g.b(0,B+1.084,.92+j*.082,3.443,.044,.037,pipe)
  g.b(0,B+3.284,.317,3.411,.741,.133,i===4?taskRed:0x484437)
  g.text(words[i],0,B+3.301,.399,2.159,.371,'#f9efcf')
  g.b(0,B+2.849,.345,3.274,.046,.097,glow)
  lighting?.bar(x+.212,B+2.591,-50.764,3.266,1.477)
  if(i===4){
   g.b(.267,B+1.086,.198,.537,.157,.423,slate)
   g.b(.266,B+1.347,.126,.062,.277,.067,slate)
   g.b(.278,B+1.479,.148,.508,.383,.091,slate)
   g.b(.278,B+1.474,.208,.449,.298,.031,0x67735f)
   g.b(-.444,B+1.083,.363,.156,.199,.173,pipe)
   g.b(-.444,B+1.214,.368,.186,.083,.169,slate)
  }else{
   g.b(0,B+1.841,0,3.397,.107,.756,aluminum)
   for(let y of [-1.591,0,1.591])g.b(y,B+1.441,.319,.057,.867,.054,aluminum)
   for(let j=0;j<7;j++){
    let n=(j-3)*.417
    bowl(g,n,B+1.01,.257,.131,linen,i%2?0xd3ad66:0x8e4a2b)
   }
   g.b(0,B+1.776,.032,2.785,.026,.169,glow)
  }
  g.b(0,B+1.251,-6.284,3.411,2.502,1.477,0x918e87)
  for(let d of both){
    g.b(.816*d,B+1.286,-5.52,1.538,2.214,.068,0xa5a6a2)
    g.b(.188*d,B+1.414,-5.421,.048,.781,.108,slate)
  }
  for(let [z,y] of [[-3.62,1.107],[-3.524,2.893]])g.b(0,B+y,z,2.71,.338,1.528,aluminum)
  for(let x of [-1.213,1.213])g.b(x,B+.478,-3.609,.086,.891,.143,pipe)
  occlude(g,0,B+.011,0,3.744,2.037,true)
 }
 const dish=f.sub(-1.98,-49.145)
 c.npc(...counter.v(6.182,B,-1.218),PI-f.a,3)
 c.npc(...counter.v(-2.205,B,-1.369),PI-f.a,6)
 c.vendor('renaisLunch','二楼食堂 · ルネ',...dish.v(2.014,B+1.497,.179),'欢迎光临。今日供应咖喱和两种套餐，窗边有单人座，社团聚餐可以坐长桌。',[['总长牛肉咖喱',460,'慢煨牛肉配米饭'],['油淋鸡定食',430,'配米饭和味噌汤'],['时蔬乌冬面',320,'清汤、蔬菜与面条']],3.282)
 for(let j=0;j<3;j++){
  let g=f.sub(1.417+j*2.126,-20.026)
  g.cy(0,B+3.529,0,.017,.017,1.134,slate,6)
  g.cy(0,B+2.85,0,.071,.193,.229,redWine,13)
  g.cy(0,B+2.707,0,.149,.115,.078,glow,12)
 }
 return ['生协 · 二楼食堂',...f.p(1.361,-20.827),-f.a-.071,.003]
}
