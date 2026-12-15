// Trained Japanese black pines. Primary bends carry individually pruned
// pads of ascending shoots. Shared needle atlas, no per-tree materials.
import * as T from 'three'
import {skeleton} from './zelkova.js'
import {rng} from './space.js'
const {cos,sin,sqrt,floor,pow,max,min,PI}=Math,TAU=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let atlas
function sprays(){
 if(typeof window==='undefined')return null
 let el=document.createElement('canvas');el.width=1024;el.height=512
 let r=rng(8334391),q=el.getContext('2d')
 for(let k=0;k<2;k++){
  q.save();q.translate(256+k*512,244)
  const branches=[],list=[]
  for(let j=0;j<24;j++){
   let a=j*2.398+r()*.524,d=sqrt((j+1)*.041)*148
   let x=sin(a)*d,y=cos(a)*d*.727+24
   let u=x*.467+r()*17,v=91+y*.462
   branches.push([.16*x,167,u,v,4.2],[u,v,x,y,3.1])
   for(let i=-2;i<=2;i++){
    let t=i*.568+r()*.378-.19,l=22+r()*41
    let dx=sin(t)*l,dy=-cos(t)*l
    list.push([x+dx*.713,y+dy*.71,t,.682+r()*.555])
    branches.push([x,y,x+dx,y+dy,2.63])
   }
  }
  q.lineCap='round'
  for(let [x,y,u,v,w] of branches){
   q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.strokeStyle='#463c30';q.lineWidth=w;q.stroke()
  }
  list.sort((a,b)=>b[1]-a[1])
  for(let [x,y,a,v] of list)for(let i=0;i<62;i++){
   const t=a+(r()-.5)*4.585,size=(8+r()*32)*v
   let h=cos(t)*size,w=sin(t)*size,lum=floor(114+r()*116+24*Math.cos(t))
   q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+w*.673,y-h*.688,x+w,y-h+5.468)
   q.strokeStyle='rgb('+lum+','+lum+','+max(0,lum-27)+')';q.lineWidth=1.237+r()*2.486;q.stroke()
  }
  q.restore()
 }
 const t=new T.CanvasTexture(el)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=3
 return t
}
export function blackPines(c,owned){
 atlas??=sprays()
 const material=new T.MeshLambertMaterial({map:atlas,vertexColors:true,alphaTest:.293,side:T.DoubleSide,emissive:0x0c140a})
 material.shadowSide=T.DoubleSide
 const time={value:0}
 c.tick(t=>time.value=t)
 material.onBeforeCompile=s=>{
   s.uniforms.needleTime=time
   s.vertexShader='uniform float needleTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float wind=.0156*min(1.,abs(position.y)*.277);
     transformed.x+=wind*sin(needleTime*1.154+position.z*.74+position.x*.36);
     transformed.y+=wind*cos(needleTime*1.137+position.x*1.17);
   `)
 }
 material.customProgramCacheKey=()=>'yoshida.kuromatsu.v1'
 owned.push(material)
 const bark=c.mat('bark',0x514137)
 function pine(x,y,z,H,seed=0,tilt=0,spread=.37){
   const r=rng((seed+19351*x+2801*z)|0)
   const sx=H/9,t=sx*.237,A=r()*TAU,axis=tilt||A
   const pt=[],nor=[],uv=[],col=[],I=[]
   const poly=skeleton()
   const Q=PI/2
   let base=V(),trunk=[V(0,-.113,0),base]
   const radial=(a,l,h)=>V(l*sin(a),h,l*cos(a))
   for(let i=1;i<=7;i++){
    let along=i/7,wide=sin(i*1.493+A)*.374+cos(.813*i-A)*.227
    let p=radial(axis+wide,(.139+along**.758*(tilt?1.231:.766))*sx,along*H*.931)
    p.add(radial(axis+Q,.496*wide*sx,0));trunk.push(p)
   }
   poly.rod(trunk,[1.641*t,1.365*t,1.01*t,.962*t,.75*t,.652*t,.506*t,.347*t,.067*t],10)
   for(let j=0;j<7;j++){
    let a=j*TAU/7+A
    poly.rod([trunk[2].clone().multiplyScalar(.251),radial(a,t*.961,.054),radial(a,t*(2.211+r()*1.77),-.077)],[t*.433,t*.527,t*.111],5)
   }
   let tone=new T.Color([0x4e7744,0x4c7032,0x597744,0x577931][floor(r()*4)])
   function needles(point,w,a,angle,tint){
     let u=radial(a+Q,w*.5,0),up=radial(a,-cos(angle)*w*.46,sin(angle)*w*.46)
     const n=pt.length/3,k=r()>.5?.25:.75
     const lux=(1.578+r()*.956)*tint
     for(let b=-1;b<=1;b++){
      for(let j of [-1,1]){
       let p=point.clone().addScaledVector(u,j).addScaledVector(up,b)
       p.y-=b*b*.124*w
       let N=radial(a,.774,.834+.381*b).addScaledVector(u,j*.485/w).normalize()
       pt.push(p.x,p.y,p.z);nor.push(N.x,N.y,N.z)
       uv.push(k+.247*j,.5+.489*b)
       let exposure=lux*(.978+.31*b)
       col.push(tone.r*exposure,tone.g*exposure,tone.b*exposure)
      }
      if(b>=0){let i=n+2*b;I.push(i,i+1,i+2,i+2,i+1,i+3)}
     }
   }
   for(let i=0;i<15;i++){
     let k=i/15,a=A+i*2.399+(.5-r())*.432
     let j=3+floor(5.16*k),anchor=trunk[j].clone().lerp(trunk[min(j+1,8)],r()*.357)
     const length=H*spread*(.642+r()*.428)*pow(1-k,.41)
     const h=max(.32*H,anchor.y+(.019+r()*.068)*H)
     const end=anchor.clone().add(radial(a,length,h-anchor.y))
     let up=anchor.clone().lerp(end,.259).add(radial(a+1.59,.136*length,.102*sx))
     let elbow=anchor.clone().lerp(end,.714).add(radial(a+1.39,.037*length,-.192*sx))
     let R=t*(.417-.183*k)
     poly.rod([anchor,up,elbow,end],[R,.744*R,.568*R,.016],6)
     for(let side of [-1,0,1]){
      let shoot=side?elbow.clone().add(radial(a+side*1.149,length*.318,.126*sx)):end.clone().add(V(0,.126*sx,0))
      poly.rod([elbow,shoot],[R*.35,.013],4)
      let width=sx*(1.487+r()*.634-k*.451)
      for(let j=0;j<4;j++){
       let rot=a+j*1.581+r()*.189
       const tip=shoot.clone().add(radial(rot,width*(.132+r()*.177),(.046+r()*.091)*width))
       needles(tip,width,rot,.719+r()*.675,.886+.247*k)
       if(j%2)needles(tip,width*.922,rot-.659,r()*.411,.993+.28*k)
      }
     }
   }
   for(let j=0;j<11;j++)needles(trunk[8].clone().add(radial(j*2.4,sx*.465,.221*sx)),1.984*sx,j*2.4,.35+r()*1.16,1.24)
   let g=new T.BufferGeometry()
   for(let [key,data,size] of [['position',pt,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   g.setIndex(I)
   c.mesh(g,material,x,y,z)
   c.mesh(poly.finish(),bark,x,y,z)
   c.contact(x,y,z,H*.342,H*.347)
   c.block(x,z,2.19*t,2.19*t)
 }
 return pine
}
