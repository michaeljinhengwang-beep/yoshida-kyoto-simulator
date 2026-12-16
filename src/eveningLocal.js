// 「各駅停車」. An original, silent illustrated short projected in the
// library's screening room. The screen is in the room, not a HUD cutaway.
import * as T from 'three'
import {libAt} from './upperLibrary.js'
import {mobile} from './platform.js'
const {sin,cos,PI,pow,min,max}=Math
const V=T.Vector3
function short(){
 const frame=document.createElement('canvas'),w=800,h=432
 const ratio=mobile?.7:1
 frame.width=w*ratio;frame.height=Math.round(h*ratio)
 const p=frame.getContext('2d')
 p.scale(ratio,ratio)
 const tex=new T.CanvasTexture(frame)
 tex.colorSpace=T.SRGBColorSpace
 tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
 const fill=(c,x,y,a,b)=>{p.fillStyle=c;p.fillRect(x,y,a,b)}
 function oval(c,x,y,a,b){
  p.beginPath();p.ellipse(x,y,a,b,0,0,2*PI);p.fillStyle=c;p.fill()
 }
 function poly(c,pts){
  p.beginPath();p.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)p.lineTo(...pts[i])
  p.closePath();p.fillStyle=c;p.fill()
 }
 function line(c,x,y,end,v,width=1){
  p.beginPath();p.moveTo(x,y);p.lineTo(end,v);p.strokeStyle=c;p.lineWidth=width;p.stroke()
 }
 const gradient=(stops,a=0,b=h)=>{
  const g=p.createLinearGradient(0,a,0,b)
  stops.forEach(([k,c])=>g.addColorStop(k,c))
  return g
 }
 const sky=gradient([[0,'#435589'],[.205,'#e894a0'],[.386,'#ffb681'],[.524,'#ffe8af'],[1,'#8f6a87']])
 const river=gradient([[0,'#f9b38d'],[.52,'#945a78'],[1,'#21305b']],251,h)
 const rnd=x=>{const v=sin(x*343.2+16.542)*42545;return v-Math.floor(v)}
 function hill(y,col,seed){
  const pts=[]
  for(let x=-5;x<=810;x+=5)
   pts.push([x,y+sin(x*.0103+seed*5.654)*23+18*sin(x*.0188-seed)+sin(x*.046)*5-4*rnd(x+78*seed)])
  poly(col,[...pts,[810,300],[-8,300]])
 }
 function town(){
  hill(157,'#bb7989',2);hill(186,'#935875',1)
  for(let i=0;i<44;i++){
   let x=i*19-10,y=221-rnd(i+4)*32
   fill('#664568',x,y,23,251-y)
   poly('#543b62',[[x-4,y],[x+12,y-7],[x+26,y]])
   if(i%3)fill('#ffcea0',x+5,y+6,3,5)
   if(i%2)fill('#ffbea1',x+13,y+6,3,5)
   if(i%6===4){fill('#54345c',x,y-19,2,22);fill('#54345c',x-5,y-15,12,1)}
  }
  for(let i=0;i<110;i++)oval('#45335b',i*7.6,245,12,6+rnd(i+221)*8)
 }
 function railcar(x,front){
  const y=180
  fill('#54354d',x+2,y-1,121,34)
  fill('#eb9e84',x+5,y+1,115,25)
  fill('#f4cca6',x+9,y-4,85,3)
  fill('#853249',x+4,y+19,117,8)
  fill('#47284b',x+5,y+22,115,4)
  for(let j=0;j<9;j++){
   const X=x+10+j*12
   fill('#663953',X-1,y+4,11,14)
   fill(j===2||j===6?'#fee6a4':'#ffda89',X,y+5,9,12)
   if(j%3!==0){oval('#784053',X+6,y+13,2.6,2.7);fill('#784053',X+3,y+15,6,2)}
  }
  if(front)oval('#fff3bf',x+121,y+23,3,3)
 }
 function walker(x,y,color,dir,step){
  p.save();p.translate(x,y);p.scale(dir,1)
  oval('#302346',0,-41,5,6)
  poly(color,[[-4,-35],[3,-35],[5,-20],[-3,-19]])
  line('#322348',0,-20,step*7,0,4);line('#322348',2,-20,1-step*7,0,4)
  line('#382849',-1,-33,-6+6*step,-21,3)
  if(dir<0)poly('#fa9965',[[-2,-37],[-18,-35],[-13,-30],[1,-35]])
  p.restore()
 }
 let stamp=-1
 function draw(t){
  const k=Math.floor(t*(mobile?10:16))
  if(stamp===k)return
  stamp=k
  const phase=t%18
  fill(sky,0,0,w,h)
  const sun=525-6*sin(phase*.123)
  const halo=p.createRadialGradient(sun,130,15,sun,130,154)
  halo.addColorStop(0,'#ffe8acda');halo.addColorStop(1,'#ffcc9900')
  fill(halo,sun-165,-25,330,330)
  oval('#fff7d8',sun,129,46,46)
  for(let i=0;i<34;i++){
   const x=(rnd(i+3)*960-33+t*(.82+rnd(i+78)))%960-60
   const y=24+rnd(i+44)*106
   oval(i%3?'#ffc09590':'#995c7a57',x,y,18+56*rnd(i),.7+3*rnd(i+35))
  }
  town()
  const plum='#31264e'
  for(let i=0;i<6;i++){
   fill(plum,52+i*151,213,11,60)
   fill('#583859',48+i*151,218,18,10)
  }
  fill('#2f2447',0,209,800,11)
  const trainX=phase*92-202
  for(let j=0;j<4;j++)railcar(trainX-j*125,j===0)
  for(let j=0;j<5;j++){
   const x=27+208*j
   fill(plum,x,139,3,74);fill(plum,x-6,140,20,3)
   p.beginPath();p.moveTo(x,143);p.quadraticCurveTo(x+96,163,x+208,143);p.lineWidth=1.9;p.strokeStyle=plum;p.stroke()
   line(plum,x,158,x+208,158,1.4)
  }
  fill(river,0,244,800,201)
  for(let i=0;i<340;i++){
   const y=rnd(i*1.279+5),x=i%4===0?sun+(rnd(i)-.5)*(29+104*y):rnd(i+167)*w
   fill(Math.abs(x-sun)<24+64*y?'#ffde99db':i%4?'#ffc5a16e':'#2929536f',x+7*sin(t*1.8+i*.84),247+y*175,3+rnd(i+34)*24,1+1.6*y)
  }
  for(let j=0;j<14;j++)oval('#523453',j*62+11,358+sin(j*2)*3,22+j%3,6)
  const dx=min(331,phase*24+15),step=dx<331?sin(phase*8):0
  walker(dx+53,357,'#282340',1,step)
  walker(749-dx,357,'#9e395a',-1,-step)
  for(let j=0;j<39;j++){
   const x=j*25-24,y=455-(x<96||x>687?56:16)*rnd(j+72)
   for(let i=-2;i<3;i++)poly('#211e40',[[x-8,446],[x+7,446],[x+8*i+5*sin(t*2+j),y-18*i*i*.5]])
  }
  // Bird tracks cross in opposite directions over the catenary.
  for(let i=0;i<3;i++){
   const x=824-phase*48+26*i,y=79+11*sin(phase*.5)-i*9
   const wing=4*sin(t*5+i)+2
   line(plum,x-8,y-wing,x,y,2);line(plum,x,y,x+8,y-wing,2)
  }
  tex.needsUpdate=true
 }
 return {draw,tex}
}

