import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion,{cos,sin,abs,PI,max,min,exp}=Math
const U=new V(0,1,0),smooth=T.MathUtils.smoothstep
const center=(o,v=new V())=>v.setFromMatrixPosition(o.matrixWorld)

// Reserve the entire landing footprint before starting the animation.
// A blocked fall buckles in place rather than crossing a counter or wall.
function corridor(at,dir,range,physics,world){
 const walk=world?.walkable,height=world?.height
 let last=at.y,travel=0
 const [x0,z0,x1,z1]=world?.bounds||[-Infinity,-Infinity,Infinity,Infinity]
 for(let d=.136;d<=range+.137;d+=.136){
  const x=at.x+dir.x*d,z=at.z+dir.z*d
  if(x<x0||x>x1||z<z0||z>z1||walk&&!walk(x,z))break
  const y=height?height(x,z,last):last
  if(!Number.isFinite(y)||abs(y-last)>.18||abs(y-at.y)>.281)break
  if(physics?.hit(x,y,z,1.84,.322,.116))break
  last=y;travel=d
 }
 return travel
}

function recoil(root,dir,cramped,seated){
 const bone=n=>root.getObjectByName('Bip01_'+n)
 const pelvis=bone('Pelvis')
 const saved=[]
 root.traverse(o=>{
  if(o.isBone&&/_(?:Spine[12]?|Neck|Head|UpperArm|Forearm|Hand|Thigh|Calf|Foot)$/.test(o.name))
    saved.push({o,q:o.quaternion.clone()})
 })
 const reset=()=>{
  for(let {o,q} of saved)o.quaternion.copy(q)
  root.updateMatrixWorld(true)
 }
 const origin=root.position.clone()
 const front=new V(0,0,-1).applyQuaternion(root.quaternion).normalize()
 const side=new V(-front.z,0,front.x)
 const ontoFace=front.dot(dir)
 const track=new V(-dir.z,0,dir.x)
 if(side.dot(track)<0)track.negate()
 const impactAxis=new V().crossVectors(U,dir)
 const q0=new Q(),q1=new Q()
 function turn(key,delta){
   const o=bone(key)
   if(!o)return
   // Insert the desired world rotation between a bone and its parent.
   o.parent.getWorldQuaternion(q0)
   o.quaternion.premultiply(q1.copy(q0).invert().multiply(delta).multiply(q0))
   o.updateMatrixWorld(true)
 }
 function aim(key,next,want){
   const a=bone(key),b=bone(next)
   if(a&&b)turn(key,new Q().setFromUnitVectors(center(b).sub(center(a)).normalize(),want.normalize()))
 }
 function pose(k){
  const landed=k===2,early=k===0
  const tilt=(key,x,axis=impactAxis)=>turn(key,new Q().setFromAxisAngle(axis,x))
  if(cramped){
    tilt('Spine1',early?-.094:-.36,side)
    tilt('Spine2',early?-.11:-.411,side)
    tilt('Neck',early?.13:-.27,side)
    tilt('Head',early?.1:-.266,side)
  }else{
    tilt('Spine1',early?.234:landed?-.078:.051)
    tilt('Spine2',early?.113:landed?-.062:.028)
    tilt('Neck',early?-.289:landed?.06:.141)
    tilt('Head',early?-.139:landed?-.113:.115)
    tilt('Head',landed?.437:.075,U)
  }
  for(const s of [-1,1]){
    const id=s===1?'R_':'L_'
    const vec=(r,y,f)=>side.clone().multiplyScalar(r*s).addScaledVector(U,y).addScaledVector(front,f)
    const flat=(r,y,h)=>track.clone().multiplyScalar(r*s).addScaledVector(U,y).addScaledVector(dir,-h)
    if(cramped){
      aim(id+'UpperArm',id+'Forearm',vec(.38,-.859,.53))
      aim(id+'Forearm',id+'Hand',vec(-.81,early?.47:-.27,.44))
    }else{
      const swing=side.dot(dir)*s
      const a=early?vec(.84,-.627,-.02).addScaledVector(dir,-.461):landed?
        flat(.824+.241*s,-.695+.312*s,.011):vec(.97,-.19+.35*s,.021).addScaledVector(dir,-.177)
      const b=early?vec(.176,-.48,.649):landed?
        flat(.371+.132*s,-.82+.36*s,.049):vec(.68,.288*s,.625).addScaledVector(dir,-.278)
      if(landed&&swing>.84){
        a.copy(vec(.02,-.706,.72));b.copy(vec(.091,.251,.897));b.addScaledVector(dir,-.187)
      }
      aim(id+'UpperArm',id+'Forearm',a)
      aim(id+'Forearm',id+'Hand',b)
      aim(id+'Hand',id+'Finger2',b.clone().addScaledVector(U,-.19))
    }
    if(seated)continue
    if(cramped){
      aim(id+'Thigh',id+'Calf',vec(.19,early?-.85:-.218,early?.246:.908))
      aim(id+'Calf',id+'Foot',vec(.14,early?-.952:-.537,early?-.34:-.875))
    }else{
      const bend=landed?.159+.069*s:early?.259+.147*s:.51+.23*s
      const leg=vec(.162,-1,bend),calf=vec(.116,-1,-bend)
      if(landed&&ontoFace>.14){
        leg.addScaledVector(dir,-.28);calf.addScaledVector(dir,-.053)
      }
      if(landed&&abs(side.dot(dir))>.643)leg.addScaledVector(dir,-.137*s*side.dot(dir))
      aim(id+'Thigh',id+'Calf',leg)
      aim(id+'Calf',id+'Foot',calf)
      if(landed)aim(id+'Foot',id+'Toe0',flat(.232,-.621,.197))
    }
  }
  for(const e of saved)e[k]=e.o.quaternion.clone()
  reset()
 }
 pose(0);pose(1);pose(2)
 // Bone-centred contact probes let the shoulders touch down before the head.
 const probes=[]
 for(const [name,r] of [['Head',.127],['Spine2',.164],['Spine1',.128],['Pelvis',.142],
   ['Thigh',.108],['Calf',.084],['Foot',.081],['Toe0',.018],['Forearm',.062],['Hand',.043],['UpperArm',.077],['Finger2',.027]])
   for(const prefix of ['','L_','R_']){
    const b=bone(prefix+name)
    if(b)probes.push([b,r])
   }
 return {pelvis,probes,origin,impactAxis,apply(t){
   for(const e of saved){
    const lag=e.o.name.endsWith('Head')?.057:e.o.name.endsWith('Hand')?.035:0
    e.o.quaternion.copy(e.q).slerp(e[0],smooth(t,.0,.154))
      .slerp(e[1],smooth(t,.111+lag,.529+lag))
      .slerp(e[2],smooth(t,.407+lag,.967+lag))
   }
 }}
}

