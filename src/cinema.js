import * as T from 'three'
import {mobile} from './platform.js'
import {makeRin} from './rin.js'
import {bookmark,workbook} from './bookmark.js'
import {kamo} from './kamo.js'
import {lodgings} from './room.js'
import {softFocus} from './softFocus.js'
import {companion,seating,point,openingPoster,storyClock} from './campusStory.js'
import {shadowMaterial} from './space.js'
const {PI,sin,cos,min,max}=Math,Q=PI/2,V=T.Vector3
const daysInApril=25
export function cinema(host){
 const {renderer}=host
 const camera=new T.PerspectiveCamera(43,1,.045,35400)
 const focus=softFocus(renderer),anchor=new V(),aim=new V()
 const cast=[],image=new T.Scene()
 const shade=new T.Mesh(new T.PlaneGeometry(1,.826),shadowMaterial());shade.rotation.x=-Q
 let ticket,journal,room,river,pacePartner,actor,view=0,where='',street='',pose='',t=0,reset=true
 const current=()=>t
 function show(scene,sport,x,y,z,a,state,dt){
  const g=cast[+sport]??=makeRin(sport)
  if(actor&&actor!==g)actor.root.visible=false
  if(g.root.parent!==scene)scene.add(g.root)
  g.root.visible=true;actor=g
  if(reset||pose!==state.pose)dt=.5
  reset=false;pose=state.pose
  g.root.position.set(x,y,z);g.root.rotation.y=-a
  g.update(dt,{time:t,...state})
  const study=['commons','books','night'].includes(state.pose)
  if(study){
   journal??=workbook()
   if(journal.parent!==g.root)g.root.add(journal)
   journal.visible=true
   journal.position.set(0,state.pose==='books'?.76:.747,-.574)
  }else if(journal)journal.visible=false
  if(state.bookmark){
   ticket??=bookmark()
   ticket.place(state.give?g.hand:g.root,state.bookmark)
  }else if(ticket)ticket.mesh.visible=false
  const q=state.gold??0
  g.light.value.set(1.037,.994-.121*q,.997-.166*q)
  if(state.inside)g.light.value.multiplyScalar(.918)
  if(scene===host.scene){
   if(shade.parent!==scene)scene.add(shade)
   shade.position.set(x,y+.021,z);shade.visible=true
  }
  return g
 }
 function hide(){
  if(actor)actor.root.visible=false
  shade.visible=false
  if(ticket)ticket.mesh.visible=false
  if(journal)journal.visible=false
 }
 function avatar(){
  const q=new T.PerspectiveCamera(25,1,.03,6)
  const fig=cast[0]??=makeRin(false)
  const target=new T.WebGLRenderTarget(172,172,{samples:mobile?0:4})
  target.texture.colorSpace=T.SRGBColorSpace
  const buffer=new Uint8Array(172*172*4)
  image.background=new T.Color(0xa4d8cc)
  image.add(fig.root);fig.root.rotation.y=PI+.256;fig.root.visible=true
  fig.update(.5,{mood:.58,time:1.72})
  q.position.set(0,1.531,.927);q.lookAt(0,1.469,0)
  const prev=renderer.getRenderTarget()
  renderer.setRenderTarget(target);renderer.render(image,q)
  renderer.readRenderTargetPixels(target,0,0,172,172,buffer)
  renderer.setRenderTarget(prev)
  target.dispose()
  image.remove(fig.root);fig.root.visible=false
  const el=document.createElement('canvas');el.width=el.height=172
  const g=el.getContext('2d'),im=g.createImageData(172,172)
  for(let j=0;j<172;j++)im.data.set(buffer.subarray(688*j,688*(j+1)),688*(171-j))
  g.putImageData(im,0,0)
  return el.toDataURL('image/png')
 }
 function roam(s,dt,P,visible){
  t+=dt
  if(!s||!visible){hide();street='';return}
  const place=companion(s),m=seating[place]
  if(!m){street='';hide();return}
  const [x,z,a,,y,seated]=m
  const range=P.distanceToSquared(anchor.set(x,y,z))
  if(range>1089){street='';hide();return}
  const wave=!seated&&range<25
  show(host.scene,false,x,y,z,a,{pose:place,seated,wave,inside:true,mood:place==='night'?-.833:.416,reading:seated&&(range>7||place==='night')},dt)
  street=place
  return range<5.713?{id:'rin',x,y:y+1.419,z,radius:2.393,action:'交谈',title:'浅野凛'}:null
 }
 function hold(x,y,z,origin){
  const pos=actor?.root.position
  return !!(street&&actor.root.visible&&origin&&Math.abs(y-pos.y)<1.63&&
   (x-pos.x)**2+(z-pos.z)**2<.249&&(x-pos.x)**2+(z-pos.z)**2<(origin.x-pos.x)**2+(origin.z-pos.z)**2)
 }
 function prepare(key){
  if(view===key)return
  view=key;street='';reset=true;hide()
  if(pacePartner)pacePartner.root.visible=false
 }
 function lens(pos,target,f,shift=0){
  camera.position.copy(pos);camera.lookAt(target)
  if(shift)camera.rotateY(shift)
  camera.fov=f;camera.updateProjectionMatrix()
 }
 function insert(close,q){
  const obj=ticket.mesh
  obj.updateWorldMatrix(true,false)
  const u=close?.247:.358
  const w=Math.max(1,1.245/camera.aspect)
  anchor.set(.018*q,-.137*w,u*w)
  aim.set(.003,.005,.002)
  obj.localToWorld(anchor);obj.localToWorld(aim)
  lens(anchor,aim,close?28:31)
  return anchor.distanceTo(aim)
 }
 function drawBank(movie,dt,elapsed,run){
  const {scene,draw}=river??=kamo(),{pair,run:sport,meet,cover,k=0,d=0}=movie
  const narrow=camera.aspect<.914,wave=meet&&k===0||cover&&t%17<2.3
  const sunset=where==='sunset',bench=sport&&!run&&!meet&&d<9
  const glow=sunset?1:cover?.182:movie.end?.83:d>85?.631:d<25?.142:.324
  let x=bench?7.227:7.61,z=bench?10.069:7.441,y=bench?.439:.472,a=bench?1.825:PI+.683
  let count=1.96,above=.088,h=1.688,shift=0,fov=narrow?42:36,angle=.822,blur=3.34,connected=false
  const drift=sin(elapsed*.221),talking=movie.talk&&movie.who==='凛'
  if(run){
   const u=run.visual??run.percent,dolly=min(1.114,run.seconds*.257)
   x=9.127;z=run.z??(73.824-98.026*u);y=.502;a=0
   const stride=run.tour?run.tempo*1.587:3.021+run.tempo*.416
   show(scene,!run.tour,x,y,z,0,{pose:'jog',speed:stride,mood:.446,look:sin(t*1.154),talking,wind:.476,gold:glow},dt)
   if(run.duet){
    pacePartner??=host.student()
    const g=pacePartner.root
    if(g.parent!==scene)scene.add(g)
    g.visible=true;g.rotation.y=0
    g.position.set(10.299,.504,z+.795-(run.tempo-.36)*1.734)
    pacePartner.update(dt,{time:t,speed:run.tour?stride:2.618+run.tempo*.941})
   }
   // The side tracking shot is from the runner's eyes. Widen to both
   // silhouettes on straights, return to her face as the bridge nears.
   const follow=run.duet&&u>.288&&u<.593
   if(pacePartner)pacePartner.root.visible=!!follow
   const bob=.031*cos(t*17)
   let angle=run.tour?.253+.092*sin(t*.219):1.862+.12*sin(t*.336)
   const dist=narrow?4.082:3.751
   if(follow){
    anchor.set(10.061+drift*.433,1.741+bob,z+(narrow?4.521:4.159))
    aim.set(9.672,1.625,z-.483)
   }else{
    anchor.set(x+sin(angle)*dist,1.63+bob,z+cos(angle)*dist)
    aim.set(x,1.421,z-.321)
   }
   count=anchor.distanceTo(aim)
   lens(anchor,aim,follow?45:46)
   blur=1.716
  }else{
   if(cover){
    count=(narrow?2.352:2.216)+.093*sin(t*.188)
    angle=.664+.038*sin(t*.206);shift=narrow?.081:Math.atan(camera.aspect*.163)
    h=narrow?1.359:1.674;above=narrow?.186:.113;fov=narrow?48:38
    a=PI+angle-.187
    blur=3.619
   }else if(!pair){
    h=1.208;z+=1.7;angle=.479+.15*drift;count=8.933;above=9.492;fov=51;blur=.146
    x=-1.221
   }else if(bench){
    angle=-.899+drift*.034;count=(k===1?2.74:1.625)-.079*drift
    h=1.474;above=.081;shift=narrow?0:.077;fov=36
   }else if(sunset){
    angle=.957+.048*drift;count=(k===0?2.534:k===1?1.654:1.348)-.082*drift
    a=PI+angle-.104;h=1.878;above=.086;blur=4.883
   }else{
    angle=.914+.091*drift
    a=PI+angle-.107
    count=(k===0&&meet?3.02:k%3===1?2.236:1.482)-.09*drift
    h=count>2.5?1.557:1.848
    shift=narrow?0:k%2?.157:-.124
   }
   const offering=sunset&&movie.end&&k<=1
   const joy=(sunset&&k===4&&elapsed>1.07&&elapsed%6.8<2.767)||
             (movie.run&&movie.d===114&&k===1&&movie.lines?.[1]?.includes('五公里')&&elapsed%6<1.057)
   const shy=sunset&&k===4&&!joy
   if(pair)show(scene,!!sport,x,y,z,-a,{pose:bench?'bench':'bank',seated:bench,bench,talking,wave,
     mood:joy?.95:movie.emotional?(movie.end&&sunset?.727:-.321):bench&&k===0?-.297:bench&&k>=2?.584:.376,
     shy,joy,give:offering?k===1?1:.348+.652*T.MathUtils.smoothstep(elapsed,.1,1.427):0,
     bookmark:offering?'both':'',glance:offering?.536:bench&&k===1?.26:0,
     look:bench?-.836:sin(t*1.156)*.259,wind:.328+.2*drift,gold:glow},dt)
   else hide()
   anchor.set(x+sin(angle)*count,h+above,z+cos(angle)*count);aim.set(x,h,z)
   lens(anchor,aim,fov,shift)
   if(offering&&k===1){count=insert(true,drift);blur=6.5}
  }
  if(mobile)renderer.shadowMap.needsUpdate=false
  draw(renderer,camera,t,glow,x,z,d<daysInApril,!!run)
  focus(scene,camera,count,blur)
 }
 function drawCampus(movie,dt,elapsed){
  const {k=0,pair,emotional,rainy}=movie
  const base=seating[where],narrow=camera.aspect<.9,night=where==='night'||movie.p===3||movie.evening
  const q=sin(elapsed*.241),j=cos(elapsed*.171)
  let distance=5.74,radius=0
  if(pair&&base){
   const [x,z,a,,y,seated]=base
   const recover=where==='night'&&k>=3
   const reading=where==='night'&&!recover||where==='commons'&&k%3===2
   const mood=where==='night'?(recover?-.12:-.885):emotional?-.1:.445
   const talk=movie.talk&&movie.who==='凛'
   const card=where==='night'?'score':where==='commons'&&movie.lines?.[k]?.includes('两个空方格')?'plan':''
   const shy=where==='cafe'&&rainy&&k===1&&elapsed>.384
   const joy=where==='cafe'&&rainy&&k===3&&elapsed%4>.815&&elapsed%4<2.136
   show(host.scene,false,x,y,z,a,{seated,inside:true,pose:where,mood:joy?.817:mood,shy,joy,
     reading,talking:talk,look:reading?.205:recover?-.624:shy?-.963:-.241,bookmark:card},dt)
   const high=y+(seated?1.087:1.451)
   let theta=a+(.189*q-.183),lift=.136
   distance=(k%3===0?1.979:k%3===1?1.243:1.582)+.093*q
   if(where==='night'){
    theta=a-.88-.091*q;distance=k===0?2.25:1.275;lift=.185
   }
   if(where==='cafe'){theta=a-.182-.077*q;distance=k===0?1.685:1.254}
   if(where==='books'){distance=1.397;theta=a+.519;lift=.313}
   if(where==='media')theta=a+.141
   anchor.set(x+sin(theta)*distance,high+lift,z-cos(theta)*distance)
   aim.set(x,high,z)
   lens(anchor,aim,narrow?41:36,narrow?0:k%2?.071:-.065)
   radius=3.593
   if(card&&(where==='night'?k===0:true)){
    distance=insert(false,q);radius=5.211
   }
  }else{
   hide()
   const place=where==='board'?openingPoster:point(where,host.world())
   const [x,z,a=0,p=0,g]=place
   const y=g??host.world().height(x,z)
   if(where==='gate'){
    anchor.set(4.381+j*1.839,3.48+1.439*j,12.991-5.878*q);aim.set(-1.762,5.426,-34.778)
    lens(anchor,aim,49)
   }else if(where==='board'){
    anchor.set(x+.13*j,1.465,z);aim.set(x+sin(a)*1.284,1.369,z-cos(a)*1.284)
    lens(anchor,aim,narrow?54:43)
    distance=1.264;radius=1.363
   }else{
    const motion=where==='tree'?1.714:.221
    anchor.set(x+cos(a)*motion*q,y+1.617+.108*j,z+sin(a)*motion*q)
    aim.set(x+sin(a)*5,y+1.697+Math.tan(p)*5,z-cos(a)*5)
    lens(anchor,aim,narrow?57:51)
   }
  }
  host.filmFrame(camera,dt,night,()=>focus(host.scene,camera,distance,radius,night?.216:0,rainy||where==='rain'?.311:0),movie,rainy||where==='rain')
 }
 function frame(dt,movie,elapsed,run){
  t+=dt
  camera.aspect=renderer.domElement.width/renderer.domElement.height
  where=movie.shots?.[movie.k]||movie.place
  const key=where+'-'+(movie.k??0)+'-'+movie.title+(run?'run':'')
  prepare(key)
  camera.far=where==='bank'||where==='sunset'?900:35400
  if(where==='bank'||where==='sunset')drawBank(movie,dt,elapsed,run)
  else if(where==='home'){
   room??=lodgings()
   const night=!movie.opening&&movie.p>=2
   room.draw(renderer,camera,t,night,movie.opening&&movie.k===3?1:0)
   focus(room.scene,camera,3,.354,night?.4:0)
  }else drawCampus(movie,dt,elapsed)
 }
 function leave(){
  prepare(0)
  if(pacePartner)pacePartner.root.visible=false
  if(mobile){
   if(river){river.dispose();river=null}
   if(room){room.dispose();room=null}
  }
 }
 return {frame,avatar,leave,roam,hold,current,hide,get where(){return where},get figure(){return actor}}
}
