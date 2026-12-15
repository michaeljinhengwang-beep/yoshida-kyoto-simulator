import * as T from 'three'
import atlas from './inari-trees.json'
import {rng} from './space.js'
let mat
export function grove(c,dem){
 if(typeof window==='undefined')return
 if(!mat){
  const t=new T.TextureLoader().load(atlas.map);t.colorSpace=T.SRGBColorSpace
  mat=new T.MeshBasicMaterial({map:t,side:T.DoubleSide,alphaTest:.47,vertexColors:true})
  mat.userData.noShadow=true
 }
 const r=rng(861),g=new T.BufferGeometry(),p=[],u=[],col=[],idx=[]
 function tree(x,z,h){
  const y=dem(x,z)-1.8,v=Math.floor(r()*8),a=r()*Math.PI
  const s=(v%4)/4,t=Math.floor(v/4)/2,w=h*(.62+.38*r())
  const color=new T.Color([0xabc598,0xc19c8b,0xd0c9a5,0x9dbfa6,0xcca799,0xaac7b4][Math.floor(6*r())])
  for(let j=0;j<2;j++){
   let angle=a+j*Math.PI*.5,dx=w*.5*Math.cos(angle),dz=w*.5*Math.sin(angle),i=p.length/3
   p.push(x-dx,y,z-dz,x-dx,y+h,z-dz,x+dx,y+h,z+dz,x+dx,y,z+dz)
   u.push(s,t,s,t+.5,s+.25,t+.5,s+.25,t)
   for(let f of [.56,1,1,.56])col.push(f*color.r,f*color.g,f*color.b)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
 }
 for(let a=-285;a<=300;a+=6.2)for(let b=-250;b<310;b+=6.3){
  let x=a+r()*5,z=b+r()*5
  if(x<-205&&z<90||x>=-207&&x<=69&&z>=-95&&z<=140)continue
  tree(x,z,10+9*r())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
 c.group.add(new T.Mesh(g,mat))
}
