import * as T from 'three'
import {mobile} from './platform.js'
import {makeRin} from './rin.js'
import {deskView} from './deskView.js'
import {bookmark,workbook} from './bookmark.js'
import {present} from './snacks.js'
import {obon} from './obon.js'
import {screening} from './eveningLocal.js'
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
 let gift,dinner,desk,projection,showing=null,ticket,journal,room,river,pacePartner,actor,view=0,where='',street='',pose='',t=0,reset=true
 const current=()=>t
 function show(scene,sport,x,y,z,a,state,dt){
  const g=cast[+sport]??=makeRin(sport)
  if(actor&&actor!==g)actor.root.visible=false
  if(g.root.parent!==scene)scene.add(g.root)
  g.root.visible=true;actor=g
  if(reset||pose!==state.pose)dt=.5
  reset=false;pose=state.pose
  g.root.position.set(x,y,z);g.root.rotation.y=-a
  g.update(dt,{time:t,...state,talking:host.articulation(state.talking)})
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
  if(gift)gift.visible=false
  if(dinner)dinner.root.visible=false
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
  view=key;street='';reset=true;hide();desk?.hide();projection?.hide()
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
   const u=run.visual??run.percent
   x=9.127;z=run.z??(73.824-98.026*u);y=.502;a=0
   const touring=run.tour,stopped=run.stop>0
   const crouch=run.talkMode==='crash'&&run.stop>0&&run.stop<2.45
   const close=run.face>0&&!crouch
   const together=touring?!!run.partner:true
   const stride=stopped?0:touring?run.tempo*1.587:2.286+run.goal*1.376
   if(together)show(scene,!touring,x,y,z,stopped?1.11:0,{
     pose:'jog',speed:stride,mood:run.mood??.39,look:crouch?1.38:close?.894:sin(t*1.154),
     glance:crouch?.887:0,talking:run.talking,wind:stopped?.111:.396,gold:glow},dt)
   else hide()
   const gap=run.gap??0
   if(run.duet){
    if(pacePartner&&pacePartner.wardrobe!==host.studentId()){pacePartner.root.removeFromParent();pacePartner.dispose();pacePartner=null}
    pacePartner??=host.student()
    pacePartner.backpack(false)
    const g=pacePartner.root
    if(g.parent!==scene)scene.add(g)
    g.visible=!close;g.rotation.y=stopped?.936:0
    g.position.set(10.258,.502,z-gap)
    pacePartner.update(dt,{time:t,speed:stopped?0:touring?stride:2.286+run.tempo*1.376,
      stance:crouch?{mode:'crouch',weight:T.MathUtils.smoothstep(2.45-run.stop,0,.57)}:null})
   }
   const bob=stopped?0:.022*cos(t*17)
   if(close){
    anchor.set(x+.511,2.061+bob,z-1.331)
    aim.set(x,1.922,z-.063)
   }else if(touring){
    anchor.set(10.813,1.746+bob,z+1.359);aim.set(x,1.606,z-2.68)
   }else{
    const span=Math.abs(gap)
    let side=!stopped&&u>.41&&u<.72&&!narrow
    if(side){
     anchor.set(13.994+span*.497,1.46+bob,z-1.63-gap*.5)
    }else{
     const dist=(narrow?5.46:3.933)+span*.473
     anchor.set(9.68+(narrow?.48:1.711)*sin(t*.167),crouch?1.36:1.876+bob,z-dist-gap*.5)
    }
    aim.set(9.696,crouch?1.108:1.431,z-.5*gap)
   }
   count=anchor.distanceTo(aim)
   lens(anchor,aim,close?39:touring?52:narrow?49:41)
   blur=close?3.776:1.346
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
  const base=movie.pudding||movie.supper?seating.gift:seating[where],narrow=camera.aspect<.9,night=where==='night'||movie.p===3||movie.evening
  const q=sin(elapsed*.241),j=cos(elapsed*.171)
  let distance=5.74,radius=0
  if(pair&&base){
   const [x,z,a,,y,seated]=base
   const recover=where==='night'&&k>=3
   const reading=where==='night'&&!recover||where==='commons'&&k%3===2
   const mood=where==='night'?(recover?-.12:-.885):emotional?-.1:.445
   const talk=movie.talk&&movie.who==='凛'
   const card=where==='night'?'score':where==='commons'&&movie.lines?.[k]?.includes('两个空方格')?'plan':''
   const shy=where==='cafe'&&(rainy||movie.pudding)&&k===1&&elapsed>.384
   const joy=where==='cafe'&&rainy&&k===3&&elapsed%4>.815&&elapsed%4<2.136
   show(host.scene,false,x,y,z,a,{seated,inside:true,pose:where,mood:joy?.817:mood,shy,joy,
     reading:reading||movie.pudding&&k===0,talking:talk,look:reading?.205:recover?-.624:shy?-.963:-.241,bookmark:card},dt)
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
   if(movie.supper){
    dinner??=obon()
    if(!dinner.root.parent)host.scene.add(dinner.root)
    dinner.place(x,z,a,movie.supper,t)
    if(k===0){
     const near=.879+(narrow?.159:.14),drift=.028*j
     anchor.set(x+sin(a)*1.65+cos(a)*drift,1.616+.032*q,z-cos(a)*1.65+sin(a)*drift)
     aim.set(x+sin(a)*near,.941,z-cos(a)*near)
     lens(anchor,aim,narrow?68:38)
     distance=anchor.distanceTo(aim);radius=1.42
    }
   }
   if(movie.pudding){
    gift??=present()
    if(!gift.parent)host.scene.add(gift)
    gift.visible=true
    gift.rotation.y=-a+PI
    const u=Math.min(1,elapsed*.681)
    const d=.872-.17*u*u*(3-2*u)
    gift.position.set(x+sin(a)*(k===0?d:.702)-cos(a)*.062,.848,z-cos(a)*(k===0?d:.702)-sin(a)*.062)
    if(k===0){
     anchor.set(gift.position.x+sin(a)*.396,1.147,gift.position.z-.115)
     aim.copy(gift.position);aim.y+=.051;aim.z-=.043
     lens(anchor,aim,narrow?61:33)
     distance=anchor.distanceTo(aim);radius=5.172
    }
   }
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
   }else if(where==='hall'&&movie.lecture!=null){
    // Stand in the front aisle looking directly toward the chalkboard.
    const centre=-4.669,z0=-91.911,focusX=narrow?(k===1?2.942:-.91):0
    distance=narrow?10.31:8.707
    anchor.set(centre+focusX+sin(.058)*distance+.125*q,2.418,z0+cos(.058)*distance)
    aim.set(centre+focusX,2.227,z0)
    lens(anchor,aim,narrow?Math.max(54,Math.atan(2.727/(distance*camera.aspect))*360/PI):Math.max(38,Math.atan(5.875/(distance*camera.aspect))*360/PI))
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
  const key=where+'-'+(movie.k??0)+'-'+movie.title+(movie.desk?'desk':'')+(run?'run':'')
  prepare(key)
  camera.far=where==='bank'||where==='sunset'?900:35400
  if(movie.projection){
   projection??=screening(host)
   if(showing!==movie){projection.begin();showing=movie}
   projection.draw(dt,t,movie,{camera,show,hide,focus,lens})
  }else if(movie.desk){
   desk??=deskView(host)
   desk.draw(movie,dt,t,{camera,show,hide,focus,lens})
  }else if(where==='bank'||where==='sunset')drawBank(movie,dt,elapsed,run)
  else if(where==='home'){
   room??=lodgings()
   const night=!movie.opening&&movie.p>=2
   room.draw(renderer,camera,t,night,movie.opening&&movie.k===3?1:0)
   focus(room.scene,camera,3,.354,night?.4:0)
  }else drawCampus(movie,dt,elapsed)
 }
 function leave(){
  prepare(0);showing=null
  if(pacePartner)pacePartner.root.visible=false
  if(mobile){
   if(river){river.dispose();river=null}
   if(room){room.dispose();room=null}
  }
 }
 return {frame,avatar,leave,roam,hold,current,hide,get where(){return where},get figure(){return actor}}
}
