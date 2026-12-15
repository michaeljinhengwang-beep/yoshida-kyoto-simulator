// Kiln-fired ceramic facing, formed exterior panels, cut ashlar and
// dressed manganese brick. The seam position is shared by colour, tangent
// normal and roughness. This avoids the moiré of thin separate geometry.
import {dressed} from './cladding.js'
import * as T from 'three'
import {rng} from './space.js'
const {sin,cos,max,min,PI,sqrt,floor,abs,round}=Math,tau=PI*2
const cache=new Map()
const data={
 // width of a repeat, columns, courses, grout width, value contrast, bevel, bond
 mosaic: [1.6,16,32,.0055,.041,.316,0],
 cutgrain: [3.6,3,4,.0062,.053,.185,0],
 ashlar: [3.6,6,12,.0102,.084,.308,.5],
 precast:[5.4,3,6,.016,.033,.247,0],
 asuka: [3.2,14,45,.006,.128,.273,.5],
 stripe: [2.4,11,44,.005,.083,.197,0],
 salt:   [2.4,21,29,.007,.147,.248,0],
 kiln:   [2.4,12,40,.006,.096,.237,0],
 slip:   [1.8,8,24,.009,.117,.469,.5],
 standing:[4.8,10,1,.028,.052,.51,0]
}
const byte=x=>max(0,min(255,round(x)))
const v=s=>new T.Vector2(s,s)
function create(kind){
 const [size,cols,rows,width,varnish,bevel,bond]=data[kind]
 const steel=kind==='standing',cement=kind==='precast',stone=kind==='ashlar',small=kind==='mosaic'
 const N=steel?256:kind==='slip'||kind==='kiln'?768:512,R=kind==='kiln'?960:N
 const r=rng(56764+cols*rows),colors=new Uint8Array(N*R*4),norm=new Uint8Array(N*R*4)
 let tone=Array.from({length:cols*rows},()=>[(r()-.5)*varnish*1.69,(r()-.5)*varnish*.93,(r()-.5)*.54])
 let dir=new Float32Array(N).map((_,i)=>sin(.013*i+1.64)+sin(i*.083)*.72+sin(i*.323)*.25)
 const h=new Float32Array(N*R)
 const sx=N/size,sy=R/size,pixel=1/sx,unit=size/cols
 const groutT=steel?.74:cement?.587:stone?.697:small?.756:.632
 for(let j=0;j<R;j++){
  let t=j*rows/R,q=floor(t),y=(t-q)*size/rows
  let dY=steel?99:min(y,size/rows-y)
  let offset=q%2*bond
  for(let i=0;i<N;i++){
   let a=j*N+i,b=a*4
   const x=i*cols/N+offset,k=floor(x),u=(x-k)*unit,dx=min(u,unit-u)
   let [z,heat,coarse]=tone[q*cols+k%cols]
   const gb=r()-.5,dist=min(dx,dY)+gb*(stone?.0014:.0005)
   const qY=max(0,min(1,(dist-width*.5+pixel*.35)/(pixel*.978)))
   const qB=max(0,min(1,(dist-width*.26)/(width*.72+pixel*.55)))
   let seam=groutT+(1.-groutT)*qY
   let grain=(r()-.5)*(steel?.017:stone?.117:cement?.064:.076)
   let micro=(r()-.5)*(.018+varnish*.42)
   let pits=(stone||cement)&&r()<.028?.031+r()*.142:0
   let ripple=dir[i]*(small?.0019:.0044)+gb*.017
   let mottling=sin(47.12*(x-k)+.69*coarse)*.0066+cos(38.16*t+.126*dir[i])*.0041
   let rough=steel?.392:cement?.832:stone?.786:small?.581:.756
   let value=seam*(1+(z-pits)*qY+grain+micro+ripple+mottling)
   let rh=heat*qY
   colors[b]=byte(202*(value+rh));colors[b+1]=byte(202*value);colors[b+2]=byte(202*(value-rh*.9));colors[b+3]=255
   h[a]=(steel?1-qB:qB)*bevel+z*.21+micro*.247+grain*.315-pits*.49
   norm[b+3]=byte(255*min(1,rough+coarse*.16+grain+.148*(1.-qY)))
  }
 }
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){
  const b=(j*N+i)*4
  const a=(h[j*N+(i+N-1)%N]-h[j*N+(i+1)%N])*1.223
  const v=(h[((j+R-1)%R)*N+i]-h[((j+1)%R)*N+i])*1.223*sy/sx
  const k=127/sqrt(1+a*a+v*v)
  norm[b]=byte(128+a*k);norm[b+1]=byte(128+v*k);norm[b+2]=byte(128+k)
 }
 function tile(buffer,srgb){
  const tx=new T.DataTexture(buffer,N,R)
  tx.wrapS=tx.wrapT=T.RepeatWrapping
  tx.generateMipmaps=true;tx.minFilter=T.LinearMipMapLinearFilter;tx.magFilter=T.LinearFilter
  if(srgb)tx.colorSpace=T.SRGBColorSpace
  tx.anisotropy=8;tx.needsUpdate=true
  return tx
 }
 return {map:tile(colors,true),normal:tile(norm,false)}
}
export function finishes(key){return Object.hasOwn(data,key)}
export function facing(kind,hex=0xffffff){
 const loaded=dressed(kind,hex)
 if(loaded)return loaded
 const steel=kind==='standing'
 if(!cache.has(kind)&&typeof window!=='undefined')cache.set(kind,create(kind))
 const d=cache.get(kind)
 const m=new T.MeshStandardMaterial({color:hex,metalness:steel?.43:kind==='mosaic'?.052:.014,roughness:.86})
 m.userData.scale=data[kind][0]
 m.color.multiplyScalar(1.718)
 if(d){
  m.map=d.map;m.normalMap=d.normal
  m.normalScale=v(1.12)
 }
 m.name=kind
 return m
}
