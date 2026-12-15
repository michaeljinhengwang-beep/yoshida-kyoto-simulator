import * as T from 'three'
// Snap the shadow origin in the light plane (not in XZ metres). All world
// points then occupy the same shadow texels when moving past a still object.
const along=new T.Vector3(50,76,47).normalize()
const east=new T.Vector3(along.z,0,-along.x).normalize()
const north=new T.Vector3().crossVectors(along,east)
const zero=new T.Vector3()
export function followLight(sun,place){
 const c=sun.shadow.camera
 const unit=(c.right-c.left)/sun.shadow.mapSize.width
 let P=place||zero
 const snapped=a=>Math.round(P.dot(a)/unit)*unit
 // Sun-relative depth need not vary on every footstep.
 const origin=sun.target.position
 origin.copy(east).multiplyScalar(snapped(east)).addScaledVector(north,snapped(north)).addScaledVector(along,Math.round(P.dot(along)/8)*8)
 sun.position.copy(origin);sun.position.x+=50;sun.position.y+=76;sun.position.z+=47
}
// Pace to an integer fraction of the measured refresh rate where possible.
// Keep budget for the compositor. No history textures or blended prior frames.
export function pacer(){
 let previous=null,refresh=0,best=[],lastMode=0,deadline=0
 function reset(t){deadline=t;previous=t;lastMode=0}
 function ready(t,cap,dirty){
  const span=t-previous
  previous=t
  if(!refresh&&span>1&&span<24){
   best.push(span)
   if(best.length===53){
    best.sort((a,b)=>a-b)
    const hz=1000/best[12]
    let match=[50,60,72,75,80,90,100,120,138,144,160,165,170,175,180,200,240,250,270,280,300,330,360,390,400,480,500,540].sort((a,b)=>Math.abs(a-hz)-Math.abs(b-hz))[0]
    refresh=Math.abs(match-hz)<9?match:Math.round(hz)
   }
  }
  // When Auto is selected, prefer a stable divisor up to 100 Hz. On a
  // slower display the browser will simply schedule at the panel rate.
  const hz=cap||(!refresh?60:refresh/Math.max(1,Math.ceil(refresh/100.5)))
  const wait=1000/hz
  if(hz!==lastMode||dirty||t-deadline>=wait||deadline-t>wait+.4){deadline=t;lastMode=hz}
  if(t+.53<deadline)return false
  deadline+=wait
  return true
 }
 return {reset,ready,display:()=>refresh,rate:()=>lastMode}
}
