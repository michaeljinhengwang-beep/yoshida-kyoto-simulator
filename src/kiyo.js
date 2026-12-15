import {slope} from './slope.js'
import {grove} from './grove.js'
import * as T from 'three'
import raw from './kiyoDem.json'
import {rng} from './space.js'
const {PI,sin,cos,min,max,hypot,atan2,abs,ceil,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t
function dem(x,z){
 const i=clamp((x+400)*.25,0,224.99),j=clamp((z+390)*.25,0,262.99),u=floor(i),v=floor(j)
 return mix(mix(raw[v][u],raw[v][u+1],i-u),mix(raw[v+1][u],raw[v+1][u+1],i-u),j-v)
}
export default function build(c){
 const {box,beam,cyl,block,mat,mesh,spot,outline,tree,bush,label}=c, rnd=rng(187),H=115.7
 const wood=mat('darkwood','#5a3d30'),oak=mat('wood','#83634a'),deck=mat('wood','#ba9572'),gold=0xc89c58,verm=mat('red','#b93219'),roofM=mat('wood','#49392f'),mineral=mat('stone','#b2aaa0')
 const roads=[],paths=[
 [[-181,-78,100.7],[-166,-71.7,101.5],[-159,-68.5,104.6],[-145,-62,104.6],[-135,-54,108.6],[-121,-45,110.6],[-98,-44,112.2],[-72,-32,113.7],[-70,-18,114.4],[-68,0,115],[-52,8,H],[-40,9,H],[-22,12,H],[-13,11.6,H],[1.9,10.5,H],[19,8.25,H],[26,1,H],[35,-8,H],[46,-5,H],[48,0,H],[48,20,H],[47,36,H],[50,42,H],[48,55,111],[44,67,108],[32,86,103],[18,101,99],[1,96,94],[3,75,92],[16,56,96],[23,52,97.2],[23,41,97.2],[15,36,97.6],[4,35,97.8],[-13,36,99],[-35,31,100.8],[-55,24,103],[-87,10,103.5],[-119,7,102.3],[-153,-3,101.4],[-179,-17,99.7],[-182,-40,99.7],[-181,-78,100.7]],
 [[-98,-44,112.2],[-96,-30,112.4],[-103,-17,112.3],[-123,-16,112],[-127,-26,111.1],[-122,-39,110.6],[-121,-45,110.6]],
 [[35,-8,H],[32,3,111],[28,19,104.4],[24,34,98.4],[23,41,97.2]],
 [[1,96,94],[1,114,96],[8,133,100],[18,153,103.8]]
 ]
 for(const [i,list] of paths.entries()){
  c.path(list.map(([x,z])=>[x,z]),i?2.8:4)
  for(let j=0;j<list.length-1;j++){
   const [x,z,y]=list[j],[X,Z,Y]=list[j+1],dx=X-x,dz=Z-z,l=hypot(dx,dz),a=atan2(dx,dz)
   roads.push({x,z,y,X,Z,Y,dx,dz,l,a,w:i?2.85:j<17?5:j>20?3.3:3.4})
  }
 }
 c.fine=true
 const shops=slope(c,roads)
 c.fine=false
 // Keep small decorative shop geometry out of distant views.
 let storefronts
 c.tick((_,dt,cam)=>{
   if(!cam)return
   if(!storefronts){
    storefronts=[]
    for(let m of c.group.children){
     const s=m.geometry?.boundingSphere
     if(!s||m.userData.panorama||s.radius>110)continue
     // Keep tall silhouettes. Distant single leaves, wares and the valley floor are not visible from the approach.
     const r=m.userData.fine?52:s.center.x< -155&&s.center.z< -39?151:
      m.material.alphaTest>0?172:s.center.y+s.radius<111?161:262
     storefronts.push([m,s,(s.radius+r)**2])
    }
   }
   for(const [m,s,limit] of storefronts)m.visible=s.center.distanceToSquared(cam.position)<limit
 })
 function nearest(x,z){
  let d=1e9,y=0,road
  for(let r of roads){
   if(r.street&&(x> -155||z>-46))continue
   const dx=x-r.x,dz=z-r.z,t=clamp((dx*r.dx+dz*r.dz)/(r.l*r.l),0,1),dd=(dx-r.dx*t)**2+(dz-r.dz*t)**2
   if(dd<d){d=dd;road=r;y=mix(r.y,r.Y,t)}
  }
  return {d:Math.sqrt(d),r:road,y}
 }
 const da=.16,co=cos(da),si=sin(da)
 const local=(x,z)=>[x*co-z*si,x*si+z*co], to=(x,z)=>[x*co+z*si,-x*si+z*co]
 function board(x,z){
  let [u,v]=local(x,z)
  return (abs(u)<=17.4&&v>-10&&v<16.47)||(abs(u)<=7.95&&v>=15.6&&v<=25.82)||(x>=44.3&&x<58&&z>21.2&&z<40)
 }
 function surface(x,z){
   const [u,v]=local(x,z)
   let y=dem(x,z)
   if(abs(u)<18&&v>-13&&v<30)y=min(y,114.4,114.4-(v-9)*.84)
   if(x>42&&x<62&&z>18&&z<42)y=min(y,H-1.25)
   const f=nearest(x,z),s=clamp((f.d-f.r.w*.6)/(f.r.street?12:4),0,1)
   return mix(f.y-(f.r.street?.37:.18),y,s*s*(3-2*s))
 }
 const height=(x,z)=>{if(board(x,z))return H;const f=nearest(x,z);return f.d<f.r.w*.56?f.y:surface(x,z)}
 const walkable=(x,z)=>{
   if(board(x,z))return true
   let f=nearest(x,z)
   return f.d<=f.r.w*.53||hypot(x+109,z+27)<15||hypot(x+151,z+65)<11||hypot(x-22,z-47)<4
 }
 function ground(x0,z0,x1,z1,step,id){
  let nx=ceil((x1-x0)/step),nz=ceil((z1-z0)/step),g=new T.PlaneGeometry(x1-x0,z1-z0,nx,nz)
  g.rotateX(-PI/2);g.translate((x0+x1)*.5,0,(z0+z1)*.5)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);p.setY(i,step===1?surface(x,z):dem(x,z)-1.55);g.attributes.uv.setXY(i,x*.245,z*.245)}
  g.computeVertexNormals();const cx=(x0+x1)*.5,cz=(z0+z1)*.5;g.translate(-cx,0,-cz);mesh(g,id,cx,0,cz)
 }
 for(let x=-387;x<105;x+=41)for(let z=-218;z<182;z+=50)ground(x,z,x+41,z+50,1,mat('forest','#524931'))
 ground(-397,-390,475,-214,5,'grass');ground(-397,178,475,602,5,'grass')
 ground(-397,-218,-383,181,5,'grass');ground(101,-217,470,181,5,'grass')
 function fence(x,z,y,X,Z,Y,w,red=false){
  const l=hypot(X-x,Z-z),n=ceil(l/2.25),a=atan2(X-x,Z-z),m=red?verm:wood
  for(let i=0;i<=n;i++){
   let t=i/n,px=mix(x,X,t),pz=mix(z,Z,t),py=mix(y,Y,t)
   box(px,py+.55,pz,w,1.21,w,m,a);box(px,py+1.171,pz,w+.048,.069,w+.048,0x53534b,a)
  }
  for(let h of [.29,.7,1.02])box((x+X)/2,(y+Y)/2+h,(z+Z)/2,w*.8,h===1.02?w:.08,hypot(l,Y-y),m,a,0,-atan2(Y-y,l))
 }
 for(const [i,r] of roads.entries()){
   const {x,z,X,Z,dx,dz,y,Y,a,w,l}=r
   if(r.street)continue
   if(board((x+X)*.5,(z+Z)*.5)&&board(x,z)&&board(X,Z))continue
   let stairs=abs(Y-y)/l>.22,n=stairs?ceil(abs(Y-y)/.155):1
   const m=i>=11&&i<=15?deck:'paving'
   for(let j=0;j<n;j++){
    let k=(j+.5)/n
    if(board(x+dx*k,z+dz*k)&&board(x,z)&&board(X,Z))continue
    box(x+dx*k,mix(y,Y,k)-(board(x,z)||board(X,Z)?.196:.17),z+dz*k,w,.34,(stairs?l:hypot(l,Y-y))/n+.035,m,a,0,stairs?0:-atan2(Y-y,l))
   }
   for(let s of [-1,1]){
    const ox=cos(a)*s*w*.49,oz=-sin(a)*s*w*.49
    if(i<10||i>22)box((x+X)/2+ox,(y+Y)*.5-.051,(z+Z)/2+oz,.16,.19,hypot(l,Y-y),mineral,a,0,-atan2(Y-y,l))
    if((stairs||i>=23&&i<=36||i===10||i===11)&&!(i>=29&&i<=33))fence(x+ox,z+oz,y,X+ox,Z+oz,Y,.115)
   }
 }
 function frame(x,z,a=0){
  const C=cos(a),S=sin(a),p=(u,v)=>[x+C*u+S*v,z-S*u+C*v]
  const b=(u,y,v,w,h,d,m,r=0,l=0,t=0)=>{let [px,pz]=p(u,v);box(px,y,pz,w,h,d,m,a+r,l,t)}
  const post=(u,y,v,r,h,m)=>{let [px,pz]=p(u,v);cyl(px,y,pz,r,r*1.07,h,m,12)}
  const stop=(u,v,w,d)=>{let [px,pz]=p(u,v);block(px,pz,w,d,a)}
  const sign=(u,y,v,str,w,h,fg=0xffdf94,bg=0x291e1a)=>{let [px,pz]=p(u,v);label(str,px,y,pz,w,h,a,fg,bg)}
  const edge=(u,y,v,U,Y,V,r,m)=>{let [px,pz]=p(u,v),[qx,qz]=p(U,V);beam([px,y,pz],[qx,Y,qz],r,m,7)}
  function roof(w,d,y,h,style='tile',ridge=.46){
    const heavy=w>30,goldEdge=style!=='tile',t=heavy?.79:.27
    let A=[],I=[],UV=[],N=heavy?32:16,L=10
    for(let k=0;k<4;k++){
     let prev
     for(let j=0;j<=L;j++){
      let l=j/L,W=w/2*(1-l+l*ridge),D=d/2*(1-l)
      for(let i=0;i<=N;i++){
       const f=i*2/N-1,px=k===0?f*W:k===1?W:k===2?-f*W:-W,pz=k===0?D:k===1?-f*D:k===2?-D:f*D
       const q=j===0?1:1-l
       const py=y+h*(heavy?l*.39+l*l*1.47-l*l*l*.86:l*.44+l*l*.56)+Math.pow(abs(f),5)*h*.104*q
       const n=A.length/3
       A.push(px,py,pz);UV.push((k%2?pz:px)/3,l*d/5.5)
       if(j&&i)I.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
       if(j===0&&i){
         let dx=px-prev[0],dz=pz-prev[2],dh=py-prev[1]
         b((px+prev[0])*.5,(py+prev[1])/2-t*.5,(pz+prev[2])*.5,t*.84,t,hypot(dx,dz,dh)+.043,heavy?roofM:wood,atan2(dx,dz),0,-atan2(dh,hypot(dx,dz)))
         edge(...prev,px,py,pz,t*.21,heavy?0x413027:0x384246)
       }
       if(i===0&&j){let off=n-(N+1);edge(...A.slice(off*3,off*3+3),px,py+.07,pz,t*.23,heavy?0x39332d:0x596062)}
       prev=[px,py,pz]
      }
     }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals()
    mesh(g,style,x,0,z,a)
    b(0,y+h+.1,0,w*ridge+.42,t*.81,t*1.22,heavy?wood:'tile')
    for(let s of [-1,1]){b(s*(w*ridge/2+.13),y+h+t*.52,0,t*.39,t*1.46,t*1.39,'iron');post(s*w*ridge/2,y+h+t,0,t*.185,t*.63,goldEdge?gold:'copper')}
    for(let s of [-1,1]){
     b(s*(w*.5-.89),y-t-.1,0,.25,.28,d-2,heavy?wood:verm)
     for(let i=-d/2+.46;i<d/2-.28;i+=heavy?.47:.36)b(s*(w*.5-.73),y-t-.005,i,1.32,.142,.135,heavy?oak:0xe6c48a)
     b(0,y-t-.10,s*(d*.5-.85),w-2,.28,.25,heavy?wood:verm)
     for(let i=-w/2+.52;i<w/2-.23;i+=heavy?.47:.36)b(i,y-t-.005,s*(d/2-.73),.135,.142,1.32,heavy?oak:0xe6c48a)
    }
  }
  return {b,post,stop,sign,edge,roof,p}
 }
 const f=frame(0,0,da),{b,post,edge,stop}=f
 outline([to(-17,-14),to(17,-14),to(17,16),to(8,16),to(8,25.8),to(-8,25.8),to(-8,16),to(-17,16)],'#986143')
 // The lake of air beneath the platform stays open. Six uprights per row, three rows, interlocked stretchers.
 for(let j=0;j<3;j++){
  let z=15+j*4.8
  for(let i=0;i<6;i++){
   let x=-7.38+i*2.95,[X,Z]=to(x,z),lo=min(H-2,surface(X,Z)-1.2)
   post(x,(H+lo)/2,z,.33,H-lo,wood)
   for(let k=0;k<5;k++){if(j===0)b(x,H-1.6-2.4*k,19.4,.24,.4,12.4,oak)}
   b(x,H-.59,z,.8,.37,.82,oak);b(x,H-.85,z,.65,.29,.71,wood)
  }
  for(let k=0;k<5;k++)b(0,H-1.95-2.4*k,z,16.38,.38,.25,k%2?oak:wood)
 }
 for(let i=-5;i<=5;i++)if(abs(i)>2){post(i*3.18,H-9,14.9,.36,17.92,wood);b(i*3.18,H-2,10.2,.28,.34,11,oak)}
 b(0,H-.55,14.8,34,.86,1,wood);b(0,H-.4,1.2,34.5,.74,30.5,wood)
 b(0,H-.50,20.26,16.35,.76,11.03,wood)
 for(let j=0;j<41;j++)b(0,H-.049,15+j*.264,16.18,.098,.257,deck)
 for(let j=0;j<37;j++)b(0,H-.065,4.1+j*.309,34.41,.115,.302,oak)
 for(let i=-5;i<=5;i++){
  let x=i*3.03
  for(let z of [4.5,12.03]){
   post(x,H+3.83,z,.362,7.96,wood);stop(x,z,.71,.71)
   for(let s=0;s<3;s++){
    b(x,H+6.88+s*.40,z,1.14+s*.48,.27,.86+s*.52,oak)
    b(x,H+7.04+s*.4,z,.74+s*.62,.21,1.45+s*.48,wood)
   }
  }
  if(i<5)for(let z of [4.5,12.03]){
    b(x+1.515,H+5.72,z,3.04,.28,.43,wood)
    for(let j=0;j<11;j++)b(x+.26+j*.25,H+6.26,z,.13,.95,.16,oak)
  }
 }
 stop(0,-4,33,17);b(0,H+4,-4,32.3,8,16.1,wood)
 for(let i=-5;i<5;i++){
  const u=i*3.03+1.52;b(u,H+2.87,4.12,2.98,5.43,.16,0x221c18)
  for(let j=-4;j<=4;j++)b(u+j*.29,H+2.87,4.24,.08,5.36,.11,oak)
  for(let j=0;j<5;j++)b(u,H+.34+j*1.17,4.25,2.97,.1,.14,oak)
 }
 for(let z of [4,11.95,13.5,14.55])b(0,H+7.7,z,34,.42,.46,wood)
 for(let x=-17;x<=17;x+=.43)b(x,H+8,0,.17,.21,32.2,oak)
 f.roof(37.2,36,H+8.4,9.7,roofM,.57)
 for(const s of [-1,1]){
  const u=s*10.6;b(u,H+14.7,0,.24,5.64,12.4,wood)
  for(let i=-18;i<=18;i++){let h=4.12-abs(i)*.18;b(u+s*.12,H+13.55+h*.5,i*.33,.26,h,.19,oak)}
  for(let j of [-1,1])edge(u,H+18.2,0,u,H+13,j*7,.28,roofM)
  // carved gable and end hardware
  for(let k=0;k<4;k++)post(u+s*k*.22,H+18.68-k*.082,0,.18,.55,'copper')
 }
 // Lower eaves, latticed screens and side verandas of the hipped main hall.
 for(let side of [-1,1]){
  const m=side
  for(let j=0;j<9;j++){
   let v=-11.68+j*2.77
   post(16.91*m,H+2.21,v,.189,4.54,wood)
   b(16.94*m,H+4.37,v,.85,.27,1.03,oak)
   b(16.94*m,H+4.53,v,1.37,.19,.71,wood)
   if(j>4)continue
   b(16.075*m,H+2.34,v+1.38,.17,3.88,2.66,0x231d19)
   for(let k=0;k<11;k++)b(16.2*m,H+2.35,v+.18+k*.24,.09,4.09,.082,oak)
   for(let k=0;k<5;k++)b(16.24*m,H+.36+k*.92,v+1.38,.18,.088,2.73,wood)
  }
  b(17*m,H+4.61,-.8,.36,.45,23.1,wood)
  b(17.51*m,H+5.24,-.8,4.06,.32,24.07,roofM,0,-.29*m)
  b(19.39*m,H+4.61,-.8,.18,.41,24.29,wood)
  for(let k=0;k<54;k++)b(18.53*m,H+4.69,-12.7+k*.44,1.96,.108,.113,oak,0,-.29*m)
  // Return wings shelter the side aisles.
  const wing=frame(...to(12.7*m,14.01),da+PI/2)
  wing.roof(10.17,9.66,H+6.05,2.91,roofM,.4)
  for(let k=-1;k<=1;k++){
    let u=m*(12.7+k*3.21)
    post(u,H+2.82,15.61,.21,5.79,wood);stop(u,15.61,.39,.39)
    b(u,H+5.51,15.61,1.06,.36,.93,oak);b(u,H+5.75,15.61,.68,.24,1.86,wood)
  }
  b(m*12.7,H+5.7,15.61,8.1,.39,.36,wood)
  for(let i=0;i<28;i++)b(m*(8.47+.3*i),H+5.79,16.43,.081,.134,2.91,oak,0,0,.12)
  for(let k=0;k<21;k++)b(m*(8.18+k*.44),H+.617,16.01,.087,.88,.083,oak)
 }
 for(let j=0;j<2;j++)for(let k=-8;k<=8;k++){
   let x=k*2.14,z=17.37-j*.21
   b(x,H+8.49-j*.23,z,2.16,.142,.23,wood)
 }
 for(let j=-14;j<14;j++){
   for(let i=0;i<3;i++)b(j*.58,H-.982-i*.163,25.72,.21,.14,.85-i*.14,wood)
   if(abs(j)>13)continue
   b(j*.57,H+.6,25.67,.093,.86,.091,oak)
 }


 f.sign(0,H+6.45,13.2,'観　音',2.18,1.08)
 function rail(x,z,X,Z){
  let [a,b]=to(x,z),[A,B]=to(X,Z);fence(a,b,H,A,B,H,.195)
  stop((x+X)*.5,(z+Z)*.5,abs(X-x)+.16,abs(Z-z)+.16)
  edge(x,H+1.07,z,X,H+1.07,Z,.088,oak)
 }
 rail(-8,25.68,8,25.68);for(let s of [-1,1]){rail(7.96*s,16,7.96*s,25.68);rail(8*s,16,17*s,16)}
 for(let x of [-6.05,6.05]){post(x,H+2.15,13,.063,3.75,'iron');post(x,H+4.4,13,.43,.88,0xf5d297);post(x,H+4.91,13,.51,.17,0x423327);post(x,H+3.87,13,.47,.15,0x563124)}

 
 function pavilion(x,z,a,y,w,d,type='plain'){
   const {b,post,stop,sign,roof,p}=frame(x,z,a),isGate=type==='gate',isTower=type==='pagoda',M=isGate||isTower?verm:wood
   outline([p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2)])
   b(0,y-.93,0,w+1.25,1.79,d+1.1,'sand');b(0,y-.19,0,w+1.61,.3,d+1.55,mineral)
   let top=0
   for(let j=0;j<(isTower?3:isGate?2:1);j++){
    const W=w*(1-j*.086),D=d*(1-j*.086),ny=y+(isTower?j*6.7:j*6.05),h=(isTower?j?3.45:4.75:isGate?j?3.75:5:4.8)
    b(0,ny+h,0,W+.95,.38,D+.71,M)
    for(let s of [-1,1]){
     if(!isGate||j)for(let k=-2;k<=2;k++){
      const zz=k*D*.233
      post(s*(W*.5-.12),ny+h*.5,zz,.16,h,M)
      b(s*(W*.5-.05),ny+h-.29,zz,1.08,.41,.72,M)
      b(s*(W*.5-.05),ny+h,zz,1.62,.23,1.23,oak)
      if(k<2){
       b(s*(W*.5-.068),ny+h*.521,zz+D*.116,.09,h*.65,D*.195,0x28211f)
       for(let n=-3;n<=3;n++)b(s*(W*.5+.01),ny+h*.52,zz+D*(.116+n*.024),.08,h*.67,.061,M)
      }
     }
     for(let dh of [.12,.85,.973])b(s*W*.5,ny+h*dh,0,.197,.191,D,M)
     if(j){
      b(s*(W/2+.19),ny-.184,0,1.67,.26,D+.38,M)
      b(s*(W/2+1.02),ny+.94,0,.154,.133,D+2.12,M)
      for(let k=-9;k<=9;k++)b(s*(W/2+1.02),ny+.45,k*D/19,.082,1.041,.093,M)
     }
    }
    if(!isGate||j){b(0,ny+h*.5,0,W-.55,h-.12,D-.54,'plaster');if(!j)stop(0,0,W,D)}
    for(let side of [-1,1]){
     for(let k=-2;k<=2;k++){
      const xx=k*W*.238
      if(!k&&isGate&&!j)continue
      post(xx,ny+h*.5,side*(D*.5-.17),isGate?.285:.199,h,M)
      b(xx,ny+h-.25,side*D*.5,.92,.29,1.33,M)
      b(xx,ny+h+.13,side*D*.5,1.4,.16,1.94,isGate?0xf1cd80:oak)
      if(k!==2&&(!isGate||j)){
       b(xx+W*.121,ny+h*.52,side*(D*.5-.17),W*.174,h*.59,.095,0x302521)
       for(let o=-3;o<=3;o++)b(xx+W*(.121+.021*o),ny+h*.52,side*(D*.5-.075),.052,h*.61,.09,M)
      }
     }
     for(let dh of (isGate&&!j?[.78,.96]:[.11,.78,.96]))b(0,ny+h*dh,side*D*.5,W+.06,.154,.159,M)
     if(isGate&&!j){b(side*W*.367,ny+2.01,0,W*.24,4.01,D*.92,wood);stop(side*W*.365,0,W*.267,D);for(let t=-4;t<=4;t++)b(side*W*.367+t*.278,ny+2.1,D*.5,.078,3.8,.12,verm)}
     if(j){
       b(0,ny-.19,side*(D*.5+.23),W+2.1,.23,1.71,M)
       for(let k=-11;k<=11;k++)b(k*W/20,ny+.47,side*(D*.5+1.02),.081,1.05,.082,M)
       b(0,ny+.94,side*(D*.5+1.03),W+2.16,.127,.154,M)
     }
    }
    const rise=isTower?2.85:isGate?3.85:3.93
    if(!isGate||j)roof(W+(isTower?6.34:3.45),D+(isTower?6.34:3.45),ny+h+.54,rise,'tile',isTower?.04:.5)
    if(isGate&&!j)sign(0,ny+h+.64,D*.5+.61,'清　水　寺',3.24,1.24)
    top=ny+h+.54+rise
   }
   if(isTower){post(0,top+3.9,0,.105,7.9,'iron');for(let i=0;i<10;i++)post(0,top+1.48+i*.51,0,1.12-i*.077,.178,'copper');post(0,top+7.2,0,.29,.6,gold)}
 }
 pavilion(-152,-65,-2.004,104.61,10,5,'gate')
 pavilion(-108,-26,-1.16,112.31,9.25,9.25,'pagoda')
 pavilion(-124.69,-32,-.367,111.01,9,5.8,'gate')
 pavilion(-84,-51,0,112.53,16,12)
 pavilion(-86,-21,.16,112.94,17.32,13)
 pavilion(-51,8.08,-1.335,H,7.3,3.91,'gate')
 pavilion(-43,-7,.07,115,13.78,11.88)
 pavilion(-61,-12,.13,115,9,10)
 pavilion(56,10,-1.58,H,11.9,9)
 pavilion(56.8,30,-1.54,H,15.92,10.87)
 pavilion(21,161,.1,104,5.35,5.35,'pagoda')
 // Eastern lookout, raised floor and descending timber
 box(48,H-.18,30.6,7.55,.36,19.08,deck)
 for(let j=0;j<5;j++){cyl(44.5,H-4,22+4.31*j,.23,.32,7.58,wood);block(44.51,22+4.31*j,.31,.24)}
 fence(44.49,21.34,H,44.49,40,H,.134);block(44.5,30.61,.13,18.8)
 // Three separate streams emerge below the eastern hall
 const wt=frame(23.3,46.55,-1.71)
 wt.roof(8.38,5.4,100.61,2.61)
 wt.b(0,98.28,-1.37,7.63,2.42,1.02,'sand');wt.stop(0,-1.37,7.52,1.05)
 wt.b(0,97.13,.84,7.33,.24,2.25,'stone')
 wt.b(0,97.316,.83,6.85,.12,1.68,0x598782)
 for(let n of [-1,0,1]){
  wt.b(n*1.68,99.83,.29,.3,.21,2.38,wood);wt.post(n*1.68,98.56,1.436,.032,2.42,0xeaf8f9)
  for(let j=0;j<20;j++){let a=rnd()*PI*2,l=.05+rnd()*.38;wt.post(n*1.68+sin(a)*l,97.39+rnd()*.066,1.436+cos(a)*l,.027,.031,0xd1efeb)}
 }
 for(let s of [-1,1]){wt.post(s*3.34,98.92,1.91,.18,3.51,wood);wt.stop(s*3.34,1.91,.37,.37)}
 for(let j=2;j<11;j++){
  const x=-177-j*.88,z=-69+j*4.32,y=surface(x,z)
  if(j%2===0)pavilion(x-13,z,-1.62,y+.35,7.81,6.87)
 }
 // Continuous canopy over the Otowa valley, with open sightlines to the hall.
 grove(c,dem)
 const sh=rng(1572),green=['maple','maple','broad','maple','broad','cedar','ginkgo']
 for(let x=-183;x<77;x+=7.15)for(let z=-80;z<142;z+=7.36){
  const a=x+sh()*5.3,b=z+sh()*5.3,sub=nearest(a,b)
  if(a< -141&&b< -50||a>-9&&a<13&&b>=10&&b<44||a>9&&a<45&&b>18&&b<37||board(a,b)||sub.d<5.37||a<-39&&b<11&&b>-69||abs(a)<22&&b<21&&b>-17||a>43&&a<66&&b<41&&b>-2)continue
  if(abs(a-23)<6&&abs(b-47)<4)continue
  let y=surface(a,b),h=7.6+sh()*10
  if(a>=-18&&a<45&&b>12&&b<38)h=min(h,112-y+3*sh())
  if(a>14&&a<46&&b>5&&b<22)h=min(h,116-y+sh()*2)
  if(h>2.8)tree(a,y-.5,b,h,green[floor(sh()*7)],floor(sh()*100))
 }
 for(let [x,z,h,k] of [[-159,-79,9,2],[-162,-59,9,0],[-154,-50,9,3],[-128,-52,11,5],[-111,-55,10,2],[23,22,5,0],[37,25,6,3],[32,36,8,0],[14,33,9,0],[30,44,11,1],[-15,28,12,2],[22,56,9,0]]){
  tree(x,surface(x,z)-.46,z,h,green[k],3)
 }
 for(let i=0;i<790;i++){
  const r=roads[floor(sh()*roads.length)],t=sh(),a=(i%2?1:-1)*(r.w*.5+.29+sh()*2.12)
  let x=r.x+r.dx*t+cos(r.a)*a,z=r.z+r.dz*t-sin(r.a)*a
  if(r.street)continue
  if(board(x,z)||nearest(x,z).d<r.w*.53+.18)continue
  let y=surface(x,z)
  if(i%3===0)c.plant(x,y,z,.22+sh()*.53,'fern',i)
  else if(i%3===1)c.plant(x,y,z,.21+sh()*.34,'grass',i)
  else if(sh()>.25)bush(x,y-.27,z,1.18+sh(),.7+sh()*.72,1.56)
  else c.ball(x,y-.13,z,.43,.54,.59,mineral,6)
 }
 // Low garden walls below the Deva Gate and the upper precinct.
 function retaining(x,z,X,Z,y,Y,h){
  const a=atan2(X-x,Z-z),l=hypot(X-x,Z-z),n=ceil(l/1.51)
  for(let k=0;k<n;k++){
    const t=(k+.5)/n,bx=mix(x,X,t),bz=mix(z,Z,t),top=mix(y,Y,t)
    box(bx,top-h/2,bz,.85,h,l/n+.026,'stone',a)
    box(bx,top+.01,bz,1.03,.154,l/n+.021,mineral,a)
  }
 }
 for(let s of [-1,1]){
   retaining(-166-s*1.31,-71.7+s*2.89,-159-s*1.31,-68.5+s*2.89,101.76,104.92,4.42)
   retaining(-159-s*1.27,-68.5+s*2.89,-159-s*5.18,-68.5+s*11.44,104.64,104.43,3.4)
 }
 retaining(-154,-55,-136,-47,104.67,108,5)
 retaining(-129,-37,-126,-17,111.18,111.65,4.6)
 retaining(-67,10,-20,16,H-.17,H-.17,6)
 retaining(43,21,43,39,H-1.72,H-1.72,13)
 for(let j=-14;j<12;j++){
  const x=j*1.24,z=30.3+sin(j*.61)*.66
  if(nearest(x,z).d<2.34)continue
  bush(x,surface(x,z)-.39,z,2.17,1.16+.76*sh(),1.91)
 }

 for(let i=1;i<roads.length;i+=2){
  const R=roads[i];if(R.street)continue;const x=R.x+cos(R.a)*(R.w*.5-.26),z=R.z-sin(R.a)*(R.w*.5-.26)
  if(board(x,z)||i>=12&&i<23||hypot(x-4,z-35)<6)continue
  const y=height(x,z)
  box(x,y+.53,z,.21,1.08,.21,mineral);box(x,y+1.18,z,.72,.15,.72,'stone')
  box(x,y+1.53,z,.46,.56,.46,0xd8bf8f)
  for(let u of [-1,1])for(let v of [-1,1])box(x+u*.24,y+1.54,z+v*.24,.085,.57,.085,'stone')
  cyl(x,y+1.92,z,.115,.67,.34,'stone',4,PI/4);c.ball(x,y+2.18,z,.146,.17,.146,'stone')
 }
 for(const [x,z,yaw] of [[-140,-58,2.1],[-108,-44,-2.4],[-44,8,.4],[-3,22,2.45],[5,23,3.18],[47.4,29,-1.55],[1,12,.43],[15,55,1.7]])c.npc(x,height(x,z),z,yaw,1+floor(rnd()*7))
 function mark(id,name,x,z,description,action='观察',rad=3.7){spot(id,name,x,height(x,z)+1.63,z,description,action,rad)}
 mark('nio','仁王门',-153,-65.6,'山门建在石梯尽头。门前约十米宽，从门洞望过去，东侧就是通往三重塔的山路。','入山',4.9)
 mark('pagoda','三重塔',-110,-43.6,'三重塔高约 30 米。仔细观察各层屋檐的反翘和塔刹的相轮。','写生',4.8)
 mark('stage','清水舞台',3.36,22.67,'舞台由榉木立柱和横向贯木托起，面向山谷的一侧离地约 13 米。向东走可以从奥之院回望这里。','登台',5.1)
 mark('oku','奥之院',46.23,34.61,'向西看，木台顺着山体伸出。树冠下方是靠贯木连接的柱列。','取景',4.83)
 mark('spring','音羽瀑布',20.76,46.63,'山泉分成三股流下。清水寺和音羽山的名字都与这里的水有关。','听泉',4.9)
 mark('under','舞台下的贯木',4,35,'从谷底抬头看，柱列的长度顺着地面高差变化。','观察',4.5)
 return {height,walkable,spawn:[46.65,35.15,-1.033],transit:shops[2].slice(1),bounds:[-386,-158,81,176],
  views:[['奥之院 · 眺望本堂',46.65,35.15,-1.033],['仁王门',-175,-75.29,1.98],['三重塔',-121,-45.11,2.57],['清水舞台',.4,23.64,-.1],['舞台下 · 贯木',5.2,35.17,-.08],['音羽瀑布',18.76,53,.59],...shops]}
}

