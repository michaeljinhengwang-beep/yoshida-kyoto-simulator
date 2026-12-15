// A trained flowering cherry in the small court. Every fruiting spur
// branches off a woody shoot. Flower heads use a single cut-out texture,
// tinted per cluster, with a curved section that reads from below as well.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,min,max,sqrt,floor}=Math,TAU=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let rosettes
function bloomTexture(){
 if(typeof window==='undefined')return null
 const el=document.createElement('canvas')
 el.width=el.height=512
 const q=el.getContext('2d'),r=rng(5743)
 const petal=(x,y,a,h)=>{
   q.save()
   q.translate(x,y);q.rotate(a)
   q.fillStyle=r()<.42?'#ffefec':'#f7dbeb'
   q.beginPath();q.moveTo(0,0)
   q.bezierCurveTo(-.644*h,-.221*h,-.53*h,-1.312*h,0,-.924*h)
   q.bezierCurveTo(.454*h,-1.376*h,.651*h,-.387*h,0,0)
   q.fill()
   q.restore()
 }
 const flower=(x,y,h)=>{
  let phase=TAU*r()
  for(let j=0;j<5;j++)petal(x,y,j*TAU/5+phase,h*(.86+.276*r()))
  q.beginPath();q.arc(x,y,.317*h,0,TAU);q.fillStyle='#df83a2';q.fill()
  for(let j=0;j<6;j++){
   let a=.127+j*PI/3
   q.beginPath();q.arc(x+cos(a)*h*.241,y+sin(a)*h*.241,.069*h,0,TAU);q.fillStyle='#fbeeae';q.fill()
  }
 }
 const flowers=[]
 for(let j=0;j<16;j++){
  let a=j*2.4+r()*.422,rr=sqrt((j+.5)/16)*177
  let x=256+rr*cos(a),y=255+rr*sin(a)
  q.beginPath();q.moveTo(249,297);q.quadraticCurveTo(x+19,273,x,y)
  q.strokeStyle='#905548';q.lineWidth=3;q.stroke()
  for(let k=0;k<6;k++){
   let a1=k*TAU/6+r()*.65,l=9+32*r()
   flowers.push([x+cos(a1)*l,y+sin(a1)*l,17+r()*14])
  }
 }
 for(let p of flowers)flower(...p)
 const tex=new T.CanvasTexture(el)
 tex.anisotropy=2;tex.colorSpace=T.SRGBColorSpace
 return tex
}
export function sakura(c,t,f,h,seed){
 const r=rng(seed),s=h/6
 const wood=c.mat('bark',0x3e332c),twig=0x604438
 const coords=[],normals=[],uv=[],cols=[],I=[]
 rosettes??=bloomTexture()
 const blooms=new T.MeshLambertMaterial({map:rosettes,vertexColors:true,alphaTest:.25,emissive:0x2b0d18,side:T.DoubleSide})
 blooms.shadowSide=T.DoubleSide;t.owned.push(blooms)
 const wind={value:0}
 c.tick(time=>wind.value=time)
 blooms.onBeforeCompile=shader=>{
   shader.uniforms.bloomTime=wind
   shader.vertexShader='uniform float bloomTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     transformed.x+=position.y*.0068*sin(bloomTime*1.713+position.x*.841+position.z*.7);
     transformed.y+=.013*sin(bloomTime*1.714+position.x*1.438);
   `)
 }
 blooms.customProgramCacheKey=()=>'yoshida.bloom.1'
 function pos(p){return [p.x*s,p.y*s+.116,p.z*s]}
 function branch(a,b,w){
  f.beam(pos(a),pos(b),s*w,w>.028?wood:twig,w>.069?9:5)
 }
 const root=V(0,-.14,0),p=V(-.132,1.481,.049),q=V(.073,2.476,.021),u=V(-.158,3.476,.154)
 branch(root,p,.12);branch(p,q,.093);branch(q,u,.081)
 function spray(point,sz,ang,up,hue){
   const side=V(cos(ang),0,-sin(ang)),tip=V(sin(ang)*cos(up),sin(up),cos(ang)*cos(up))
   const k=coords.length/3
   const col=new T.Color(hue).multiplyScalar(.89+r()*.61)
   let nx=sin(ang),nz=cos(ang)
   for(let j=-1;j<2;j++){
    for(let i of [-1,1]){
     let v=point.clone().addScaledVector(side,i*sz*.532).addScaledVector(tip,j*sz*.512)
     v.y-=sz*(.118*j*j+.029*i)
     const normal=V(nx+.54*side.x*i,.711+.659*j,nz+.54*side.z*i).normalize()
     coords.push(...pos(v));uv.push(i*.5+.5,j*.5+.5)
     normals.push(normal.x,normal.y,normal.z)
     const light=(1+j*.231)*(.833+.157*i)
     cols.push(col.r*light,col.g*light,col.b*light)
    }
    if(j>-1)I.push(k+j*2,k+j*2+1,k+j*2+2,k+j*2+1,k+j*2+3,k+j*2+2)
   }
 }
 // Blossom-bearing shoots get progressively shorter towards the crown.
 for(let i=0;i<15;i++){
  const base=i<4?p:i<9?q:u,a=2.4*i+r()*.437
  let len=2.788*(1-i*.047)*(.907+r()*.292),high=2.441+i*.256+r()*.34
  let mid=V(len*.377*sin(a),base.y+(.422+r()*.323)*(high-base.y),len*.377*cos(a))
  let m=V(len*.692*sin(a+.191),high-.313,len*.692*cos(a+.191))
  let end=V(len*sin(a),high,len*cos(a))
  branch(base,mid,.059);branch(mid,m,.041);branch(m,end,.018)
  for(let j=0;j<6;j++){
   let sign=j%2?1:-1,anchor=j===0?mid:j<4?m:end
   let az=a+sign*(.138+r()*1.294),reach=.333+r()*.616
   let bud=anchor.clone().add(V(reach*sin(az),.233+r()*.731,reach*cos(az)))
   branch(anchor,bud,.013)
   for(let v=0;v<4;v++){
    let f=v/4+.229,p=anchor.clone().lerp(bud,f)
    const side=az+v*2.39
    p.x+=.069*sin(side);p.z+=.069*cos(side)
    let base=.228+.342*r()
    spray(p,base,side,.436+r()*1.179,[0xffd1df,0xe574ad,0xe88ab9,0xfcb8d0,0xf593ce][floor(r()*5)])
    if(v===2||v===3)spray(p,.386+r()*.235,side+1.536,1.182,0xfab6d2)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(let [key,values,n] of [['position',coords,3],['uv',uv,2],['normal',normals,3],['color',cols,3]])g.setAttribute(key,new T.Float32BufferAttribute(values,n))
 g.setIndex(I);c.mesh(g,blooms,...f.v(0,0,0),f.a)
 f.bl(0,0,.314*s,.314*s)
 c.contact(...f.v(0,.09,0),1.792,1.672)
}
