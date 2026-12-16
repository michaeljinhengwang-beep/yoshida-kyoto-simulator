// A pair of lacquered trays at the window table. Local origin lies in
// the centre of the table. White rice and the noodle nests use the same bowl.
import * as T from 'three'
import {space,rng} from './space.js'
const {PI,sin,cos,sqrt}=Math
const ink=0x222c3c,jade=0x557962,cream=0xfff6df,black=0x381c20,red=0xac4635
function tray(udon){
 const c=space(()=>1116),{box:b,cyl:t,ball,mesh}=c,r=rng(udon?43:7)
 // Raised rim and the inlay around the foot of each bowl.
 b(0,.009,0,.508,.014,.336,black)
 b(0,.014,0,.489,.01,.32,0x733428)
 for(const s of [-1,1]){
  b(s*.251,.017,0,.011,.019,.343,0x63211c)
  b(0,.017,s*.166,.494,.019,.01,0x812e22)
 }
 function ring(x,y,z,r,d,color){
  const geo=new T.TorusGeometry(r,d,5,44)
  geo.rotateX(PI/2);mesh(geo,color,x,y,z);geo.dispose()
 }
 function dish(x,z,r,h,col,lip,fill){
  t(x,.028,z,.49*r,.49*r,.015,col,30)
  t(x,.031+h*.52,z,r,r*.462,h,col,42)
  t(x,.031+h,z,r*.977,r,.007,cream,42)
  t(x,.035+h,z,r*.904,r*.932,.003,fill,42)
  ring(x,.035+h,z,r,.0027,lip)
  ring(x,.017+h,z,r*(1-.244*.098/h),.002,lip)
  return .036+h
 }
 const x=-.026,z=-.01,y=dish(x,z,.119,.071,udon?0x337a75:ink,udon?0xb57738:0xd9ac5a,udon?0xb15b20:cream)
 function specks(x,y,z,n,w,h,colors,r0=.003){
  for(let i=0;i<n;i++){
   const v=r0*(.44+r()*.64)
   ball(x+(r()-.5)*w,y+r()*.002,z+(r()-.5)*h,v,.0019,v*.772,colors[Math.floor(r()*colors.length)],5)
  }
 }
 if(udon){
  for(let i=0;i<9;i++){
   const path=[]
   for(let j=0;j<13;j++){
    const a=(j*.45+i)*1.33,w=.053+i*.0036+.014*sin(a*(i%3+3))
    path.push(new T.Vector3(x+cos(a)*w,y+.003+.006*sin(a+i*5),z+sin(a)*w))
   }
   const strand=new T.TubeGeometry(new T.CatmullRomCurve3(path),42,.005,5,false)
   mesh(strand,[0xffdda4,0xffe9b5,0xf4c687][i%3]);strand.dispose()
  }
  // A porous rectangle of aburaage, with a slice of kamaboko.
  b(x-.028,y+.018,z,.111,.02,.091,0xc87623,.13,.076,-.047)
  specks(x-.028,y+.028,z,119,.103,.082,[0xf5b148,0x964719,0xffcb65],.0048)
  ball(x+.051,y+.015,z+.037,.034,.012,.025,0xf48d85,16)
  ball(x+.051,y+.02,z+.043,.032,.012,.021,cream,16)
 }else{
  // Clumps of rice, braised chicken and ribbons of cooked egg.
  ball(x,y,z,.105,.015,.105,cream,20)
  for(let i=0;i<79;i++){
   const a=i*2.397,r0=.093*sqrt((i+2)/82)
   const col=i%6===0?0xad5729:i%5===0?0xffedb0:i%7===0?0xd77830:i%3?0xffc44d:0xffa620
   ball(x+r0*cos(a),y+.012+.014*r()-.009*r0/.093,z+r0*sin(a),.014+.01*r(),.006+.008*r(),.009+r()*.009,col,8)
  }
  ball(x-.021,y+.031,z+.002,.031,.018,.03,0xf69717,22)
  ball(x-.032,y+.047,z+.004,.007,.0013,.003,cream,10)
  for(let i=0;i<8;i++)b(x-.048+.013*i,y+.04+.001*r(),z-.049+r()*.018,.004,.003,.038,ink,.4-r()*.8)
 }
 for(let i=0;i<17;i++){
  const a=i*2.4,u=.044+.027*cos(a)*r(),v=-.029+.028*sin(a)*r()
  ring(x+u,y+(udon?.016:.034)+r()*.006,z+v,.005,.002,[0x93b738,0x569c44,0x318539][i%3])
 }
 // A side dish of pickles, sencha, a small bowl of soup and chopsticks.
 const h=dish(-.191,-.072,.049,.021,cream,jade,0xd6bea6)
 for(let k=0;k<5;k++)t(-.211+.009*k,h+.003+k*.001,-.073,.019,.02,.005,k%2?0x89a43e:0xffc749,14,0,-.24)
 const m=dish(.164,.049,.07,.053,red,black,0x9f5126)
 for(let i=0;i<4;i++)b(.164+.032*cos(i*2),m+.003,.049+.032*sin(i*2),.023,.009,.021,cream,i*.62)
 specks(.164,m+.004,.049,15,.077,.066,[0x5a8537,0x375338],.0056)
 t(.156,.072,-.088,.042,.032,.107,jade,22)
 ring(.156,.125,-.088,.041,.0016,cream)
 t(.156,.127,-.088,.038,.038,.003,0x8c8f44,20)
 b(-.087,.028,.133,.021,.015,.039,cream,.02)
 for(let i of [-1,1]){
  const z=.133+.009*i
  c.beam([-.127,.041,z],[.118,.028,z],.0043,0xebbc79)
  c.beam([.046,.032,z],[.121,.028,z],.0053,ink)
  b(.066,.037,z,.004,.003,.01,0xe3b45c)
 }
 c.contact(0,.001,0,.51,.35)
 c.finish()
 return c.group
}
export function obon(){
 const root=new T.Group(),a=tray(false),b=tray(true)
 root.add(a,b)
 const vapour=[]
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64
 const g=canvas.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32)
 f.addColorStop(0,'#fffbde');f.addColorStop(1,'rgba(255,255,255,0)')
 g.fillStyle=f;g.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(canvas)
 for(let i=0;i<12;i++){
  const cloud=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,transparent:true}))
  root.add(cloud);vapour.push(cloud)
 }
 return {root,place(x,z,a0,key,t){
  root.visible=true;root.position.set(x+sin(a0)*.879,.848,z-cos(a0)*.879);root.rotation.y=-a0
  const side=key==='udon'?1:-1
  a.position.z=side*.23;b.position.z=-side*.23
  a.rotation.y=side<0?PI:0;b.rotation.y=side>0?PI:0
  if(key==='split'){a.rotation.y+=.236;b.rotation.y+=.236}
  for(let i=0;i<12;i++){
   const s=i<6?1:-1,v=vapour[i],u=(t*.752+i*.173)%1
   v.position.set(.046*sin(2*t+i)+.019*s,.107+.167*u,.23*s+.046*cos(t+43*i))
   v.scale.set(.038+u*.052,.071+u*.119,1);v.material.opacity=.15*sin(PI*u)
  }
 }}
}
