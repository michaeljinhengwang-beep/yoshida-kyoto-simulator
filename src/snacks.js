// Small enough to sit on the table at Camphora. Reuse the same geometry
// and wrapper colours on the shelf and in the gift close-up.
import * as T from 'three'
import {space} from './space.js'
const {PI,cos,sin}=Math
const cream=0xfff2d8,ink=0x233d3d,jade=0x295846,gold=0xe6b45e
export function pudding(c,x,y,z,kind=0,detail=0){
 const [tea,lid,title]=[[0x89a857,jade,'抹茶'],[0xffc370,0xad523f,'たまご'],[0xe6c4a1,0x704330,'珈琲']][kind]
 const {box:b,cyl:t}=c,r=detail?28:12
 t(x,y+.006,z,.048,.047,.012,cream,r)
 t(x,y+.046,z,.056,.048,.069,tea,r)
 t(x,y+.054,z,.054,.052,.035,cream,r)
 t(x,y+.084,z,.057,.056,.01,0xfff3d8,r)
 t(x,y+.094,z,.058,.058,.009,lid,r)
 t(x,y+.101,z,.057,.058,.005,0x38493a,r)
 t(x,y+.105,z,.058,.058,.004,gold,r)
 t(x,y+.108,z,.053,.053,.004,lid,r)
 if(detail){
  t(x,y+.111,z,.037,.037,.003,gold,r)
  t(x,y+.113,z,.035,.035,.002,lid,r)
  c.ball(x-.007,y+.115,z-.003,.019,.0018,.007,cream)
  c.ball(x+.011,y+.115,z+.011,.013,.0016,.006,0x96b86e)
  b(x-.014,y+.051,z+.054,.015,.066,.003,lid)
  b(x+.013,y+.051,z+.054,.029,.039,.002,cream)
  if(detail===1)c.label(title,x+.009,y+.052,z+.056,.034,.018,0,lid,cream)
  else{
   // Draw the close-up wrapper once. A full atlas is excessive here.
   const cv=document.createElement('canvas');cv.width=160;cv.height=122
   const g=cv.getContext('2d')
   g.fillStyle='#fff4d8';g.fillRect(0,0,160,122)
   g.fillStyle='#295846';g.font='bold 25px serif';g.fillText('宇 治',38,32)
   g.font='bold 62px "Yu Mincho",serif';g.fillText(title,19,94)
   g.fillStyle='#c38236';g.fillRect(14,107,127,4)
   const tex=c.keep(new T.CanvasTexture(cv));tex.colorSpace=T.SRGBColorSpace
   const m=c.keep(new T.MeshBasicMaterial({map:tex}))
   const face=new T.PlaneGeometry(.034,.027);c.mesh(face,m,x+.009,y+.052,z+.056);face.dispose()
  }
 }
}

export function present(){
 const c=space(()=>895),{box:b,cyl:t}=c
 b(0,.002,0,.184,.004,.169,0xf4e7ce,.112)
 b(.029,.005,0,.211,.003,.18,0xfff8e9)
 pudding(c,0,.006,0,0,2)
 for(let i=0;i<2;i++){
  const x=.092+i*.027
  b(x,.01,0,.011,.004,.117,0xf8cf97,.024*i)
  c.ball(x,.011,-.056,.011,.002,.017,0xe2b27d)
  b(x,.013,.035,.019,.003,.059,cream)
  b(x,.014,.016,.019,.003,.004,jade)
 }
 c.contact(.001,-.011,0,.259,.192)
 c.finish()
 return c.group
}
export function snack(c,x,y,z,id,flavour,full){
 const {box:b,cyl:t}=c
 if(id==='matcha'){pudding(c,x,y,z,flavour,full?1:0);return}
 if(id==='melon'){
  const bread=[0xe7a444,0xb66132,0xf1c460][flavour]
  c.ball(x,y+.035,z,.078,.047,.069,bread,full?20:10)
  if(full){
   for(let s of [-1,1])for(let j=-1;j<=1;j++){
    const a=s*PI*.32
    for(let i=-3;i<3;i++){
      const line=k=>{
       const u=k*.021,v=j*.026
       return [x+cos(a)*u-sin(a)*v,y+.035+.046*Math.sqrt(Math.max(.01,1-(u*u+v*v)/.00547)),z+sin(a)*u+cos(a)*v]
      }
      c.beam(line(i),line(i+1),.0033,0xffde94,4)
    }
   }
  }
  return
 }
 if(id==='water'){
  const cap=[0x3985ac,0x38956a,0xce7235][flavour]
  const tone=[0x95d2de,0xb4c871,0xfbc272][flavour]
  t(x,y+.09,z,.043,.042,.18,tone,12)
  t(x,y+.195,z,.021,.043,.032,tone,12)
  t(x,y+.219,z,.02,.02,.02,cap,12)
  t(x,y+.117,z,.044,.044,.09,0xf2f7ed,12)
  t(x,y+.085,z,.045,.045,.016,cap,12)
  t(x,y+.151,z,.045,.045,.006,cap,12)
  if(full){
   for(let i=0;i<3;i++)t(x,y+.018+i*.017,z,.044,.044,.004,tone,12)
   c.label(['天然水','緑茶','柚子'][flavour],x,y+.126,z+.045,.047,.02,0,cap,0xf2f7ed,'sans')
  }
  return
 }
 // Fold the paper over the corners of the rice ball.
 if(flavour===2){
  b(x,y+.068,z,.084,.136,.078,cream)
  b(x,y+.131,z,.086,.018,.08,jade)
  b(x,y+.146,z,.086,.013,.05,0xb8d07a)
  b(x,y+.157,z,.086,.017,.009,0xf7efca)
  if(full)c.label('豆 乳',x,y+.078,z+.04,.069,.036,0,jade,cream,'sans')
  return
 }
 const rice=new T.CylinderGeometry(.08,.08,.064,3)
 rice.rotateX(PI*.5);rice.rotateZ(PI)
 c.mesh(rice,flavour?0xeabc8c:cream,x,y+.043,z)
 rice.dispose()
 b(x,y+.035,z,.059,.069,.066,ink)
 if(full){
  b(x,y+.066,z+.033,.048,.052,.003,cream)
  b(x,y+.088,z+.035,.048,.009,.002,flavour?0xbc5538:jade)
  c.label(flavour?'鮭':'焼',x,y+.063,z+.036,.029,.027,0,ink,cream)
 }
}
