import * as T from 'three'
import {mobile} from './platform.js'

// A separate camera uses the same actors, joint poses and materials as the live scene.
// Restoring the root matrix after each portrait keeps their world-space colliders intact.
export function album(host,actor){
 const studio=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.035,14)
 const key=new T.DirectionalLight(0xfff3df,2.23),rim=new T.DirectionalLight(0xd3f3ff,2.41)
 key.position.set(-1,2.6,2.8);rim.position.set(2,2,-1)
 studio.add(key,rim,new T.HemisphereLight(0xfffbf6,0xffe1d0,1.81))
 let bg=null,aa=null
 const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.MeshBasicMaterial({depthTest:false,depthWrite:false,toneMapped:false})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 function release(){
  aa?.dispose();bg?.dispose();aa=bg=null;material.map=null;studio.background=null
 }
 function scenery(){
  const r=actor('mio').root,vis=r.visible;r.visible=false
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
 function render(){
  const r=host.renderer,{width:w,height:h}=r.domElement
  if(!aa)aa=new T.WebGLRenderTarget(w,h,{samples:mobile?2:4,colorSpace:T.SRGBColorSpace})
  if(aa.width!==w||aa.height!==h)aa.setSize(w,h)
  const previous=r.getRenderTarget()
  r.setRenderTarget(aa)
  try{r.render(studio,cam)}finally{r.setRenderTarget(previous)}
  material.map=aa.texture
  r.render(screen,flat)
 }
 let last=0,start=0,angle=0,smooth=0,wide=false,who='',talk=false
 const temp=new T.Vector3()
 function pose(id,story){
  who=id;talk=story;start=last=0
  if(story){bg?.dispose();bg=scenery()}
  wide=false;angle=smooth=id==='new1'?2.78:id==='new0'?-2.74:.24
 }
 function draw(t){
  if(t-last<(mobile?48:34))return
  const dt=last?Math.min(.08,(t-last)*.001):.5
  if(!start)start=t
  last=t
  const p=actor(who),r=p.root,isMio=who==='mio'
  const pos=r.position.clone(),turn=r.quaternion.clone(),visible=r.visible
  const aspect=host.view().aspect,portrait=aspect<1,seconds=(t-start)*.001
  const height=isMio?1.52:who==='aoi'?1.53:who==='new0'?1.57:1.63
  const pack=who.startsWith('new')
  const span=wide?2.18:pack?1.163:talk?(portrait?1.145:1.05):isMio?.852:.95
  const focus=wide?.875:height-(talk?.205:pack?.265:.144)
  cam.clearViewOffset();cam.aspect=aspect
  const y=portrait?(talk?.262:.314):.493
  const x=portrait?(talk?.454:.5):talk?.675:.649
  const dist=span*(portrait?(talk?1.95:1.76):1)/(.61146*Math.min(1,aspect*2.48))
  cam.position.set(0,focus+.04,dist);cam.lookAt(0,focus,0)
  cam.setViewOffset(aspect,1,aspect*(.5-x),.5-y,aspect,1)
  cam.updateMatrixWorld()
  studio.background=talk&&bg?bg:new T.Color(({mio:0xb0c9bc,riku:0xbccfdf,aoi:0xf0d7ac,kiryu:0xa7bfbf})[who]||0xd7d5bb)
  r.position.set(0,0,0);smooth+=(angle-smooth)*(1-Math.exp(-dt*11))
  r.rotation.set(0,Math.PI+smooth+.022*Math.sin(seconds*.831),0);r.visible=true
  studio.add(r)
  try{
   p.update(dt,{time:t*.001,mood:.54,talking:talk&&seconds<4.2,wave:talk&&seconds<1.71,look:-.37,wind:.06})
   if(isMio&&!wide){
    p.head.getWorldPosition(temp)
    r.position.x=-temp.x;r.position.y=height-temp.y
   }
   render()
  }finally{
   host.scene.add(r);r.position.copy(pos);r.quaternion.copy(turn);r.visible=visible
   r.updateMatrixWorld()
  }
 }
 return {pose,draw,release,spin(delta){angle+=delta},zoom(){wide=!wide;return wide}}
}
