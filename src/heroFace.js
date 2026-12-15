import * as T from 'three'
import {mobile} from './platform.js'
import {V,TAB,sstep,round} from './heroMesh.js'
import {skin} from './heroUniform.js'
const {cos,sin,abs,max,min,exp}=Math

// Equirectangular face drawing, laid directly over the sculpted cheek,
// orbital and nasal contours. Coordinates are millimetres at the centre.
function painting(h,closed){
 const go=h===0,meg=h===1,yuji=h===2
 const scale=mobile?.5:1
 const canvas=document.createElement('canvas');canvas.width=2048*scale;canvas.height=1152*scale
 const g=canvas.getContext('2d')
 g.scale(scale,scale)
 const skinTone=['#ffded2','#ffe0d0','#fbc6a0'][h]
 g.fillStyle=skinTone;g.fillRect(0,0,2048,1152)
 g.translate(1024,0);g.scale(4,4);g.lineJoin=g.lineCap='round'
 function draw(d,paint){
   g.fillStyle=paint;g.fill(new Path2D(d))
 }
 function pen(d,paint,r=1){
   g.strokeStyle=paint;g.lineWidth=r;g.stroke(new Path2D(d))
 }
 function dot(x,y,r,paint){
   g.fillStyle=paint;g.beginPath();g.arc(x,y,r,0,TAB);g.fill()
 }
 function glow(x,y,rx,ry,a,b){
   g.save();g.translate(x,y);g.scale(rx,ry)
   const grd=g.createRadialGradient(0,0,0,0,0,1);grd.addColorStop(0,a);grd.addColorStop(1,b)
   dot(0,0,1,grd);g.restore()
 }
 function gradient(y1,y2,a,b){
   const r=g.createLinearGradient(0,y1,0,y2)
   r.addColorStop(0,a);r.addColorStop(1,b);return r
 }
 const ink=go?'#433642':'#241d2a',rose=yuji?'#a35a49':'#c58478'
 for(let s of [-1,1]){
   g.save();g.scale(s,1)
   glow(57,173,44,25,'#e3736459','#f9997300')
   glow(37,140,45,27,'#a0635c68','#76172b00')
   glow(8,174,9,19,'#b9656240','#a35a3d00')
   glow(93,145,24,74,'#9d344751','#88231f00')
   glow(101,86,151,50,'#76394c28','#76172b00')
   g.translate(0,145)
   // Gojo's eyelids, irises and lips are animated in sixEyes.js.
   if(go){g.restore();continue}
   const eye=meg?'M11 5 Q26 -8 69 -6 Q57 12 37 12 Q21 12 11 5Z':
    'M11 4 Q37 -7 64 -9 Q60 13 38 14 Q21 13 11 4Z'
   if(!closed){
     draw(eye,gradient(-6,9,'#c9bec5','#fffef4'))
     g.save();g.clip(new Path2D(eye))
     const x=36,y=meg?-.1:2,r=meg?9.1:9.35
     dot(x,y,r+.85,ink)
     dot(x,y,r,gradient(-7,11,meg?'#141526':'#361c21',meg?'#756e8f':'#e29a48'))
     dot(x,y,meg?5.7:5.3,'#140e1b')
     dot(x+3.7*s,y-3.2,1.85,'#fffffc')
     dot(x-4*s,y+4.6,.8,'#fff8e8')
     draw('M5 -16 L77 -17 L70 -2 Q28 -4 5 8Z','#2f162a40')
     g.restore()
     if(meg){
       draw('M10 5 Q37 -12 75 -7 L65 -4 Q34 -6 10 5Z',ink)
       draw('M69 -6 L76 -9 L64 0Z',ink)
     }else{
       draw('M9 4 Q31 -7 68 -12 L63 -7 Q40 -6 9 4Z',ink)
       draw('M64 -11 L69 -14 L62 -6Z',ink)
     }
     pen('M15 7 Q31 17 50 11 Q57 9 62 4',ink,.9)
     pen('M16 2 Q37 -18 62 -13',rose,.73)
   }else{
     draw('M10 4 Q32 14 66 -4 Q49 10 26 10Z',ink)
     pen('M15 .5 Q32 7 61 -5',rose,.75)
   }
   {
     const brow=yuji?'M9 -8 L12 -14 Q34 -17 62 -30 L74 -28 Q56 -28 32 -16 L36 -16 L16 -8 L20 -12Z':
       'M8 -10 Q29 -17 57 -23 L76 -21 Q49 -22 13 -6Z'
     draw(brow,meg?'#201b26':'#512d2d')
     pen('M8 -4 Q7 -9 7 -13',rose,.9)
   }
   if(yuji){
     draw('M27 17 Q49 19 61 8 Q55 18 44 19 L48 22 Q41 19 27 17Z','#732f2d')
     pen('M39 18 Q55 18 57 13','#281626',1.5)
     pen('M24 18 L28 18','#7a3f39',.9)
   }else if(meg)pen('M37 14 Q46 15 54 11',rose,.7)
   g.restore()
 }
 // Nose bridge, nostrils and chin. Keep the centre light.
 draw('M-2 161 L-10 185 L-2 182 L1 190 L-1 181Z','#ae67624f')
 pen('M-4 171 L-8 184 L-4.2 183.5',rose,.78)
 pen('M4 183.5 Q6 182 8 185.1',ink,.96)
 pen('M-7 184 Q-5 182 -3.5 183.5',ink,.76)
 glow(.5,179,3.2,4,'#fff6e9cc','#fff4e900')
 if(meg){
   pen('M-19 211 Q0 209 19 211',ink,1.53)
   draw('M-14 212 Q-2 218 14 211Z','#cd837855')
 }else if(yuji){
   draw('M-25 205 Q-2 210 27 203 Q15 222 -4 218 Q-16 218 -25 205Z','#63282b')
   draw('M-21 207 Q-2 211 24 205 Q10 218 -3 216 Q-14 216 -21 207Z','#fff8ea')
   pen('M-26 205 Q-4 210 28 203',ink,1.4)
   pen('M-26 203 L-26 207 M28 201 L28 204',ink,.79)
 }
 if(!go)pen('M-9 222 Q-2 224 9 221',rose,.9)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=mobile?2:4
 return tex
}

