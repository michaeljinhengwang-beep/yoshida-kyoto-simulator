const {min,max,hypot,sin,cos,atan2}=Math
function route(points){
 const path=[{x:points[0][0],z:points[0][1],s:0}]
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i],a=path[path.length-1],d=hypot(x-a.x,z-a.z)
  if(d>.00001)path.push({x,z,s:a.s+d})
 }
 const length=path.at(-1).s
 function at(s){
  if(s<=0)return path[0]
  if(s>=length)return path.at(-1)
  let i=1
  while(path[i].s<s)i++
  const a=path[i-1],b=path[i],t=(s-a.s)/(b.s-a.s)
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
 }
 return {length,at}
}
export function pathFrom(c,P){
 const d=p=>hypot(p[0]-P.x,p[1]-P.z)
 let [a,b]=c.roads.filter(r=>r.w===1.18).map(r=>r.p)
 if(!a||!b)return null
 b=b.slice().reverse()
 let path=null,index=0,closest=3.25
 if(d(a[0])<2.65)path=a
 else if(d(b[0])<6.2)path=b
 else for(let p of [a,b])p.forEach((q,i)=>{if(d(q)<closest){path=p;closest=d(q);index=i}})
 if(!path)return null
 return {...route([[P.x,P.z],...path.slice(index)]),s:0,out:path===a}
}
export function walkers(c,world,person,P){
 const runs=[
  [[-6.8,-11.2],[-6.8,-24.4],[-10,-32.2],[-10.4,-42.1],[-7.8,-49.1]],
  [[7.64,-14],[6.4,-35.5],[6.5,-46.5],[4.6,-49.2]],
  [[-14.7,-23.5],[-3,-23.1],[12,-22.6]],
  [[-27,-16],[-15,-14],[-9,-15]],[[9.7,-13.4],[11.5,-30.9],[12.3,-44.6]]
 ]
 let n=0
 for(const p of runs){
  const r=route(p)
  let ok=true
  for(let s=0;s<r.length;s+=.18){
   const {x,z}=r.at(s)
   if(c.solid(x,z,.34)||world.height(x,z)>.18){ok=false;break}
  }
  if(!ok)continue
  const a=person(3+n,0,0,0,0),base=r.length*(n*.347+.24),speed=1.03+n*.13
  let t=0
  a.walk=(_,dt)=>{
   t+=dt
   const u=(base+t*speed)%(2*r.length),d=u>r.length?-1:1,s=d>0?u:2*r.length-u
   const {x,z}=r.at(s),b=r.at(min(r.length,s+.23)),e=r.at(max(0,s-.23))
   if(P&&Math.abs(P.y-world.height(x,z))<1.6&&hypot(P.x-x,P.z-z)<.59){t-=dt;return 0}
   a.root.position.set(x,world.height(x,z),z)
   a.root.rotation.y=-atan2((b.x-e.x)*d,(e.z-b.z)*d)
   return speed
  }
  if(++n===3)break
 }
}
