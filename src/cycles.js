// Japanese step-through campus bicycles. A pair of shared meshes for every
// stand in the district. Tube paint is instanced, not the tyres or spokes.
import * as T from 'three'
import {rng} from './space.js'
const {cos,sin,floor,PI,abs,max,min,hypot}=Math,Q=PI*.5,tau=PI*2,V=(...p)=>new T.Vector3(...p)
const silver=0xa2a7a8,dark=0x29282a,rubber=0x242528,spoke=0x8c9198,frameTint=0xfafaf9,amber=0xc85f21
function bikeMesh(far){
 let p=[],n=[],col=[],uv=[],I=[]
 const tint=new T.Color(),unit=V(0,1,0),axis=V(0,0,1)
 function rod(a,b,r,m,k=far?4:6,s=r,lum=1){
  let u=V(...a),v=V(...b),d=v.clone().sub(u)
  if(d.length()<.0001)return
  d.normalize()
  const t=V().crossVectors(d,abs(d.z)>.84?unit:axis).normalize(),h=V().crossVectors(d,t)
  let at=p.length/3
  tint.set(m).multiplyScalar(lum)
  for(let i=0;i<k;i++){
   let angle=i*tau/k,R=t.clone().multiplyScalar(cos(angle)).addScaledVector(h,sin(angle))
   for(let j=0;j<2;j++){
    const a=(j?v:u).clone().addScaledVector(R,j?s:r)
    p.push(a.x,a.y,a.z);n.push(R.x,R.y,R.z);uv.push(m===frameTint?1:0,0);col.push(tint.r,tint.g,tint.b)
   }
   const a=at+i*2,b=at+(i+1)%k*2
   I.push(a,b,b+1,a,b+1,a+1)
  }
  for(let i=1;i<k-1;i++){
   const j=at+i*2;I.push(at,j+2,j,at+1,j+1,j+3)
  }
 }
 const axle=.378
 for(let f of [-1,1]){
  const x=f*.534
  function ring(R,r,m,z,open=false){
   const a=p.length/3,N=far?12:open?17:23,J=far?4:open?4:6
   tint.set(m)
   for(let j=0;j<=N;j++){
    const w=open?.335+2.48*j/N:tau*j/N
    for(let i=0;i<J;i++){
     let t=i*tau/J,l=r*cos(t)
     p.push(x+(R+l)*cos(w),axle+(R+l)*sin(w),z+r*sin(t))
     n.push(cos(w)*cos(t),sin(w)*cos(t),sin(t))
     uv.push(m===frameTint?1:0,0);col.push(tint.r,tint.g,tint.b)
     if(j<N){
      let u=a+j*J+i,v=a+j*J+(i+1)%J
      I.push(u,u+J,v,u+J,v+J,v)
     }
    }
   }
  }
  ring(.302,.022,rubber,0)
  if(!far){
   ring(.276,.012,silver,0)
   ring(.344,.012,frameTint,0,true)
   for(let i=0;i<11;i++){
    let a=PI*i/11
    rod([x-.28*cos(a),axle-.28*sin(a),0],[x+.28*cos(a),axle+.28*sin(a),0],.0035,spoke,3)
   }
   rod([x,axle,-.087],[x,axle,.087],.028,silver,8)
   for(let s of [-1,1]){
     let z=s*.05
     rod([x,axle,z],f===1?[.337,.847,s*.026]:[-.16,.828,0],.014,frameTint)
     if(f===-1)rod([x,axle,z],[.022,.346,z],.013,frameTint)
   }
  }else {
   rod([x,axle,0],f===1?[.338,.868,0]:[-.16,.828,0],.024,frameTint)
   if(f<0)rod([x,axle,0],[.022,.345,0],.024,frameTint)
  }
 }
 // Dropped twin down tubes, kickstand, seatpost and stem.
 rod([.013,.346,0],[-.16,.835,0],.024,frameTint)
 rod([.022,.373,0],[.22,.523,0],.027,frameTint)
 rod([.22,.523,0],[.354,.846,0],.026,frameTint)
 rod([.354,.846,0],[.288,1.11,0],.018,silver)
 rod([.288,1.11,-.245],[.288,1.11,.245],.015,silver)
 rod([-.16,.835,0],[-.208,.946,0],.016,silver)
 rod([-.304,.939,0],[-.096,.929,0],.08,dark,far?5:9,.031)
 if(!far){
  rod([-.056,.569,0],[.236,.635,0],.014,frameTint)
  rod([.236,.635,0],[.356,.849,0],.014,frameTint)
  rod([.014,.346,-.081],[.014,.346,.083],.085,silver,13)
  for(let s of [-1,1]){
   rod([.285,1.111,.207*s],[.15,1.151,.24*s],.022,rubber)
   rod([-.534,.378,s*.044],[-.628,.741,.113*s],.009,silver)
   rod([-.205,.749,.047*s],[-.734,.749,.112*s],.012,silver)
   rod([-.665,.757,.108*s],[-.428,.749,.082*s],.01,silver)
   let y=.346-.121*s,x=.013+.064*s
   rod([.013,.346,s*.094],[x,y,s*.094],.015,silver)
   rod([x,y,s*.094],[x,y,s*.189],.029,dark)
   rod([x+.026,y,s*.103],[x+.026,y,s*.178],.008,amber)
   rod([-.531,.378,-.056],[-.61,.05,-.158],.013,silver)
  }
  for(let j of [-1,1])rod([-.534,axle+j*.036,.057],[.014,.346+j*.073,.057],.014,dark)
  rod([-.723,.713,.024],[-.723,.713,-.024],.032,0xce412b)
  rod([.41,.734,0],[.5,.734,0],.046,silver)
  for(let h of [0,1,2]){
   let y=.802+.1*h,x=.121+h*.016,z=.153+h*.014
   for(let s of [-1,1]){
    rod([.546-x,y,s*z],[.546+x,y,s*z],.008,dark,4)
    rod([.546+s*x,y,-z],[.546+s*x,y,z],.008,dark,4)
   }
  }
  for(let i=-2;i<=2;i++)for(let s of [-1,1]){
   rod([.546+.121*s,.802,.077*i],[.546+.153*s,1.002,.091*i],.0055,dark,4)
   if(abs(i)<2)rod([.546+.06*i,.802,.153*s],[.546+.076*i,1.002,.181*s],.0055,dark,4)
  }
 }
 const g=new T.BufferGeometry()
 for(let [name,list,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,k))
 g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox()
 return g
}
export function cityCycles(c,t){
 const {frame,occlude,kit,owned}=t,r=rng(491401),cell=new Map()
 const model=bikeMesh(false),lite=bikeMesh(true)
 const mat=new T.MeshStandardMaterial({metalness:.28,roughness:.395,vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
    vColor.xyz = color * mix(vec3(1.), instanceColor, uv.x);
  `)
 }
 mat.customProgramCacheKey=()=>'Kyoto/stepthrough/frame'
 owned.push(model,lite,mat)
 const paint=[0x576559,0xb8b5ae,0x24242c,0x9d3621,0xd6d0c3,0x414b54,0x751e1c,0x223d57,0x688b87,0x5c5147]
 function item(f){
  let [x,z]=f.p(0,0),id=floor((x+11)/53)*811+floor(z/53)
  let list=cell.get(id)
  if(!list)cell.set(id,list=[])
  let m=new T.Matrix4().compose(V(x,.016,z),new T.Quaternion().setFromEuler(new T.Euler((r()-.61)*.127,f.a,0,'YXZ')),V(.937+r()*.086,.954+r()*.074,1))
  list.push([m,paint[floor(r()*paint.length)]])
 }
 function line(f,count,fill=.84,w=.681,cover=false){
  // The line extends along local x, front wheels to the rear of the stand.
  const span=w*count
  if(cover){
   for(let s of [-1,1]){
    f.b(0,2.263,s*.832,span+.218,.089,.083,kit.iron)
    for(let j=0,n=Math.ceil(span/3.31);j<=n;j++){
     let u=(j/n-.5)*span
     f.b(u,1.178,s*.832,.078,2.296,.094,kit.iron)
     f.b(u,.17,s*.832,.156,.234,.173,kit.concrete)
     f.bl(u,s*.832,.12,.12)
    }
   }
   f.b(0,2.366,0,span+.31,.083,2.27,0x9ba49f,0,0,.059)
  }
  f.b(0,.089,-.725,span,.111,.136,kit.pipe)
  for(let s of [-1,1])f.b(0,.068,s*.995,span,.007,.067,kit.line)
  for(let j=0;j<count;j++){
   let u=(j+.5-count*.5)*w
   f.b(u,.145,-.725,.125,.133,.43,0x868e8e)
   if(r()>fill)continue
   let g=f.sub(u+(r()-.5)*.101,(r()-.5)*.205,Q+(r()-.5)*.204+(r()<.105?PI:0))
   let [x,z]=g.p(0,0)
   if([-1,0,1].some(j=>c.solid(...g.p(.55*j,0),.247)))continue
   item(g)
   g.bl(0,0,1.772,.403)
   c.proxies.push([x,.571,z,g.a,1.684,1.011,.356])
  }
  occlude(f,0,.087,.039,span+.796,2.627,true)
  occlude(f,0,.093,-.665,span+.358,.731,true)
 }
 function finish(){
  for(let list of cell.values()){
   let group=new T.InstancedMesh(model,mat,list.length)
   let tint=new T.Color()
   for(let i=0;i<list.length;i++){group.setMatrixAt(i,list[i][0]);group.setColorAt(i,tint.set(list[i][1]))}
   group.castShadow=group.receiveShadow=true
   group.userData.bicycle={model,lite}
   group.name='自転車置場'
   group.computeBoundingSphere()
   c.group.add(group);owned.push(group)
  }
  cell.clear()
 }
 return {line,finish}
}
