import * as T from 'three'
import {lens} from './yearLens.js'
import {acting} from './yearActing.js'
import {mobile} from './platform.js'

// A separate camera uses the same actors, joint poses and materials as the live scene.
// Restoring the root matrix after each portrait keeps their world-space colliders intact.
export function album(host,actor){
 const studio=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.035,14)
 const key=new T.DirectionalLight(0xfff3df,2.23),rim=new T.DirectionalLight(0xd3f3ff,2.41)
 key.position.set(-1,2.6,2.8);rim.position.set(2,2,-1)
 studio.add(key,rim,new T.HemisphereLight(0xfffbf6,0xffe1d0,1.81))
 const cues=acting(studio)
 let bg=null
 const focusLens=lens(host.renderer)
 function release(){
  cues.clear();focusLens.release();bg?.dispose();bg=null;studio.background=null
 }
 function scenery(){
  const r=actor(who).root,vis=r.visible;r.visible=false
  const src=host.portraitStreet()
  r.visible=vis
  const c=document.createElement('canvas')
  c.width=380;c.height=Math.round(380*src.height/src.width)
  const g=c.getContext('2d'),edge=26
  g.filter='blur(6px)'
  g.drawImage(src,-edge,-edge,c.width+2*edge,c.height+2*edge)
  g.filter='none';g.fillStyle='#18474744';g.fillRect(0,0,c.width,c.height)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 let last=0,start=0,angle=0,smooth=0,wide=false,who='',talk=false,move=0,reaction=null
 const temp=new T.Vector3()
 function pose(id,story=false,acting=null){
  who=id;talk=story;start=last=0;move=0;reaction=acting
  if(story){bg?.dispose();bg=scenery()}
  wide=false;angle=smooth=id==='new0'?-.186:.187
 }
 function draw(t){
  if(t-last<(mobile?48:34))return
  const dt=last?Math.min(.08,(t-last)*.001):.5
  if(!start)start=t
  last=t
  const p=actor(who),r=p.root,isMio=who==='mio'
  const pos=r.position.clone(),turn=r.quaternion.clone(),visible=r.visible
  const aspect=host.view().aspect,portrait=aspect<1,seconds=(t-start)*.001
  const height=isMio?1.52:p.head?1.56:1.63
  const span=wide?2.12:talk?(portrait?1.117:.967):.856
  const focus=wide?.871:height-(talk?.205:.144)
  cam.clearViewOffset();cam.aspect=aspect
  const y=portrait?(wide?.239:talk?.257:.305):.494
  const x=portrait?(talk?.484:.5):talk?.688:.682
  const dist=span*(portrait?(wide?2.08:talk?1.96:1.76):1)/(.61146*Math.min(1,aspect*2.48))
  cam.position.set(0,focus+.04,dist);cam.lookAt(0,focus,0)
  cam.setViewOffset(aspect,1,aspect*(.5-x),.5-y,aspect,1)
  cam.updateMatrixWorld()
  studio.background=talk&&bg?bg:new T.Color(({mio:0xb0c9bc,riku:0xbccfdf,aoi:0xf0d7ac,kiryu:0xa7bfbf,new0:0xb6dad4,new1:0xe2d4b6,saki:0xe3bebe,arai:0xb9cbca,zhou:0xbfc2d7,chiharu:0xe9c5ac})[who]||0xd7d5bb)
  r.position.set(0,0,0);smooth+=(angle-smooth)*(1-Math.exp(-dt*11))
  r.rotation.set(0,Math.PI+smooth+.022*Math.sin(seconds*.831),0);r.visible=true
  studio.add(r)
  try{
   const response=cues.pose(who,talk&&reaction,seconds)
   p.distance?.(0,0,true);p.backpack?.(!reaction?.apron)
   p.update(dt,{framed:true,time:t*.001,speed:move===1?1.21:move===2?3.25:0,joy:move===3,
    mood:who==='kiryu'?.125:who==='riku'?.73:.54,talking:talk&&seconds<4.27,
    wave:talk&&!reaction&&seconds<1.71,look:-.32,wind:.069,...reaction,...response})
   if(p.head&&!wide){
    p.head.getWorldPosition(temp)
    r.position.x=-temp.x;r.position.y=height-temp.y
   }
   cues.attach(p,response,seconds)
   focusLens.render(studio,cam)
  }finally{
   host.scene.add(r);r.position.copy(pos);r.quaternion.copy(turn);r.visible=visible
   r.updateMatrixWorld()
  }
 }
 return {pose,draw,release,spin(delta){angle+=delta},zoom(){wide=!wide;return wide},motion(){move=(move+1)%4;wide=move===1||move===2;return {move,wide}}}
}
