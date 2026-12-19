import * as T from 'three'
import {makeMio} from './mio.js'
import {lens} from './yearLens.js'
import {tracks} from './yearScript.js'
import {classmates} from './campusRoster.js'

const W=1350,H=850,rawH=718
const make=(w,h)=>{
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}
export function keepsake(host,area,s,pair=false){
 const y=s.year,f=y.facts
 const own='new'+s.player.look
 const close=f.relation==='love'||f.relation==='friend'||f.relation==='partner'
 const person=close?'mio':y.track==='film'?'aoi':tracks[y.track].who
 const cast=pair?[own,person]:['saki','chiharu',own,'mio','aoi','riku','arai','kiryu','zhou']
 const {renderer:r}=host
 const view=new T.PerspectiveCamera(42,W/rawH,.06,810)
 view.position.set(-2.873,1.64,pair?-20.512:-11.885)
 view.lookAt(-3.813,pair?13.913:14.459,-63.42)
 view.updateMatrixWorld()
 area.hide()
 const size=r.getSize(new T.Vector2()),w=W-68,h=rawH-34
 const bg=make(w,h),ctx=bg.getContext('2d')
 const cam=new T.OrthographicCamera(-1,1,1,-1,.15,10)
 const studio=new T.Scene(),live=[],frame=make(W,H),draw=frame.getContext('2d')
 const soft=lens(r)
 try{
  r.setSize(w,h,false)
  host.filmFrame(view,0,false,()=>r.render(host.scene,view),{d:0,p:0,time:538,month:4},false)
  ctx.filter=pair?'blur(3px)':'blur(1.2px)'
  ctx.drawImage(r.domElement,-11,-11,w+22,h+22)
  ctx.filter='none';ctx.fillStyle='#eeb7852b';ctx.fillRect(0,0,w,h)
  const paper=new T.CanvasTexture(bg)
  paper.colorSpace=T.SRGBColorSpace;studio.background=paper
  // The group is posed at two different depths. Keep everyone's eyes
  // within the print, including the two player heights.
  const width=pair?1.179:2.869,height=width*h/w
  cam.left=-width/2;cam.right=width/2;cam.top=height/2;cam.bottom=-height/2
  cam.position.set(0,0,3.631);cam.updateProjectionMatrix()
  for(const [i,id] of cast.entries()){
   const a=id==='mio'?makeMio():host.student(id)
   live.push(a)
   const front=pair||i<5
   const x=pair?(i?1:-1)*(close?.185:.217):front?(i-2)*.481:(i-6.5)*.491
   const top=pair?.048+i*.033:front?.014+(i%2?.016:.074):.409+(i+1)%2*.038
   const angle=Math.PI-.157*x+(id===own?-.11:0)
   studio.add(a.root)
   a.root.rotation.y=angle
   a.backpack?.(id===own)
   const happy=id==='mio'&&f.relation==='love'||id==='riku'&&f.rikuTeam||id==='aoi'&&f.lunchOK||id===own&&pair&&own==='new1'
   const poses={
    saki:{mode:'photo',sign:'wave'},riku:{mode:'photo',sign:'victory',left:true},
    chiharu:{mode:'speak',sign:'chest',weight:.957},aoi:{mode:'photo',sign:'victory',left:true},
    kiryu:{mode:'speak',sign:'glasses',weight:.974},[own]:{mode:'photo',sign:'victory'}
   }
   const pose=poses[id]||(pair?{mode:'speak',sign:'chest',weight:.91}:null)
   a.update(.6,{framed:true,time:.315+i*.229,joy:happy,wave:pair&&id==='mio',mood:id==='kiryu'?.346:.748,wind:.061,stance:pose,look:.073*Math.sign(x)})
   const v=a.head.getWorldPosition(new T.Vector3())
   a.root.position.set(x-v.x,top-v.y,front?.092:-.477)
   a.head.rotation.y=.098*x
  }
  soft.render(studio,cam)
  draw.fillStyle='#fffaf0';draw.fillRect(0,0,W,H)
  draw.drawImage(r.domElement,34,34,w,h)
  const g=draw.createLinearGradient(0,rawH-164,0,rawH)
  g.addColorStop(0,'#282b3600');g.addColorStop(1,'#04101c45')
  draw.fillStyle=g;draw.fillRect(34,rawH-164,w,164)
  draw.fillStyle='#fff5cc';draw.font='600 17px monospace'
  draw.fillText('YOSHIDA   /   0 4 . 0 6',57,rawH-24)
  draw.fillStyle='#143b37';draw.font='700 39px "Songti SC","SimSun",serif'
  draw.fillText(pair?classmates[person].name+' 和我':'开学那天，我们也是从这里出发的。',47,rawH+60)
  draw.font='500 20px system-ui';draw.fillStyle='#587069'
  draw.fillText(pair?tracks[y.track].name+'　 /　 吉田校区':cast.map(id=>id===own?'我':classmates[id].name).join('　·　'),48,rawH+102,1099)
  draw.textAlign='right';draw.font='700 29px "Songti SC","SimSun",serif'
  draw.fillStyle='#a4482d';draw.fillText('自 由 选 修',W-44,rawH+66)
  draw.font='600 15px monospace';draw.fillText('KYOTO  /  YEAR 01',W-44,rawH+98)
  return frame.toDataURL('image/jpeg',.941)
 }finally{
  studio.background?.dispose();soft.dispose()
  for(const p of live){p.root.removeFromParent();p.dispose()}
  r.setSize(size.x,size.y,false)
 }
}
