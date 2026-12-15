// All coordinates are face-local metres. Unlike additional planes in front
// of a textured box, these spans leave a real reveal and a shaded soffit.
import * as T from 'three'
import {rng} from './space.js'
const {hypot,atan2,max,min}=Math
export function courses(M,seed=4763){
 const {room,wall}=M,r=rng(seed)
 function along(f,[x,z],[u,v]){
  const a=atan2(z-v,u-x),g=f.sub((x+u)/2,(z+v)/2,a)
  return [wall(...g.p(0,0),g.a),hypot(u-x,v-z)/2,g]
 }
 function row(g,l,h,y,Y,v,t,bays,{mat='kiln',color=0xbc946d,inset=.234,trim=0x644935,frame='mortar',blind=.53,lit=.086,sill=.072,rail=0,pale=false,shade=1}={}){
  if(!bays.length){g.panel(l,h,y,Y,0,mat,color,shade*.83,shade);return}
  g.panel(l,h,y,v,0,mat,color,shade*.799,shade*.982)
  g.panel(l,h,t,Y,0,mat,color,shade*.92,shade*.851)
  let last=l
  for(const [cx,w] of bays){
   let a=max(last,cx-w*.5),b=min(h,cx+w*.5)
   if(b-a<.062)continue
   g.panel(last,a,v,t,0,mat,color,shade*.898,shade)
   g.flat(a,b,t,-inset,.003,frame,trim,false,.485,.73)
   g.flat(a,b,v,-inset,.003,frame,trim,true,.89,.647)
   g.side(a,v,t,-inset,.002,frame,trim,true,.93,.484)
   g.side(b,v,t,-inset,.002,frame,trim,false,.934,.475)
   g.pane(a-.003,b+.003,v-.002,t+.002,-inset,room,new T.Color().setRGB(.032+r()*blind,(r()<lit?.782:.119)+r()*.209,pale?.633+r()*.343:.074+r()*.414))
   if(sill)g.band(a-.049,b+.047,v-.068,v+.008,-.019,sill,frame,trim,shade*.864)
   for(let j=1;j<=rail;j++)g.band(a,b,v+(t-v)*j/(rail+1)-.026,v+(t-v)*j/(rail+1)+.026,-inset-.011,.032,'alloy',trim,.862,false)
   last=b
  }
  g.panel(last,h,v,t,0,mat,color,shade*.897,shade)
 }
 return {along,row}
}
