import * as T from 'three'
import {libAt} from './upperLibrary.js'
import {workbook} from './bookmark.js'
import {seating} from './campusStory.js'
const {PI,cos,sin,min,max}=Math
export const deskSeat=libAt(12.445,-33.04,PI)
function slip(response=false){
 const paper=document.createElement('canvas')
 paper.width=384;paper.height=220
 const g=paper.getContext('2d')
 g.fillStyle='#ffebb5';g.fillRect(0,0,384,220)
 const fold=g.createLinearGradient(0,0,384,0)
 for(const [k,c] of [[0,'#dbb87c55'],[.469,'#ffffff20'],[.51,'#7b562432'],[1,'#ffffff35']])fold.addColorStop(k,c)
 g.fillStyle=fold;g.fillRect(0,0,384,220)
 g.fillStyle='#58889c';g.font='bold 31px "KaiTi",serif'
 g.rotate(-.052);g.fillText(response?'我也没法学习啦。':'下课后 一起去河边？',32,127)
 const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
 const geo=new T.PlaneGeometry(.159,.09,8)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.0038*Math.abs(p.getX(i))/.0795)
 return new T.Mesh(geo,mat)
}
// The camera and the sliding paper share a coordinate system anchored to
// Rin's chair. Long axis u follows the tabletop. v points toward the window.
export function deskView(host){
 const group=new T.Group(),book=workbook(),note=slip(),response=slip(true)
 const neighbour=host.student(1)
 group.add(book,note,response,neighbour.root);group.visible=false;host.scene.add(group)
 const p=new T.Vector3(),q=new T.Vector3(),tmp=new T.Vector3()
 function set(v,u,y,z){return v.set(u,y,-z).applyQuaternion(group.quaternion).add(group.position)}
 function draw(movie,dt,t,tool){
  const {camera,show,hide,focus,lens}=tool,v=movie.desk,paired=v.paired
  const base=paired?deskSeat:seating.books
  const [x,z,a,,y]=base
  const mode=v.mode,wide=camera.aspect>1.087,drift=sin(t*.436)
  const desk=paired?.743:.754,own=paired?-1.24:0
  group.position.set(x,y,z);group.rotation.y=-a;group.visible=true
  book.visible=true;book.position.set(own,desk+.008,-.664)
  neighbour.root.visible=paired&&mode==='slide'
  if(neighbour.root.visible){
    neighbour.root.position.set(1.241,.002,0)
    neighbour.root.rotation.y=v.neighbor?-.37:0
    neighbour.update(dt,{time:t,seated:true})
  }
  const pose=mode==='glance'?v.look:0
  if(paired){
   show(host.scene,false,x,y,z,a,{pose:'commons',inside:true,mood:v.respond>.01?.654:.223,seated:true,
    reading:pose<.19&&!v.respond||!!v.shy,look:pose*2.81,shy:!!v.shy,talking:v.respond>0&&!v.shy&&!v.writes},dt)
  }else hide()
  response.visible=mode==='glance'&&!!v.reply
  note.visible=mode==='slide'&&!!v.slide
  let radius=1.82,fov=43,shift=0
  if(mode==='page'||mode==='nap'){
    set(p,own,1.348-.235*v.nap,.141+v.nap*.187)
    set(q,own+(wide?.083:0),desk,.667)
    if(wide)shift=-.117
    fov=mode==='nap'?36:wide?37:53;radius=2.5
  }else if(mode==='glass'){
    const [x1,z1,a1,,g]=paired?libAt(4.602,-1.224,PI-.191):libAt(3.335,-1.172,PI)
    p.set(x1,g+1.836,z1)
    q.set(x1+sin(a1+.14*drift)*7.83,g+2.473+.417*drift,z1-cos(a1+.14*drift)*7.83)
    fov=52;radius=.15
  }else if(mode==='glance'){
    set(p,wide?-.932:-1.335,1.287+.013*drift,.773)
    set(q,.027,1.171,.069)
    fov=wide?39:42;shift=wide?-.071:0;radius=4
    if(v.reply){
     const slide=T.MathUtils.smoothstep(v.reply,.668,2.182)
     response.position.set(-.09-1.092*slide,desk+.026,-.645)
     response.rotation.set(-PI/2,0,.246-.439*slide)
     const u=T.MathUtils.smoothstep(v.reply,.506,1.024)*(1-T.MathUtils.smoothstep(v.reply,2.944,3.625))
     p.lerp(set(tmp,-.476-.389*slide,1.59,.068),u)
     q.lerp(set(tmp,-.062-1.078*slide,.75,.649),u)
     shift*=1-u
     radius=4-3.15*u
    }
  }else if(mode==='slide'){
    const pos=v.slide??{x:0,y:.68,z:.11}
    note.position.set(pos.x,desk+.021,-pos.y)
    note.rotation.set(-PI/2,0,-.123+pos.z*.72+(v.angle||0)*.01)
    if(wide){
     const at=min(1.376,max(0,pos.x))*.15
     set(p,at,3.11,-.37);set(q,at,desk,.552)
     fov=49
    }else{
     const at=min(1.435,max(-1.276,pos.x+.241))
     set(p,at,3.16,.237);set(q,at,desk,.492)
     fov=58
    }
    radius=.374
  }
  lens(p,q,fov,shift)
  host.filmFrame(camera,dt,movie.p===3,()=>focus(host.scene,camera,p.distanceTo(q),radius,.025,0),movie)
 }
 return {draw,hide:()=>{group.visible=false}}
}
