// Three compact Japanese street vehicles. True elliptical section roof,
// boxed thresholds, rounded corners, cut wheel wells, recessed light lenses.
// These cars are parked in marked spaces. They never drive through players.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,sqrt,abs,max,min,atan2,hypot,floor}=Math,Q=PI/2,both=[-1,1]
const palette=[0xeeeae3,0xd7d6d0,0xd4d7d4,0x334256,0xbec2c1,0x647d88,0xa69782,0xe7e9e5,0x383f48,0x28343e,0x944638,0x434647]
const glass=0x253340,black=0x1e2122,rubber=0x212023,silver=0xb2b8bb,light=0xc3cccd,red=0x982d27
function carGeometry(type,paint){
 const p=[],cols=[],I=[],join=new Map(),col=new T.Color()
 // Weld the rings of each curved panel. Keep separate normals at window
 // seals, shut lines and hard edges. A zero-area quad can poison the
 // neighbouring MSAA resolve, so reject it before normal generation.
 function add(v,t,k,section){
  const key=section&&section+':'+t+'|'+v.map(q=>Math.round(q*1e5)).join('/')
  if(key&&join.has(key))return join.get(key)
  const i=p.length/3
  col.set(t)
  p.push(...v);cols.push(col.r*k,col.g*k,col.b*k)
  if(key)join.set(key,i)
  return i
 }
 function tri(a,b,c){
  const i=a*3,j=b*3,k=c*3
  const u=p[j]-p[i],v=p[j+1]-p[i+1],w=p[j+2]-p[i+2],x=p[k]-p[i],y=p[k+1]-p[i+1],z=p[k+2]-p[i+2]
  if((v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2>1e-12)I.push(a,b,c)
 }
 function quad(a,b,c,d,m,k=1,section){
  a=add(a,m,k,section);b=add(b,m,k,section);c=add(c,m,k,section);d=add(d,m,k,section)
  tri(a,b,c);tri(a,c,d)
 }
 function strip(a,b,m,k=1,g){
  for(let j=1;j<a.length;j++)quad(a[j-1],a[j],b[j],b[j-1],m,k,g)
 }
 const van=type===1,sed=type===2
 const W=van?.738:sed?.881:.849,L=van?1.693:sed?2.267:2.042
 const ax=van?1.13:sed?1.334:1.276,tire=van?.276:.315,cy=tire+.051
 const sill=van?.962:sed?.906:.912,top=van?1.814:sed?1.454:1.577
 const nose=van?1.303:sed?1.074:1.214,back=van?-1.522:sed?-1.583:-1.763
 const roofBack=van?-1.378:sed?-.956:-1.376,roofNose=van?.854:sed?.219:.427
 const h0=van?.217:.235,shade=0x39434a,arc=tire+.067
 const edge=z=>W-.238*(max(0,abs(z)-L+.346)/.346)**2.805-.015*(z/L)**2
 function belt(z){
  const t=z>0?L-z:L+z
  return sill-.044*z/L-.113*(max(.0,.708-t)/.708)**1.607+(van?.046:0)
 }
 const high=z=>belt(z)+.085
 const yMin=z=>abs(abs(z)-ax)<arc+.000001?cy+sqrt(max(0,arc*arc-(abs(z)-ax)**2))+.011:h0
 const zs=new Set([-L,-L+.026,-L+.081,-L+.163,-L+.293,L-.293,L-.163,L-.081,L-.026,L,0,back,nose])
 for(let s of both){
  for(let j=0;j<=14;j++)zs.add(s*ax+arc*cos(PI*j/14))
  for(let d of both)zs.add(s*ax+d*(arc+.018))
 }
 let runs=[...zs].sort((a,b)=>a-b)
 function cross(z,s){
  let x=edge(z),b=yMin(z),h=belt(z),arch=b>.35
  return [[s*(x-.15),b,z],[s*(x-.02),b,z],[s*(x+.002),b+(arch?.011:.051),z],
    [s*(x+.017),b+(h-b)*.38,z],[s*(x+.026),b+(h-b)*.713,z],
    [s*(x+.022),h-.009,z],[s*(x+.005),h+.041,z],[s*(x-.038),h+.072,z],[s*(x-.102),high(z),z]]
 }
 const shape=[-1,-.905,-.62,-.26,0,.26,.62,.905,1]
 function deck(z){
  const s=z<0?-1:1
  const t=(z-(s<0?back:nose))/(s*L-(s<0?back:nose))
  return shape.map(v=>[(edge(z)-.102)*v,high(z)+.032*(1-v*v),z+s*(.04+.022*t)*(1-v*v)])
 }
 for(let j=1;j<runs.length;j++){
  let z=runs[j-1],v=runs[j]
  for(let s of both){
   const a=cross(z,s),b=cross(v,s)
   for(let i=0;i<8;i++){
    const cut=i===0||i===1&&!sed
    quad(a[i],b[i],b[i+1],a[i+1],cut?0x252729:paint,[.62,.8,.958,1,.955,.968,1,.963][i],(i<2?'trim':'side')+s)
   }
  }
  if(v<=back||z>=nose)strip(deck(z),deck(v),paint,1,'hood')
 }
 for(let s of both){
  const end=cross(s*L,1)
  function band(i){
   if(i===8)return deck(s*L)
   let [x,y,z]=end[i]
   return shape.map(t=>[t*x,y+(i>4?.021:.006)*(1-t*t),z+s*(.035+(i>3?.026:.009))*(1-t*t)])
  }
  for(let i=1;i<8;i++)strip(band(i),band(i+1),i===1?black:paint,i<3?.82:.967,'cap'+s)
  const u=s*(L+.068),H=belt(s*L)
  const front=s>0
  for(let h of both){
   const x=h*(edge(s*L)+.032),lens=front?light:red
   const y=H+.003
   function lamp(t,k,a=0){
    let v=.414+t*.662,wx=x*v,wy=y-.076+t*.038+(.147-.029*t)*k
    return [wx,wy,u-s*(.047*v*v-.017-a)]
   }
   quad(lamp(0,0),lamp(1,0),lamp(1,1),lamp(0,1),front?0x303844:0x8e2414)
   quad(lamp(.058,.14,.01),lamp(.961,.14,.01),lamp(.97,.887,.01),lamp(.061,.894,.01),lens,1.23)
   quad(lamp(.127,.57,.016),lamp(.956,.61,.016),lamp(.956,.79,.016),lamp(.123,.758,.016),front?0xf2f3ef:0xf34e2a,1.33)
   quad(lamp(.721,.231,.018),lamp(.947,.243,.018),lamp(.947,.475,.018),lamp(.721,.475,.018),front?0xdb892d:0xb12014)
   const outer=[h*(W+.03),y+.027,s*(L-.224)],upper=[h*(W+.01),y+.156,s*(L-.231)]
   quad(lamp(1,0),outer,upper,lamp(1,1),lens,.9)
   if(front){
    quad([x*.737,.36,u],[x*1.057,.373,u-s*.026],[x*1.073,.534,u-s*.029],[x*.863,.505,u],black)
    quad([x*.886,.409,u+s*.006],[x*1.025,.413,u-s*.019],[x*1.025,.442,u-s*.018],[x*.902,.435,u+s*.006],silver)
   }
  }
  if(front){
   const inset=van?.329:.406
   quad([-inset,.312,u],[inset,.312,u],[.336,.541,u+.008],[-.336,.541,u+.008],black)
   quad([-.245,H-.121,u+.008],[.245,H-.121,u+.008],[.298,H+.07,u+.008],[-.298,H+.07,u+.008],black)
   for(let i=0;i<4;i++)quad([-.345,.359+i*.047,u+.016],[.345,.359+i*.047,u+.016],[.345,.375+i*.047,u+.016],[-.345,.375+i*.047,u+.016],shade)
   const y=H+.022
   quad([-.337,y,u+.017],[.337,y,u+.017],[.349,y+.021,u+.017],[-.349,y+.022,u+.017],silver)
  }
 }
 // Cross-sections taper toward the roof, which joins the windscreen exactly.
 function cabin(s,t,pos){
  let tt=t*(1.078-.078*t)
  const l=back+(roofBack-back)*tt,d=nose+(roofNose-nose)*tt,z=l+pos*(d-l)
  const w=edge(z)-.102-.112*t*t-.014*t
  let v=2*pos-1,h=high(z)*(1-t)+(top-.083+.029*(1-v*v))*t
  return [s*w,h,z]
 }
 const edges=[0,.033,.064,.172,.184,.205,.493,.513,.544,.854,.921,.948,.974,1]
 const rows=[0,.054,.098,.477,.815,.887,.934,1]
 function shield(s,t){
  let [x,y,z]=cabin(1,t,s<0?0:1)
  return shape.map(i=>[i*x,y+(.032+.051*t)*(1-i*i),z+s*(.04+.026*t+.008*sin(PI*t))*(1-i*i)])
 }
 for(let s of both){
  for(let j=1;j<edges.length;j++){
   const u=edges[j-1],v=edges[j]
   const pane=j===3||j===6||j===9||j===10||j===11
   for(let i=1;i<rows.length;i++){
    let y=rows[i-1],t=rows[i]
    let inset=i>2&&i<6,ring=i>1&&i<7
    let m=j===1||j===13||!ring?paint:pane&&inset?glass:black
    quad(cabin(s,y,u),cabin(s,y,v),cabin(s,t,v),cabin(s,t,u),m,m===glass?.88+t*.18:1,'sideglaze'+s)
   }
  }
  for(let [y,t,m] of [[0,.051,black],[.051,.333,glass],[.333,.671,glass],[.671,.91,glass],[.91,.962,black],[.962,1,paint]])
   strip(shield(s,y),shield(s,t),m,1,'windscreen'+s)
 }
 function roof(k){
  const [x,y,z]=cabin(1,1,k)
  return shape.map(t=>[t*x,y+.083*(1-t*t),z+(k*2-1)*.066*(1-t*t)])
 }
 for(let i=0;i<6;i++)strip(roof(i/6),roof((i+1)/6),paint,1,'ceiling')
 for(let s of both){
  for(let z of [back+.656,.06,nose-.23]){
   const path=cross(z,s)
   for(let i=3;i<8;i++){
    const [x,y]=path[i-1],[a,b]=path[i],j=s*.005
    quad([x+j,y,z-.006],[x+j,y,z+.005],[a+j,b,z+.006],[a+j,b,z-.005],0x4f504c)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.setIndex(I);g.computeVertexNormals()
 return {g,W,L,cy,ax,tire,top,sill,nose,back}
}
export function parkingCars(c,t){
 const {owned,frame,occlude}=t,r=rng(611201)
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.268,side:T.DoubleSide})
 owned.push(material)
 const pool=new Map()
 const tireCache={}
 function car(f,kind=0,index=0,check=true){
  const key=kind*100+index,paint=palette[index%palette.length]
  if(!pool.has(key))pool.set(key,carGeometry(kind,paint))
  let {g,W,L,ax,cy,tire,top,sill,nose,back}=pool.get(key)
  if(check&&[-1,0,1].some(j=>c.solid(...f.p(0,j*(L-.703)),.786)))return false
  f.b(0,.287,0,W*1.546,.144,L*1.772,black)
  for(let h of both)for(let s of both){
   let a=s*ax,b=h*(W-.086)
   const k=Math.round(tire*100)
   tireCache[k]??=new T.TorusGeometry(tire-.078,.076,7,17)
   c.mesh(tireCache[k],rubber,...f.v(b,cy,a),f.a+Q)
   f.cy(b,cy,a,tire*.836,tire*.837,.177,rubber,13,0,Q)
   f.cy(b+h*.082,cy,a,tire*.683,tire*.682,.046,0x777b7c,12,0,Q)
   f.cy(b+h*.105,cy,a,tire*.513,tire*.523,.012,0x323538,11,0,Q)
   for(let j=0;j<3;j++)f.b(b+h*.118,cy,a,.021,.031,tire*1.215,silver,0,0,PI*j/3)
   f.cy(b+h*.126,cy,a,.062,.062,.032,silver,8,0,Q)
  }
  for(let side of both){
   for(let z of [back+.804,.343])f.b(side*(W+.043),sill-.129,z,.043,.045,.179,silver)
   f.b(side*(W+.01),sill+.13,nose-.268,.233,.037,.088,black)
   f.orb(side*(W+.086),sill+.164,nose-.234,.111,.076,.107,paint,8)
   f.b(0,.522,side*(L+.107),.378,.194,.047,0x333632)
   f.b(0,.527,side*(L+.133),.342,.156,.017,kind===1?0xd8aa2d:0xe1e5d8)
   const digits=((Math.round(Math.abs(f.p(0,0)[0]*8137+f.p(0,0)[1]*1537)))%8620+1001).toString()
   f.text('京 都 '+(kind===1?'580':'330')+'\nみ '+digits.slice(0,2)+'-'+digits.slice(2),0,.528,side*(L+.145),.325,.145,'#1f342c','transparent','sans-serif',side>0?0:PI)
   f.b(0,sill-.167,side*(L+.104),.093,.08,.026,0xa09c94)
  }
  c.mesh(g,material,...f.v(0,0,0),f.a)
  f.bl(0,0,W*2+.026,L*2-.082)
  occlude(f,0,.081,0,W*4.09,L*3.045)
  occlude(f,0,.083,0,W*2.837,L*2.369,true)
  return true
 }
 // Car positions use the same local frame as the stall markings.
 function lot(x,z,a,slots,occupied,w=2.533,side=1){
  let f=frame(x,z,a)
  t.kit.parking(f,slots,w,5.12,side,.061)
  for(let j of occupied){
   let id=floor(r()*palette.length),kind=r()<.34?1:r()<.47?2:0
   const u=(j+.5-slots/2)*w
   car(f.sub(u+(r()-.5)*.239,side*(.178*r()-.06),(side===1?0:PI)+(r()-.5)*.064+(r()<.226?PI:0)),kind,id)
  }
 }
 return {lot,car}
}
