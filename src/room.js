import * as T from 'three'
import {space} from './space.js'
import {finishes} from './folio.js'
// A single rented room near the main gate. The desk is a recurring shot.
export function lodgings(){
 const c=space(()=>560),scene=new T.Scene(),{desk,walnut,oak,carpets,glow}=finishes(c)
 const {box:b,cyl:cy,beam,ball}=c
 const paint=c.mat('plaster',0xebe4d6),pillow=0xeae4d9,iron=0x355557
 b(0,-.037,0,4.62,.073,5.71,'planks')
 for(const s of [-1,1]){
  b(s*2.31,1.345,0,.146,2.69,5.72,paint)
  b(s*2.227,.051,0,.039,.104,5.71,oak)
  b(s*1.68,1.356,-2.778,1.416,2.754,.142,paint)
  b(s*.969,1.517,-2.761,.072,1.735,.133,walnut)
  b(s*.441,1.536,-2.78,.034,1.578,.12,iron)
  for(let j=0;j<14;j++){
   const x=s*(.88+j*.031)
   b(x,1.44,-2.521+.032*Math.sin(j*1.7),.047,1.913,.072,j%2?carpets[2]:carpets[1])
  }
 }
 b(0,.402,-2.781,2.029,.805,.148,paint)
 b(0,2.522,-2.781,2.041,.447,.148,paint)
 b(0,.809,-2.622,2.358,.042,.311,oak)
 b(0,2.359,-2.691,2.048,.071,.119,walnut)
 b(0,1.504,-2.769,.042,1.598,.114,walnut)
 b(0,1.39,2.837,4.821,2.799,.087,paint)
 b(0,2.751,0,4.668,.121,5.749,paint)
 // Window, balcony, and the neighbouring roofs.
 for(let j=-4;j<5;j++){
  const h=2.5+Math.sin(j*6.38)
  b(j*3,h-2,-9+Math.cos(j),2.96,4,5.22,paint)
  for(let s of [-1,1])b(j*3+s*.807,h+.301,-9+Math.cos(j),1.769,.093,5.419,'tile',0,-s*.298)
  for(let k of [-.68,.68])b(j*3+k,h-.666,-6.362+Math.cos(j),.921,.821,.083,'glass')
 }
 c.tree(2.418,-2.619,-5.5,5.6,'broad')
 b(0,.997,-3.514,4.478,.058,.064,iron)
 for(let j=-12;j<=12;j++)b(j*.176,.429,-3.514,.026,1.106,.026,iron)
 b(-.219,.73,-2.095,1.711,.063,.761,desk)
 for(let s of [-1,1])b(-.219+s*.814,.356,-2.095,.062,.722,.742,oak)
 b(-.219,.563,-2.376,1.64,.256,.038,walnut)
 // Small stack of textbooks, open exercise book, railway ticket and pencil.
 for(let j=0;j<4;j++){
  const a=.068*Math.sin(j*2),z=-2.123+.016*j
  b(-.831,.775+j*.039,z,.21,.037,.281,[0x3f6572,0x933c43,0xd5bb6a,0x475884][j],a)
  b(-.831,.775+j*.039,z+.003,.208,.028,.279,pillow,a)
 }
 for(let s of [-1,1]){
  b(-.22+s*.089,.774,-1.979,.181,.019,.253,0xf5efdf,0,.041*s)
  for(let j=0;j<9;j++)b(-.22+s*.092,.789,-2.06+j*.019,.127,.002,.002,0x9ba3a2)
 }
 b(-.454,.774,-1.96,.063,.004,.139,0x387c9d,.24)
 b(-.454,.777,-1.908,.051,.002,.021,0xe6e2c2,.24)
 b(.043,.778,-1.999,.011,.012,.201,0x215589,.471)
 cy(.319,.845,-2.083,.056,.046,.163,iron,18)
 cy(.319,.93,-2.083,.051,.051,.01,0x402d1e,18)
 cy(.428,.783,-2.311,.093,.113,.049,iron,16)
 beam([.428,.788,-2.311],[.49,1.281,-2.31],.011,iron)
 beam([.49,1.281,-2.31],[.129,1.436,-2.163],.013,iron)
 cy(.128,1.379,-2.16,.045,.137,.136,iron,16)
 cy(.128,1.311,-2.16,.122,.118,.013,glow,16)
 b(-.143,.42,-1.476,.484,.065,.477,oak,-.26)
 b(-.094,.642,-1.256,.482,.413,.051,carpets[1],-.26)
 for(let s of [-1,1])for(let t of [-1,1])b(-.143+s*.156,.192,-1.476+t*.167,.041,.388,.041,iron)
 b(1.587,.163,-.823,1.084,.327,2.292,walnut)
 b(1.587,.343,-.823,1.068,.166,2.287,pillow)
 b(1.587,.459,-.566,1.097,.154,1.878,carpets[1])
 for(let j=0;j<10;j++)b(1.587,.532,-1.286+j*.154,1.112,.017,.016,pillow)
 ball(1.572,.467,-1.722,.432,.085,.217,pillow)
 b(-1.879,.903,-1.342,.455,1.811,2.096,oak)
 for(let j=0;j<5;j++){
  b(-1.641,.272+j*.31,-1.333,.328,.039,2.042,walnut)
  for(let i=0;i<28;i++)b(-1.671,.419+j*.31,-2.302+i*.069,.301,.255-.025*Math.sin(i*j),.064,[0xcfc197,0xe6e1d2,0x705454,0x457181][(i+j)%4])
 }
 b(-1.469,.254,-.019,.712,.506,.651,0xad8254);b(-1.477,.509,-.019,.115,.016,.652,0xddc19c)
 b(-1.469,.722,-.019,.633,.439,.621,0xb39269,.128)
 c.label('京 都　吉 田',-1.45,.752,.319,.501,.136,.128,'#2c3441','#bc9871')
 b(.013,.011,-.244,1.987,.016,1.76,carpets[0])
 c.finish();scene.add(c.group)
 const ambient=new T.HemisphereLight(0xe7f3ff,0xf2ce93,1.284),sun=new T.DirectionalLight(0xffe4ae,2.47),lamp=new T.PointLight(0xffd094,.749,2.4,2)
 lamp.position.set(.116,1.224,-2.153)
 sun.position.set(1.485,2.547,-4.228)
 sun.castShadow=true;sun.shadow.mapSize.set(512,512)
 Object.assign(sun.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.1,far:14})
 sun.shadow.normalBias=.011;sun.shadow.bias=-.00021
 scene.add(ambient,sun,sun.target,lamp)
 scene.background=new T.Color(0xb7def0)
 return {scene,draw(renderer,camera,t,night,part){
   const q=Math.sin(t*.182)
   scene.background.set(night?0x2b3e62:0xaacfea)
   ambient.intensity=night?.432:1.924;sun.intensity=night?.315:2.29;lamp.intensity=night?.831:.226
   renderer.shadowMap.needsUpdate=true
   if(part===1){
    camera.position.set(.255+.085*q,1.416,-1.311);camera.lookAt(-.28,.766,-1.965)
   }else{
    camera.position.set(.55+.156*q,1.413,1.587-.257*q);camera.lookAt(-.151,1.092,-2.131)
   }
   camera.fov=part===1?37:48;camera.updateProjectionMatrix()
  },dispose(){c.dispose();sun.shadow.dispose();scene.clear()}}
}
