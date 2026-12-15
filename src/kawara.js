// Built-in-place Japanese clay roofs. The sweep is in roof coordinates.
// Faces keep a fixed tile pitch across their width, including over hipped
// ends. The separate fascia, barge boards and round eave tiles cast shadows.
import {pantile} from './ceramic.js'
import * as T from 'three'
const {PI,sin,cos,min,max,abs,pow,hypot,ceil}=Math,Q=PI/2
export function kawara(c,f,width,depth,base,rise,opt={}){
 const W=width*.5,D=depth*.5,hip=min(W-.06,max(0,opt.hip??min(W*.55,D*.76)))
 const curve=opt.curve??.064,bend=opt.bend??1.176,edge=opt.edge??.156
 const dye=opt.tile??0x555b5e,wood=opt.wood??0x483429
 const freq=opt.pitch??.307,ribs=opt.ribs!==false,tile=opt.material?null:pantile(c,dye)
 const m=opt.material??tile, cap=opt.cap??0x454b50
 const p=[],uv=[],idx=[]
 function point(v,u,h){p.push(...v);uv.push(u/1.996,h/1.996);return p.length/3-1}
 function grid(n,j,fn,flip=false){
  const first=p.length/3
  for(let a=0;a<=n;a++)for(let b=0;b<=j;b++){
   fn(a/n,b/j,a,b)
   if(a&&b){
    let v=first+a*(j+1)+b
    if(!flip)idx.push(v-j-2,v-1,v-j-1,v-1,v,v-j-1)
    else idx.push(v-j-2,v-j-1,v-1,v-1,v-j-1,v)
   }
  }
 }
 const seg=opt.segments??(curve>.13?10:6),capRadius=min(.073,freq*.228)
 const lift=(v,u)=>rise*pow(v,bend)+curve*pow(abs(u),4.37)*(1-v)**1.69
 function slope(frame,a,b,retreat,short){
  if(b<.01)return
  const count=max(3,Math.round(2*a/freq)),scale=count/(a*2),n=ribs?count*4:max(4,ceil(a))
  const pos=(x,v,dy=0)=>frame.v(x,base+lift(v,x/max(.066,a-v*retreat))+dy,b*(1-v))
  // Ridge lines converge at the four corner hips. Subdivide evenly in
  // world width on each strip to keep the roll size independent of pitch.
  grid(n,seg,(u,v,i,j)=>{
    const x=(u*2-1)*a
    v*=retreat>.001?min(1,(a-abs(x))/retreat):1
    let t=scale*x+count*.5,roll=ribs?.041*pow(.5+.5*cos(2*PI*t),3):0
    roll*=min(1,(a-v*retreat-abs(x))*11.73)
    point(pos(x,v,roll),opt.material?x:(x*scale+count*.5)*(1.996/8),v*hypot(b,rise))
  })
  grid(n,1,(u,v)=>{
    const x=(u*2-1)*a
    point(pos(x,0,-v*edge),x,-v*edge)
  },true)
  grid(8,3,(u,v)=>{
   const x=(u*2-1)*(a-v*retreat)
   point(pos(x,v,-edge),x,v*b)
  },true)
  for(let j=0;j<8;j++){
   const u=(j-3.5)/4
   frame.b(u*a,base-edge+.019+lift(0,u),b-.058,a*.255,.108,.134,wood,0,curve*4.3*u*u*u/a)
  }
  if(ribs)for(let j=0;j<=count;j++){
   const x=a*(2*j/count-1)
   const y=base+lift(0,x/a)-.014
   frame.cy(x,y,b+.019,capRadius,capRadius,.107,cap,7,0,0,Q)
  }
  if(!short)for(let h of [-1,1]){
   for(let j=0;j<seg;j++){
    let s=j/seg,t=s+1/seg
    let x=h*(a-s*retreat),u=h*(a-t*retreat)
    c.beam(pos(x,s,.019),pos(u,t,.019),.103,cap,7)
    if(!hip)c.beam(pos(x,s,-edge),pos(u,t,-edge),.117,wood,6)
   }
  }
 }
 for(let dir of [0,PI]){
  slope(f.sub(0,0,dir),W,D,hip,false)
  if(hip>.02)slope(f.sub(dir?-W+hip:W-hip,0,dir+Q),D,hip,D,true)
 }
 if(hip<.02){
  for(let h of [-1,1]){
   const q=f.sub(h*(W-.357),0,h*Q)
   grid(18,1,(u,v)=>{
    const x=D*(u*2-1),k=1.-abs(2*u-1.)
    point(q.v(x,base-edge+(v?lift(k,1):0),0),x,k*rise)
   })
   q.b(0,base+rise*.377,0,.135,rise*.813,.173,wood)
   q.b(0,base-.035,0,D*1.938,.163,.18,wood)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const [x,y,z]=f.v(0,0,0)
 geo.translate(-x,-y,-z)
 c.mesh(geo,m,x,y,z)
 const u=W-hip
 f.b(0,base+rise+.059,0,u*2+.261,.17,.298,cap)
 f.beam([-u-.181,base+rise+.171,0],[u+.181,base+rise+.171,0],.121,cap,9)
 for(let h of [-1,1])f.cy(h*(u+.178),base+rise+.147,0,.189,.162,.155,cap,9,0,Q)
}
