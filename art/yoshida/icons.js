// Export the actual Three.js cast as conversation portraits, using the same
// facial performance keys as the album. This entry is only used during art builds.
import * as T from 'three'
import {campusFigures} from '../../src/campusFigure.js'
import {regulars} from '../../src/campusRoster.js'
import {makeMio} from '../../src/mio.js'
const palette={mio:0xa8d9c8,new0:0xf2ddbb,new1:0xc1d4e0,aoi:0xffd3aa,riku:0xffd08b,kiryu:0xacc5bc,
 zhou:0xc1c6db,arai:0xb2d1d4,chiharu:0xe8c9ac,saki:0xe9bec4}
Object.keys(regulars).forEach((k,i)=>palette[k]=[0xf3d3b3,0xd1cedd,0xb3daca,0xeac6bb][i%4])
async function draw(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(296,296)
 const cast=await campusFigures(''),screen=new T.Scene()
 const cam=new T.PerspectiveCamera(25,1,.03,7)
 const result={}
 for(const [id,bg] of Object.entries(palette)){
  const mio=id==='mio'
  const a=mio?makeMio():cast(id)
  const model=mio?a.root:a.model
  if(mio)a.root.rotation.y=Math.PI-.156
  else model.rotation.y=['new0','zhou','saki','riku'].includes(id)?-.22:.22
  if(mio)a.update(.51,{time:1.12,look:.19,mood:.63})
  else a.update(.4,1.64,0,false,0,{look:-.19,mood:id==='kiryu'?.21:.76})
  screen.add(model)
  const p=a.head.getWorldPosition(new T.Vector3())
  cam.position.set(p.x,p.y+.018,p.z+.795)
  cam.lookAt(p.x,p.y-.017,p.z)
  screen.background=new T.Color(bg)
  r.render(screen,cam)
  const c=document.createElement('canvas')
  c.width=c.height=142
  const g=c.getContext('2d');g.imageSmoothingQuality='high'
  g.drawImage(r.domElement,0,0,142,142)
  result[id]=c.toDataURL('image/webp',.925).split(',')[1]
  screen.remove(model);a.dispose()
 }
 window.icons=result
}
draw()
