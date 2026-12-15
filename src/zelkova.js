// Street trees in the Yoshida campus, generated as connected stems and
// lateral shoots. Leaf groups share a hand-drawn botanical atlas. Sizing
// derives from the same shoot skeleton even on the cheaper render tiers.
import * as T from 'three'
import {maples} from './momiji.js'
import {azaleas} from './understory.js'
import {rng} from './space.js'
const {PI,sqrt,cos,sin,atan2,hypot,max,min,pow,floor,abs}=Math,Q=PI/2,TAU=2*PI
const paint={
 keyaki:[0x65753b,0x60743c,0x788041,0x8a8636,0x737a3f,0x797038],
 garden:[0x435a2b,0x465b2f,0x485d28,0x395333,0x506535],
 avenue:[0x678237,0x566e39,0x566b33,0x987738,0x6e7739],
 ginkgo:[0xd5a92c,0xf0b626,0xbca135,0xe7ac29,0xa3a334,0xd89523],
 maple:[0xae361d,0xab4927,0xbd421a,0x99291e,0xb92a15,0xc54611],
 poplar:[0x989537,0x8d8f36,0xae962d,0x788e39,0x977530,0x677c3d],
 sakura:[0xc9764c,0xb4522f,0xaf5627,0xa96426,0x9e5720]
}
function sprayMap(){
 if(typeof window==='undefined')return null
 const el=document.createElement('canvas'),q=el.getContext('2d')
 el.width=el.height=1536
 const r=rng(880023)
 // Each group contains small sprays with alternating leaf attachments.
 // A darker underside and thin veins are baked once at atlas resolution.
 for(let kind=0;kind<4;kind++){
  const X=384+(kind%2)*768,Y=384+(kind>>1)*768
  const stems=[],foliage=[]
  const stem=(x,y,u,v,w)=>stems.push([x,y,u,v,w])
  for(let i=0;i<32;i++){
   const a=2.4*i+r()*.54
   const scale=.62+r()*.38,l=sqrt((32-i)/32)*310
   const x=cos(a)*l*.944,y=sin(a)*l*.876
   const H=x*.53+sin(a)*27,V=91+y*.544
   stem(x*.181,144+sin(a)*29,H,V,3.05*scale);stem(H,V,x,y,2.22*scale)
   for(let j=0;j<7;j++){
    const t=j*TAU/7+r()*.688
    let u=x+cos(t)*(29+r()*52),v=y+sin(t)*(29+r()*43)
    let L=hypot(u,v)
    if(L>304){u*=304/L;v*=304/L}
    stem(x,y,u,v,1.45)
    const alpha=atan2(v-y,u-x)
    for(let h=0;h<8;h++){
     let k=.11+r()*.96,d=alpha+(h%2?1:-1)*(.69+r()*.93)
     let xx=x*(1-k)+u*k,yy=y*(1-k)+v*k
     if(abs(xx)>321||abs(yy)>321)continue
     const tone=99+96*r()-yy*.131+21*sin(i)
     foliage.push([xx,yy,d,scale*(.71+r()*.931),tone])
    }
   }
  }
  q.save();q.translate(X,Y)
  for(let [x,y,u,v,w] of stems){
   q.strokeStyle='#786c57';q.lineCap='round';q.lineWidth=w
   q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.stroke()
  }
  for(let [x,y,a,s,l] of foliage){
   q.save();q.translate(x,y);q.rotate(a);q.scale(s*(kind===1?.88:.827),s*(.52+r()*.547))
   q.beginPath();q.moveTo(0,0)
   if(kind===1){
    q.lineTo(7,-1.5);q.quadraticCurveTo(21,-9,24,-16)
    q.bezierCurveTo(31,-12,33,-8,35,-3);q.lineTo(30,0);q.lineTo(35,1)
    q.quadraticCurveTo(32,11,24,14);q.quadraticCurveTo(19,6,6,1)
   }else if(kind===2){
    for(let p=-3;p<=3;p++){
     let b=p*.668,k=28-abs(p)*3.5
     q.lineTo(11+8*cos(b-.31),8*sin(b-.31));q.lineTo(11+k*cos(b),k*sin(b))
    }
   }else{
    q.quadraticCurveTo(13,-14,32,0);q.quadraticCurveTo(16,13,0,0)
   }
   q.closePath();q.fillStyle='rgb('+l+','+(l+3)+','+(l*.944)+')';q.fill()
   q.beginPath();q.moveTo(0,0);q.lineTo(28,0);q.lineWidth=1.1
   q.strokeStyle=l>170?'#b4ba99':'#908b79';q.stroke()
   q.restore()
  }
  q.restore()
 }
 const atlas=new T.CanvasTexture(el);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=3
 atlas.generateMipmaps=true;return atlas
}
let atlas
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const unitUp=V(0,1,0),along=V(1,0,0)
export function skeleton(){
 const x=[],uv=[],I=[]
 function rod(points,radii,n){
  const offset=x.length/3
  let last=V(),R=V(),e1=V(),e2=V(),height=0
  for(let i=0;i<points.length;i++){
   let p=points[i],normal=R.subVectors(points[min(i+1,points.length-1)],points[max(i-1,0)]).normalize()
   if(!i)e2.copy(abs(normal.y)>.88?along:unitUp)
   else height+=last.distanceTo(p)
   e1.crossVectors(normal,e2).normalize();e2.crossVectors(e1,normal).normalize();last.copy(p)
   const radius=radii[i]
   for(let j=0;j<=n;j++){
    let a=TAU*j/n
    let v=p.clone().addScaledVector(e1,sin(a)*radius).addScaledVector(e2,cos(a)*radius)
    x.push(v.x,v.y,v.z);uv.push(j/n*max(.168,6.25*radii[0]/1.32),height/1.916)
    if(i>0&&j){
     const k=offset+i*(n+1)+j
     I.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
    }
   }
  }
 }
 return {
  rod,
  finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(x,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(I);g.computeVertexNormals()
   return g
  }
 }
}
export function canopy(c,owned){
 atlas??=sprayMap()
 const crown=new T.MeshLambertMaterial({side:T.DoubleSide,map:atlas,vertexColors:true,alphaTest:.312,emissive:0x0a0e03})
 crown.userData.canopy=true;crown.shadowSide=T.DoubleSide
 const seconds={value:0}
 c.tick(t=>{seconds.value=t})
 crown.onBeforeCompile=s=>{
  s.uniforms.swayTime=seconds
  s.vertexShader='uniform float swayTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float breeze=sin(dot(position.xz,vec2(.371,.517))+swayTime*.943);
    float ripple=sin(position.y*2.13+position.z*1.092+swayTime*2.083);
    float flex=.048*smoothstep(2.1,7.2,position.y)*(.572+.38*breeze);
    transformed.x+=flex*(breeze+.7*ripple);
    transformed.z+=flex*.791*ripple;
  `)
 }
 crown.customProgramCacheKey=()=>'Yoshida botanic atlas 02'
 owned.push(crown)
 c.bush=azaleas(c,crown)
 const bark=c.mat('bark',0x51493e)
 const acer=maples(c,owned,skeleton,seconds)
 function tree(X,Y,Z,h,kind,seed){
  if(kind==='maple'||kind==='kaede')return acer(X,Y,Z,h,seed,kind==='kaede')
  let r=rng((X*781.14+Z*52.46+seed*7371)|0)
  const phen=kind==='ginkgo'?1:kind==='maple'||kind==='sakura'?2:kind==='poplar'?3:0
  const upright=phen===3||phen===1,round=kind==='garden'
  const sides=h>7.5?8:6,branches=upright?17:round?12:11
  const radius=h*(phen===3?.115:phen===1?.184:phen===2?.374:round?.389:.309)
  const crownY=max(2.517,h*(kind==='avenue'?.397:round?.297:.315))
  const thick=max(.105,h*(phen===2?.0163:round?.022:.0197))
  const shiftX=h*(r()-.5)*(upright?.025:.079),shiftZ=h*(r()-.5)*(upright?.025:.079)
  const poly=skeleton()
  let seedA=r()*TAU
  const tint=new T.Color(paint[kind][floor(r()*paint[kind].length)])
  const center=(h2)=>V(shiftX*h2/h, h2,shiftZ*h2/h)
  let fork=crownY*.815,top=h*.888
  let trunk=[center(-.092),center(thick*1.09),center(fork*.677),center(fork),center(fork+(top-fork)*.584),center(top)]
  trunk[2].x+=.058*sin(seedA);trunk[3].z+=.091*cos(seedA)
  poly.rod(trunk,[1.497*thick,1.138*thick,thick,.93*thick,.487*thick,.021],sides)
  const pts=[],nor=[],col=[],uv=[],I=[]
  function spray(p,w,d,angle,dip,lux){
   const i=pts.length/3
   const side=V(cos(angle),0,-sin(angle))
   const up=V(sin(angle)*cos(dip),sin(dip),cos(angle)*cos(dip))
   const base=new T.Color().copy(tint).multiplyScalar(lux*(phen===1?1.52:phen===2?2.08:round?2.183:1.874))
   if(phen===1||phen===2)base.g*=.8+r()*.365
   const cloudTop=min(1,max(0,(p.y-crownY)/(h-crownY)))
   const outdoor=V(p.x/radius,(cloudTop-.29)*1.7,p.z/radius).normalize()
   const normal=V(),droop=w*(.087+r()*.138)
   for(let j=0;j<3;j++){
    let t=j-1
    for(let k of [-1,1]){
     let v=p.clone().addScaledVector(side,w*k*.5).addScaledVector(up,d*t*.5)
     v.y-=droop*t*t
     v.y=max(v.y,kind==='avenue'||upright?3.839:round?1.796:2.668)
     normal.copy(outdoor).addScaledVector(side,k*.57).addScaledVector(up,t*.42)
     normal.y+=.38+.42*t;normal.normalize()
     let a=1.09*.46+.79*cloudTop+.189*t+.086*k
     pts.push(v.x,v.y,v.z);nor.push(normal.x,normal.y,normal.z)
     col.push(base.r*a,base.g*a,base.b*a)
     uv.push((phen%2+.5+k*.485)*.5,1.-((phen>>1)+.5-t*.484)*.5)
    }
    if(j>0){let t=i+j*2;I.push(t-2,t-1,t,t-1,t+1,t)}
   }
  }
  for(let j=0;j<branches;j++){
   let u=(j+.23)/branches
   let a=seedA+j*2.402+r()*.536
   let along=(rr,height,turn=0)=>center(height).add(V(sin(a+turn)*rr,0,cos(a+turn)*rr))
   let r0=radius*(.776+r()*.368)*pow(1-u,upright?.418:.297)
   let anchor=fork+(top-fork)*u*(upright?1:.73)
   let y=crownY+(h-crownY)*(.137+.778*u+(r()-.5)*.14)
   let start=center(anchor),end=along(r0,y)
   let launch=along(r0*.246,anchor+(y-anchor)*.448,(r()-.5)*.733)
   let mid=along(r0*.652,anchor+(y-anchor)*.699,(r()-.5)*.376)
   let W=thick*(.513-.242*u)
   poly.rod([start,launch,mid,end],[W,W*.757,W*.496,.012],5)
   const width=h*(phen===3?.187:phen===1?.22:round?.297:.271)
   let n=round||h>8?3:2
   for(let k=0;k<n;k++){
    let side=k===0?1:k===1?-1:0
    let dst=along(r0*(side?.88:.635),y+(r()-.138)*width*.526,side*(.336+r()*.394))
    if(side)poly.rod([mid,dst],[W*.412,.009],4)
    const sz=width*(.856+r()*.298)
    spray(dst,sz,sz*(.938+r()*.282),a+side*.864,1.04+r()*.86,.975+r()*.45)
    spray(dst,sz*1.1,sz*1.091,a+1.677+side*.593,.476+r()*.998,.856+r()*.503)
   }
   spray(end,width*1.159,width*1.086,a,.323+r()*.449,1.276+r()*.416)
   spray(end,width*.91,width,a+1.206,.973+r()*.9,1.168+r()*.38)
  }
  const g=new T.BufferGeometry()
  for(let [k,values,n] of [['position',pts,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(values,n))
  g.setIndex(I)
  c.mesh(g,crown,X,Y,Z)
  c.mesh(poly.finish(),bark,X,Y,Z)
  c.contact(X,Y,Z,max(1.51,h*.337),max(1.03,h*.306))
 }
 return tree
}