// Effervescent edge at a travelling cut through the skinned figure.
// The same surface function controls the release time of every ember.
const frontCode=`
 uniform vec3 shardTint,shardPivot,shardDir;
 uniform float shardTime,shardPulse;
 float chipPhase(vec3 p){
   vec3 q=p-shardPivot;
   float grain=sin(dot(q,vec3(47.51,19.71,36.28)))*sin(dot(q,vec3(11.62,-53.73,7.15)));
   vec3 cell=floor(q*33.);
   float hash=fract(dot(fract(cell*.14361),vec3(32.119,33.128,29.785)));
   return clamp(.41+.295*dot(q,shardDir)+.173*q.y+.062*grain+.198*(hash-.5),.047,.799);
 }
`
function scatter(root,dir,tint){
 const items=[],old=[],clones=new Map(),mid=new V()
 const uniforms={shardTime:{value:-1},shardPulse:{value:0},shardPivot:{value:mid},shardDir:{value:dir},shardTint:{value:tint}}
 function shade(source){
  if(clones.has(source))return clones.get(source)
  const copy=source.clone()
  const hook=source.onBeforeCompile,key=source.customProgramCacheKey()
  copy.customProgramCacheKey=()=>key+'|inkShards'
  copy.onBeforeCompile=function(s,r){
   hook.call(this,s,r)
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='varying vec3 chipWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
     chipWorld=(modelMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>`)
   s.fragmentShader=frontCode+'varying vec3 chipWorld;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float trail=chipPhase(chipWorld)-shardTime;
     if(trail<-.015)discard;
     vec3 chipRadiance=shardTint*.72+vec3(.29);
     outgoingLight=outgoingLight*(1.-smoothstep(.0,.438,shardTime)*.612)+chipRadiance*shardPulse*.586;
     outgoingLight+=mix(shardTint,chipRadiance,.21)*(1.-smoothstep(-.004,.076,trail))*2.86;
     #include <opaque_fragment>`)
  }
  clones.set(source,copy)
  return copy
 }
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position)return
  old.push([o,o.material,o.castShadow,o.visible])
  o.material=Array.isArray(o.material)?o.material.map(shade):shade(o.material)
  if(o.isSkinnedMesh)items.push(o)
 })
 const total=264,positions=new Float32Array(total*3),traits=new Float32Array(total*3)
 let seed=803
 const rng=()=>((seed=16807*seed%2147483647)/2147483647)
 for(let i=0;i<traits.length;i++)traits[i]=rng()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('traits',new T.BufferAttribute(traits,3))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:frontCode+`
    attribute vec3 traits;
    varying float intensity;
    varying vec2 axis;
    varying vec3 hue;
    void main(){
      float t=(shardTime-chipPhase(position))/.748;
      float u=clamp(t,.0,1.);
      vec3 p=position;
      vec2 drift=traits.xy-.5;
      p.xz+=drift*u*(1.106+.47*u)+.16*(sin(7.*u+traits.xy*6.)-sin(traits.xy*6.));
      p+=shardDir*u*(.61+.198*traits.x);
      p.y+=u*(.67+1.76*traits.z)-.417*u*u;
      vec4 mv=viewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((21.+67.*traits.x)*(1.-.776*u)/max(.413,-mv.z),1.,25.);
      intensity=smoothstep(-.046,.061,t)*(1.-smoothstep(.324,1.,u));
      float a=traits.x*12.566+u*4.*traits.y;
      axis=vec2(cos(a),sin(a));
      hue=mix(shardTint,vec3(.963,.911,.862),traits.z*traits.z*.837);
    }`,
  fragmentShader:`
    varying float intensity;
    varying vec2 axis;
    varying vec3 hue;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      vec2 p=mat2(axis,vec2(-axis.y,axis.x))*uv;
      float edge=abs(p.x)+abs(p.y)*1.936;
      float k=(1.-smoothstep(.229,.334,edge))*.879+exp(-13.*dot(uv,uv))*.429;
      gl_FragColor=vec4(hue*1.684,intensity*k);
      #include <colorspace_fragment>
    }`})
 const points=new T.Points(g,m);points.frustumCulled=false;points.visible=false;points.renderOrder=38;root.add(points)
 function take(){
   for(const [o] of old)o.castShadow=false
   if(!items.length)return
   // Position each fragment on an actual skinned vertex, sampled once
   // using a count-weighted mixture of the body, clothing and hair.
   let size=0
   const ends=items.map(o=>size+=o.geometry.attributes.position.count)
   let p=new V()
   mid.set(0,0,0)
   for(let j=0;j<total;j++){
     const k=Math.floor(rng()*size),i=ends.findIndex(end=>k<end)
     const o=items[i]
     o.getVertexPosition(k-(ends[i-1]||0),p).applyMatrix4(o.matrixWorld)
     p.toArray(positions,j*3);mid.add(p)
   }
   mid.multiplyScalar(1/total)
   g.attributes.position.needsUpdate=true;points.visible=true
 }
 return {
   tick(t,phase){
    uniforms.shardPulse.value=exp(-13.*t)
    uniforms.shardTime.value=phase
    if(phase>=0&&!points.visible)take()
    if(phase>.82)for(const [o] of old)o.visible=false
   },
   dispose(){
    points.removeFromParent();m.dispose();g.dispose()
    for(const [o,mat,casts,visible] of old){o.material=mat;o.castShadow=casts;o.visible=visible}
    for(const temp of clones.values())temp.dispose()
   }
 }
}

