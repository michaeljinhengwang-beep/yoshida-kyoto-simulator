// Static meshes in world coordinates, capsule narrow phase. Torii are batched instances with separate collision proxies.
import * as T from 'three'
import {MeshBVH,CENTER} from 'three-mesh-bvh'
const V=T.Vector3, {sin,cos,floor,min,max,hypot}=Math
const aabb=new T.Box3(),line=new T.Line3(),ray=new T.Ray(),point=new V(),normal=new V(),center=new V(),a=new V(),b=new V()
export function collisions(c){
 const chunks=[],cells=new Map(),large=[]
 const cellSize=26,key=(x,z)=>x*8192+z
 function add(g){
  if(!g.boundingBox)g.computeBoundingBox()
  const box=g.boundingBox
  if(box.isEmpty())return
  const q={box,g,bvh:null};chunks.push(q)
  const [x,z,X,Z]=[box.min.x-8,box.min.z-8,box.max.x+8,box.max.z+8].map(v=>floor(v/cellSize))
  if((X-x+1)*(Z-z+1)>72){large.push(q);return}
  for(let i=x;i<=X;i++)for(let j=z;j<=Z;j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)}
 }
 c.group.updateMatrixWorld(true)
 const identity=new T.Matrix4()
 c.group.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.geometry||o.material.transparent||o.material.userData?.noShadow||o.material.alphaTest>0||o.material.isMeshBasicMaterial)return
  if(o.geometry.attributes.position.count<3)return
  if(!o.matrixWorld.equals(identity)&&o.geometry.attributes.position.count<90)return
  add(o.matrixWorld.equals(identity)?o.geometry:o.geometry.clone().applyMatrix4(o.matrixWorld))
 })
 const parts=new Map(),unit=new T.BoxGeometry()
 for(let [x,y,z,r,w,h,d] of c.portals){
  const k=key(floor(x/28),floor(z/28))
  if(!parts.has(k))parts.set(k,[])
  const coords=parts.get(k),p=unit.attributes.position,I=unit.index.array
  function addBox(u,v,sx,sy,sz){
   for(let i of I){
    let X=u+p.getX(i)*sx,Z=p.getZ(i)*sz
    coords.push(x+cos(r)*X+sin(r)*Z,y+v+p.getY(i)*sy,z-sin(r)*X+cos(r)*Z)
   }
  }
  addBox(0,h*3.081,3.58*w,.825*h,.31*d)
  for(let side of [-1,1])addBox(side*1.05*w,1.45*h,.347*w,3.46*h,.336*d)
 }
 unit.dispose()
 for(const [x,y,z,r,w,h,d] of c.proxies||[]){
  const k=key(floor(x/28),floor(z/28))
  if(!parts.has(k))parts.set(k,[])
  const coords=parts.get(k),p=unit.attributes.position
  for(let i of unit.index.array){
   let X=p.getX(i)*w,Z=p.getZ(i)*d
   coords.push(x+cos(r)*X+sin(r)*Z,y+p.getY(i)*h,z-sin(r)*X+cos(r)*Z)
  }
 }
 for(const v of parts.values())add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)))
 let saved=NaN,list=[]
 function select(x,z){
  const id=key(floor(x/cellSize),floor(z/cellSize))
  if(id!==saved){saved=id;list=large.concat(cells.get(id)||[])}
  return list
 }
 const bvh=q=>q.bvh??(q.bvh=new MeshBVH(q.g,{strategy:CENTER,maxLeafTris:12,indirect:true,verbose:false}))
 let R=.22
 const opts={
  intersectsBounds:box=>aabb.intersectsBox(box),
  intersectsTriangle:tri=>tri.closestPointToSegment(line,a,b)<R-.001
 }
 function hit(x,y,z,h=1.76,r=.23,floorStep=.298){
  R=r
  line.start.set(x,y+floorStep+r,z);line.end.set(x,y+h-r,z)
  aabb.makeEmpty().expandByPoint(line.start).expandByPoint(line.end).expandByScalar(R)
  for(const q of select(x,z)){
   if(!q.box.intersectsBox(aabb))continue
   if(bvh(q).shapecast(opts))return true
  }
  return false
 }
 function rayDist(src,dst,pad=.127,ignore=0){
  ray.origin.copy(src);ray.direction.subVectors(dst,src)
  const length=ray.direction.length()
  if(length<.001)return length
  ray.direction.multiplyScalar(1/length)
  let dist=length
  aabb.makeEmpty().expandByPoint(src).expandByPoint(dst)
  for(let q of length<7.8?select(src.x,src.z):chunks){
   if(!q.box.intersectsBox(aabb)||!ray.intersectsBox(q.box))continue
   const isect=bvh(q).raycastFirst(ray,T.DoubleSide,ignore,dist)
   if(isect)dist=max(0,isect.distance-pad)
  }
  return dist
 }
 // A ray down the boom misses a close sill, a railing or the lip of a stair
 // grazing the bottom edge of the viewport. Sweep only the last part of the
 // boom when its near plane may be in contact, after shortening and damping.
 function nearClear(pos,eye,r=.171){
  const l=pos.distanceTo(eye)
  if(l<.58)return l
  const touches=t=>{
   const x=eye.x+(pos.x-eye.x)*t,y=eye.y+(pos.y-eye.y)*t,z=eye.z+(pos.z-eye.z)*t
   return hit(x,y-r,z,2*r,r,0)
  }
  if(!touches(1))return l
  let hi=1,lo=1,step=r*1.15/l
  do {
    hi=lo;lo=Math.max(0,lo-step)
    if(lo*l<.559)return 0
  }while(touches(lo))
  for(let j=0;j<4;j++){
   const mid=(lo+hi)*.5
   if(touches(mid))hi=mid;else lo=mid
  }
  pos.lerpVectors(eye,pos,lo)
  return lo*l
 }
 function cameraEnd(pos,eye,wide=false){
  const l=pos.distanceTo(eye)
  if(l<.05)return true
  let d=rayDist(eye,pos,.186)
  if(d>.48){
   const ux=(pos.z-eye.z)*.093/l,uz=(eye.x-pos.x)*.093/l
   for(let i of [-1,1]){
    point.set(pos.x+ux*i,pos.y+.069,pos.z+uz*i)
    d=min(d,rayDist(eye,point,.154))
   }
  }
  pos.lerpVectors(eye,pos,min(1,d/l));return d<.61
 }
 function roof(x,z,y=0){
  center.set(x,y+90,z);point.set(x,y-1,z)
  return center.y-rayDist(center,point,0)
 }
 return {hit,rayDist,cameraEnd,nearClear,roof,count:()=>chunks.filter(q=>q.bvh).length}
}
