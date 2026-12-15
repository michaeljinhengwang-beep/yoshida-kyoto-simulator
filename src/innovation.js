// International Science Innovation Building, Yoshida. Third-floor links,
// open-air terrace and service cores follow the public ground/third floor
// diagrams in MEXT's B3 case study. See CREDITS.txt.
import * as T from 'three'
import {doubleSkin} from './centennial.js'
import {dressed} from './cladding.js'
import {rng} from './space.js'
const {min,max,round,sin,cos,abs,PI,hypot,atan2}=Math,Q=PI/2,both=[-1,1]
export function innovation(c,t,M,b){
 const {frame,owned,tree,bench,paving,lights,occlude}=t
 const {wall,room}=M,rand=rng(341449),h=b.roof,fh=h/5,portalH=2*fh
 const facade=frame(116.754,-73.794,.06181)
 const W=30.845,D=22.44,A=-3.376,B=11.24,E=(A+B)/2,G=B-A
 const west=(A-W)/2,east=(W+B)/2
 const white=0xe3e1d9,ash=0xb9b4aa,al=0x9b9fa0,bronze=0x413b31
 const oxide=0xb2653c,pine=0x47413a,shadow=0x2d3030,smoke=0x5c686d,steel=0x545a5e
 const porcelain=0xe7e6dd,paint=0xe3deca
 function cut(type,col,backup){
  const m=dressed(type,col);if(m){owned.push(m);return m}
  return c.mat(backup,col)
 }
 const brick=cut('clinker',0x9c4538,'brick'),granite=cut('dressed',0xb2b0aa,'concrete')
 const wash=cut('precast',0xddd9ce,'concrete'),plinth=cut('basalt',0x797771,'stone')
 const curtain=doubleSkin(owned,fh)
 curtain.color.setHex(0x485d6b)
 const translucent=new T.MeshPhongMaterial({transparent:true,opacity:.368,color:0x96b4c3,specular:0xeeeadd,shininess:77,depthWrite:false})
 translucent.userData.noShadow=true;owned.push(translucent)
 const shadowGlass=c.mat('glass',0x29383b),lintel=c.mat('concrete',0xe0dcd1)
 const offset=(g,p,q)=>{const [x,z]=g.p(p,q);return wall(x,z,g.a)}
 const addLandmark=(f,name)=>{
  const [x,z]=f.p(0,2.231);c.landmarks.push({id:b.sid,no:b.no,name,x,z,yaw:f.a+PI})
 }
 // The two low wings bound a through-route. No collider covers the deck.
 for(let [x,l,r] of [[west,-W,A],[east,B,W]]){
  const w=r-l
  c.footprint([[[l,-D],[l,D],[r,D],[r,-D]].map(q=>facade.p(...q))],'#a86658',b.no)
  facade.b(x,(h-.146)/2,0,w-1.268,h-.146,D*2-1.238,steel)
  facade.b(x,h-.166,0,w,.332,D*2,lintel)
 }
 // Recessed brickwork, cut-stone base and individual hopper panes.
 function lower(f,x0,x1,n,wide=false,atGround=0,until=2){
  if(x1<=x0)return
  const w=x1-x0,step=w/n,W0=step*(wide?.578:.449),sill=wide?.966:1.197
  const g=offset(f,0,0)
  g.band(x0,x1,atGround*fh,.71+atGround*fh,-.451,.038,'precast',0xc6c8c5,.983)
  for(let j=atGround;j<until;j++){
   let y=j*fh,reach=wide?2.379:1.946,Y=y+sill,u=Y+reach
   f.b((x0+x1)/2,(Y+y)*.5,-.354,w,sill,.708,brick)
   f.b((x0+x1)/2,u+(y+fh-u)*.5,-.354,w,y+fh-u,.708,brick)
   let a=x0
   for(let i=0;i<n;i++){
    let x=x0+step*(i+.5),l=x-W0/2,r=x+W0/2
    f.b((a+l)/2,(Y+u)/2,-.354,l-a,reach,.708,brick)
    const key=new T.Color().setRGB(rand()*.922,.33+rand()*.516,.667+rand()*.237)
    g.pane(l-.017,r+.017,Y-.012,u+.016,-.173,room,key)
    f.b(x,Y-.056,.034,W0+.291,.114,.137,white)
    f.b(x,u+.078,.016,W0+.282,.158,.249,white)
    f.b(x,u-.312,-.12,W0,.041,.068,al)
    if(!wide)f.b(x,Y+.945,-.146,.049,1.97,.084,al)
    a=r
   }
   f.b((a+x1)/2,(Y+u)/2,-.354,x1-a,reach,.708,brick)
   if(j>0)f.b((x0+x1)*.5,y-.009,.016,w,.047,.049,0xd8a695)
  }
 }
 function copings(f,w,y=h){
  f.b(0,y+.247,-.12,w,.573,.244,granite)
  f.b(0,y+.519,-.107,w+.105,.106,.372,al)
  f.b(0,y-.146,.66,w+.781,.303,2.535,0x424547)
  f.b(0,y-.234,1.912,w+.821,.157,.156,0x262927)
  f.b(0,y-.171,.781,w+.428,.105,2.304,0xa09d93)
 }
 function glazed(f,a,b,y,z=0,n=0,levels=3){
  let w=b-a,mid=(a+b)/2,ht=fh*levels
  n=n||round(w/1.356)
  f.b(mid,y+ht/2,z-.221,w,ht,.418,curtain)
  for(let i=0;i<=n;i++){
   const x=a+i*w/n
   f.b(x,y+ht/2,z+.024,.066,ht,.131,steel)
   f.b(x,y+ht/2,z+.109,.047,ht,.058,al)
  }
  for(let k=0;k<=levels;k++){
   const u=k*fh+y
   f.b(mid,u-.092,z+.011,w,.243,.211,shadow)
   f.b(mid,u+.041,z+.072,w,.073,.117,al)
   if(k<levels)f.b(mid,u+fh*.679,z+.021,w,.049,.071,0x374245)
  }
 }
 function stairs(f,o){
  // Each tall, translucent slot looks into paired sloping flights and
  // landings. Opaque dividers have real returns on all four sides.
  const q=f.sub(o*(W-4.346),.781)
  const width=5.981,R=width*.5
  q.b(0,(h-2.793)/2+2.625,-1.082,width+.26,h-2.793,.171,0x666f72)
  q.b(0,1.33,-1.104,width+.374,2.739,1.377,brick)
  q.b(0,.311,-.938,width+.382,.628,1.842,granite)
  for(let k=0;k<9;k++){
   let sign=k%2?1:-1,Y=2.914+k*fh/2
   const sx=sign*4.003,sy=fh/2
   q.b(0,Y+.501*sy,-.562,hypot(sx,sy),.182,.517,0xcecbc2,0,atan2(sy,4.003)*sign)
   q.b(-sign*2.418,Y,-.602,1.049,.173,.739,0xd1d3cb)
   q.beam([-sign*2.049,Y+.921,-.283],[sign*2.049,Y+.921+sy,-.283],.033,ironTint)
   if(k>=8)continue
   for(let i=0;i<=8;i++){
    let u=i/8
    q.b(sx*(u-.5),Y+.448+u*sy,-.222,.023,.933,.023,ironTint)
   }
  }
  q.b(0,(h+2.806)/2,-.096,width,h-2.974,.039,translucent)
  for(let j=0;j<=17;j++){
   const y=2.833+(h-3.147)*j/17
   q.b(0,y,-.023,width,.091,.158,j%2?al:porcelain)
  }
  for(let s of both){
   q.b(s*R*.869,h*.56,-.111,.119,h*.885,.142,al)
   q.b(s*(R+.137),h/2,-.356,.291,h,.843,wash)
   q.b(s*(R+.137),3.708,.087,.308,7.416,.179,brick)
  }
  q.b(-o*4.871,h/2,-.671,3.623,h,1.604,wash)
  q.b(o*3.661,h/2,-.638,1.424,h,1.329,wash)
  q.bl(-o*.804,.025,10.578,1.925)
 }
 const ironTint=0x747678
 // Shallow lintel arch with a planar fascia and a shaded return all the
 // way across the opening. Each chord joins its neighbour on the same edge.
 function spandrel(q){
  const p=[],uv=[],tr=[],n=30
  for(let j=0;j<=n;j++){
   let u=2*j/n-1,x=u*(G/2+.047),y=portalH-.871-.944*u*u
   for(let [v,z] of [[portalH+.086,.098],[y,.098],[y,-.618],[portalH+.086,-.618]]){
    p.push(x,v,z);uv.push(x*.35,v*.35)
   }
   if(j>0){
    let a=(j-1)*4
    for(let k=0;k<3;k++)tr.push(a+k,a+k+1,a+k+4,a+k+1,a+k+5,a+k+4)
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tr);g=g.toNonIndexed();g.computeVertexNormals()
  c.mesh(g,wash,...q.v(0,0,0),q.a)
  q.b(0,portalH+.129,.113,G+.131,.129,.203,white)
 }

 function ledges(f,w,interior=false){
  const level=interior?1:2
  const r=offset(f,0,0)
  for(let k=level;k<5;k++){
   let y=k*fh,z=interior?1.224:1.638
   let n=Math.max(2,round(w/2.736))
   for(let i=0;i<n;i++){
    let x=(i/n-.5)*w,d=w/n
    r.panel(x,x+d,y,y+fh,-.412,'precast',0x877a71,.625,.705)
    r.pane(x+.083,x+d-.092,y+.231,y+fh*.812,-.31,room,new T.Color().setRGB(.119+rand()*.671,.392+rand()*.47,.172+.224*rand()))
   }
   r.flat(-w/2,w/2,y+fh-.095,-.7,z,'concrete',0x7e7973,false,.841)
   r.flat(-w/2,w/2,y,-.7,z,'concrete',0x888679,true,.881)
   r.band(-w/2,w/2,y-.172,y+.063,-.643,z,'alloy',0xa8a8a3,.904,true,true)
   r.band(-w/2,w/2,y+1.082,y+1.146,z-.082,z+.029,'alloy',steel,.89,true,true)
   for(let j=0,count=round(w/.217);j<=count;j++){
    let u=(j/count-.5)*w
    r.band(u-.014,u+.014,y+.044,y+1.102,z-.054,z-.011,'alloy',0x4b5150,.977,true,true)
   }
   const panels=interior?3:2
   for(let j=0;j<panels;j++){
    const x=interior?(j/2-.5)*(w-3.333):j?-.5*w+1.886:w*.5-1.887
    for(let p=0;p<18;p++)f.b(x+(p-8.5)*.185,y+fh*.502,z+.113,.091,fh-.132,.204,oxide,.102)
   }
   for(let x of [-w/2,w/2])f.b(x,y+fh/2,.425,.181,fh,2.105,granite)
  }
 }
 function access(f,side){
  // Automatic sliding glass doors, overhead sign and anti-collision bands.
  const n=side<0?'西棟':'東棟'
  const hall=side<0?'産官学連携本部':'イノベーション'
  f.b(0,1.982,-.188,6.42,3.897,.428,0x1a2426)
  for(let i=-2;i<=2;i++){
   const x=i*1.24
   f.b(x,1.563,.097,1.173,2.953,.103,shadowGlass)
   f.b(x,.915,.168,1.237,.091,.056,0xc8d3d0)
   f.b(x,1.335,.167,.174,.176,.038,porcelain)
   f.b(x,3.601,.056,1.221,.451,.128,curtain)
   f.b(x-.615,1.732,.124,.077,3.293,.136,al)
  }
  f.b(0,3.139,.257,6.767,.346,.817,steel)
  f.text('国際科学イノベーション棟　'+n,0,3.153,.675,5.165,.226,'#f3f1df')
  f.b(0,.088,1.134,5.78,.053,1.813,plinth)
  f.b(3.526,1.659,.032,.646,1.421,.294,0x253539)
  f.text(n,3.526,2.092,.186,.419,.247,'#f6e7cf')
  f.text(hall,3.526,1.787,.186,.516,.098,'#e6e7de')
  for(let j=0;j<5;j++)f.b(3.564,1.212+j*.087,.18,.317+.14*sin(j),.027,.019,white)
  f.b(-3.329,1.232,.134,.218,.353,.172,al)
  f.b(-3.329,1.27,.226,.126,.137,.027,0x202425)
 }
 function south(x,w){
  const f=facade.sub(x,D)
  // Open terraces and terra-cotta louvers instead of the north staircase.
  lower(f,-w*.5,w*.5,round(w/3.361),true)
  ledges(f,w)
 }
 for(let side of both){
  const face=facade.sub(0,side*D,side>0?0:PI),q=face.sub(side*E,0)
  const m=face.sub(0,.123)
  const north=side<0
  if(north){
   // From the north the eastern stair is on the viewer's left.
   lower(face,-W+9.44,-B,3)
   lower(face,-A,W-9.44,6)
   for(let s of both)stairs(face,s)
   glazed(m,-W+9.57,W-9.57,portalH,0,32)
  }else{
   south(west,W+A);south(east,W-B)
   glazed(m,A,B,portalH,0,11)
  }
  // Open center 14.6 × 19.92 m. The sky and gallery fascias are visible
  // from ground level, including the undersides of both linking galleries.
  const link=side>0?11.235:13.725
  q.b(0,(portalH+h)*.5,-link*.5,G,h-portalH,link-.713,bronze)
  q.b(0,portalH-.144,-link/2,G+.018,.298,link,wash)
  q.b(0,h-.146,-link/2,G+.042,.301,link,lintel)
  const interior=q.sub(0,-link,PI)
  glazed(interior,-G/2,G/2,portalH)
  for(let s of both)interior.b(s*(G/2-.101),portalH+6.881,.034,.275,h-portalH,.489,granite)
  interior.b(0,portalH-.083,.218,G,.653,.464,granite)
  interior.b(0,h+.225,.027,G,.533,.358,ash)
  interior.b(0,h+.497,.063,G+.044,.048,.396,al)
  spandrel(q)
  for(let i=0;i<4;i++){
   for(let s of both)q.b(s*4.586,portalH-.342,-link*(i+.5)/4,1.406,.107,.25,lights)
   q.b(0,portalH-.274,-link*(i+.5)/4,G,.13,.153,0xb1b1a9)
  }
  copings(face,2*W)
 }
 // Internal galleries face the terrace. They are separate meshes so the
 // sky well is an actual opening both from below and from above.
 for(let s of both){
  const x=s<0?A:B
  const f=facade.sub(x,0,-s*Q)
  lower(f,-D,D,13,true,0,1)
  f.b(0,2.111,-.314,D*2,4.212,.251,plinth)
  access(f.sub(13.725*s,.377),s)
  if(s<0)addLandmark(f.sub(13.725*s,.377),b.label)
  ledges(f.sub(0,-.028),D*2,true)
  f.b(0,h+.221,.013,2*D,.497,.386,granite)
  f.b(0,h+.513,.016,2*D+.036,.084,.417,al)
  for(let k=-2;k<=2;k++){
   f.b(k*8.583,2.354,.307,.431,4.707,1.671,brick)
   f.bl(k*8.583,.362,.496,1.681)
   f.b(k*8.583,.282,.411,.473,.441,1.48,granite)
  }
  // Outer east and west faces. Full-height concrete core, two terraces.
  const end=facade.sub(s*W,0,s*Q)
  copings(end,D*2)
  lower(end,-D,D,12,true)
  ledges(end.sub(-D+7.069,0),14.112)
  ledges(end.sub(D-7.069,0),14.112)
  glazed(end,-8.411,8.411,portalH)
  end.b(1.433*s,h/2,.046,6.221,h,1.01,wash)
  end.bl(1.433*s,.294,6.263,.836)
  for(let j=0;j<5;j++)end.b(1.433*s,fh*(j+1)-.774,.553,6.232,.047,.023,0x787475)
 }
 const terrace=facade.sub(E,0)
 terrace.b(0,.032,0,G,.051,D*2+.224,paving.brick)
 for(let k=-14;k<=14;k++)terrace.b(0,.058,k*1.539,G,.006,.034,0x847267)
 for(let s of both){
  terrace.b(s*5.696,.057,0,.129,.014,2*D,steel)
  for(let j=-5;j<=5;j++)terrace.b(s*6.071,.072,j*3.75,.294,.046,.299,0xbeb9aa)
 }
 frontGardens()

 function frontGardens(){
  const f=facade.sub(0,-D,PI)
  const court=f.sub(-E,0)
  court.b(0,.025,8.302,58.766,.05,15.819,paving.lane)
  for(let u of [-9.485,8.126,15.762,23.319]){
   const j=round(u),q=court.sub(u,9.939)
   q.b(0,.201,0,2.162,.396,2.162,granite)
   q.b(0,.429,0,2.206,.074,2.206,wash)
   q.b(0,.477,0,1.977,.037,1.977,'grass')
   q.bl(0,0,2.168,2.168)
   tree(...q.p(0,0),5.481+j%3*.498,j<0?'maple':j<10?'broad':'ginkgo',.415,true)
   for(let k of both)for(let t of both){
    c.bush(...q.v(k*.594,.479,t*.525),.711,.257+.066*sin(j),.798,0x698536)
   }
  }
  for(let u of [-15.922,13.921]){
   const q=f.sub(u,1.747)
   q.b(0,.151,0,9.311,.271,2.124,granite)
   q.b(0,.281,0,9.153,.095,2.013,'grass')
   q.bl(0,0,9.311,2.124)
   for(let j=-3;j<=3;j++)c.bush(...q.v(j*1.316,.35,.397),1.761,.786+.158*sin(j),1.377,0x3b5c31)
   tree(...q.p(-1.772,-.031),6.751,'maple',.247,true)
   tree(...q.p(2.791,-.133),5.421,'garden',.293,true)
  }
  for(let s of both){
   court.b(5.618*s,.061,7.179,.119,.013,7.429,paint)
   court.b(0,.061,7.179+3.614*s,11.412,.013,.118,paint)
   for(let i=0;i<3;i++){
    const x=s*5.787,z=3.093+i*3.161
    court.b(x,.095,z,.462,.084,.462,0x80382b);court.bl(x,z,.388,.388)
    court.cy(x,.461,z,.044,.179,.671,0xba3a21,10)
    court.cy(x,.53,z,.081,.109,.146,porcelain,10)
   }
   court.b(5.182*s,.102,0,3.669,.105,.631,0x5b6060)
   for(let k=0;k<9;k++)court.b((4.936+.361*k)*s,.072,2.795,.169,.015,3.124,paint,.689*s)
  }
  // Bands of pine and autumn maples frame the western service gallery.
  const westSide=facade.sub(-W,0,-Q)
  for(let [u,j,h,type] of [[-13.24,2.258,7.344,'pine'],[-5.476,2.162,6.116,'maple'],[1.544,1.379,7.921,'ginkgo'],[9.21,2.016,6.625,'maple'],[14.877,1.477,7.611,'pine']]){
   let p=westSide.p(u,j)
   if(c.solid(...p,.486))continue
   tree(...p,h,type);c.bush(p[0],.122,p[1],1.344,.69,2.117,0x456d38)
  }
 }
}