export function visage(m,h){
 m.lock('Head')
 // y, half breadth, front and back depth, center depth.
 const ring=[
   [1552,2,2,104],[1555,12,14,94],[1562,25,32,79],[1570,37,43,68],[1583,51,60,53],
   [1595,61,74,42],[1608,67,83,33],[1620,72,89,28],[1627,75,92,25],[1632,76,93,24],
   [1638,77,95,22],[1645,78,95,21],[1653,79,96,20],[1661,80,96,19],[1669,81,97,18],
   [1676,82,98,18],[1683,83,100,17],[1690,84,101,16],[1699,85,102,15],[1712,86,104,13],
   [1729,86,104,11],[1742,84,103,9],[1766,73,87,8],[1788,51,68,6],[1803,30,39,6],[1811,3,3,6]
 ]
 m.rows(ring.length,65,(i,t)=>{
   let [y,w,d,z]=ring[i]
   if(!h&&i<7){
    w+=[4.1,4.4,5.6,6.3,4.7,2.6,.92][i]
    y+=[7.4,7.2,5.4,3.3,1.7,.4,0][i]
   }
   const front=max(0,cos(t)),jaw=1-sstep(y,1553,1643)
   const x=w*sin(t)*(h===2?1.035:h===1?.991:1)
   const gauss=(cx,cy,sx,sy)=>exp(-(((abs(x)-cx)/sx)**2+((y-cy)/sy)**2))
   const nose=gauss(0,1627,7.2,10)*13+gauss(0,1644,9.2,27)*8
   const socket=gauss(33,1666,23,14)
   const cheek=gauss(45,1640,27,20)
   const lip=gauss(0,1600,20,8)
   const f=z+d*round(cos(t),.82)+front*(nose+cheek*3.2-socket*3+lip*1.6)
   const yy=y+jaw*(1-front)*24
   const shade=(.79+.21*front-.08*socket)*(1-.15*sstep(y,1691,1743))
   m.vertex(new V(x,yy,f),0xffffff,shade,.5+t/TAB,1-(1810-y)/288)
 },false,true,true)
 const face=m.finish('Face-'+h,{map:painting(h,false),roughness:.89,shine:.27,outline:.81})
 const blink=h===0?face.material.map:painting(h,true)
 const open=face.material.map
 face.material.map=open
 m.lock('Head')
 for(const s of [-1,1]){
   m.loft([[1604,3,4,11,s*79],[1610,7,11,11,s*82],[1629,10.4,17,11,s*85],[1652,13,20,6,s*86],[1667,9,16,3,s*88],[1673,4,11,4,s*87]],skin[h],14,(p,a,t,i)=>{
    a.shade=.81+.17*sin(t)*s
   },true)
   m.thread([[s*83,1619,21],[s*95,1647,19],[s*91,1660,18],[s*87,1663,15]],2.45,0xc58170,9)
   m.cord([[s*84,1623,23,1.3],[s*88,1641,24,4.1],[s*84,1654,25,1]],0x844b47,7,7)
 }
 m.finish('Ears',{shine:.19})
 return {face,blink,open}
}

