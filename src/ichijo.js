// Higashi-Ichijo: a campus bus entrance, service pavilion and the first
// Yoshida torii. The sand approach continues east between two local lanes.
import * as T from 'three'
import {rng} from './space.js'
const {PI,cos,sin,abs,max,min,atan2,hypot}=Math,Q=PI*.5,both=[-1,1]
export function ichijo(c,t){
 const {kit,frame,road,polygon,paving,tree,bench,owned,occlude,glass,ash,granite,slate,cream,marble,pine,lights,parking}=t
 const {line,segment,curb,wall,crossing,stroke,tactile,light,upright,noCar,power,serviceBox,dark}=kit
 const r=rng(10376)
 const W=frame(),angle=-.1036
 const stone=c.mat('stone',0x77776e),plaster=c.mat('plaster',0xdad8ca)
 const patina=c.mat('copper',0x4f5c56),orange=c.mat('wood',0xb8401f),brown=c.mat('darkwood',0x43291e)
 const A=frame(106.077,20.994,angle),Tori=A.sub(0,0,-Q)
 const sand=c.mat('gravel',0xbeb198)
 polygon([[92.314,9.352],[105.56,9.387],[105.74,12.119],[103.16,24.846],[90.63,21.415],[88.83,10.51]],.023,paving.lane)
 polygon([[101.527,13.43],[142,17.52],[205.731,25.143],[248.731,29.932],[249.69,44.633],[191.109,37.114],[153,32.91],[101.216,27.8]],.029,sand)
 road([[94.126,18.316],[107,21.783],[119,23.707],[163,28.591],[199,32.227],[246,37.767]],3.184,paving.dusty,.035)
 road([[94.647,19.558],[98,25.847],[123,31.774],[195,38.96],[256.387,46.433]],3.31,paving.lane,.028)
 for(let [a,b] of [
  [[96.772,6.241],[247,22.29]],[[99.785,12.166],[248.871,29.281]],[[98.726,25.838],[247,42.55]]
 ])stroke(a,b,.086,line,.048)
 let before=frame(74.213,14.036,-.011)
 // White hatching tapers before the zebra crossing.
 for(let s of both)before.b(0,.053,s*.466,15.68,.008,.096,line,-s*.072)
 for(let j=-6;j<=6;j++){
  let d=1.873*(j+6)/12
  before.b(1.136*j,.054,0,.118,.009,d+.063,line,.569)
 }
 for(let s of both){
  let x=85.551+s*.164
  W.b(x,.056,14.193+s*1.753,.35,.007,3.44,line)
 }
 W.b(86.135,.055,14.1,.391,.007,7.46,line)
 // The paired inclined hashira have stone shoes and deep black sleeves.
 for(let i of both){
  let x=3.886*i
  const p=Tori.sub(x,0)
  p.cy(0,.274,0,.746,.807,.462,stone,20)
  p.cy(0,.596,0,.657,.67,.247,granite,16)
  p.cy(-i*.196,4.812,0,.447,.536,8.369,orange,24,0,i*.041)
  p.cy(-i*.047,1.201,0,.555,.562,1.467,0x272422,22,0,i*.041)
  for(let h of [1.878,1.984,7.722,8.471])p.cy(-i*h*.043,h,0,h>3?.492:.561,h>3?.489:.561,.074,h<3?0x292525:brown,18,0,i*.041)
  p.b(-i*.368,8.664,0,1.079,.43,.984,orange)
  p.bl(0,0,1.207,1.269)
  occlude(p,0,.052,0,2.951,2.446)
 }
 Tori.b(0,6.912,0,10.128,.524,.417,orange)
 Tori.b(0,7.776,.067,.654,1.412,.376,orange)
 for(let s of both)Tori.b(4.101*s,6.846,0,.111,.871,.478,brown,0,s*-.135)
 for(let [y,w,h,d,m] of [[8.913,12.579,.376,.964,orange],[9.295,13.899,.411,1.184,brown],[9.53,14.102,.107,1.313,patina]]){
  for(let j=-12;j<=12;j++){
   let k=j/12,dy=.429*abs(k)**3
   Tori.b(j*w/25,y+dy,0,w*.040226+.005,h,d,m,0,2.6*Math.sign(k)*k*k/w)
  }
 }
 Tori.b(0,7.882,.385,1.133,1.81,.184,0x644b2c)
 Tori.b(0,7.875,.482,1.068,1.739,.05,0xb3a372)
 Tori.b(0,7.875,.516,.948,1.618,.044,0x203c3d)
 for(let j=0;j<4;j++)Tori.text('吉田神社'[j],0,8.397-j*.351,.544,.423,.331,'#d7c491')
 for(let s of both){
  const F=Tori.sub(s*5.406,.649)
  F.b(0,.24,0,1.11,.457,1.062,slate)
  F.cy(0,.58,0,.719,.769,.274,granite,4,PI/4)
  F.cy(0,1.467,0,.271,.412,1.716,granite,8)
  F.cy(0,2.296,0,.719,.374,.327,granite,4,PI/4)
  F.cy(0,2.481,0,.746,.746,.128,slate,4,PI/4)
  F.b(0,2.882,0,.68,.767,.684,dark)
  for(let a of both)for(let b of both)F.b(.374*a,2.86,.373*b,.142,.833,.142,granite)
  F.cy(0,3.474,0,.382,1.107,.513,granite,4,PI/4)
  F.cy(0,3.799,0,.28,.316,.199,slate,8)
  F.orb(0,4.004,0,.191,.227,.191,granite)
  F.bl(0,0,1.077,1.091)
 }
 const slab=Tori.sub(-5.718,3.122)
 slab.b(0,.267,0,1.19,.476,.977,stone)
 slab.b(0,1.818,0,.715,2.85,.563,granite)
 slab.b(0,3.272,0,.771,.13,.613,stone)
 for(let j=0;j<4;j++)slab.text('吉田神社'[j],0,2.687-.486*j,.291,.473,.441,'#38352e')
 slab.bl(0,0,1.071,.95)
 for(let i=0;i<15;i++){
  let x=116.35+i*8.919,z=14.563+(x-117)*.114
  if(i!==11)tree(x,z,6.528+r()*4.611,i%5?'keyaki':'garden')
  if(i%3!==0)tree(x+1,z+10.664,6.936+r()*2.511,i%2?'pine':'avenue')
  if(i%3===1)light(frame(x+.107,z+.631),0,4.216)
  if(i%2===1)c.bush(x,0,z+.766,3.234,.786+r()*.667,1.347,0x647539)
 }
 for(let j=0;j<6;j++){
  let x=117.128+j*21.625,z=14.764+(x-116.27)*.113
  let B=frame(x,z,-.115)
  for(let i of [-2,-1,0,1,2])B.b(i*2.326,.331,0,.192,.634,.177,brown)
  B.b(0,.418,0,9.512,.101,.114,brown)
  B.bl(0,0,9.471,.137)
 }
 for(let s of both){
  for(let i=0;i<2;i++)upright(Tori.sub(s*(2.171+i*.774),3.681),.752,2)
 }
 // White service house. Its roof is set back inside a parapet rather than
 // the repeated classroom facade that surrounded this yard in early builds.
 const H=frame(94.315,-6.581,.062)
 H.b(0,3.643,0,16.667,7.143,8.218,plaster)
 H.b(-.888,3.52,4.529,11.531,6.998,3.047,plaster)
 H.b(0,.356,0,16.956,.692,8.42,granite)
 H.bl(0,0,16.754,8.363)
 H.bl(-.89,4.532,11.511,3.108)
 H.rect(0,0,16.837,8.312,'#af9b87')
 H.b(0,7.179,.09,17.373,.256,9.009,marble)
 H.b(-.88,7.183,4.601,12.104,.256,3.78,marble)
 H.b(0,7.351,.113,16.985,.134,8.682,c.mat('concrete',0x844234))
 H.b(-.884,7.358,5.144,11.707,.139,2.438,c.mat('concrete',0x913d31))
 for(let [x,z,a,n,w] of [[-.81,6.087,0,5,10.948],[8.355,.17,Q,3,7.756],[-8.356,-.14,-Q,3,7.762],[0,-4.136,PI,7,15.876]]){
  const g=H.sub(x,z,a)
  for(let y of [2.092,5.471])for(let j=0;j<n;j++){
   let u=(j+.5-n/2)*w/n
   g.b(u,y,0,w/n-.19,1.676,.156,0xa29b8d)
   g.b(u,y,.084,w/n-.346,1.517,.056,glass[j%3])
   g.b(u,y,.133,.046,1.546,.063,cream)
   g.b(u,y+.447,.145,w/n-.315,.059,.072,cream)
   g.b(u,y-.857,.166,w/n-.11,.12,.336,ash)
  }
  g.b(0,3.792,.209,w+.384,.212,.56,marble)
 }
 H.b(-8.452,1.558,1.06,.178,2.779,2.426,slate)
 H.b(-8.634,3.216,1.017,1.43,.185,3.276,ash)
 H.b(-8.628,1.652,1.076,.173,2.397,1.972,glass[1])
 H.b(-8.726,1.654,1.064,.075,2.527,.095,kit.nickel)
 const yard=frame(72.187,-.991,.006)
 yard.b(0,.009,0,23.612,.048,22.124,paving.dusty)
 parking.lot(81.607,-2.157,-Q,5,[0,1,3])
 kit.loading(yard.sub(-2.783,.3),5.732,10.051)
 for(let x of [62.063,77.859]){
  const gate=frame(x,3.726)
  gate.b(0,.969,0,.586,1.914,.629,stone)
  gate.b(0,1.961,0,.697,.178,.727,marble)
  gate.bl(0,0,.688,.699)
 }
 const board=frame(61.636,2.256)
 board.b(0,1.696,0,2.857,1.213,.222,pine)
 board.text('京都大学',0,1.962,.119,2.3,.367,'#f5f0de')
 board.text('連絡バス専用門',0,1.474,.124,2.477,.266,'#ede4cd')
 for(let s of both)board.b(s, .618,0,.082,1.197,.09,kit.pipe)
 board.bl(0,0,2.816,.157)
 wall(frame(51.687,3.731),19.84,true,.732,1.719,true)
 wall(frame(85.175,3.613,.025),14.124,true,.719,1.63,true)
 wall(frame(111.141,2.873,angle),25.169,true,.767,1.79,true)
 wall(frame(175.266,9.672,angle),101.552,true,.916,1.862,true)
 wall(frame(236.272,16.028,angle),17.694,true,.881,1.764,true)
 wall(frame(35.661,-.804,.014),6.549,true,1.16,1.925,true)
 wall(frame(40.314,1.349,-.971),5.604,true,.969,1.893,true)
 for(let j=0;j<10;j++){
  const x=120.93+11.79*j,z=3.345+(x-120.93)*.108
  if(j<3||j>7)tree(x,z-3.097,6.227+r()*3.67,j%2?'ginkgo':'garden')
 }
 for(let j=0;j<6;j++)for(let side of both){
  const g=frame(70.081+side*1.996,4.5+j*.739)
  if(j<2)g.b(0,.041,0,1.447,.007,.136,cream)
 }
 noCar(frame(57.128,6.01))
 light(frame(94.817,5.966))
 // Keep a clear walk along the northern side all the way to the bus stop.
 const walks=[[-200,-196],[-190,-55],[-46,-7],[7,40],[46,58],[81,86]]
 for(let [l,u] of walks){
  let f=frame((l+u)*.5,10.171-(l+u)*.0018,.0035)
  curb(f,u-l,.22,.149);tactile(f.sub(0,-.826),u-l)
 }
 for(let x of [-191.361,-51.117,4.176,83.417])tactile(frame(x,9.331),1.92,true)
 for(let j of [-126,-82,-42,-2,31,64,81])paving.cover(j,11.684,.619,false,0,.054)
 power([[-187.6,19.741],[-154.8,19.522],[-121.8,19.511],[-86.2,19.338],[-55.66,19.391],[-23.83,19.19],[14.83,18.91],[44.78,18.7],[78.296,18.684]],{side:-1})
 power([[109.72,29.31],[140.42,32.8],[172.6,36.675],[201.146,39.622],[232.27,42.715]],{short:true,wires:3})
 return ['东一条通 · 一之鸟居',93.622,18.677,1.739,.186]
}
