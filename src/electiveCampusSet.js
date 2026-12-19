// Temporary orientation-week scenery in the original clock hall's local frame.
// Meshes, obstruction volumes, actor waypoints and sightlines all use metres.
import * as T from 'three'
import {space} from './space.js'

export const A=.058
const {sin,cos,PI,abs,hypot,min,max}=Math, Q=PI/2, C=cos(A),S=sin(A)
export const hall=(x,z)=>[-2.65+x*C+z*S,-57.13-x*S+z*C]
export const local=(x,z)=>[(x+2.65)*C-(z+57.13)*S,(z+57.13)*C+(x+2.65)*S]
const sides=[-1,1]
const deep=0x16383a,green=0x20615f,rail=0x819c92,steel=0x586861,alum=0xc8cebf,ivory=0xf7f1d9,gold=0xeaae39
const ink='#163330',cream='#fff7df',amber='#ffca56',petrol='#105354',red='#b43122'

// One atlas for all close-up lettering. A separate daylight material keeps
// the yellow entrance readable from the shadow of the gallery.
function posters(c){
 const page=document.createElement('canvas')
 page.width=1536;page.height=1024
 const ctx=page.getContext('2d'),texture=c.keep(new T.CanvasTexture(page))
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const material=c.keep(new T.MeshBasicMaterial({map:texture,alphaTest:.45}))
 material.userData.noShadow=true
 let u=2,v=2,row=0
 const cache=new Map()
 return (layer,x,y,z,w,h,a,text,fg=cream,bg=petrol,size=42,style='normal')=>{
   const key=[text,fg,bg,w/h,size,style].join('|')
   if(!cache.has(key)){
     const lines=text.split('\n')
     const hh=Math.ceil(size*lines.length*1.32),ww=Math.ceil(hh*w/h)
     if(u+ww+2>page.width){v+=row+4;row=0;u=2}
     if(v+hh+2>page.height)throw Error('Elective signage atlas overflow: '+text)
     ctx.fillStyle=bg;ctx.fillRect(u-2,v-2,ww+4,hh+4)
     ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center'
     ctx.font=(style==='pen'?'italic 800 ':'700 ')+size+'px "Yu Gothic","Microsoft YaHei",sans-serif'
     lines.forEach((line,i)=>ctx.fillText(line,u+ww/2,v+hh*(i+.538)/lines.length,ww*.94))
     cache.set(key,[u/page.width,1-(v+hh)/page.height,ww/page.width,hh/page.height])
     u+=ww+4;row=max(row,hh)
   }
   const [sx,sy,sw,sh]=cache.get(key),g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,sx+sw*uv.getX(i),sy+sh*uv.getY(i))
   layer.mesh(g,material,x,y,z,a);g.dispose()
 }
}

