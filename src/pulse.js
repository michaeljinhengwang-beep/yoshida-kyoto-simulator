import * as T from 'three'
import {plasma,sparks} from './plasma.js'
import {release} from './arena.js'
const V=T.Vector3,{PI,sin,cos,pow,min,max,random}=Math
function mesh(p,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o
}
const flat=(c,g=1,add=false)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(g),fog:false,transparent:add,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:!add,side:T.DoubleSide})
const solid=c=>new T.MeshStandardMaterial({color:c,roughness:.52,fog:false})
function orb(p,m,x,y,z,w,h= w,d=w,n=14){
 let o=mesh(p,new T.SphereGeometry(1,n,n-1),m,x,y,z);o.scale.set(w,h,d);return o
}
function path(p,m,pts,w,n=22){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new V(...q))),n,w,6,false)
 return mesh(p,g,m)
}
function familiar(group,bird){
 const dark=solid(0x17172d),fur=solid(bird?0xb84929:0x302640),eye=flat(0xfdd349,3),bone=solid(0xe6ded1)
 const out=new T.Group();group.add(out)
 orb(out,dark,0,0,.03,.34,.39,.855)
 orb(out,fur,0,.19,.64,.35,.34,.423)
 orb(out,bone,0,.149,.904,.236,.173,.258)
 for(let s of [-1,1]){
  orb(out,eye,s*.154,.26,.99,.053,.034,.044)
  mesh(out,new T.ConeGeometry(.145,.396,6),dark,.228*s,.5,.59).rotation.z=-s*.33
  if(bird){
   for(let j=0;j<12;j++){
    const f=j/11,o=orb(out,j%3===0?dark:fur,(.3+f*1.79)*s,.14+sin(f*2.2)*.37,.198-f*.49,.21,.052,.84-.42*f)
    o.rotation.y=s*(-.39-.72*f);o.rotation.z=.23*s
   }
  }else{
   for(let q of [-1,1]){
    const k=s*q*.177
    path(out,fur,[[s*.19,0,.486*q],[s*.23,-.33+k,.585*q],[s*.231,-.49+k,1.07*q]],.126)
    orb(out,dark,s*.224,-.48+k,1.08*q,.133,.113,.184)
   }
  }
 }
 return out
}
function streaks(p,m,count,amp,lightning=false){
 const pts=[]
 for(let i=0;i<count;i++){
  let a=random()*6.283,x=0,y=0,z=0
  const r=(.34+.82*random())*amp,b=random()-.5
  for(let j=1;j<=8;j++){
   const d=j*.125,k=(random()-.5)*amp*(lightning?.29:.037)
   pts.push(x,y,z)
   x=r*d*cos(a)+k;y=r*d*sin(a)+k;z=b*d*amp
   pts.push(x,y,z)
  }
 }
 let o=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),m)
 p.add(o);return o
}
export function effects(scene,flash){
 const queue=[]

 function burst(to,color,size=1,black=false,life=.55){
  const o=new T.Group();scene.add(o);o.position.copy(to)
  const hot=flat(color,2.5,true),white=flat(0xfff4f1,2.1,true),dark=flat(0x120418)
  const l=streaks(o,hot,black?28:15,1.13,true),flecks=sparks(o,color,black?135:87,1.28)
  const center=orb(o,black?dark:white,0,0,0,.47)
  if(black)for(let i=0;i<12;i++){
   const a=i*.523
   let pts=[[0,0,0]]
   for(let k=1;k<6;k++)pts.push([k*.35*cos(a)+random()*.36,k*.35*sin(a)+random()*.37,random()*.27])
   path(o,dark,pts,.042,12);path(o,hot,pts.map(([x,y,z])=>[x+.047,y,z+.026]),.026,12)
  }else dark.dispose()
  const rings=[0,1,2].map(j=>{
   let ring=mesh(o,new T.TorusGeometry(.66+j*.168,.012,6,68),j===1?white:hot)
   ring.rotation.set(j*1.221,.316+j*.753,.11*j);return ring
  })
  queue.push({o,t:0,life,fn(u){
    o.scale.setScalar(.01+size*(1-(1-u)**4));l.rotation.z=u*.45;flecks(u)
    hot.opacity=(1-u)**1.35;white.opacity=(1-u)**2
    center.scale.setScalar(.48*max(.01,1-u*1.3))
    for(let r of rings)r.rotation.y+=.025
    if(black&&u>.35)dark.visible=false
  }})
 }
 function fire(from,to,style,color,impact){
  const o=new T.Group(),ball=new T.Group(),travel=from.distanceTo(to)
  scene.add(o);o.position.copy(from);o.lookAt(to);o.add(ball)
  const pet=style==='11J'||style==='11K',bird=style==='11K',heavy=style==='10L',cut=style==='12K',wave=style==='11L'
  const light=flat(color,1.37,true),white=flat(0xffffff,1.22,true)
  const ribbons=[]
  let rad=heavy?.59:pet?.26:wave?.64:cut?.255:.26
  let animate=null
  if(pet)familiar(ball,bird)
  else{
    animate=plasma(ball,color,rad,style)
    if(heavy)for(let s of [-1,1])orb(ball,flat(s===1?0xff1c73:0x234dff,1.92,true),s*.45,.11,.19,.365)
    else if(wave)ball.scale.set(1.55,.66,.85)
  }
  const beam=mesh(o,new T.CylinderGeometry(1,.021,1,16),light)
  beam.rotation.x=PI/2
  for(let i=0;i<(pet?2:cut?1:4);i++){
    const pts=[]
    for(let j=0;j<=19;j++){
     const f=j/19,a=i*1.575+f*5.83+sin(i)*.32,r=rad*(.23+sin(f*PI)*1.33)
     pts.push([r*cos(a),r*sin(a),.32-f*2.44])
    }
    ribbons.push(path(ball,i%2?light:white,pts,.008+rad*.016,29))
  }
  const streak=streaks(ball,light,12,rad*3,cut||bird)
  if(cut)streaks(ball,flat(0x150714),34,.68,true)
  const life=pet?.74:heavy?.88:.58
  let done=false
  queue.push({o,t:0,life,fn(u){
    const f=min(1,max(0,(u-.17)/.61)),s=f*f*(3-2*f),depth=travel*s
    ball.position.set(0,pet?(bird?2.17:.51)*sin(s*PI)-.22:wave?-.35:0,depth)
    beam.scale.set(rad*(heavy?.71:.156),max(.002,depth),rad*(heavy?.71:.156))
    beam.position.z=depth/2;beam.visible=!pet
    ball.visible=u<.86;animate?.(u)
    if(ball.visible){flash.color.set(color);flash.position.lerpVectors(from,to,s);flash.position.y+=ball.position.y;flash.intensity=(heavy?28:8)*sin(u*PI)}
    streak.rotation.z=u*6.13
    for(let r of ribbons){r.rotation.z=u*8;r.scale.z=min(1,.12+depth*.395)}
    if(!done&&f===1){done=true;impact()}
    light.opacity=.51*min(1,(1-u)*4);white.opacity=(pet?.21:.49)*min(1,(1-u)*4)
  }})
  if(cut)white.dispose()
 }
 function clear(){flash.intensity=0;for(let item of queue)release(item.o);queue.length=0}
 return {burst,fire,clear,dispose(){clear()},run(dt){
  flash.intensity=0
  for(let i=queue.length-1;i>=0;i--){
   const item=queue[i]
   item.t+=dt;item.fn(min(1,item.t/item.life))
   if(item.t>=item.life){release(item.o);queue.splice(i,1)}
  }
 },get busy(){return !!queue.length}}
}
