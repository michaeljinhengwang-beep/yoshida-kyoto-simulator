// Conservatively reject hidden batches on the CPU before submitting them
// to WebGL. Indoor walls, and the closed volumes of surveyed academic
// buildings, determine angular intervals around the actual camera. No GPU
// queries and no reliance on frames from a previous camera angle.
import * as T from 'three'
const {PI,sin,cos,atan2,abs,floor,ceil,min,max,sqrt,hypot}=Math
const N=512,TAU=PI*2,K=N/TAU,mask=N-1
const dirsX=new Float64Array(N),dirsZ=new Float64Array(N)
for(let j=0;j<N;j++){dirsX[j]=sin(j/K);dirsZ[j]=cos(j/K)}
function horizon(barriers){
 const X=new T.Vector3(Infinity,1,1)
 const heads=new Int32Array(N)
 let next=new Int32Array(N*16),values=new Float32Array(next.length*3),length=0
 function insert(j,d,low,high){
  // Where two walls overlap in projection, keep the union of tests. A
  // nearer low wall cannot replace a taller building set farther back.
  const l=low/d,h=high/d
  for(let k=heads[j];k>=0;k=next[k]){
   const i=3*k
   if(values[i]<=d&&values[i+1]<=l&&values[i+2]>=h)return
   if(values[i]>=d&&values[i+1]>=l&&values[i+2]<=h){
    values[i]=d;values[i+1]=l;values[i+2]=h
    return
   }
  }
  if(length===next.length){
   let q=new Int32Array(next.length*2);q.set(next);next=q
   let t=new Float32Array(values.length*2);t.set(values);values=t
  }
  next[length]=heads[j];heads[j]=length
  let n=length++*3;values[n]=d;values[n+1]=l;values[n+2]=h
 }
 function paint(p){
  if(X.equals(p))return
  heads.fill(-1);length=0;X.copy(p)
  for(const b of barriers){
   let low=b.low-p.y,high=b.high-p.y
   if(low>=0||high<=0)continue
   const x=b.x-p.x,z=b.z-p.z,u=b.u-p.x,v=b.v-p.z
   const dx=u-x,dz=v-z
   const area=x*dz-z*dx
   // A segment with no full angular bin, or inside the near plane,
   // cannot serve as an occluder.
   if(abs(area)<.27*hypot(dx,dz))continue
   let a=atan2(x,z)*K,t=atan2(u,v)*K
   if(t>a+N/2)t-=N
   if(t<a-N/2)t+=N
   let lo=ceil(min(a,t)),hi=floor(max(a,t))
   if(lo>=hi)continue
   let r=lo&mask,d=area/(dirsX[r]*dz-dirsZ[r]*dx)
   for(let k=lo;k<hi;k++){
    let j=(k+1)&mask,b=area/(dirsX[j]*dz-dirsZ[j]*dx)
    if(d>0&&b>0)insert(k&mask,max(b,d)+.081,low,high)
    d=b
   }
  }
 }
 function blocked(j,d,low,high){
  for(let k=heads[j&mask];k>=0;k=next[k]){
   let i=3*k
   if(values[i]<d&&values[i+1]<low&&values[i+2]>high)return true
  }
  return false
 }
 function hides(box){
  if(length===0)return false
  const a=box.min,b=box.max,x=a.x-X.x,z=a.z-X.z,u=b.x-X.x,v=b.z-X.z
  const dx=max(0,x,-u),dz=max(0,z,-v),near=sqrt(dx*dx+dz*dz)-.122
  if(near<3.45)return false
  const low=min(0,a.y-X.y-.046)/near,high=max(0,b.y-X.y+.046)/near
  let mid=floor(atan2(x+u,z+v)*K)
  if(!blocked(mid,near,low,high))return false
  // Tangents of a convex world box lie on one of the four vertical
  // edges. Unwrap around the direction of its centre before testing.
  const t0=(floor(atan2(x,z)*K)-mid+N/2&mask)
  const t1=(floor(atan2(x,v)*K)-mid+N/2&mask)
  const t2=(floor(atan2(u,z)*K)-mid+N/2&mask)
  const t3=(floor(atan2(u,v)*K)-mid+N/2&mask)
  const first=mid+min(t0,t1,t2,t3)-N/2,last=mid+max(t0,t1,t2,t3)-N/2
  for(let j=first;j<=last;j++)if(!blocked(j,near,low,high))return false
  return true
 }
 return {paint,hides,count:()=>length}
}
// A closed exhibition hall, except for its southern entrance. Clip
// *distant* batches by that opening, leaving all local furnishings and
// shadow casters alone. The clip ceases as soon as the camera crosses it.
function hallView(){
 const ca=cos(.058),sa=sin(.058),coat=new T.Box3(),toLocal=new T.Matrix4().makeRotationY(-.058)
 toLocal.multiply(new T.Matrix4().makeTranslation(2.65,0,57.13))
 const v=new T.Vector3(),center=new T.Vector3(-2.65,2.5,-76),space=new T.Frustum(),view=new T.Matrix4(),portal=new T.Box3(new T.Vector3(-2.75,.5,-6.012),new T.Vector3(2.75,5.2,-5.36)).applyMatrix4(toLocal.clone().invert())
 let inside=false,dL=0,dR=0,t=0,d=-1
 return {
  locate(camera){
   v.copy(camera.position).applyMatrix4(toLocal)
   inside=v.y>.789&&v.y<5.004&&v.z< -6.806&&v.z> -35.088&&abs(v.x)<9.637
   if(!inside)return
   dL=-2.684-v.x;dR=2.684-v.x;t=-5.697-v.z
   // Frustum intersection with this short portal.
   view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   d=space.setFromProjectionMatrix(view).intersectsBox(portal)
  },
  reject(box){
   if(!inside||box.distanceToPoint(center)<34)return false
   if(!d)return true
   coat.copy(box).applyMatrix4(toLocal)
   if(coat.max.z< -5.72)return true
   let y=max(0,coat.min.z-v.z),w=coat.max.z-v.z
   let l=v.x+min(dL*w,dL*y)/t,r=v.x+max(dR*w,dR*y)/t
   return coat.max.x<l||coat.min.x>r
  }
 }
}
function collect(c){
 let list=[]
 c.group.updateMatrixWorld(true)
 c.group.traverse(o=>{
  if(o.parent!==c.group||!o.isMesh||!o.geometry||o.isSkinnedMesh||!o.visible)return
  if(o.userData.moving)return
  const g=o.isInstancedMesh?o:o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  if(!g.boundingBox||g.boundingBox.isEmpty())return
  const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld)
  box.expandByScalar(o.isInstancedMesh?o.userData.breeze?6:1.15:.27)
  list.push({o,box,cast:o.castShadow,own:o.visible,span:o.geometry.userData.span,count:o.userData.groundcover?o.count:0})
 })
 return list
}
export function visibility(c,sceneId){
 const groups=collect(c),h=horizon(c.barriers),hall=hallView(),m=new T.Matrix4(),cameraArea=new T.Frustum()
 const metrics={total:groups.length,hidden:0,out:0,cover:0,wall:0,quality:0}
 function release(){
  for(const g of groups){
   g.o.visible=g.own;g.o.castShadow=g.cast
   if(g.o.userData.high)g.o.geometry=g.o.userData.high
   if(g.o.userData.bicycle)g.o.geometry=g.o.userData.bicycle.model
  }
 }
 function select(camera,sun,level=0,cull=true){
  camera.updateMatrixWorld(true)
  const p=camera.position
  m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  cameraArea.setFromProjectionMatrix(m)
  if(sun.visible){
   sun.updateMatrixWorld();sun.target.updateMatrixWorld()
   sun.shadow.updateMatrices(sun)
  }
  const light=sun.shadow.getFrustum()
  h.paint(p)
  if(!sceneId)hall.locate(camera)
  let cover=0,hidden=0,out=0
  for(let g of groups){
   const {o,box}=g
   // Other locations also have authored distance-based groups updated in
   // c.anim. Preserve their decisions for the current camera.
   g.own=o.visible
   if(!g.own)continue
   if(o.userData.high)o.geometry=level>0?o.userData.coarse:o.userData.high
   const casting=g.cast&&sun.visible&&light.intersectsBox(box)
   o.castShadow=cull?casting:g.cast
   if(cull&&!casting&&!cameraArea.intersectsBox(box)){o.visible=false;out++;continue}
   // Ground-storey proxy volumes are incomplete above the eaves.
   // Keep frustum culling while flying over the low library wings.
   if(cull&&!casting&&(!sceneId&&hall.reject(box)||(sceneId||p.y<11.8)&&h.hides(box))){o.visible=false;cover++;continue}
   if(o.userData.bicycle){
     const {model,lite}=o.userData.bicycle,d=box.distanceToPoint(p)
     o.geometry=d>(level===0?42:level===1?29:15)?lite:model
     if(d>(level===0?188:level===1?112:67)){o.visible=false;hidden++;continue}
   }
   if(level>0){
    const d=box.distanceToPoint(p)
    if(g.span&&d>(level===1?68:34)){
      const count=g.span[d>(level===1?113:71)?0:1]
      if(count<3){o.visible=false;hidden++;continue}
      o.geometry.setDrawRange(0,count)
    }
    if(g.count){
      const k=o.userData.groundcover
      if(k===1&&d>(level===1?30:21)){o.visible=false;hidden++;continue}
      if(k!==3)o.count=ceil(g.count*(level===1?.72:k===1?.267:.463))
    }
    if(o.userData.fine&&d>(level===1?51:35)){o.visible=false;hidden++}
   }
  }
  metrics.hidden=hidden;metrics.out=out;metrics.cover=cover;metrics.wall=h.count();metrics.quality=level
 }
 // Only restore visibility. Cast-shadow state will be assigned from the
 // uncropped flag next draw, and probes run before the first selection.
 function restore(){
  for(let g of groups){
   g.o.visible=g.own
   if(g.span)g.o.geometry.drawRange.count=Infinity
   if(g.count)g.o.count=g.count
  }
 }
 return {release,select,restore,metrics}
}
