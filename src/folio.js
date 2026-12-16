// Fine-grained surfaces for the reader spaces and the café. Physical UV
// spans, a height-derived normal and a distinct roughness at the joins.
// Generated at build-up from a stable seed, no network or additional images.
import * as T from 'three'
import {mobile} from './platform.js'
import {rng} from './space.js'
import {sketches,tree} from './calculus.js'
const {sin,cos,max,min,floor,abs,PI}=Math
const cache=new WeakMap()
function paperSurface(c,kind){
 const size=kind==='oak'?512:mobile?256:512
 const seed=rng(2416)
 const grid=size*size
 let value=new Float32Array(grid),tint=new Uint8Array(grid*4),rgb=new Uint8Array(grid*4)
 const wooden=kind==='oak',tile=kind==='acoustic'
 const grain=Float32Array.from({length:512},()=>seed()-.5)
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
  const x=i/size,y=j/size,U=x*PI*2,V=y*PI*2
  const r=seed()-.5,q=seed()-.5
  let v,h,m
  if(wooden){
   const line=V*54+.87*sin(U+sin(5*V))+.68*cos(2*U+4*V)+.22*sin(3*U+13*V)
   const ray=.47*sin(line)+.26*sin(2*line)+.22*cos(4*line)
   const wide=sin(V*8+.79*sin(U+.2*sin(4*V)))
   h=.23*ray+.094*r+.037*wide
   v=219+16*ray+6*wide+16*r+7*grain[floor(line*1.4+512)%512]
   m=167+ray*15+q*17
  }else if(tile){
   const jn=abs(x*4%1-.5)>.492||abs(y*4%1-.5)>.493
   const p=sin(U*31)*cos(V*31)>.804
   h=jn?-.34:p?-.27:r*.072
   v=jn?158:p?183:239+21*r
   m=245-q*15
  }else{
   const odd=(floor(4*x)+floor(4*y))%2
   const seam=x*4%1<.009||y*4%1<.009
   const lines=(odd?sin(U*91)+sin(U*57):cos(V*91)+cos(V*57))*.36
   const tuft=(r+q)*.61+lines*.53+grain[(odd?i:j)%512]*.27
   h=seam?-.37:tuft*.37
   v=(odd?208:218)+tuft*33-(seam?34:0)+grain[floor(x*4)+4*floor(y*4)]*14
   m=225+tuft*23
  }
  value[k]=h
  const u=min(254,max(1,Math.round(v))),z=k*4
  tint[z]=u;tint[z+1]=u;tint[z+2]=u;tint[z+3]=255
  rgb[z+3]=min(255,max(0,Math.round(m)))
 }
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
  const sx=value[j*size+(i+size-1)%size]-value[j*size+(i+1)%size]
  const sy=value[((j+size-1)%size)*size+i]-value[((j+1)%size)*size+i]
  const a=1/Math.hypot(sx,sy,1)
  rgb[k*4]=128+126*sx*a;rgb[k*4+1]=128+126*sy*a;rgb[k*4+2]=128+126*a
 }
 const tx=(a,color)=>{
  const t=new T.DataTexture(a,size,size)
  if(color)t.colorSpace=T.SRGBColorSpace
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=mobile?2:4;t.needsUpdate=true
  return c.keep(t)
 }
 const map=tx(tint,true),normalMap=tx(rgb,false)
 return (hex,span,rough)=>{
  const m=new T.MeshStandardMaterial({map,normalMap,color:hex,roughness:rough,side:T.DoubleSide})
  m.normalScale.setScalar(wooden?.29:tile?.44:.57)
  m.userData.scale=span
  m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',
     '#include <roughnessmap_fragment>\nroughnessFactor*=.26+.84*texture2D(normalMap,vNormalMapUv).a;')
  }
  m.customProgramCacheKey=()=> 'reading-fabric-1'
  return c.keep(m)
 }
}
export function finishes(c){
 if(cache.has(c))return cache.get(c)
 const timber=paperSurface(c,'oak'),weft=paperSurface(c,'floor'),ceiling=paperSurface(c,'acoustic')
 const desk=timber(0xffc474,1.34,.52),oak=timber(0xd59c63,1.84,.49),walnut=timber(0x885032,1.89,.47)
 const carpets=[0x939898,0x91a4ac,0x78899d,0xaa5963,0x596678,0x3d7293].map(x=>weft(x,2.42,.96))
 const pane=c.keep(new T.MeshPhongMaterial({color:0xb1d2dd,transparent:true,opacity:.136,shininess:108,depthWrite:false}))
 const glow=c.keep(new T.MeshBasicMaterial({color:new T.Color(1.74,1.68,1.49)}))
 const enamel=c.keep(new T.MeshStandardMaterial({color:0x778088,metalness:.39,roughness:.37}))
 const result={desk,oak,walnut,carpets,pane,enamel,glow,ceiling:ceiling(0xfff9e9,2.4,.91)}
 cache.set(c,result);return result
}
const titles=['日本の美','京の建築','山と森','日本文学','人文地理','現代史','古代都市','現代数学','熱力学','都市の記憶','近代の思想','図像学','論理と数','微分積分','平安京','草木図鑑','数学入門','社会と法','物理学','建築史','地質学','言語論','経済原論','詩と小説','集合と位相','東アジア','源氏物語','解析学']
const tints=['#712f30','#33536a','#b2ad91','#252a35','#5c7673','#9d684b','#3c3443','#736d58','#8f3c48','#345343','#f0e5c5','#bb9361','#495877','#c2c7b8','#eddfaf','#52352e']
const bookCache=new WeakMap()
function bindings(c){
 if(bookCache.has(c))return bookCache.get(c)
 const cv=document.createElement('canvas'),cols=20,rows=4
 cv.width=1280;cv.height=1024
 const t=cv.getContext('2d'),r=rng(8713)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const p=floor(r()*tints.length),title=titles[floor(r()*titles.length)]
  const ink=[2,10,11,13,14].includes(p)?'#29211c':'#fff2d2'
  t.save();t.translate(i*64,j*256)
  t.fillStyle=tints[p];t.fillRect(0,0,64,256)
  const g=t.createLinearGradient(0,0,64,0)
  for(const [u,a] of [[0,'#17070499'],[.12,'#13080c0a'],[.22,'#ffffff30'],[.5,'#ffffff0b'],[.86,'#00000004'],[.94,'#34273044'],[1,'#14131b95']])g.addColorStop(u,a)
  t.fillStyle=g;t.fillRect(0,0,64,256)
  t.fillStyle=ink;t.textAlign='center';t.font=(i%2?'bold ':'')+'18px "Yu Mincho","SimSun",serif'
  if(i%5===0){
    t.translate(26,93);t.rotate(-PI/2);t.font='bold 14px Georgia'
    t.fillText(['NATURE','CALCULUS','KYOTO','ECONOMICS'][j],0,0,122);t.rotate(PI/2);t.translate(-26,-93)
  }else for(let k=0;k<title.length;k++)t.fillText(title[k],32,43+k*20)
  if(i%3===0)for(let y of [18,21,148,151])t.fillRect(7,y,49,1.9)
  t.font='12px Georgia';t.fillText(String(1971+floor(50*r())),32,178)
  t.fillStyle='#eae5d4';t.fillRect(7,194,50,41);t.fillStyle='#343d4a'
  t.fillText(String(102+floor(700*r())),32,208);t.fillRect(7,213,50,2);t.fillText('K '+(i+1),32,229)
  t.restore()
 }
 const map=c.keep(new T.CanvasTexture(cv))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=mobile?2:4
 const m=c.keep(new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.68,vertexColors:true}))
 m.userData.noShadow=true;bookCache.set(c,m);return m
}
// Uneven individual bindings and page blocks are packed one aisle at a time.
// The carcass underneath is a collision mesh. Spines never enter the BVH.
export function volumes(c,f,x,y,z,width,rows,seed=133,step=.335,depth=.294){
 const r=rng(90295+seed),p=[],uv=[],colors=[],index=[]
 function face(a,b,d,e,id,grade){
  const low=id<0?.013:(id%20+.035)/20,hi=id<0?.025:(id%20+.965)/20
  const t=id<0?.008:1-(floor(id/20)+.01)/4,v=id<0?.01:t-.244
  const j=p.length/3
  p.push(...a,...b,...d,...e)
  uv.push(low,v,hi,v,hi,t,low,t)
  for(let q of [.81,.84,.925,.96])colors.push(q*grade,q*grade,q*grade)
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 for(let i=0;i<rows;i++)for(let s of [-1,1]){
  const base=y+i*step
  let at=-width/2+.046,id=floor(r()*80)
  while(at<width/2-.075){
   const size=min(width/2-.04-at,.041+.05*r()),h=(.67+.249*r())*(step-.027)
   if(r()>.29)id=floor(r()*80)
   const front=s*(depth+.008+r()*.035),back=front-s*.116
   const u=at+.001,w=at+size-.001,H=base+h
   const a=[u,base,front],b=[w,base,front],aa=[u,H,front],bb=[w,H,front]
   if(s>0)face(a,b,bb,aa,id,1.03)
   else face(b,a,aa,bb,id,1.03)
   const A=[u,H,back],B=[w,H,back]
   face(aa,bb,B,A,10,1.09)
   if(r()>.49)face(a,aa,A,[u,base,back],id,.56)
   else face(b,bb,B,[w,base,back],id,.57)
   at+=size+(r()<.011?.041:0)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 c.mesh(g,bindings(c),...f.v(x,0,z),f.a)
 g.dispose()
}

// The professor's chalk sketches. The plots use the same examples as the
// lesson cards. A hollow point marks the removable hole in lecture 2.
function chalk(g,i){
 const [formula,answer]=sketches[i]
 g.save()
 g.lineWidth=3;g.lineCap='round';g.lineJoin='round'
 function line(x,y,x1,y1,color='#adc9bca1',width=3){
  g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1)
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 const pale='#fffbe6',gold='#fde999',red='#ff9980'
 g.font='bold 32px "Yu Mincho",serif';g.fillStyle=gold
 g.fillText('微分積分学  Ⅰ',57,83)
 g.font='italic 91px Georgia';g.fillStyle='#b1dacc'
 g.fillText('0'+(i+1),83,210)
 line(299,37,302,292)
 g.fillStyle=pale;g.font='bold 39px "Yu Mincho",serif'
 g.fillText(tree[i][0],368,69)
 line(367,90,979,86,'#fdf3c38e',3)
 g.font='italic 53px Georgia, "Cambria Math",serif';g.fillStyle=pale
 g.fillText(formula,363,167,647)
 g.fillStyle=gold;g.fillText(answer,363,256,647)
 const [x0,x1,y0,y1,f,point]=[
  [-.5,6,-.65,2.6,x=>Math.sqrt(x-2),[2,0]],
  [-1.2,4,-1.1,6.7,x=>x+2,[2,4]],
  [-2,1,-1,8,x=>(2*x+1)**2,[0,1]],
  [-.75,4.75,-1,6,x=>(x-2)**2,[2,0]],
  [-1.7,1.7,-4.5,4.5,x=>x*x*x,[0,0]],
  [-1.5,3,-4.9,9.3,x=>x*x,[2,4]],
  [-.6,4.1,-1,8.1,x=>2*x,[3,6]],
  [-.75,4.1,-.76,5.2,x=>1+x,[2.25,3.25]]
 ][i]
 const X=x=>1073+(x-x0)*456/(x1-x0),Y=y=>281-(y-y0)*244/(y1-y0)
 line(1057,Y(0),1552,Y(0),'#d2e2cc')
 line(X(0),31,X(0),298,'#d2e2cc')
 g.fillStyle=pale;g.font='italic 30px Georgia';g.fillText(i===7?'t':'x',1546,Y(0)-9)
 g.beginPath();g.rect(1062,22,480,268);g.clip()
 if(i>=6){
  for(let u=i===6?1:0;u<point[0];u+=.084)line(X(u),Y(0),X(u)+1,Y(f(u)),'#f4db764e',4)
  if(i===6)line(X(1),Y(0),X(1),Y(2),red,4)
 }
 if(i===5||i===2)line(X(x0),Y(4*x0+(i===5?-4:1)),X(x1),Y(4*x1+(i===5?-4:1)),red,4)
 if(i===4)line(X(-.71),Y(0),X(.71),Y(0),red,4)
 g.beginPath()
 for(let j=0;j<=318;j++){
  const start=i===0?2:x0,u=start+(x1-start)*j/318
  g.lineTo(X(u),Y(f(u)))
 }
 g.lineWidth=5;g.strokeStyle=gold;g.stroke()
 const px=X(point[0]),py=Y(point[1])
 if(point[1]!==0){g.setLineDash([5,7]);line(px,Y(0),px,py,red);g.setLineDash([])}
 g.beginPath();g.arc(px,py,7,0,2*PI)
 g.fillStyle=i===1?'#21423f':red;g.fill()
 g.strokeStyle=red;g.lineWidth=3;g.stroke()
 g.restore()
}

// The lecture theatre hosts two different classes. This thin board is
// shown only during the semester, retaining the architecture tour in free play.
export function analysisBoard(c,H){
 if(typeof document==='undefined')return
 const el=document.createElement('canvas')
 el.width=1600;el.height=328
 const g=el.getContext('2d')
 function draw(i){
 const r=rng(44)
 g.fillStyle='#21423f';g.fillRect(0,0,1600,328)
 for(let i=0;i<6600;i++){
  g.fillStyle='rgba(207,239,215,'+r()*.107+')'
  g.fillRect(r()*1600,r()*328,2+r()*13,.63+r()*1.4)
 }
 if(i>=0){chalk(g,i);return}
 g.fillStyle='#f6f4d7';g.font='bold 42px "Yu Mincho",serif'
 g.fillText('微分積分学　Ⅰ',62,75)
 g.fillStyle='#e9dc8f';g.font='italic 46px Georgia'
 g.fillText('f (x)  =  x²  +  3 x',71,165)
 g.fillText("f ′ (x)  =  2 x  +  3",71,246)
 g.strokeStyle='#f9edcdaa';g.lineWidth=3.5
 g.beginPath();g.moveTo(62,94);g.lineTo(439,91);g.stroke()
 g.beginPath();g.moveTo(518,38);g.lineTo(522,292);g.stroke()
 g.fillStyle='#fff9e1';g.font='italic 48px Georgia'
 g.fillText('lim',609,148)
 g.font='italic 30px Georgia';g.fillText('h → 0',608,183)
 g.font='italic 45px Georgia';g.fillText('f (x + h)  −  f (x)',749,126)
 g.fillText('h',883,203)
 g.beginPath();g.moveTo(724,148);g.lineTo(1091,146);g.stroke()
 g.fillStyle='#f29d81';g.font='italic 38px Georgia';g.fillText('=  ?',879,265)
 g.strokeStyle='#d4e4da';g.beginPath();g.moveTo(1194,227);g.lineTo(1548,227);g.moveTo(1381,46);g.lineTo(1381,295);g.stroke()
 g.strokeStyle='#e3d685';g.beginPath()
 for(let x=-155;x<85;x++)g.lineTo(1381+x,227-(x*x*.013+x*1.01))
 g.stroke()
 g.strokeStyle='#f8937e';g.beginPath();g.moveTo(1301,308);g.lineTo(1529,74);g.stroke()
 }
 draw(-1)
 const map=c.keep(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=c.keep(new T.MeshBasicMaterial({map}))
 const o=new T.Mesh(new T.PlaneGeometry(9.933,2.058),m)
 let unit=-1
 o.topic=i=>{
  const next=sketches[i]?i:-1
  if(next===unit)return
  unit=next;draw(unit);map.needsUpdate=true
 }
 o.position.set(...H.v(0,2.682,-34.84));o.rotation.y=H.a
 o.visible=false;o.userData.noShadow=true
 c.group.add(o);c.mathBoard=o
}