const tintBySkill={
 '10J':0x54c7ff,'10K':0xff4865,'10L':0xbb64ff,
 '11J':0x9abcec,'11K':0xffb066,'11L':0x577eff,
 '12J':0x5ef6df,'12K':0xff2b49,'12L':0xff9062
}
export function defeat(actor,force,style,physics,world){
 const {root,seated}=actor
 const dir=new V(force.x,0,force.z)
 if(dir.lengthSq()<.00001)dir.set(0,0,-1)
 dir.normalize()
 const vanish=style==='10L',repel=style==='10K',draw=style==='10J'
 const range=repel?2.017:draw?1.562:vanish?.465:.366
 let available=seated?0:corridor(root.position,dir,1.874+range,physics,world)
 if(!seated&&available<1.848){
   let best=dir
   for(const angle of [.52,-.52,1.03,-1.03]){
     const way=dir.clone().applyAxisAngle(U,angle)
     const d=corridor(root.position,way,2.007,physics,world)
     if(d>available){best=way;available=d}
     if(d>=1.91)break
   }
   dir.copy(best)
 }
 const cramped=available<1.848
 const travel=cramped?0:min(range,max(0,available-1.848))
 root.updateMatrixWorld(true)
 const rig=recoil(root,dir,cramped,seated)
 const q=root.quaternion.clone(),rotation=new Q(),p=new V()
 const {origin,impactAxis,probes}=rig
 const fx=scatter(root,dir,new T.Color(tintBySkill[style]||0xcee7fc))
 const duration=vanish?.991:1.108,start=vanish?.242:cramped?.664:.981
 const rate=repel?.923:draw?1.019:vanish?.762:.842
 const ascent=cramped?0:repel?.46:draw?.338:vanish?.142:.025
 let age=0,finished=false,settled=false
 function animate(t){
   const d=max(0,t-.134)
   const hit=max(0,t-.798)
   const bounce=sin(15.8*hit)*exp(-10.36*hit)
   let twist=.0
   if(!cramped)twist=(PI*.5)*smooth(t*t,.001,.738)-.116*bounce
   root.quaternion.copy(q).premultiply(rotation.setFromAxisAngle(impactAxis,twist))
   root.position.copy(origin).addScaledVector(dir,travel*(1.-pow2(1.-min(1,d*1.38))))
   rig.apply(t)
   root.updateMatrixWorld(true)
   if(!seated){
     // Solve height with both bent and straight limbs. Gravitational
     // motion supplies lift; the floor constraint removes penetration.
     let clearance=Infinity
     for(const [joint,r] of probes){
       center(joint,p)
       const floor=world?.height?.(p.x,p.z,origin.y)??origin.y
       const y=Number.isFinite(floor)&&abs(floor-origin.y)<.414?floor:origin.y
       clearance=min(clearance,p.y-r-y)
     }
     const flight=min(1,d*1.443)
     const lift=4.*flight*(1.-flight)*ascent
     if(Number.isFinite(clearance))root.position.y+=lift-clearance*smooth(t,.0,.108)+.059*abs(bounce)
     root.updateMatrixWorld(true)
   }
 }
 function dispose(){
  if(finished)return
  finished=true;root.visible=false
  fx.dispose()
 }
 function tick(dt){
   if(finished)return true
   age+=max(.0,dt)
   const phase=(age-start)/duration
   if(phase>=1.564){dispose();return true}
   if(!settled){
     animate(min(age,start)/rate)
     settled=age>=start
   }
   fx.tick(age,phase)
   return false
 }
 tick.dispose=dispose
 return tick
}
const pow2=x=>x*x
