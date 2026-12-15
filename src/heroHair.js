import {V,TAB,sstep} from './heroMesh.js'
const {sin,cos,PI,min,max,abs,exp}=Math
const sets=[
 [0xf6f6ff,0xcbd4f5,0xa2afd3,0xfdfaff,0xdce3ff],
 [0x161929,0x1c2132,0x10101a,0x262e40,0x1a1f32],
 [0xde8b80,0xeb9d89,0x974541,0xf1ab94,0xbf7068]
]
export function styleHair(m,h){
 const f=h===1,y=h===2,g=h===0
 const palette=sets[h]
 let seed=88773+h*1229
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 m.lock('Head')
 // A continuous hairline under overlapping, tapered clumps. Sideburns and
 // nape are shorter on Itadori. The swept crest above the blindfold is higher.
 const scalp=[[1588,61,80,1],[1624,89,101,1],[1669,92,114,4],[1711,94,113,7],[1748,88,106,7],[1786,71,89,9],[1813,37,53,9],[1820,2,4,7]]
 m.loft(scalp,palette[0],42,(p,a,t,i)=>{
   const rise=5+118*sstep(cos(t),-.53,.84)
   if(i<4)p.y+=rise*[1,.797,.508,.265][i]
   p.z+=sin(t*8)*2
   p.x+=sin(6*t)*2
   if(y&&i<3)a.tint=i>1?0xab5b52:0x553334
   a.shade=.65+.28*sstep(i,2,5)+.065*sin(18*t-i*.1)
 },true)
 function lock(a,b,c,w,d,k,axis=[1,0,0],n=7){
   // Broad root, curved belly, and a fine displaced tip. Asymmetry
   // keeps neighbouring strands from turning into parallel cones.
   const seed=sin(a[0]*.537+b[1]*.312+c[2]*3.77)
   const pull=g?min(10.6,w*.52):f?6:5
   const off=axis.map(v=>v*seed*pull)
   const waypoint=(t,q)=>a.map((v,i)=>v*(1-t)**2+2*t*(1-t)*b[i]+t*t*c[i]+off[i]*q)
   const rows=[[...a,w*.41,d*.46],[...waypoint(.23,.76),w*.91,d*.9],
       [...waypoint(.51,1.13),w*.93,d],[...waypoint(.77,.43),w*.356,d*.39],[...c,.05,.05]]
   const hue=palette[k]
   m.cord(rows,hue,n+1,7,axis,(p,a,t,f)=>{
     const ridge=.5+.5*cos(t*3-f*2.4)
     a.shade=(.63+.37*f+.13*ridge)*(.92+.08*sin(t*4-.1))
     if(ridge>.95&&f>.37&&f<.7&&k!==2)a.tint=palette[3]
     if(t<-1.1&&t>-2.5)a.shade*=.78
   },.71)
 }

 const ring=(count,offset,spec)=>{
   for(let i=0;i<count;i++){
     const a=TAB*((i+offset+rnd()*.31)/count)
     const point=(u,r,height,zShift=0)=>[sin(u)*r,height,8+cos(u)*r*1.19+zShift]
     const front=max(0,cos(a)),side=abs(sin(a)),back=max(0,-cos(a)),s=sin(a)>0?1:-1
     const xa=sin(a),za=cos(a)
     const axis=[za,0,-xa]
     spec({a,point,front,side,back,axis,s,i})
   }
 }
 // Nape, ears and temples.
 ring(29,.52,({a,point,front,side,back,axis,s,i})=>{
   if(front>.53||y)return
   const dy=front*85+side*21
   const k=y?2:i%3===0?1:2
   const shift=(-12+rnd()*24)
   const r=y?91:g?101:106
   const base=y?1640:g?1610:1601
   const tip=y?1640:g?1608:1598
   lock(point(a,66,base+96+dy),point(a,100,base+52+dy),point(a+s*.088,r+7*rnd(),tip+shift+dy*.76),11+rnd()*6,9,k,axis,5)
 })
 ring(y?29:23,.2,({a,point,front,side,back,axis,s,i})=>{
   if(front>.75||g||y)return
   const dir=rnd()*.16+.022
   const ay=(y?1692:g?1648:1669)+front*61
   const length=f?126+37*rnd():g?105+rnd()*21:98+11*rnd()
   const up=f?5+49*rnd():g?51+35*rnd():13+25*rnd()
   lock(point(a,69,ay+39),point(a+.03,95,ay+23),point(a+s*dir,length,ay+up),y?13:18,y?11:14,i%4===1?4:1,axis)
 })
 if(g){m.finish('Nape',{shine:.31});m.lock('Head')}
 ring(y?22:19,.63,({a,point,front,side,back,axis,s,i})=>{
   if(front>.91&&!g)return
   const ay=(g?1676:y?1731:1712)+13*rnd()
   const reach=f?129+49*rnd():g?103+24*rnd():102+22*rnd()
   const height=(g?1802:y?1755:1753)+rnd()*(f?77:37)+front*24
   lock(point(a,65,ay),point(a-.1*s,96,ay+(height-ay)*.39),point(a+s*(.06+rnd()*.16),reach,height),y?15:22,g?19:14,i%5===0?1:i%2===0?4:0,axis,8)
 })
 ring(y?17:15,.5,({a,point,front,side,back,axis,s,i})=>{
   const ay=y?1750:g?1727:1740
   const d=(g?68:f?79:68)+rnd()*(y?30:49)
   const dy=g?104+36*rnd():f?65+rnd()*67:58+31*rnd()
   lock(point(a,35,ay),point(a+.07,71,ay+58),point(a+.15*s,d,ay+dy),y?19:26,y?14:20,i%4===0?1:0,axis,8)
 })
 ring(9,.32,({a,point,front,side,back,axis,s,i})=>{
   const tip=g?1863:f?1842:1810
   lock(point(a,6,1756),point(a,37,1803),point(a+.1*s,42+28*rnd(),tip+34*rnd()),y?18:24,19,i%3===0?4:0,axis)
 })
 if(g){
   lock([-26,1761,1],[0,1820,4],[36,1893,24],29,25,0)
   lock([23,1756,12],[12,1815,39],[3,1881,71],26,24,4)
   // The left-to-right brush of the forelocks starts under the wrap.
   for(let i=-7;i<=7;i++){
     const t=i/7,bias=13+12*sin(i*1.81)
     const point=(x,y,z)=>[x,y,z-t*t*64]
     const reach=1793+68*rnd()-t*t*42
     lock(point(74*t,1670+rnd()*14,92),point(87*t-10,1758+11*rnd(),134),
         point(121*t+bias,reach,135+rnd()*27),14+5*rnd(),16,i%3===1?1:0)
     if(i%2===0){
       lock(point(77*t,1688,95),point(94*t-5,1735,127),
            point(120*t-16,1751+31*rnd(),147),9+3*rnd(),9,i%3===0?1:4)
     }
   }

 }
 if(f){
   // Star-shaped silhouettes, with the heavy triangular centre fringe.
   lock([18,1741,6],[12,1817,0],[4,1891,-54],24,24,0)
   lock([-22,1753,25],[-37,1810,13],[-74,1878,28],21,22,4)
   lock([9,1750,40],[30,1806,52],[64,1870,72],25,16,1)
   const sections=[
    [[-28,1770,62],[-59,1711,101],[-79,1632,100],20],
    [[-61,1764,45],[-78,1710,77],[-80,1656,80],16],
    [[-59,1748,61],[-57,1722,100],[-32,1684,132],22],
    [[-19,1773,81],[-44,1737,115],[-65,1670,118],20],
    [[12,1780,76],[-12,1720,129],[-20,1662,137],19],
    [[42,1768,73],[16,1726,133],[4,1676,143],21],
    [[50,1759,70],[42,1723,119],[37,1688,130],18],
    [[12,1775,85],[51,1722,112],[73,1659,109],21],
    [[64,1761,43],[81,1714,80],[81,1637,79],19],
    [[59,1769,51],[61,1730,110],[61,1682,117],16],
    [[-6,1783,86],[0,1720,135],[-10,1644,144],13]
   ]
   sections.forEach(([a,b,c,w],i)=>lock(a,b,c,w,13,i%3===1?1:0))
 }
 if(y){
   lock([18,1759,20],[24,1811,28],[43,1856,37],22,21,0)
   lock([-16,1773,42],[-34,1807,63],[-61,1832,99],24,20,1)
   // Pink choppy hairline over a closely cropped auburn undercut.
   for(let i=-8;i<=8;i++){
    const r=i/8,x=78*r,z=121-58*r*r
    const A=[x*.73,1776-13*r*r,z-28]
    const B=[x*.97,1749-11*r*r,z+4]
    const C=[x+11*(rnd()-.5),1704-14*r*r+23*rnd(),z+15]
    lock(A,B,C,12+rnd()*5,12,i%3===1?1:0)
   }
   for(const s of [-1,1]){
    lock([s*70,1736,13],[s*83,1704,46],[s*77,1650,53],13,11,2,[0,0,1])
   }
 }
 // More layers emerge along the occipital ridge and temples. The
 // undercut stays visible behind Yuji's ears.
 ring(y?28:25,.33,({a,point,front,side,back,axis,s,i})=>{
   if(front>.62)return
   const wy=(y?1768:1760)+rnd()*29
   const r=y?89:g?87:110
   const rise=y?16:front*61+side*21+(g?31:0)
   const u=rnd()*.19
   const p0=point(a,64,wy)
   const p1=point(a+s*.08,r+16,wy-28+rise*.3)
   const p2=point(a+s*(.06+u),r+8+rnd()*21,(y?1665:g?1677:1630)+rise+rnd()*45)
   lock(p0,p1,p2,17+rnd()*6,14+rnd()*6,i%3===0?4:0,axis)
 })
 if(!g){
   for(let i=-6;i<=6;i++){
     const t=i/6,x=t*77,z=98-t*t*44,tip=x*1.32+sin(i*.8)*14+8
     lock([x*.59,1772,z*.61],[x-4,1772-19*t*t,z+26],[tip,1804+27*rnd()-t*t*26,z+42],18+5*rnd(),14,i%3===1?1:0)
   }
 }

 m.finish('Hair-'+h,{shine:g?.33:.2,roughness:.84,outline:g?.44:.54})
 if(!g)return {}
 m.lock('Head')
 // Black wrap, wider over the temples, centre seam rests on the nose.
 const bands=[[-25,84,119],[-18,88,121],[-10,89,123],[-2,90,122],[6,91,124],[10,91,123],[14,92,122],[21,94,124],[27,94,122],[32,94,122],[33,91,118]]
 m.loft(bands.map(([y,w,d])=>[1666+y,w,d,11]),0x161628,52,(p,a,t,i)=>{
   const f=cos(t),sector=abs(sin(t))
   p.y+=sector*20-6*f+4*sin(2*t+1.1)+4*sin(3*t+1)*sin(i*.76)
   p.z+=max(0,f)*(i<4?11:4)*exp(-t*t*66)-max(0,-f)*9
   if(i===0||i===4||i===9)a.tint=0x080b14
   if(i===2||i===6)a.tint=0x29293b
   a.shade=.81+.18*cos(6*t+i*.31)
 })
 const wrap=m.finish('Blindfold',{roughness:.41,shine:.03})
 // Removing the band releases the long fringe. The crown, the side sweep
 // and the fine hairs at the brow have a different silhouette from the wrap.
 ring(31,.15,({a,point,s,front,side,axis,i})=>{
   const x=rnd()
   const sweep=.143*(x+.81)
   const h=1643+side*7+front*49
   if(front<.63)lock(point(a,79,1735),point(a+s*.056,107,1697),point(a+s*sweep,109+13*rnd(),h+(x-.52)*44),14+5*rnd(),11,i%4===0?1:4,axis,9)
   lock(point(a,53,1775),point(a+s*.176,94,1756),point(a+s*.268,116+24*x,1714+51*rnd()+front*36),16+rnd()*5,15,i%4===0?4:0,axis,9)
 })
 ring(19,.74,({a,point,s,front,side,axis,i})=>{
   const k=i%3===1?1:0
   lock(point(a,26,1778),point(a+s*.147,76,1814),point(a+s*.386,102+22*rnd(),1761+69*rnd()),21,13,k,axis,9)
 })
 ring(13,.51,({a,point,s,front,axis,i})=>{
   lock(point(a,15,1760),point(a+.31*s,48,1823),point(a+.39*s,61+43*rnd(),1814+32*rnd()),18+8*rnd(),16,i%5===2?4:0,axis,9)
 })
 const fringe=[
   [[10,1791,79],[-99,1761,97],[-117,1681,57],16],
   [[-35,1773,72],[-90,1724,104],[-87,1633,78],16],
   [[-17,1776,91],[-73,1741,127],[-74,1648,101],15],
   [[-9,1792,74],[-69,1743,139],[-64,1678,126],17],
   [[7,1791,89],[-49,1739,133],[-57,1682,130],10],
   [[17,1799,84],[-34,1743,144],[-43,1694,141],16],
   [[21,1795,87],[-22,1736,146],[-31,1687,142],13],
   [[18,1796,79],[-11,1735,143],[-24,1676,142],13],
   [[23,1803,68],[-6,1734,151],[-17,1649,148],11],
   [[22,1797,71],[17,1725,148],[-5,1655,148],15],
   [[18,1798,64],[34,1745,139],[19,1677,143],14],
   [[25,1794,77],[50,1741,141],[37,1694,138],15],
   [[17,1796,62],[59,1735,138],[58,1675,129],13],
   [[22,1799,77],[65,1743,126],[71,1668,115],15],
   [[30,1796,58],[86,1731,106],[75,1635,96],14],
   [[23,1797,53],[91,1729,93],[96,1659,72],14],
   [[14,1799,68],[98,1767,71],[115,1693,59],16]
 ]
 fringe.forEach(([a,b,c,w],i)=>{
   const k=i%3
   lock(a,b,c,w,9.8,k===0?4:0,[1,0,0],13)
   const s=i<9?-1:1
   // Narrow silver locks float in front of the broad locks. A second
   // darker strand along one edge gives the white clumps a drawn contour.
   const B=[b[0]+s*w*.63,b[1]+4,b[2]+12]
   const C=[c[0]+s*(5.+2.*rnd()),c[1]-5.-7.*rnd(),c[2]+5.]
   lock(a,B,C,2.1+rnd()*2.9,2.24,3,[1,0,0],15)
   const D=[b[0]+s*w*.9,b[1]+4,b[2]+11.]
   lock(a,D,[C[0]-s*1.73,C[1]+3,C[2]-1.4],1.44,1.5,2,[1,0,0],12)
 })
 const loose=m.finish('Fringe',{shine:.26})
 loose.visible=false
 return {wrap,loose}
}