// Projection and viewers share the actual third-floor reference frame.
export function screening(host){
 const film=short(),local=(x,y,z)=>{
  const [u,v,,,h]=libAt(x,z,0,0,3)
  return new V(u,h+y,v)
 }
 const board=new T.Mesh(new T.PlaneGeometry(4.028,2.158),new T.MeshBasicMaterial({map:film.tex,toneMapped:false}))
 board.position.copy(local(-11.016,1.768,-.607))
 board.lookAt(local(-11.016,1.768,-1.61))
 host.scene.add(board)
 const a=libAt(0,0,PI,0,3)[2]
 const chair=local(-11.13,.017,-3.637)
 const next=local(-11.804,.016,-3.637)
 let me,who=-1,elapsed=0,first=true
 function hide(){
  board.visible=false
  if(me)me.root.visible=false
 }
 function begin(){elapsed=0;first=true}
 function draw(dt,t,movie,{camera,show,hide:hideRin,focus,lens}){
  const duo=movie.pair,pr=movie.k||0
  elapsed+=dt
  board.visible=true
  film.draw(elapsed+1.081)
  const q=sin(t*.357),y=.05*q
  if(who!==host.studentId()){
   if(me){me.root.removeFromParent();me.dispose()}
   who=host.studentId();me=host.student()
   me.backpack(false);host.scene.add(me.root);first=true
  }
  me.root.visible=true
  me.root.position.copy(duo?next:chair)
  me.root.rotation.y=-a
  me.update(first?.63:dt,{time:t,seated:true})
  first=false
  const tall=camera.aspect<.92,close=duo&&(pr===2||pr===3)
  let eye=local(-11.276+.151*q,1.68+y,tall?-6.952:-5.898)
  let aim=local(-11.115,1.364,-.629)
  let fov=tall?74:42
  let depth=eye.distanceTo(aim)
  if(duo){
   const actress=show(host.scene,false,chair.x,chair.y,chair.z,a+(close?.343:.031),
    {seated:true,pose:'media',mood:.473,inside:true,look:close?1.083:.086,shy:pr===3&&elapsed>2.96,
     talking:movie.who==='凛'&&movie.talk},dt)
   actress.light.value.set(.927+.073*q,.814+.082*q,.976+.041*q)
  }else hideRin()
  if(close){
   eye=local(-11.725+y,1.235+.022*q,-2.595)
   aim=local(-11.138,1.082,-3.63)
   depth=eye.distanceTo(aim);fov=tall?49:36
   me.root.visible=false
  }else if(pr===1||pr===4){
   // The viewer can stay on a line to see the full eighteen-second loop.
   eye=local(-11.011+y*.3,1.574+y,tall?-6.531:-3.357)
   aim=local(-11.013,tall?1.61:1.594,-.612)
   depth=eye.distanceTo(aim);fov=tall?74:48
   me.root.visible=false;hideRin()
  }
  lens(eye,aim,fov)
  host.filmFrame(camera,dt,true,()=>focus(host.scene,camera,depth,close?4.78:1.3,.288),movie,false)
 }
 return {begin,hide,draw}
}