export function campusSet(scene){
 const root=new T.Group()
 root.position.set(-2.65,0,-57.13);root.rotation.y=A
 root.name='吉田 · 新生周';root.visible=false;scene.add(root)
 const layers=[],occluders=[]
 function layer(){
   const g=space(()=>720)
   root.add(g.group);layers.push(g)
   return g
 }
 const c=layer(),print=posters(c),gate=layer(),notice=layer(),publicMap=layer(),groupMap=layer(),areaMap=layer()
 const clear=c.keep(new T.MeshStandardMaterial({transparent:true,color:0x86c1cf,opacity:.19,depthWrite:false,metalness:.22,roughness:.2,side:T.DoubleSide}))
 const lamp=c.keep(new T.MeshBasicMaterial({color:0xfff4dd}))
 const ceramic=c.mat('paving',0xbebcb0),floor=c.mat('concrete',0xb5b4a9)
 const doorWood=c.mat('wood',0x92663e)
 // Each collision shape also clips the third-person camera boom. Overhead
 // signs and awnings do not affect walking or shorten the boom at foot level.
 function stop(x,z,w,d,h=2.72,low=0,g=c){
   if(low<1.9)g.block(x,z,w,d)
   occluders.push({x,z,w:w*.5,d:d*.5,h,low,g})
 }
 const sign=(text,x,y,z,w,h,fg,bg,size,a=0,g=c,style)=>print(g,x,y,z,w,h,a,text,fg,bg,size,style)
 const {box:b,cyl,beam,ball}=c

 // Glazed east vestibule. The little corridor behind it is deep enough
 // for a student to turn around and hold up a hand-lettered answer.
 b(30,.059,-18.79,5.18,.05,2.66,ceramic)
 b(30,1.746,-19.62,5.13,3.4,.12,doorWood)
 b(30,1.6,-19.53,4.8,2.7,.05,0xd1c9b3)
 b(30,1.24,-19.46,1.6,2.36,.111,deep)
 for(const side of sides){
   b(30+side*.387,1.23,-19.393,.741,2.28,.065,green)
   b(30+side*.387,1.59,-19.356,.584,1.38,.03,0x455e5c)
   b(30+side*1.88,1.44,-19.438,.797,1.21,.07,rail)
   for(let n=0;n<3;n++)b(30+side*1.88,1.17+.306*n,-19.396,.62,.245,.016,[ivory,0xe8b381,0xe5dfbb][n])
   b(30+side*2.5,1.61,-18.65,.107,3.1,2.18,green)
   b(30+side*2.5,1.63,-18.63,.112,2.86,1.95,0x5e7772)
   b(30+side*2.55,1.59,-17.52,.149,3.06,.22,deep)
   b(30+side*1.07,1.56,-17.52,.101,3.06,.113,deep)
   b(30+side*1.815,1.45,-17.513,1.39,2.56,.009,clear)
   b(30+side*.539,1.366,-17.509,.914,2.306,.013,clear)
   for(const i of [.045,1.015])b(30+side*i,1.36,-17.51,.067,2.52,.081,green)
   b(30+side*.53,2.564,-17.5,1.015,.094,.091,green)
   b(30+side*1.813,1.025,-17.483,1.381,.043,.018,alum)
   for(let i=0;i<9;i++)b(30+side*(1.2+i*.152),1.143,-17.482,.042,.042,.012,ivory)
   b(30+side*.525,.209,-17.495,1.02,.22,.092,green)
   b(30+side*.53,1.025,-17.494,1.02,.106,.09,green)
   for(let h of [.782,1.176])b(30+side*.165,h,-17.405,.042,.038,.14,alum)
   cyl(30+side*.165,.998,-17.335,.018,.018,.526,alum,12)
   b(30+side*1.805,.203,-17.481,1.411,.23,.118,deep)
 }
 b(30,2.71,-17.527,5.12,.23,.08,clear)
 b(30,2.94,-17.54,5.28,.39,.221,deep)
 b(30,3.22,-18.085,5.87,.199,3.86,green)
 b(30,3.335,-18.085,5.96,.055,3.915,rail)
 b(30,3.176,-16.139,5.82,.043,.027,alum)
 b(30,3.093,-16.863,2.07,.048,.164,lamp)
 b(30,.077,-17.093,2.55,.022,.803,0x3d5252)
 for(let i=0;i<9;i++)b(30,.092,-17.436+.085*i,2.549,.01,.016,0x657370)
 stop(30,-18.75,5.27,2.58,3.14);stop(30,-18.085,5.96,3.92,3.36,3.08)
 sign('東 棟　｜　EAST  WING',30,2.94,-17.412,3.15,.335,cream,'#113635')
 // A brass padlock joins the pull bars. Warm paper against cool metal.
 b(30,1.035,-17.328,.401,.036,.038,steel)
 cyl(30,1.004,-17.297,.022,.022,.106,alum)
 b(30,.924,-17.289,.132,.128,.051,gold)
 cyl(30,.928,-17.255,.012,.012,.021,deep,9,0,0,Q)
 b(30.569,1.614,-17.46,.802,.482,.013,ivory)
 sign('施 錠 中',30.569,1.692,-17.449,.763,.247,cream,red,46)
 sign('C L O S E D',30.569,1.478,-17.449,.69,.122,red,cream,23)
 for(const side of sides)b(30.565+side*.282,1.836,-17.438,.184,.049,.012,0xecd9a5,0,side*.194)
 // Leave space in the middle for the live actor's face and held note.
 b(32.22,1.35,-17.257,.4,.9,.23,deep)
 b(32.22,1.584,-17.128,.327,.303,.033,ivory)
 b(32.22,1.575,-17.099,.205,.174,.048,0x293733)
 b(32.22,1.704,-17.093,.108,.025,.032,0xb91411)
 stop(32.22,-17.3,.4,.4,1.88)

 // The two paths start at the same landing. Only the longer eastern one
 // has a roof. The pivoting left panel opens onto a cross path when it rains.
 b(30,.074,-14.833,8.74,.031,5.295,ceramic)
 b(32.9,.078,-6.59,3.55,.034,11.21,ceramic)
 b(32.9,.077,-.564,3.55,.031,.845,ceramic)
 for(let i=0;i<4;i++)b(32.9,.098,-11.331+i*2.95,3.52,.006,.022,0x928e7f)
 for(const side of sides){
   const x=32.9+side*1.632
   b(x,3.084,-7.914,.12,.201,13.939,green)
   b(x,.094,-6.16,.117,.022,12.22,0xd2b868)
   for(const z of [-14.6,-11.35,-8.1,-5.7,-3.16,-1.17]){
     b(x,1.585,z,.113,3.031,.139,green)
     b(x,.209,z,.278,.273,.294,floor)
     b(x,.44,z,.128,.055,.155,rail)
     stop(x,z,.218,.234,3.1)
     for(const r of sides)beam([x,2.613,z],[x,3.05,z+.46*r],.04,steel)
   }
   const spans=side<0?[[-11.35,-8.1],[-5.7,-1.17]]:[[-14.6,-1.17]]
   for(const [from,to] of spans){
     const z=(from+to)*.5,len=to-from
     b(x,.995,z,.075,.086,len,rail)
     b(x,.286,z,.072,.075,len,steel)
     b(x,.631,z,.013,.649,len,clear)
     stop(x,z,.079,len,1.035)
   }
 }
 for(let z of [-14.6,-11.35,-8.1,-5.7,-3.16,-1.17]){
   b(32.9,3.092,z,3.83,.147,.117,deep)
   b(32.9,3.007,z,1.384,.035,.084,lamp)
 }
 b(32.9,3.218,-7.8,3.86,.04,14.303,clear)
 for(let x of [31,32.3,33.5,34.8])b(x,3.242,-7.8,.056,.071,14.41,rail)
 stop(32.9,-7.8,3.85,14.36,3.29,3.005)
 b(32.9,2.687,-14.63,3.29,.503,.094,deep)
 sign('雨天連廊',32.9,2.675,-14.685,2.11,.368,cream,petrol,43,PI)
 sign('雨天連廊',32.9,2.675,-14.57,2.11,.368)
 b(32.9,2.487,-1.154,3.29,.386,.109,green)
 sign('時計台　 ↱',32.9,2.487,-1.221,2.04,.32,cream,petrol,42,PI)
 stop(32.9,-1.154,3.3,.116,2.776,2.277)
 stop(32.9,-14.63,3.3,.105,3.063,2.427)
 b(31.27,2.515,-6.9,.154,.368,2.432,green)
 sign('雨天開放',31.357,2.512,-6.9,1.726,.313,cream,petrol,43,Q)
 stop(31.27,-6.9,.168,2.432,2.8,2.32)
 // Gate slides into the two glass balustrades. The closing interlock
 // leaves it open while a player is crossing; collision tracks the leaves.
 for(const side of sides){
   const z=side*.589
   gate.box(0,1.226,z,.014,2.17,1.13,clear)
   gate.box(0,1.209,side*.039,.07,2.26,.063,green)
   for(const y of [.2,1.115,2.242])gate.box(0,y,z,.071,.097,1.138,green)
   gate.box(.055,1.18,side*.143,.071,.387,.04,gold)
 }
 gate.group.position.set(31.267,0,-6.9)
 b(32.9,.094,-6.9,2.9,.006,.117,0xccaa68)
 b(27.721,.076,-6.9,7.003,.035,2.16,ceramic)

 // Faded wayfinding signs are actual street furniture, seen from both
 // directions. No objective markers are drawn over the player's view.
 for(const side of sides){
   const x=30+3.617*side
   const tone=side<0?0x9d4428:green
   b(x,.819,-16.731,.076,1.422,.099,steel)
   b(x,.128,-16.675,.568,.135,.417,floor)
   b(x,1.694,-16.675,1.82,.548,.103,tone)
   b(x,1.389,-16.675,1.82,.082,.105,rail)
   sign(side<0?'←　球 場':'連 廊　→',x,1.7,-16.614,1.805,.513,cream,side<0?'#933a23':petrol,43)
   stop(x,-16.675,1.82,.151,1.991)
 }
 // Equipment trolley. The tubular frame, net, basketball seams, push
 // handles and four small casters are batched even while the cart moves.
 const basket=layer()
 for(const sx of sides)for(const sz of sides){
   const x=sx*.512,z=sz*.345
   basket.cyl(x,.174,z,.073,.073,.05,deep,12,0,Q)
   basket.cyl(x+.03*sx,.174,z,.034,.034,.013,steel,10,0,Q)
   basket.cyl(x,.677,z,.02,.02,.911,alum,10)
 }
 basket.box(0,.3,0,1.067,.086,.721,steel)
 for(let y of [.367,.589,.818,1.035]){
   for(const s of sides){
     basket.box(.512*s,y,0,.023,.024,.709,alum)
     basket.box(0,y,.344*s,1.044,.024,.023,alum)
   }
 }
 for(const s of sides){
   for(let j=-4;j<=4;j++)basket.box(.106*j,.708,s*.345,.009,.721,.009,steel)
   for(let j=-2;j<=2;j++)basket.box(.51*s,.708,j*.117,.009,.721,.009,steel)
   basket.box(.512*s,1.117,0,.048,.044,.729,deep)
 }
 for(let side of sides){
   basket.box(0,.666,.365*side,.713,.226,.024,green)
   sign('京 大 籠 球 部',0,.666,.381*side,.695,.206,cream,petrol,29,side<0?PI:0,basket)
 }
 const seam=new T.TorusGeometry(.1213,.0033,4,19)
 for(let k=0;k<3;k++)for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   if(k===2&&j===1&&i===0)continue
   const x=(i-1)*.272+.014*k,y=.48+.248*k,z=(j-.5)*.27
   basket.ball(x,y,z,.122,.122,.122,[0xc4612e,0xb4421d,0xdd7833][(k+j+i)%3],14)
   if(k===2)for(let n of [0,Q])basket.mesh(seam,0x4e2d23,x,y,z,n+.227*k,j+.23,i+.23)
 }
 seam.dispose()
 basket.contact(0,.085,0,1.719,1.015)
 basket.group.position.set(24,0,-7.7)
 b(23.75,.046,-7.66,1.422,.087,1.95,floor)

 // Red drinks machine at the corner, facing the approach from the east.
 const box=(x,y,z,...args)=>b(18.7+x,y,z-4.43,...args)
 box(0,.117,0,1.297,.117,.849,deep)
 box(0,1.076,0,1.374,1.853,.824,0xc73024)
 box(0,1.995,0,1.398,.049,.855,0xe6d9c1)
 box(0,1.446,.419,1.27,.982,.052,0xf0e8cf)
 box(0,1.466,.445,1.202,.869,.027,lamp)
 box(0,.406,.436,.902,.273,.073,ivory)
 box(0,.406,.477,.84,.211,.028,0x2b3432)
 box(0,.406,.491,.793,.163,.012,steel)
 box(.434,.764,.463,.323,.322,.113,deep)
 box(.462,.826,.533,.128,.021,.017,alum)
 box(.354,.693,.528,.092,.047,.034,0xeac743)
 box(-.171,.84,.428,.65,.062,.067,deep)
 sign('お 茶',18.36,.665,-3.981,.42,.179,cream,red,32)
 sign('C O L D',18.04,1.305,-4.45,.673,.162,cream,red,28,-Q)
 sign('C O L D',19.393,1.305,-4.45,.673,.162,cream,red,28,Q)
 const stock=[0x118676,0xeea33f,0x304c62,0xc43c2e,0x8cba60,0x519aca,0x8c4e37,0xb1cbd1]
 for(let j=0;j<3;j++){
   const y=1.205+.279*j
   box(0,y-.115,.506,1.171,.069,.12,alum)
   box(0,y-.126,.572,1.147,.022,.011,j?0x185a93:0xb43928)
   for(let i=0;i<9;i++){
     const x=(i-4)*.127,col=stock[(i+3*j)%stock.length]
     cyl(18.7+x,y,-3.924,.041,.041,.163,col,9)
     cyl(18.7+x,y+.094,-3.924,.019,.041,.035,ivory,9)
     cyl(18.7+x,y+.116,-3.924,.023,.023,.027,col,9)
     box(x,y+.005,.547,.057,.044,.012,ivory)
     box(x,y-.116,.597,.057,.03,.027,ivory)
   }
 }
 box(0,1.435,.595,1.24,.89,.012,clear)
 box(0,1.942,.48,1.257,.022,.094,lamp)
 for(let i=0;i<6;i++)box(.605,.317+i*.026,.423,.101,.013,.027,deep)
 stop(18.7,-4.36,1.407,1.062,2.026)
 c.contact(18.7,.053,-4.381,2.377,1.754)
 // The corner plaque is tall enough to survive a crowd at the machine.
 b(19.617,1.36,-4.442,.096,2.558,.078,steel)
 b(19.238,2.39,-4.385,1.883,.466,.09,gold)
 sign('←　時計台',19.238,2.39,-4.327,1.866,.451,ink,amber,39)
 b(20.116,2.39,-4.83,.093,.47,.99,gold)
 sign('時計台　↑',20.175,2.39,-4.83,.963,.449,ink,amber,31,Q)
 stop(19.617,-4.44,.131,.12,2.621)
 stop(19.238,-4.385,1.891,.127,2.66,2.122)
 // A matched pair of saffron seminar plates links the portico and room.
 function plate(x,y,z,w){
   for(let side of sides)b(x+side*w*.4,y+.911,z,.028,1.57,.028,deep)
   b(x,y,z,w+.12,.671,.121,deep)
   b(x,y,z+.066,w,.595,.035,gold)
   sign('01　新生研討室',x,y,z+.087,w-.011,.581,ink,amber,55)
   stop(x,z,w+.15,.169,y+.343,y-.343)
 }
 plate(0,3.81,-.096,3.282)
 b(0,4.48,-22.456,4.18,.736,.163,doorWood)
 sign('01　新生研討室',0,4.482,-22.364,3.94,.589,ink,amber,55)

 b(-5.31,2.951,-6.241,3.473,.663,.104,doorWood)
 sign('桐生ゼミ　｜　相談室',-5.31,2.951,-6.306,3.285,.526,cream,petrol,35,PI)

 // Paper notices appear only after release. A private route stays inside
 // the classroom. The team version goes on the covered crossing, and the
 // public one is posted at the locked entrance, where the mistake occurs.
 function routeNote(g,x,y,z,a,caption){
   const front=(d)=>[x+sin(a)*d,z+cos(a)*d]
   g.box(x,y,z,.802,1.07,.036,ivory,a)
   const [u,v]=front(.027)
   sign(caption,u,y+.411,v,.743,.168,cream,petrol,31,a,g)
   sign('時計台　01',u,y-.384,v,.732,.18,ink,amber,33,a,g)
   for(const s of sides)g.box(x+s*.264*cos(a),y+.513,z-s*.264*sin(a),.123,.07,.047,0xecc59d,a,s*.126)
   const line=[[-.284,.168],[-.058,.168],[-.058,-.137],[.254,-.137]]
   for(let n=0;n<line.length;n++){
     const [h,k]=line[n],p=[u+cos(a)*h,y+k,v-sin(a)*h]
     g.ball(...p,.039,.039,.038,n===3?gold:green,8)
     if(n>0){
       const [f,l]=line[n-1]
       g.beam([u+cos(a)*f,y+l,v-sin(a)*f],p,.013,green,6)
     }
   }
 }
 routeNote(groupMap,2.943,2.381,-22.328,0,'研討班')
 routeNote(publicMap,28.151,1.804,-17.427,0,'新入生案内')
 routeNote(areaMap,31.345,1.745,-9.203,Q,'連廊案内')
 notice.box(32.9,2.694,-1.03,3.284,.077,.124,gold)
 const paper=layer(),phone=layer()
 paper.box(.138,1.251,-.388,.523,.33,.017,0xefe1b7)
 paper.box(.138,1.421,-.381,.517,.018,.036,deep)
 for(let i=0;i<8;i++)paper.cyl(-.062+i*.058,1.418,-.381,.013,.013,.046,steel,7,0,0,Q)
 sign('← 時計台',.136,1.249,-.402,.51,.224,'#24525c','#f9edcc',38,PI,paper,'pen')
 phone.box(.219,1.251,-.364,.087,.164,.015,deep,0,0,-.339)
 phone.box(.219,1.254,-.354,.077,.15,.009,lamp,0,0,-.339)
 phone.ball(.19,1.308,-.398,.011,.011,.009,rail,8)
 function attach(g,actor){
   if(actor&&g.group.parent!==actor)actor.add(g.group)
   g.group.visible=!!actor
 }
 paper.group.visible=phone.group.visible=false
 for(let g of layers)g.finish()
 // Keep the old lawns intact outside story mode. Ground cover uses its
 // own instance buffers, so only move blades under the temporary pavers.
 let masked=[],maskedWorld=null
 function clearMask(){
   for(const [attr,offset,y] of masked){attr.array[offset]=y;attr.needsUpdate=true}
   masked=[];maskedWorld=null
 }
 function cover(world){
   if(world===maskedWorld)return
   clearMask();maskedWorld=world
   scene.traverse(obj=>{
     // Each low azalea card uses six vertices from the upper-left atlas
     // quadrant (understory.js). Only tuck away cards on the new path.
     if(obj.material?.userData?.canopy){
       const {position:attr,uv}=obj.geometry.attributes
       for(let i=0;uv&&i+5<attr.count;i++){
         if(attr.getX(i)<24||attr.getX(i)>35||attr.getZ(i)< -65||attr.getZ(i)> -52)continue
         if(abs(uv.getX(i)-.008)>.0001||abs(uv.getY(i)-.508)>.001||abs(uv.getY(i+4)-.992)>.001)continue
         const [u,v]=local((attr.getX(i+2)+attr.getX(i+3))*.5,(attr.getZ(i+2)+attr.getZ(i+3))*.5)
         if(u<30.39||u>35||v< -4.2||v>1.2||Math.max(attr.getY(i),attr.getY(i+4))>1.67)continue
         for(let k=0;k<6;k++){
           masked.push([attr,(i+k)*3+1,attr.getY(i+k)])
           attr.setY(i+k,attr.getY(i+k)-9)
         }
         attr.needsUpdate=true;i+=5
       }
     }
     if(obj.userData.groundcover!==1||!obj.instanceMatrix)return
     const mat=obj.instanceMatrix,buf=mat.array
     for(let k=12;k<buf.length;k+=16){
       if(buf[k]<16||buf[k]>36||buf[k+2]>-56||buf[k+2]<-78)continue
       const [u,v]=local(buf[k],buf[k+2])
       if((abs(u-30)<4.52&&abs(v+14.82)<2.79)||(abs(u-32.9)<1.87&&abs(v+6.2)<6.14)||
          (abs(u-27.72)<3.62&&abs(v+6.9)<1.2)||(abs(u-23.75)<.846&&abs(v+7.66)<1.08)){
         masked.push([mat,k+1,buf[k+1]]);buf[k+1]-=.35;mat.needsUpdate=true
       }
     }
   })
 }
 function limitCamera(eye,end){
   if(!root.visible)return false
   const [x,z]=local(eye.x,eye.z),[u,v]=local(end.x,end.z),y=eye.y
   if(x< -8||x>43||z< -28||z>10)return false
   let reach=1
   const axis=(p,d,s)=>{
     if(abs(d)<.00001)return abs(p)<=s?[-1,2]:[1,-1]
     const t=-p/d,t2=abs(s/d);return [t-t2,t+t2]
   }
   function test(cx,cz,w,d,low,h){
     const r=.118
     if(abs(cx-x)>w+r+abs(u-x)||abs(cz-z)>d+r+abs(v-z))return
     const [a,b]=axis(x-cx,u-x,w+r),[e,f]=axis(z-cz,v-z,d+r)
     const [i,j]=axis(y-(h+low)/2,end.y-y,(h-low)/2+r)
     const start=max(0,a,e,i)
     if(start<min(reach,b,f,j))reach=max(0,start-.016)
   }
   for(const o of occluders)test(o.x,o.z,o.w,o.d,o.low,o.h)
   test(gate.group.position.x,gate.group.position.z,.083,1.156,0,2.292)
   test(basket.group.position.x,basket.group.position.z,.562,.389,0,1.133)
   if(reach<1)end.lerp(eye,1-reach)
   return reach<1
 }
 function solid(x,z,r=.245){
   if(!root.visible)return false
   const [u,v]=local(x,z)
   if(u<17||u>36||v< -21||v>2)return false
   return c.solid(u,v,r)||(abs(u-gate.group.position.x)<.094+r&&abs(v-gate.group.position.z)<1.155+r)
     ||(abs(u-basket.group.position.x)<.543+r&&abs(v-basket.group.position.z)<.363+r)
 }
 function show(world,s,dt,P,moved){
   cover(world)
   root.visible=true
   const [u,v]=local(P.x,P.z)
   const publish=s.step>=5
   notice.group.visible=publish&&s.scope!=='group'
   publicMap.group.visible=publish&&s.scope==='public'
   groupMap.group.visible=publish&&s.scope==='group'
   areaMap.group.visible=publish&&s.scope==='area'
   const slide=gate.group.position
   slide.x=31.348
   const go=s.rain?-9.32:-6.9
   // Never close on someone standing in the side opening.
   const delta=Math.sign(go-slide.z)*min(3.6*dt,abs(go-slide.z))
   if(delta<0||abs(u-slide.x)>.48||abs(v-slide.z-delta)>1.52)slide.z+=delta
   const wheels=basket.group.position
   const want=moved?23.861:24,target=moved?-5.341:-7.7
   const t=min(1,dt*1.96/max(.012,abs(target-wheels.z)))
   const x=wheels.x+t*(want-wheels.x),z=wheels.z+t*(target-wheels.z)
   if(abs(u-x)>.88||abs(v-z)>.75)wheels.set(x,0,z)
 }
 function hide(){root.visible=false;clearMask()}
 function dispose(){hide();scene.remove(root);layers.forEach(g=>g.dispose())}
 return {root,show,solid,limitCamera,hide,dispose,notebook:r=>attach(paper,r),handset:(r,on)=>attach(phone,on?r:null)}
}
