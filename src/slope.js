// Kiyomizu-zaka: local metres. Based on OSM way 28514434, © OpenStreetMap contributors (ODbL 1.0).
import * as T from 'three'
import {rng} from './space.js'
const {sin,cos,hypot,max,min,floor,ceil,atan2,PI}=Math
const street=[[-390.25,-149.9,81.1],[-384.27,-147.35,81.6],[-346.89,-131.38,84.7],[-337.57,-126.96,85.6],[-301.67,-104.63,87.6],[-290.23,-97.43,88.9],[-285.9,-94.12,89.8],[-277.22,-86.13,91.1],[-271.75,-81.34,91.9],[-265.57,-77.47,92.4],[-258.87,-74.63,92.9],[-251.8,-72.89,93.8],[-244.53,-72.28,94.3],[-224,-72.79,96.1],[-202,-73.32,98.39],[-190.19,-73.6,99.43],[-181,-78,100.7]]
export function slope(c,roads){
 const seed=rng(8290),{box,cyl,block,beam,mat,ball,label}=c
 const trim=mat('wood','#684133'),wood=mat('darkwood','#412b23'),pine=mat('wood','#a07651'),stone=mat('concrete','#75726b')
 const brass=0xc19a55,sumi=0x2d2824,paper=0xeedcbb
 const ax=new T.CatmullRomCurve3(street.map(([x,z,y])=>new T.Vector3(x,y,z)))
 const total=ax.getLength(),count=ceil(total/1.66)
 const way=s=>ax.getPointAt(max(0,min(s/total,1)))
 const route=[]
 function at(s){
   const p=way(s),a=way(s-.58),b=way(s+.58),r=atan2(a.z-b.z,b.x-a.x)
   return {...p,r}
 }
 const nodes=Array.from({length:count+1},(_,i)=>at(i*total/count))
 const verts=[],uv=[],idx=[]
 for(let i=0;i<=count;i++){
  let {x,y,z,r}=nodes[i]
  for(let u of [-5.36,5.36]){verts.push(x+u*sin(r),y,z+u*cos(r));uv.push(i*total/count/3.14,u/3.14)}
  route.push([x,z])
  if(!i)continue
  let {x:X,z:Z,y:Y}=nodes[i-1],dx=X-x,dz=Z-z,l=hypot(dx,dz),a=atan2(dx,dz)
  const j=i*2
  idx.push(j-2,j-1,j,j,j-1,j+1)
  roads.push({x,y,z,X,Z,Y,dx,dz,l,a,w:7.62,street:true})
  for(let side of [-1,1]){
   const d=side*2.72,rx=-atan2(Y-y,l)
   box((x+X)*.5+cos(a)*d,(y+Y)*.5-.029,(z+Z)*.5-sin(a)*d,.255,.064,hypot(l,Y-y)+.1,stone,a,0,rx)
   if(i%4===0)for(let u=-3;u<=3;u++)box((x+X)*.5+cos(a)*d+sin(a)*u*.043,(y+Y)*.5+.009-u*.043*sin(rx),(z+Z)*.5-sin(a)*d+cos(a)*u*.043,.201,.012,.022,sumi,a,0,rx)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 g.translate(280,-90,100);c.mesh(g,mat('paving',0x969289),-280,90,-100)
 c.path(route,7.62,'#fff5df')
 // Units face the walking street. Windows sit inside deep timber frames and each counter has real display items.
 const vendors=[
  ['sakaCake','抹茶年轮屋','这段坡路上有不少京菓子店。柜台上能看见一圈圈抹茶和豆乳蛋糕。',[['抹茶年轮蛋糕',480,'有细密的抹茶夹层。'],['焙茶拿铁',380,'带着焙茶香的热饮。']]],
  ['sakaTea','坂上茶铺','木格窗下的茶铺有抹茶甜点，也有可以带走的茶。',[['浓茶冰淇淋',420,'浓厚的宇治抹茶。'],['煎茶小罐',630,'把京都的清香带回宿舍。']]],
  ['sakaPot','清水烧小馆','木架上陈列着不同釉色的清水烧。店主把每一件都垫上了和纸。',[['青釉茶杯',980,'釉色像雨后的竹林。'],['小钵',850,'带手作纹路的陶钵。']]],
  ['sakaYatsu','门前八桥铺','这里是清水坂的上段，来一块刚切好的八桥吧。',[['肉桂生八桥',360,'三角形的薄皮里包着红豆馅。'],['抹茶生八桥',400,'带着一丝宇治茶的苦味。']]]
 ]
 const businesses=[
   // The two sides have independent rhythms. The four interactive counters
   // still occupy their original bays, including the stallkeeper and boards.
   ['inn','fan','shutter','tea','pickles','kiln','paper','cafe','inn','incense','shutter','fan','kiln','tea','paper','inn','pickles','incense','cafe','kiln','inn','tea','paper'],
   ['kiln','inn','cake','incense','tea','fan','pickles','shutter','paper','kiln','inn','cafe','fan','paper','pickles','inn','tea','shutter','kiln','fan','incense','sweets','tea']
 ]
 const trade={
   inn:['旅館','花月亭','東山の宿','松乃家','坂の宿','月見荘'],
   tea:['宇治茶','お茶処','抹茶堂','京茶房','青松園','茶の庭'],
   fan:['京扇子','京扇堂','扇の工房','扇  彩','京うちわ'],
   paper:['和雑貨','ちりめん','花のれん','手ぬぐい','京小物','和紙の店'],
   pickles:['京漬物','京つけもの','菜の花','千枚漬','西利庵'],
   incense:['御香','香彩堂','香の庵','白檀堂','伽羅の香'],
   cafe:['甘味処','茶屋 清水','京甘味','菓寮','白玉庵'],
   shutter:['清水坂','東山堂','小町屋','坂本屋'],
   kiln:['陶房','清水陶舗','京の器','陶芸の店','茶わん屋'],
   cake:['京菓子'],sweets:['銘菓']
 }
 const special=['京ばあむ','茶 の 菓','清 水 焼','生八ッ橋']
 const swatches={tea:0x4e6136,fan:0x692830,cafe:0x732633,shutter:0x5e4c38,inn:0x243748,paper:0x963643,kiln:0x264959,pickles:0x5b3844,incense:0x614c6e,cake:0x667b3c,sweets:0x6c3d29}
 const facades=[mat('plaster','#d3bd98'),mat('plaster','#efe7d8'),mat('plaster','#b1936e'),mat('wood','#49342c')]
 const plaster=facades[1], cedar=mat('wood','#885936'),charcoal=mat('darkwood','#30231d')
 const glassColors=[0x424747,0x504231,0x344044,0x34343b,0x575246,0x535451]
 const glazes=[0x62878a,0xddd6bf,0xa26648,0xc8d6ce,0x31475a,0xabae88,0x704b37,0x638177]
 const silk=[0xb55140,0x365f6e,0xddad67,0xe1c5a5,0x806c88,0x48724c,0x9d334d]
 const serial={}
 const pieces=new Map()
 function shape(key,make){if(!pieces.has(key))pieces.set(key,make());return pieces.get(key)}
 function store(s,width,side,id,specialty){
   const {x:X,z:Z,r:t,y}=at(s),left=side<0,r=t+(left?0:PI)
   const set=3.61+seed()*.35,x=X+side*sin(t)*set,z=Z+side*cos(t)*set
   const cs=cos(r),sn=sin(r),w=width*.5,isShop=specialty>=0
   const pos=(u,h,v)=>[x+cs*u+sn*v,y+h,z-sn*u+cs*v],p=(u,v)=>[x+cs*u+sn*v,z-sn*u+cs*v]
   const b=(u,h,v,W,H,D,m,tilt=0,rot=0)=>box(...pos(u,h,v),W,H,D,m,r+rot,0,tilt)
   const post=(u,h,v,rt,rb,H,m,n=10)=>cyl(...pos(u,h,v),rt,rb,H,m,n)
   const text=(str,u,h,v,W,H,col,bg='transparent',rot=0)=>label(str,...pos(u,h,v),W,H,r+rot,col,bg)
   const edge=(u,h,v,U,H,V,R,m,segs=6)=>beam(pos(u,h,v),pos(U,H,V),R,m,segs)
   const depth=8.2+seed()*4.3,hei=4.87+seed()*1.94+(id%9===3?1.9:0),wash=facades[id%4],step=.32
   const index=id-(left?0:7),rand=rng(83341+index*7613+side*574)
   const type=businesses[+!left][index],seq=serial[type]??0;serial[type]=seq+1
   const words=trade[type],name=isShop?special[specialty]:words[1+seq%(words.length-1)]
   const dark=swatches[type],flip=id%2===0?1:-1
   const quiet=type==='shutter'||type==='inn'
   const beamWood=[wood,trim,cedar,charcoal][(index+(left?1:2))%4]
   const sill=.295,lampWarm=[0xffdfa0,0xffca7b,0xf2e1b7][id%3]
   const deck=width-.5
   const shopfront=type==='inn'?2:type==='shutter'?3:id%5
   const rose=0x922c25,cream=0xefe4ce
   // Project onto the same road segments as the controller. Each display
   // stands at its own elevation, including the sharpest part of the bend.
   const foot=(u,v)=>{
     const [px,pz]=p(u,v)
     let best=Infinity,result=0
     for(const a of roads){
       if(!a.street)continue
       const dx=px-a.x,dz=pz-a.z,t=max(0,min(1,(dx*a.dx+dz*a.dz)/(a.l*a.l)))
       const d=(dx-a.dx*t)**2+(dz-a.dz*t)**2
       if(d<best){best=d;result=a.y+(a.Y-a.y)*t-y}
     }
     return result
   }
   // Stepped stone bases and separate upper floors. The front wall below
   // the balcony sits 1.93 m behind the first columns, opening deep bays.
   b(0,step-1.53,-depth/2,width+.15,3,depth+1.09,stone)
   b(0,step-.065,-1.3,width,.128,3.57,'stone')
   b(0,1.52,-(depth+2.08)*.5,width-.11,2.84,depth-1.9,wood)
   b(0,(hei+2.82)/2,-depth/2,width-.11,hei-2.82,depth,wash)
   b(0,1.47,-1.956,width-.25,2.55,.094,id%2?0x251b19:0x413225)
   b(0,2.71,-.65,width,.22,2.74,beamWood)
   b(0,2.93,-.36,width+.08,.29,1.44,wood)
   for(let j of [-1,1]){
    b(j*(w-.14),1.44,-1,.19,2.64,2.32,wood)
    b(j*(w-.184),hei*.524,.087,.25,hei-.24,.238,beamWood)
    b(j*(w-.184),.323,.091,.293,.466,.327,'stone')
   }
   b(0,.246,.49,width-.26,.116,.225,stone)
   for(const h of [3.13,hei-.07])b(0,h,.091,width,.162,.207,beamWood)
   const sd=flip*(w-.34)
   post(sd,hei*.48,.248,.061,.062,hei-.36,0x50463f,7)
   edge(sd,hei-.22,.248,sd,hei-.083,.819,.06,0x50463f)
   for(let i=0;i<3;i++)post(sd,.51+i*1.76,.25,.074,.074,.051,brass,7)
   function panes(u,h,v,W,H,style,lower=false){
     b(u,h,v-.035,W,H,.08,style===0?'glass':style===2?0xb09366:style===3?0x261d19:glassColors[(id+style)%6])
     for(let s of [-1,1]){
       b(u+s*W*.5,h,v+.033,.081,H+.072,.092,beamWood)
       b(u,h+s*H*.5,v+.041,W,.076,.092,beamWood)
     }
     const spacing=style===1?.147:style===3?.129:style===2?.28:.58
     let divisions=max(2,floor(W/spacing))
     for(let k=1;k<divisions;k++)b(u+(k/divisions-.5)*W,h,v+.034,style===3?.112:style===0?.061:.031,H,.069,style===3?trim:wood)
     if(style===2)for(let i=1;i<5;i++)b(u,h+(i/5-.5)*H,v+.047,W,.028,.062,beamWood)
     if(style!==3)b(u,h+H*(lower?-.21:.211),v+.067,W,.052,.076,beamWood)
     if(lower){
       b(u,h-H*.33,v+.032,W,H*.316,.091,trim)
       b(u,h-H*.18,v+.093,W,.053,.104,wood)
       b(u+W*.27,h-.098,v+.133,.042,.264,.035,brass)
     }
   }
   function blind(u,base,W,H,v){
     const hue=id%3?0x947656:0x96744d
     b(u,base+H*.5,v,W,H,.032,hue)
     for(let q=1;q<14;q++)b(u,base+q*H/14,v+.021,W,.015,.02,0x705535)
     for(let s of [-1,1])b(u+s*W*.335,base+H*.5,v+.036,.021,H,.026,0x3b2f25)
     edge(u-W/2,base,v,u+W/2,base,v,.047,0x71503c)
   }
   // Upper storeys alternate between shoji, dark shutters, bamboo shades,
   // glazed casements and narrow timber balconies.
   const top0=3.44+rand()*.21,sh=min(shopfront===2?2.03:1.77,hei-top0-.206)
   const n=max(2,floor(deck/(shopfront===3?2.67:2.01))),upperW=deck*(shopfront===3?.71:.925)
   const tw=upperW/n,screen=shopfront===2||shopfront===4
   for(let k=0;k<n;k++){
     const u=(k-(n-1)/2)*tw
     panes(u,top0+sh*.5,.069,tw-(shopfront===3?.17:.068),sh,shopfront===0?0:shopfront===1?1:shopfront===3?2:k===0&&id%2?3:4)
     if(screen&&k!==(left?0:n-1)){
       const drop=sh*(.24+rand()*.6)
       blind(u,top0+sh-drop,tw*.957,drop,.233)
     }
   }
   const ledge=shopfront===3?.185:shopfront===2?.64:.419
   b(0,top0-.074,ledge/2,upperW+.25,.149,ledge,beamWood)
   if(shopfront===2||shopfront===1){
     for(let q of [0,.6])b(0,top0+q,ledge,upperW+.228,.077,.094,wood)
     for(let u=-upperW/2;u<=upperW/2;u+=.181)b(u,top0+.3,ledge,.045,.614,.061,beamWood)
   }
   if(hei>6.39){
     const top=hei-.42
     b(0,top-.12,.038,deck*.761,.374,.097,0x29241f)
     for(let i=-14;i<=14;i++)b(i*deck*.025,top-.12,.113,.048,.397,.048,trim)
     b(0,top-.347,.14,deck*.8,.066,.117,wood)
   }
   if(shopfront===3)for(const j of [-1,1]){
     const span=deck*.108
     panes(j*deck*.423,top0+sh*.5,.081,span,sh,3)
   }

   const tile='tile',roofPitch=.24+rand()*.14
   for(let j of [-1,1]){
    const D=depth/2+.86,d=D/cos(roofPitch),top=hei+.19+D*Math.tan(roofPitch)
    b(0,top-D*Math.tan(roofPitch)*.5,-depth/2+j*D*.5,width+.18,.18,d,tile,j*roofPitch)
    b(0,hei+.018,-depth/2+j*D,width+.21,.249,.163,wood)
    if(j===1)for(let u=-w+.12;u<w;u+=.36)b(u,hei-.055,.426,.101,.136,1.09,trim,roofPitch)
   }
   b(0,hei+.34+(depth/2+.86)*Math.tan(roofPitch),-depth/2,width+.29,.289,.384,tile)
   const canvas=type==='cake'||type==='paper'||type==='cafe'||type==='pickles'
   const canopy=canvas?(id%2===0?dark:0xd1b184):tile
   const reach=canvas?1.13:id%2===0?1.34:1.18
   b(0,2.954,.534,width+.13,.136,reach+.24,canopy,.29)
   b(0,2.702,reach,width+.083,.118,.128,wood)
   if(canvas){
     b(0,2.652,reach+.086,width+.056,.198,.039,canopy)
     b(0,2.596,reach+.111,width+.056,.023,.021,canvas&&id%2?dark:cream)
     for(let i=1;i<6;i++)b((i/6-.5)*width,3.021,.54,.021,.056,reach+.19,0xb6a184,.29)
   }else{
     // Only the exposed half of each barrel tile is modelled. The
     // concealed rear and underside share the common ceramic roof plane.
     const roll=shape('tile-'+reach,()=>{
       const pp=[],iii=[]
       for(let j=0;j<=5;j++){
         const a=j*PI/5,x=.087*cos(a),y=.087*sin(a)
         pp.push(x,.41+y,-.068,x,y,reach+.069)
         const z=j*2
         if(j)iii.push(z-2,z-1,z,z-1,z+1,z,12,z-1,z+1)
       }
       pp.push(0,0,reach+.069)
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));geo.setIndex(iii);geo.computeVertexNormals()
       return geo
     })
     for(let u=-w+.12;u<w;u+=.274)c.mesh(roll,0x545458,...pos(u,2.785,0),r)
     edge(-w,2.683,reach+.124,w,2.683,reach+.124,.047,0x443a31)
   }
   for(let j=-1;j<=1;j++){
    b(j*(w-.25),2.441,.41,.099,.148,1.36,wood)
    b(j*(w-.25),2.274,.381,.092,.1,.741,beamWood,-.49)
    if(!quiet)b(j*width*.233,2.59,-.472,1.13,.042,.158,lampWarm)
   }
   // Projecting blade signs are legible from the approach. They share
   // neither the placement nor the shape of the facade plaques.
   const blade=isShop||(!quiet&&id%3!==1)||type==='inn'&&id%2===0
   if(blade){
     const u=(id%2?1:-1)*(w-1.039),zSign=1.312,H=isShop?1.57:1.22
     const bg=isShop?dark:id%4===2?0x33261f:0xe6d7b2,fg=bg===0xe6d7b2?0x3c2b1e:paper
     edge(u,3.372,.12,u,3.372,1.624,.031,0x372e28)
     edge(u,3.44+H,.12,u,3.44+H,1.624,.037,0x372e28)
     b(u,3.399+H*.5,zSign,.139,H+.08,.522,wood)
     for(const j of [-1,1])text([...words[0]].join('\n'),u+j*.077,3.4+H*.5,zSign,.446,H-.025,fg,bg,j*PI/2)
   }
   if(isShop||(!quiet&&id%4===1)){
     const signW=min(3.38,width*.6),ink=isShop?cream:0x372922,bg=isShop?charcoal:pine
     b(0,3.193,.981,signW,.589,.102,bg)
     for(const q of [-1,1])b(0,3.193+q*.287,1.038,signW,.035,.061,brass)
     text(name,0,3.19,1.046,signW*.87,.432,ink)
   }
   function lantern(u,h,v,pl,txt){
     post(u,h+.302,v,.015,.015,.27,wood,6)
     ball(...pos(u,h,v),.153,.252,.153,pl,11)
     for(const j of [-1,1])post(u,h+.22*j,v,.086,.092,.064,sumi,8)
     for(let j=-2;j<=2;j++){
       const rr=.152*Math.sqrt(1-(j*.291)**2)
       post(u,h+j*.073,v,rr,rr,.005,0x966e4e,9)
     }
     if(txt)text([...txt].join('\n'),u,h,v+.154,.128,.216,pl===rose?paper:0x442a1c)
   }
   const doorW=quiet?min(2.41,deck*.44):min(1.71,deck*.28)
   const doorU=quiet&&shopfront===2?flip*deck*.091:flip*(deck-doorW)*.5
   const counterW=deck-doorW-.134,mid=-flip*(doorW+.134)/2
   const mode=type==='inn'?2:type==='shutter'?3:id%3===1?1:0
   for(let j of [-1,1])panes(doorU+j*doorW*.243,1.442,-.19,doorW*.48,2.22,mode,true)
   if(quiet){
     for(let j of [-1,1]){
       const W=deck*.5-doorW*.5-j*doorU-.127,u=j*(deck*.5-W*.5-.014)
       if(W<.05)continue
       if(j===flip||mode===3)panes(u,1.45,-.084,W,2.23,3,true)
       else{
         b(u,1.45,-.163,W,2.28,.21,plaster)
         b(u,1.49,-.013,.431,1.26,.114,charcoal)
         text([...name].join('\n'),u,1.49,.058,.32,1.07,paper)
         b(u+.116,.948,.066,.089,.085,.018,rose)
       }
     }
     if(type==='shutter'){
       text('本日休業',doorU,1.38,-.041,.749,.212,0x39261b,0xe7d5ad)
     }else{
       lantern(doorU-.61,2.088,.42,0xfae5b7,'宿')
       b(doorU,.305,.229,doorW,.036,.512,0x534236)
     }
   }else{
     b(doorU-flip*doorW*.52,1.466,.017,.143,2.372,.19,beamWood)
     b(mid,2.345,-1.824,counterW,.356,.15,sumi)
     text(words[0]+'　・　'+name,mid,2.343,-1.731,min(2.6,counterW*.79),.233,cream)
     if(type!=='cake'&&id%3!==2)lantern(flip*(w-.557),2.051,.73,id%2?rose:0xffe4b9,words[0].slice(-2))
   }
   function curtain(title,u,W,drop,tint,panels){
     const spacing=W/panels,base=2.428,v=.392
     const ink=tint===cream?dark:paper
     edge(u-W*.5-.09,base+.027,v,u+W*.5+.09,base+.027,v,.022,wood)
     for(let j=0;j<panels;j++){
       const centre=u+(j-(panels-1)/2)*spacing
       const H=drop*(.95+.05*rand())
       const folds=shape('pleat-'+H,()=>{
          const pos=[],idx=[]
          for(let q=0;q<=8;q++){
            const x=(q/8-.5)*(spacing-.024),z=.013*sin(q*2.28)
            pos.push(x,.005,z,x-.019,-H+.016*cos(q*2.28),z+.036)
            if(q){const i=q*2;idx.push(i-2,i-1,i,i-1,i+1,i)}
          }
          const geo=new T.BufferGeometry()
          geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
          geo.setIndex(idx);geo.computeVertexNormals();return geo
       })
       c.mesh(folds,tint,...pos(centre,base,v),r)
       if(title[j])text(title[j],centre-.008,base-H*.5,v+.052,spacing*.81,min(.375,H*.62),ink)
       b(centre,base-H+.068,v+.052,spacing-.043,.011,.012,ink)
     }
   }
   // A short run of stone treads hides the raised doorstep without
   // changing the walking space. On the uphill side the street meets it.
   const low=foot(doorU,.674)
   const steps=max(0,min(5,ceil((sill-low)/.177)))
   if(steps>0){
     for(let j=0;j<steps;j++){
       const D=.13+.268*j/steps,top=sill-.012-j*.161
       b(doorU,top-.092,.341+D*.5,doorW+.149,.184,D,j%2?'stone':stone)
     }
   }
   if(type==='inn')curtain('御宿',doorU,doorW+.14,.74,dark,2)
   else if(type==='kiln'||type==='paper'||type==='incense'||type==='fan')curtain(words[0],doorU,doorW,.432,dark,words[0].length)
   else if(!quiet&&type!=='cake'){
     const short=id%3===1
     curtain(short?words[0]:name,short?doorU:mid,short?doorW:counterW*.817,short?.494:.38,isShop||id%2?dark:cream,(short?words[0]:name).length)
   }

   // Distinct trades fill the open half of each storefront. Keep products
   // below the attendant's sight line. Glaze, lids and rims are separate.
   function ceramic(u,h,v,scale,k,tall){
     const tone=glazes[(k+id+8)%8]
     const size=scale<1.15?1.07:scale<1.3?1.22:1.33
     const profile=tall?
       [[.069,0],[.087,.032],[.11,.109],[.098,.17],[.056,.215],[.047,.265],[.054,.279],[.043,.279],[.042,.24]]:
       [[.056,0],[.058,.024],[.097,.041],[.131,.121],[.108,.114],[.081,.061],[0,.047]]
     const vase=shape('pot'+size+tall,()=>new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*size,y*size)),9))
     c.mesh(vase,tone,...pos(u,h,v),r)
     if(tall)post(u,h+size*.237,v,.053*size,.053*size,.012,brass,8)
   }
   function paperFan(u,h,v,scale,k){
     const g=shape('fan'+scale,()=>new T.CircleGeometry(scale,14,.448,PI-.896))
     c.mesh(g,silk[(k+id)%silk.length],...pos(u,h,v),r)
     for(let q=0;q<=6;q++){
       const a=.45+(PI-.9)*q/6
       edge(u,h,v+.015,u+cos(a)*scale,h+sin(a)*scale,v+.015,.007,0xe1bb7b,4)
     }
     b(u,h,v,.061,.118,.045,wood)
     cyl(...pos(u,h+scale*.68,v+.019),scale*.147,scale*.147,.012,0xcd6141,9,r,0,PI/2)
   }
   function can(u,h,v,k,d=.235){
     const hue=[0x637b44,0x384637,0xaaa376,0xa45e3b,0x435368][(k+id)%5]
     post(u,h+d*.5,v,.09,.09,d,hue,9)
     post(u,h+d-.017,v,.092,.092,.037,brass,9)
     b(u,h+d*.49,v+.09,.051,.082,.005,paper)
   }
   function cake(u,h,v){
     const ring=shape('baum',()=>new T.RingGeometry(.078,.164,19))
     post(u,h+.039,v,.162,.162,.083,0x708942,14)
     post(u,h+.042,v,.165,.165,.025,0xf6d590,14)
     c.mesh(ring,0xdab877,...pos(u,h+.082,v),r,0,-PI/2)
     post(u,h+.085,v,.073,.073,.006,0x382617,12)
   }
   function cone(u,h,v){
     post(u,h+.164,v,.135,.021,.328,0xc98a4b,9)
     for(let i=0;i<4;i++)ball(...pos(u+.02*cos(i*PI),h+.366+i*.083,v),.163-i*.026,.084,.164-i*.024,i%2?0xe8ebc9:0x7a993f,8)
     post(u,h+.69,v,.005,.069,.161,0x90ac58,7)
   }
   function packs(u,h,v,n,tone){
     for(let i=0;i<n;i++){
       b(u,h+.046+.092*i,v,.372,.084,.273,tone)
       b(u,h+.046+.092*i,v,.061,.088,.28,paper)
     }
   }
   function matcha(){
     const u=mid+flip*counterW*.324
     b(u,1.436,-.632,.93,1.38,.035,0xe5dfc0)
     text('宇 治\n濃茶',u,1.677,-.609,.672,.537,0x36542f)
     b(u,1.193,-.579,.79,.451,.083,0x394d31)
     text('抹茶 ｜ 煎茶\nほうじ茶',u,1.206,-.519,.74,.294,cream)
   }
   if(!quiet){
     const kiln=type==='kiln',fan=type==='fan',tea=type==='tea'||type==='cafe',sweets=type==='cake'||type==='sweets'
     const baseMat=type==='cake'?pine:kiln?charcoal:type==='paper'?trim:beamWood
     const sideCol=mid+flip*counterW*.481
     b(mid,1.447,-1.861,counterW,2.212,.076,sweets?0xc6ab75:fan?0xbba384:kiln?0x655443:0x594632)
     const rows=fan?2:3
     for(let j=0;j<rows;j++){
       const h=.753+j*(fan?.753:.466)
       b(mid,h,-1.644,counterW-.09,.072,.532,baseMat)
       b(mid,h-.061,-1.413,counterW-.09,.039,.026,lampWarm)
       const count=fan?4:tea||kiln?6:5
       for(let i=0;i<count;i++){
         const u=mid+((i+.5)/count-.5)*(counterW-.3),H=h+.037
         if(fan)paperFan(u,H,-1.568,.478,i+j)
         else if(kiln)ceramic(u,H,-1.603,1.06+.41*rand(),i+j,j!==1)
         else if(tea)can(u,H,-1.556,i+j,.224+rand()*.103)
         else if(type==='paper'){
           b(u,H+.134,-1.56,.49,.265,.256,silk[(i+j+id)%7])
           b(u,H+.134,-1.412,.076,.261,.056,paper)
         }else packs(u,H,-1.591,1+floor(rand()*3),sweets?[0xb3894c,0x607544,0xd9ca8c][(i+j)%3]:silk[(i+j+id)%7])
       }
     }
     if(type==='paper'||type==='incense'){
       for(let i=-1;i<=1;i++){
         const u=mid+i*(counterW*.296),tone=silk[(i+id+1)%7]
         b(u,1.698,-.811,.612,1.121,.039,tone)
         b(u,1.445,-.783,.61,.187,.027,paper)
         text(type==='paper'?'花':'香',u,1.937,-.761,.31,.302,cream)
       }
     }
     // Cabinets use board feet and raised trays. Market shelves run
     // obliquely up the street. Vary their trim and storage panels.
     const counterTop=type==='cake'?1.012:kiln?.894:.966
     b(mid,(counterTop+.27)*.5,-.061,counterW,counterTop-.246,.744,baseMat)
     const slats=kiln||tea||fan
     if(slats){
       for(let i=0;i<18;i++)b(mid+((i+.5)/18-.5)*counterW,.621,.332,.054,.573,.046,wood)
     }else for(let i=0;i<4;i++){
       const u=mid+((i+.5)/4-.5)*counterW
       b(u,.642,.337,counterW*.244,.472,.065,id%2?cedar:pine)
       b(u,.777,.384,.173,.034,.037,0x4e3925)
     }
     b(mid,counterTop,-.044,counterW+.09,.077,.864,id%2?pine:trim)
     b(mid,.349,.35,counterW+.02,.11,.108,wood)
     if(tea){
       matcha()
       cone(mid-flip*counterW*.34,counterTop+.052,.112)
     }
     for(let j=0;j<5;j++){
       const u=mid+((j+.5)/5-.5)*(counterW-.12),h=counterTop+.041
       if(tea&&Math.abs(u-(mid-flip*counterW*.34))<.57)continue
       b(u,h+.032,.018,(counterW-.24)/5,.061,.474,j%2?0x432819:0x9c6843)
       if(kiln){
         for(const l of [-1,1])ceramic(u+l*.163,h+.063,.063,1.04+rand()*.19,j+l,j===2)
       }else if(type==='cake'){
         if(j%2===0){cake(u-.13,h+.06,.062);cake(u+.18,h+.06,-.041)}
         else packs(u,h+.066,.042,j===1?3:2,0x647c46)
       }else if(tea){
         for(const l of [-1,0,1])can(u+l*.21,h+.066,.057,j+l+1)
       }else if(fan)paperFan(u,h+.073,-.067,.29,j+1)
       else if(type==='sweets'){
         for(let k=-1;k<=1;k++)for(let l of [-1,1]){
           const g=shape('cinnamon',()=>new T.CylinderGeometry(.102,.106,.044,3))
           c.mesh(g,[0xf2c995,0x99ae77,0xf1e2bd][j%3],...pos(u+k*.18,h+.084,.052+.1*l),r+PI*.5)
         }
       }else if(type==='pickles'){
         post(u,h+.185,.044,.214,.189,.24,0x976341,10)
         post(u,h+.235,.044,.214,.211,.04,0x34271c,10)
         for(let i=-1;i<=1;i++)ball(...pos(u+i*.08,h+.324,.054),.073,.058,.123,[0x8f9659,0x754154,0xc3a850][j%3],6)
       }else packs(u,h+.065,.019,2+j%2,silk[(j+id)%7])
       if(isShop){
         const sku=tea?1:kiln?+(j!==2):type==='sweets'?+(j%3===1):j%2
         const price=vendors[specialty][3][sku][1]
         b(u,h+.066,.305,.263,.129,.023,paper)
         text('¥ '+price,u,h+.066,.321,.246,.099,0x322015)
       }else b(u,h+.026,.306,.214,.098,.023,paper)
     }
     if(type==='cake'){
       for(let j=-1;j<=1;j++)post(mid+j*1.16,2.567,-.619,.422,.422,.056,0x849d4f,14)
       text('お会計',sideCol-flip*.49,2.156,-1.15,.754,.218,paper,dark)
     }
     if(type==='tea'&&!isShop){
       const u=doorU
       b(u,.537,.196,doorW-.24,.133,.451,wood)
       b(u,.623,.197,doorW-.2,.071,.459,0x9c302c)
       for(const j of [-1,1])b(u+j*(doorW-.39)*.5,.397,.188,.111,.317,.346,trim)
     }
   }

   // Short nobori on the outer post. The painted face points along the
   // street rather than toward the camera. The cloth ends above the kerb.
   const outer=left?-1:1
   const showFlag=(isShop||type==='fan'||type==='kiln'||type==='paper'||type==='cafe')&&id%4!==0
   if(showFlag){
     const u=outer*(w-.366),v=.409,groundY=foot(u,v),rot=outer*PI/2
     const base=max(.481,groundY+.22),H=2.296-base
     const tone=id%2?dark:cream,letter=tone===cream?dark:cream
     const copy=type==='kiln'?'清水焼':type==='tea'?'抹茶':words[0]
     post(u,1.403,.141,.019,.021,2.048,0xb58758,6)
     edge(u,2.331,.145,u,2.331,.714,.021,0xb58758)
     b(u,base+H/2,v,.492,H,.027,tone,0,rot)
     for(const j of [-1,1]){
       text([...copy].join('\n'),u+j*.021,base+H*.54,v,.379,H*.741,letter,'transparent',j*PI/2)
       b(u+j*.021,base+.091,v,.407,.018,.014,letter,0,rot)
       b(u+j*.021,base+H-.066,v,.407,.018,.014,letter,0,rot)
     }
     b(u,base+.033,v,.47,.017,.031,brass,0,rot)
   }
   if(type==='inn'||type==='incense'){
     const u=type==='inn'?doorU+doorW*.56:doorU-flip*doorW*.42,v=.39
     b(u,.88,v,.325,.937,.307,charcoal)
     b(u,.91,v+.158,.259,.748,.012,0xf9ddb1)
     text(type==='inn'?'御\n宿':'御\n香',u,.913,v+.169,.194,.521,sumi)
     b(u,1.383,v,.411,.097,.417,wood)
     b(u,.429,v,.37,.175,.379,stone)
   }
   if(type==='kiln'||type==='cafe'||type==='inn'){
     const s=type==='inn'?flip:-flip
     const u=s*(w-.898),v=.379
     const groundY=max(.322,foot(u,v))
     if(!isShop&&!(s===-1&&id%4===0)){
       post(u,groundY+.188,v,.212,.151,.371,type==='kiln'?0x36545a:0x83614a,8)
       post(u,groundY+.369,v,.227,.227,.045,0x523d31,8)
       c.plant(...pos(u,groundY+.385,v),.654,'fern',id+11)
     }
   }
   const opening=p(0,-depth*.5+.21)
   block(...opening,width-.22,depth+.57,r)
   c.outline([p(-w,0),p(w,0),p(w,-depth),p(-w,-depth)],isShop?'#b86d41':'#9d8371')
   if(isShop){
    const [id,title,desc,items]=vendors[specialty],q=pos(0,0,1.91)
    c.vendor(id,title,q[0],y+1.503,q[2],desc,items,2.61)
    c.npc(...pos(.11,.306,-.91),PI-r,4+specialty)
    const a=w-.792
    const floorY=foot(a,1.12)
    for(const k of [-1,1]){
      const u=a+.341*k
      b(u,floorY+.553,1.05,.064,1.26,.065,trim,-.126)
      b(u,floorY+.553,.853,.064,1.26,.065,trim,.187)
    }
    b(a,floorY+.701,1.106,.772,1.103,.086,trim)
    text(title+'\n'+items[0][0]+'\n¥ '+items[0][1],a,floorY+.698,1.157,.698,.991,dark,paper)
    b(a,floorY+1.207,1.172,.647,.027,.033,dark)
    block(...p(a,1.12),.844,.44,r)
   }
   if(id%4===0){
    const v=.854,u=-w+.673,h=foot(u,v)
    post(u,h+.203,v,.279,.201,.457,0x864731)
    post(u,h+.419,v,.295,.295,.057,0x9e5d42)
    post(u,h+.448,v,.248,.248,.014,0x482c1c,8)
    const loc=pos(u,h+.437,v);c.plant(...loc,.685,'fern',id)
    c.contact(...pos(u,h,v),.73,.69)
    block(...p(u,v),.523,.552,r)
   }
 }
 const sizes=[[0,9,17,26,36,44,52,61,69,79,90,99,106,115,123,132,141,148,159,169,178,188,197,206],[0,7,16,25,34,42,53,62,71,81,88,98,107,117,126,137,147,156,164,173,184,193,200,206]]
 for(let side of [-1,1]){
  const widths=sizes[+(side===1)]
  for(let i=0;i<widths.length-1;i++){
   let a=widths[i],b=widths[i+1],s=(a+b)/2
   const shop=side>0&&i===2?0:side<0&&i===13?1:side<0&&i===19?2:side>0&&i===21?3:-1
   store(s,b-a-.034,side,i+(side>0?7:0),shop)
  }
 }
 for(const [s,d,v] of [[16,1,3],[32,-1,4],[65,.92,5],[98,.75,7],[146,-.53,3],[172,1.12,2],[187,-1.22,6],[201,-1.45,1]]){
  let {x,y,z,r}=at(s);c.npc(x+d*sin(r),y,z+d*cos(r),r-1.48,v)
 }
 function view(name,s){const p=at(s);return [name,p.x,p.z,PI/2+p.r*-1]}
 return [view('清水坂 · 门前商街',159),view('清水坂 · 石铺弯道',110),view('清水坂 · 西段',5)]
}
