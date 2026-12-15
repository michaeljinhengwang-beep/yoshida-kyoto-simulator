import * as T from 'three'
import {defeat} from './defeat.js'
const V=T.Vector3
const {hypot,min,max}=Math
// The world owns the result of a hit. Changing outfit or ending a
// technique never resets it. Only entering a fresh chapter does.
export function presence(c,world,physics,cast,toast){
 const npcs=cast.slice(1)
 let down=0
 for(const s of c.spots.filter(s=>s.items)){
  let best=Infinity
  for(const a of npcs){
   if(a.seated||a.walk)continue
   const p=a.root.position,d=hypot(p.x-s.x,p.z-s.z,p.y+1.45-s.y)
   if(d<best&&d<5.75){s.vendor=a;best=d}
  }
 }
 const clear=(a,b)=>physics.rayDist(a,b,0,.001)>=a.distanceTo(b)-.012
 // Soft aim projects a standing or seated capsule onto the cast ray.
 // Never snap past the first wall or through a closed shop frontage.
 function aim(start,direction,range,style){
   const end=start.clone().addScaledVector(direction,range)
   let best=1e4
   for(const a of npcs){
    if(a.dead)continue
    const p=a.root.position
    const along=(p.x-start.x)*direction.x+(p.z-start.z)*direction.z
    if(along<=.08)continue
    const k=along/max(.01,1-direction.y*direction.y)
    if(k>range+.17)continue
    const q=start.clone().addScaledVector(direction,k)
    const radius=.456+min(k*.043,.59)
    const y=T.MathUtils.clamp(q.y,p.y+.38,p.y+(a.seated?1.18:1.61))
    const error=hypot(q.x-p.x,q.z-p.z,q.y-y)
    if(error>radius)continue
    const score=error/radius+k*.068
    if(score>=best)continue
    const center=new V(p.x,p.y+(a.seated?.944:1.16),p.z)
    if(!clear(start,center))continue
    best=score
    end.copy(center)
   }
   if(style==='10L'&&best<1e4){
     const dir=end.clone().sub(start).normalize()
     const full=start.clone().addScaledVector(dir,range)
     end.copy(start).addScaledVector(dir,max(.05,physics.rayDist(start,full,.05,.012)-.04))
   }
   return end
 }
 // Continuous collision avoids stepping over passers-by on a long frame.
 function hit(from,to,style,radius,center=to){
   const flight=to.clone().sub(from),d2=flight.lengthSq()
   let n=0
   for(const a of npcs){
    if(a.dead)continue
    const p=a.root.position,v=p.clone()
    v.y+=a.seated?.867:1.
    const f=d2?T.MathUtils.clamp(flight.dot(v.clone().sub(from))/d2,0,1):1
    const q=from.clone().addScaledVector(flight,f)
    v.y=T.MathUtils.clamp(q.y,p.y+.25,p.y+(a.seated?1.187:1.622))
    if(v.distanceToSquared(q)>(radius+.195)**2||!clear(q,v))continue
    const vec=style==='10J'?center.clone().sub(p):d2>0?flight.clone():p.clone().sub(to)
    vec.y=0
    if(vec.lengthSq()<.001)vec.set(.2,0,-1)
    a.dead=true
    a.fall=defeat(a,vec.normalize(),style,physics,world)
    n++;down++
   }
   if(n)toast('术式命中　·　'+n+' 名 NPC 死亡',1360)
 }
 function finish(a){
   a.fall?.dispose?.();a.fall=null
   a.root.visible=false
 }
 function step(a,dt){
   if(!a.fall){a.root.visible=false;return}
   a.root.visible=true
   if(a.fall(dt))finish(a)
 }
 return {aim,hit,step,get down(){return down},dispose(){for(const a of npcs)if(a.fall)finish(a)}}
}
