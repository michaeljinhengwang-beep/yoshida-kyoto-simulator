import * as T from 'three'
import data from './campusPropData.js'
import {unpackFigure} from './figureMesh.js'
import {shadowMaterial} from './space.js'

const shared={side:T.DoubleSide,vertexColors:true}
const materials=[
 new T.MeshStandardMaterial({...shared,roughness:.788}),
 new T.MeshStandardMaterial({...shared,roughness:.341,metalness:.52}),
 new T.MeshBasicMaterial({...shared,toneMapped:false})
]
const shapes={},slab=new T.BoxGeometry(),page=new T.PlaneGeometry(),paint=new Map()
export async function stockProps(){
 const {parts}=await unpackFigure(data)
 parts.forEach(({name,g},i)=>{
  g.name='吉田 / '+name
  g.computeBoundingBox()
  shapes[name]={g,m:materials[data.style[i]]}
 })
}
export function add(parent,o,x=0,y=0,z=0,angle=0){
 o.position.set(x,y,z)
 if(angle)o.rotation.y=angle
 parent.add(o)
 return o
}
export const group=(...args)=>add(args[0],new T.Group(),...args.slice(1))
export function prop(parent,id,x=0,y=0,z=0,angle=0){
 const {g,m}=shapes[id]
 const o=new T.Mesh(g,m)
 o.name=id;o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true
 return add(parent,o,x,y,z,angle)
}
export function batch(parent,id,points,shadows=false){
 if(!points.length)return
 const {g,m}=shapes[id],o=new T.InstancedMesh(g,m,points.length)
 const basis=new T.Object3D()
 o.name=id+'.many';o.castShadow=shadows;o.receiveShadow=true
 points.forEach(([x,y,z,ry=0,k=1,h=k,d=k],i)=>{
  basis.position.set(x,y,z);basis.rotation.y=ry;basis.scale.set(k,h,d)
  basis.updateMatrix();o.setMatrixAt(i,basis.matrix)
 })
 parent.add(o)
 return o
}
export function box(parent,x,y,z,w,h,d,color,lit=true){
 const id=color+'-'+lit
 if(!paint.has(id))paint.set(id,lit?new T.MeshStandardMaterial({color,roughness:.81}):new T.MeshBasicMaterial({color,toneMapped:false}))
 const o=add(parent,new T.Mesh(slab,paint.get(id)),x,y,z)
 o.scale.set(w,h,d);o.receiveShadow=true
 return o
}
export function canvasInk(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function letter(g,text,x,y,size,color,maxWidth,weight=700,serif=false){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 g.font=weight+' '+size+'px '+(serif?'"Yu Mincho","Songti SC","STSong","SimSun",serif':'"Yu Gothic","Hiragino Kaku Gothic ProN","Microsoft YaHei","PingFang SC",sans-serif')
 g.fillText(text,x,y,maxWidth)
}
// There is deliberately no geometry or texture allocation per frame.
export function print(parent,texture,x,y,z,w,h,angle=0){
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.FrontSide})
 const o=add(parent,new T.Mesh(page,mat),x,y,z,angle)
 o.scale.set(w,h,1);o.userData.print=true
 return o
}
export function label(parent,title,detail,x,y,z,w,h,ink='#fce7b1',paper='#224249',angle=0){
 const rw=w/h,W=rw>3?1024:640,H=Math.round(W/rw)
 const tex=canvasInk(W,H,(g,w,h)=>{
  g.fillStyle=paper;g.fillRect(0,0,w,h)
  const d=h*.049
  g.lineWidth=Math.max(1.5,h*.012);g.strokeStyle=ink;g.strokeRect(d,d,w-2*d,h-2*d)
  letter(g,title,w/2,h*(detail?.389:.51),h*(detail?.361:.6),ink,w-h*.43,900,true)
  if(detail)letter(g,detail,w/2,h*.754,h*.148,ink,w-h*.32,600)
 })
 return print(parent,tex,x,y,z,w,h,angle)
}
let shadow
export function pad(parent,x,y,z,w,d){
 const o=add(parent,new T.Mesh(page,shadow??=shadowMaterial()),x,y,z)
 o.rotation.x=-Math.PI*.5;o.scale.set(w,d,1)
 return o
}
let glow
export function lamp(parent,x,y,z,w=1.62){
 if(!glow){
  const halo=canvasInk(64,64,g=>{
   const c=g.createRadialGradient(32,32,0,32,32,32)
   c.addColorStop(0,'rgba(255,215,114,.68)');c.addColorStop(.21,'rgba(255,143,46,.32)')
   c.addColorStop(.6,'rgba(252,107,11,.063)');c.addColorStop(1,'rgba(242,75,0,0)')
   g.fillStyle=c;g.fillRect(0,0,64,64)
  })
  glow=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})
 }
 const o=add(parent,new T.Sprite(glow),x,y,z)
 o.scale.set(w,w,1)
 return o
}
export function barbell(parent,load){
 const g=group(parent)
 prop(g,'Barbell')
 for(const sign of [-1,1]){
  for(let j=0;j<load;j++)prop(g,load===1||j?'Plate10':'Plate20',sign*(.73+j*.075))
  prop(g,'Clamp',sign*(.73+load*.075))
 }
 return g
}
export function bike(parent){
 const frame=group(parent),a=prop(frame,'Wheel',0,.34,-.601),b=prop(frame,'Wheel',0,.34,.421)
 prop(frame,'Bike')
 const crank=prop(frame,'Crank',0,.39,-.121)
 return {frame,roll(distance,phase){
  a.rotation.x=b.rotation.x=-distance/.339
  crank.rotation.x=phase
 }}
}

// Pack only the static architectural blocks. Keep the two lighting
// families separate, and leave animated props and paper prints alone.
export function packBlocks(parent){
 const bins=[[],[]]
 parent.updateWorldMatrix(true,true)
 const inv=parent.matrixWorld.clone().invert(),mat=new T.Matrix4()
 parent.traverse(o=>{
  if(!o.isInstancedMesh&&o.geometry===slab)bins[+!!o.material.isMeshBasicMaterial].push(o)
 })
 for(const [k,meshes] of bins.entries()){
  if(!meshes.length)continue
  const g=new T.InstancedMesh(slab,k?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.842}),meshes.length)
  g.receiveShadow=true
  g.name='Architecture / '+meshes.length
  meshes.forEach((o,i)=>{
   g.setColorAt(i,o.material.color)
   g.setMatrixAt(i,mat.multiplyMatrices(inv,o.matrixWorld))
   o.removeFromParent()
  })
  parent.add(g)
 }
}
