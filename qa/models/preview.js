import * as T from 'three'
import {unpackFigure} from '../../src/figureMesh.js'
import {figurePaint} from '../../src/figurePaint.js'
import leads from '../../src/campusFigureData.js'
import other from '../../src/campusDailyData.js'
import outside from '../../src/campusNeighbors.js'
const raw={...leads,...other,...outside}
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.style.margin=0
document.body.append(renderer.domElement)
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
const scene=new T.Scene()
scene.background=new T.Color(0xc8d5cf)
const figures={}
function mesh(q){
 const group=new T.Group()
 const ink=figurePaint()
 for(const {g,kind,name} of q.parts){
  if(kind===5||kind===6)continue
  const p=new T.Mesh(g,kind===2?figurePaint(q.iris):ink)
  p.name=name;group.add(p)
 }
 return group
}
async function start(){
 for(const name of Object.keys(raw)){
  const q=await unpackFigure(raw[name])
  figures[name]={g:mesh(q),q}
 }
 window.studio=(name,angle=0,view=0,expr=0)=>{
  scene.clear()
  let names=name?.[0]==='neighbors'?Object.keys(outside):name?.[0]==='daily'?Object.keys(other):name?.[0]==='leads'?Object.keys(leads):name?Array.isArray(name)?name:[name]:Object.keys(figures)
  const n=names.length,cols=Math.min(n>10?4:3,n),rows=Math.ceil(n/cols)
  const dx=[.398,1.56,.815][view],dy=[.429,1.996,.91][view]
  const w=dx*cols,h=dy*rows,unit=n===1?Math.round(864/dy):Math.round((n>10?278:405)/dy)
  renderer.setSize(Math.round(w*unit),Math.round(h*unit))
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
  camera.position.set(0,0,4)
  camera.updateProjectionMatrix()
  for(let j=0;j<n;j++){
   const {g,q}=figures[names[j]],a=q.axis
   const p=new T.Group()
   p.position.set((j%cols-(cols-1)/2)*dx,((rows-1)/2-Math.floor(j/cols))*dy,0)
   g.position.set(0,-[a[1]+.013,.935,1.382][view],-a[2]);p.add(g);p.rotation.y=angle
   const eyes=g.getObjectByName('Eyelids'),mouth=g.getObjectByName('Mouth')
   eyes.morphTargetInfluences[0]=expr===1?1:0;eyes.morphTargetInfluences[1]=expr===2?1:0
   mouth.morphTargetInfluences[0]=expr===2?.9:.51;mouth.morphTargetInfluences[1]=expr===2?.96:0
   scene.clear();scene.add(p)
   const x=j%cols,y=rows-1-Math.floor(j/cols)
   renderer.setScissorTest(true)
   renderer.setScissor(Math.round(x*dx*unit),Math.round(y*dy*unit),Math.round(dx*unit)+1,Math.round(dy*unit)+1)
   renderer.render(scene,camera)
  }
  renderer.setScissorTest(false)
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
 }
}
start()
