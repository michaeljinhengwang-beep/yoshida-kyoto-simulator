// West edge of Main Campus, the museum's street entrance and the route
// to Sonjodo. The gallery frontage and the covered drive use the same
// local coordinates as the corresponding sides of the building.
import {sonjo} from './sonjo.js'
import {blackPines} from './kuromatsu.js'
import {rng} from './space.js'
const {PI,atan2,abs,min,max,sin,cos}=Math,Q=PI/2,both=[-1,1]
export function archives(c,t){
 const {frame,marble,granite,ash,oak,glass,slate,paving,bench,tree,lawn,kit,bikes,owned,yard,occlude}=t
 const {wall,rail,light,curb,stroke,serviceBox,extinguisher,tactile,iron,line,amber,nickel}=kit
 const hall=sonjo(c,t),pine=blackPines(c,owned),r=rng(4295)
 const f=hall.f
 // Keep the foreground lane level. A path leads through the yellow stops
 // to a forecourt under the pines and behind the last campus corner.
 for(let [x,z,H,turn] of [[6.455,6.43,10.444,.484],[4.799,10.977,8.837,.933],[-5.731,4.268,6.881,-.653],[7.261,-8.043,9.498,.807],[6.615,-14.431,8.153,.744]]){
  if(!c.solid(...f.p(x,z),.813))pine(...f.v(x,.089,z),H,349,turn,.329)
 }
 const root=f.sub(-5.731,4.268)
 root.cy(0,.043,0,1.056,1.084,.071,c.mat('gravel',0x846e51),20)
 root.cy(0,.046,0,1.169,1.199,.048,granite,20)
 for(let k=0;k<4;k++)c.bush(...root.v(sin(k*1.731)*.671,.057,cos(k*1.732)*.672),.712,.416,.659,0x726b37)
 let lawn1=[[3.894,1.029],[7.888,1.06],[8.228,10.478],[5.42,14.922],[3.691,14.881]]
 lawn(lawn1.map(p=>f.p(...p)),.094)
 for(let i=0;i<11;i++){
  let u=4.486+r()*2.361,v=3.88+r()*8.985
  if(r()<.891)c.bush(...f.v(u,.113,v),1.03+r(),.546+.583*r(),1.025+r(),i%3?0x4e692f:0x637735)
 }
 extinguisher(f.sub(8.451,-7.91,Q))
 bikes.line(f.sub(11.562,-6.877,Q),14,.769,.721)
 bikes.line(f.sub(11.744,8.612,Q),9,.721,.723)
 f.b(3.216,1.024,2.012,1.143,.628,.062,0x373b3b,0,0,-.241)
 for(let s of both)f.b(3.216+.435*s,.412,2.039,.063,.814,.063,0x473b37)
 f.text('京都大学 尊攘堂',3.231,1.087,2.096,.981,.177,'#fff3cb')
 f.bl(3.216,2.069,1.167,.223)
 // A line of planters leading to the last gap between the north and south wings.
 for(let [u,v,n] of [[7,20.442,2],[-7.127,23.177,2],[6.1,33.907,3],[-7.489,39.112,1],[8.032,51.474,3],[-7.032,58.387,2]]){
   let band=f.sub(u,v,Q)
   if(!c.solid(...band.p(0,0),1.401))yard.grove(band,4.142*n,2.486,n,8.838,u>0?'keyaki':'garden')
 }
 for(let [u,v,l] of [[-5.278,16.323,8.03],[5.644,22.511,8.823],[5.636,44.041,20.211],[-5.934,43.861,17.316]]){
  let g=f.sub(u,v,Q)
  if(c.solid(...g.p(0,0),.871))continue
  curb(g,l,.165,.149,true)
  if(v<29)rail(g,l,0x989693)
 }
 for(let u of [-2.472,0,2.472]){
   let q=f.sub(u,27.63)
   q.b(0,.239,0,.732,.402,.48,0xc99c2c)
   q.b(0,.49,0,.581,.109,.364,0xf1bd3c)
   for(let s of both)q.b(.321*s,.323,0,.126,.391,.501,0xe4b739,0,.183*s)
   q.b(0,.074,0,.867,.11,.566,0x826440)
   q.bl(0,0,.852,.543)
 }
 for(let [u,v] of [[-5.882,6.483],[8.76,1.828],[4.467,31.454],[-4.886,45.985],[6.341,58.713]])yard.lantern(f.sub(u,v,Q))
 // The street frontage of the museum follows the rotated line of Higashioji.
 const muse=frame(-173.285,-197.075,atan2(-47.35,-9.93))
 const gate=-9.149
 for(let [a,b] of [[-23.597,-14.004],[-12.886,-12.189],[-6.383,-4.641]]){
  let q=muse.sub((a+b)/2,4.673)
  rail(q,b-a,0xb3b2ac)
  for(let j=0;j<(b-a)/.168;j++)q.b((a-b)*.5+j*.168,.783,0,.026,1.432,.035,0xbabcb4)
  q.b(0,1.5,0,b-a,.044,.061,0xc9ccc7)
 }
 for(let x of [-21.919,-13.366,-5.733]){
  let pillar=muse.sub(x,4.872)
  for(let j=0;j<6;j++){
    let y=(j+.5)*.466+.086
    pillar.cy(0,y,0,.576,.581,.451,ash,25)
    pillar.cy(0,y+.223,0,.567,.564,.041,0x65635c,23)
  }
  pillar.cy(0,2.902,0,.601,.601,.074,marble,24)
  pillar.bl(0,0,1.041,1.046)
 }
 muse.b(-11.47,.052,2.262,22.996,.062,4.585,paving.graphite)
 for(let j of [-1,1])muse.b(gate+j*2.236,.076,2.484,.143,.027,4.903,marble)
 for(let [u,w] of [[-18.833,5.576],[8.131,7.185],[19.461,8.768]]){
   let q=muse.sub(u,3.399)
   q.b(0,.231,0,w,.427,1.138,ash)
   q.b(0,.441,0,w+.055,.062,1.203,marble)
   q.b(0,.472,0,w-.35,.066,.89,0x4a3f31)
   for(let j=0,n=Math.ceil(w/1.439);j<n;j++){
    c.bush(...q.v(w*((j+.5)/n-.5),.437,0),1.716,.743+r()*.48,1.189,j%2?0x395324:0x556b34)
   }
   q.bl(0,0,w,1.153)
 }
 for(let [u,v,h] of [[-3.07,5.259,6.213],[-19.441,6.027,6.71]]){
    const g=muse.sub(u,v)
    let [x,z]=g.p(0,0)
    g.b(0,.063,0,1.51,.105,1.036,ash)
    g.b(0,.114,0,1.368,.037,.895,c.mat('gravel',0x786555))
    tree(x,z,h,'poplar',.135,true)
 }
 const poster=muse.sub(-5.327,1.579,-.169)
 poster.b(0,1.041,0,1.095,2.032,.278,0x747872)
 poster.b(0,1.07,.151,.99,1.841,.072,0xecebdd)
 poster.text('京都大学総合博物館',0,1.851,.193,.925,.129,'#1f3742')
 poster.text('京  都',0,1.389,.194,.851,.379,'#eeeeea','#2e5859')
 poster.text('標 本 と 記 憶',0,.975,.194,.853,.204,'#173039')
 poster.text('常 設 展',0,.44,.196,.623,.137,'#407975')
 poster.bl(0,0,1.131,.34)
 // Administration driveway. Traffic stays outside the grounds.
 const office=frame(-136.7,-38.465,1.61732)
 for(let z of [2.378,4.655])office.b(.092,.08,z,14.338,.014,.072,0x867f77)
 office.b(0,.061,4.169,4.28,.029,7.935,paving.flags)
 for(let s of both){
   kit.loading(office.sub(s*7.284,3.614),2.672,3.561,0xe3d9b7)
   for(let j of [-1,1])kit.upright(office.sub(s*5.737,2.844+j*1.656),.742,0)
 }
 kit.noCar(office.sub(8.791,1.019))
 extinguisher(office.sub(-8.623,.084))
 yard.grove(office.sub(-13.71,3.833),5.699,2.037,1,7.231,'maple')
 bikes.line(office.sub(14.047,1.785),7)
 // Low retaining wall and taller privet behind, on the west and south.
 const west=frame(-194.082,-34.511,-Q-.029)
 wall(west.sub(-18.25,0),23.025,false,1.039,1.083,true)
 wall(west.sub(17.003,0),31.941,false,1.039,1.088,true)
 for(let j of [-23,-12,5,18,29])yard.grove(west.sub(j,-8.256),9.037,5.833,2,9.81,j%2?'keyaki':'garden')
 for(let [x,z,w] of [[-164.682,-13.063,21.842],[-183.137,-12.106,9.547]]){
   let g=frame(x,z,.055)
   wall(g,w,false,.764,.864,true)
   for(let j=0;j<w/2;j++){
    c.bush(...g.v(j*2-w*.5,.662,-.767),2.817,1.179+r()*.356,1.491,0x456228)
   }
 }
 const v=[hall.view,['综合博物馆',...muse.p(-20.556,18.699),-muse.a+.589,.397],['本部栋 · 门廊',...office.p(7.881,6.062),-2.388,.293]]
 return {views:v,steps:hall.height}
}
