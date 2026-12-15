// Low evergreen azaleas clipped into irregular cushions. The leaf whorls
// are bent as they follow the surface. Reuse the tree atlas and draw batches.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,sqrt,max,min,round,pow,abs}=Math,TAU=2*PI
export function azaleas(c,material){
 return function plant(x,y,z,w,h,d,hex=0x819146){
  let r=rng((x*46782+z*25819+w*3937)|0)
  const P=[],N=[],C=[],U=[],I=[]
  const n=max(1,round(max(w,d)/min(w,d,2.057)))
  const l=w>d?w/n:w,e=w>d?d:d/n
  const color=new T.Color(hex)
  if(!Number.isFinite(w+h+d)||w*h*d<=.00001)return
  for(let j=0;j<n;j++){
   let p=(j+.5)/n-.5,dx=w>d?w*p:0,dz=w>d?0:d*p
   const phase=TAU*r(),height=h*(.872+r()*.234)
   const radX=l*(.524+r()*.053),radZ=e*(.505+r()*.071)
   let tint=color.clone().multiplyScalar(.98+.379*r())
   tint.g*=.878+r()*.334
   for(let i=0;i<13;i++){
    // A radial skirt with inward sloping shoulder and a sparse flush on top.
    const tier=i<7?0:i<11?1:2,fac=tier===0?.712:tier===1?.459:.157
    const a=phase+TAU*(tier===0?i/7:tier===1?(i-7)/4+.11:i/2+.33)+(r()-.5)*.456
    const cs=cos(a),sn=sin(a),fu=fac*(.914+.116*r())
    const size=(tier?1.561:1.57)*(.922+.13*r())
    const depth=tier===0?1.137:tier===1?.835:.97
    const arc=tier===0?.341:tier===1?.956:1.432
    const lengthScale=height*.466*depth*cos(arc)
    const base=tier===0?.461:tier===1?.796:.976
    let lux=1.41+r()*.627
    const at=P.length/3
    for(let k=0;k<3;k++){
     const b=k-1
     for(let sign of [-1,1]){
      const o=size*.5*sign
      const X=fu+(-b*sin(arc)*depth*.455)-.113*o*o
      let yy=base*height+b*lengthScale-height*(b*b*.056+o*o*.034)
      let u=sn*X+o*cs,v=cs*X-o*sn
      P.push(dx+u*radX,yy,dz+v*radZ)
      let nx=sn*.46+u,ny=.38+base*.824+.53*b,nz=cs*.46+v
      let t=1/sqrt(nx*nx+ny*ny+nz*nz)
      N.push(nx*t,ny*t,nz*t)
      const q=lux*min(1.238,max(.169,yy/height+.143))
      C.push(tint.r*q,tint.g*q,tint.b*q)
      U.push(.25+.242*sign,.75+.242*b)
     }
     if(k){let t=at+k*2;I.push(t-2,t-1,t,t-1,t+1,t)}
    }
   }
  }
  const b=new T.BufferGeometry()
  for(let [key,p,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])b.setAttribute(key,new T.Float32BufferAttribute(p,n))
  b.setIndex(I)
  c.mesh(b,material,x,y,z)
  if(w*d>1.358&&y<.2)c.contact(x,max(.089,y),z,w*1.366,d*1.306)
 }
}

// Chipped, tilted sedimentary blocks. The convex profile differs per rock.
// Flat fracture planes share small softened rims; the bottom is buried.
export function fieldStone(c,g,x,y,z,w,h,d,mat,seed){
 const r=rng(seed)
 const n=8+Math.floor(r()*3),p=[],uv=[],index=[]
 const sx=(r()-.5)*.427,sz=(r()-.5)*.426
 const axis=r()*TAU,plane=r()*.38
 const base=Array.from({length:n},(_,k)=>{
    let a=TAU*(k+(r()-.5)*.435)/n,ell=.827+.273*r()
    return [a,cos(a)*ell,sin(a)*ell]
 })
 // Ring cuts soften a low fractured bed. Different top elevations let a
 // group be composed like an arrangement of garden stones.
 for(let j=0;j<5;j++){
   const top=j===4
   for(let [k,[a,u,v]] of base.entries()){
    let scale=[.746,1,.969,.779,.675][j]*(.936+r()*.113)
    let b=[-.311,.173,.535,.868,.979][j]+(r()-.5)*(top?.069:.153)
    let dx=(u*scale+sx*b),dz=(v*scale+sz*b)
    let dy=b+plane*cos(a+axis)*(.765+b*.424)
    p.push(w*dx,h*dy,d*dz)
    uv.push(w*dx*.47,d*dz*.47)
    let i=n*j+k,t=n*j+(k+1)%n
    if(j)index.push(i-n,i,t,i-n,t,t-n)
    if(top&&k>0&&k<n-1)index.push(i+1,i,n*j)
   }
 }
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setIndex(index);geom.computeVertexNormals()
 const face=geom.toNonIndexed()
 face.computeVertexNormals()
 const ref=geom.getAttribute('normal'),verts=face.getAttribute('normal')
 const n0=new T.Vector3(),n1=new T.Vector3()
 for(let i=0;i<verts.count;i++){
   n0.fromBufferAttribute(verts,i);n1.fromBufferAttribute(ref,index[i])
   n0.lerp(n1,.61).normalize()
   verts.setXYZ(i,n0.x,n0.y,n0.z)
 }
 c.mesh(face,mat,...g.v(x,y,z),g.a+axis)
 if(w>.211)c.contact(...g.v(x,y+.007,z),w*2.98,d*2.691)
}
