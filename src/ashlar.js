// Small real chamfers preserve long silhouettes at the historic gate.
// Primary faces carry the distance to each arris, so abrasion is still
// visible up close. Adjacent courses never share a coplanar face.
import * as T from 'three'
const {min,abs,round}=Math
export function stones(c){
 const cache=new Map()
 function chamfer(w,h,d,k){
  const key=[w,h,d,k].join('/')
  if(cache.has(key))return cache.get(key)
  let p=[],n=[],u=[],r=[],idx=[]
  let half=[w*.5,h*.5,d*.5],e=min(w*.145,h*.145,d*.145,k)
  for(let i=0;i<8;i++)for(let f=0;f<3;f++){
    let z=[i&1?1:-1,i&2?1:-1,i&4?1:-1],v=(f+1)%3,t=(f+2)%3
    for(let j=0;j<3;j++){
     p.push(z[j]*(half[j]-(j===f?0:e)))
     n.push(z[j]*(f===j?1:.0))
    }
    u.push(z[v]*half[v],z[t]*half[t])
    for(let s of [1,-1])for(let a of [v,t])r.push(round((z[a]===s?e*.16:half[a]*2-e*.16)*512))
  }
  function tri(a,b,d){
    let A=new T.Vector3().fromArray(p,a*3),B=new T.Vector3().fromArray(p,b*3),D=new T.Vector3().fromArray(p,d*3)
    if(B.sub(A).cross(D.sub(A)).dot(A)>0)idx.push(a,b,d)
    else idx.push(a,d,b)
  }
  function quad(a,b,x,d){tri(a,b,x);tri(a,x,d)}
  for(let i=0;i<8;i++){
   tri(i*3,i*3+1,i*3+2)
   for(let a=0;a<3;a++){
    const b=(a+1)%3,d=(a+2)%3
    let j=i^(1<<a)
    if(i<j)quad(i*3+b,i*3+d,j*3+d,j*3+b)
    if(i===(i&(1<<a)))quad(i*3+a,(i^(1<<b))*3+a,(i^7^(1<<a))*3+a,(i^(1<<d))*3+a)
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  g.setAttribute('cutEnds',new T.Uint16BufferAttribute(r,4))
  g.setIndex(idx)
  cache.set(key,g)
  return g
 }
 function block(f,x,y,z,w,h,d,m,bevel=.006){
  c.mesh(chamfer(w,h,d,bevel),m,...f.v(x,y,z),f.a)
 }
 function prism(f,rim,m,back,front,bevel=.002){
  const path=new T.Shape(rim.map(([x,y])=>new T.Vector2(x,y)))
  const body=new T.ExtrudeGeometry(path,{depth:front-back,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,bevelEnabled:bevel>.0001})
  c.mesh(body,m,...f.v(0,0,back),f.a)
  body.dispose()
 }
 return {block,prism}
}
