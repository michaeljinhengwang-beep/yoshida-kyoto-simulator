import headMesh from './mioSculptData.js'
import * as T from 'three'
import {sat,lerp,mix,group,pen} from './atelier.js'
const {PI,sin,cos,abs,sqrt,exp,pow,min,max}=Math
const sides=[-1,1],blush=0xf3817f,skin=0xffe1ca,lash=0x231928
const sq=x=>x*x
const [,,vertices,triangles]=headMesh[0]
// Bucket the baked Blender face by height. Intersect only the relevant triangles
// when moving an eyelid or a lip. The facial rig can follow changes to the cage.
const slices=new Map()
for(let i=0;i<triangles.length;i+=3){
 const a=triangles[i]*3,b=triangles[i+1]*3,c=triangles[i+2]*3
 if(Math.max(vertices[a+2],vertices[b+2],vertices[c+2])<.01)continue
 const x=vertices[a],y=vertices[a+1],z=vertices[a+2]
 const bx=vertices[b]-x,by=vertices[b+1]-y,cx=vertices[c]-x,cy=vertices[c+1]-y
 const det=bx*cy-cx*by
 if(Math.abs(det)<1e-11)continue
 const tri={x,y,z,bx,by,bz:vertices[b+2]-z,cx,cy,cz:vertices[c+2]-z,det}
 const last=Math.floor(400*Math.max(y,y+by,y+cy))
 for(let j=Math.floor(400*Math.min(y,y+by,y+cy));j<=last;j++){
  if(!slices.has(j))slices.set(j,[])
  slices.get(j).push(tri)
 }
}
function front(x,y){
 for(const t of slices.get(Math.floor(y*400))||[]){
  const b=((x-t.x)*t.cy-(y-t.y)*t.cx)/t.det
  if(b<-.00001||b>1.00001)continue
  const c=((y-t.y)*t.bx-(x-t.x)*t.by)/t.det
  if(c>=-.00001&&b+c<=1.00001)return t.z+t.bz*b+t.cz*c
 }
 return .033
}
function eyeSurface(parent,side,mat,light){
 const socket=group(parent),draw=pen(socket,mat)
 const eyeY=-.0137
 const pupil={value:new T.Vector2()}
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{pupil,light},
  vertexShader:`
   varying vec2 tex;
   void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 tex;
   uniform vec2 pupil;
   uniform vec3 light;
   void main(){
    vec2 uv=tex-pupil;float d=length(uv);
    vec3 c=mix(vec3(.56,.33,.36),vec3(1.,.947,.907),smoothstep(.14,.74,2.-abs(tex.x)));
    c*=mix(vec3(1.),vec3(.52,.41,.54),smoothstep(.345,.97,tex.y));
    if(d<1.){
     float a=atan(uv.y,uv.x);
     float g=pow(clamp(.37-uv.y*.69,0.,1.),1.25);
     vec3 iris=mix(vec3(.006,.027,.059),vec3(.039,.613,.586),g);
     iris+=vec3(.047,.132,.123)*sin(a*25.)*smoothstep(.5,.82,d)*g;
     iris=mix(iris,vec3(.006,.023,.037),smoothstep(.815,.992,d));
     iris=mix(vec3(.012,.004,.019),iris,smoothstep(.36,.48,length(uv*vec2(1.12,.935))));
     iris+=vec3(.073,.232,.114)*smoothstep(.44,.76,-uv.y)*(1.-smoothstep(.69,.83,d));
     float gleam=1.-smoothstep(.13,.213,distance(uv,vec2(-.37,.31)));
     gleam+=1.-smoothstep(.052,.099,distance(uv,vec2(.45,-.414)));
     gleam+=.65*(1.-smoothstep(.018,.074,distance(uv,vec2(-.61,.091))));
     iris+=vec3(.038,.033,.085)*smoothstep(.18,.41,uv.y);
     float caustic=abs(length(uv-vec2(.0,-.035))-.747);
     iris+=vec3(.116,.316,.276)*(1.-smoothstep(.025,.095,caustic))*smoothstep(.485,.785,-uv.y);
     iris+=vec3(.161,.066,.058)*(1.-smoothstep(.041,.105,distance(uv,vec2(.036,-.606))));
     c=mix(c,mix(iris,vec3(1.73,1.53,1.42),gleam),1.-smoothstep(.96,1.,d));
    }
    gl_FragColor=vec4(c*light,1.);
    #include <colorspace_fragment>
   }`
 })
 const top=t=>.0137*pow(max(0,sin(t*PI)),.71)+.0043*(t-.5)
 const low=t=>-.0122*pow(max(0,sin(t*PI)),.66)+.0043*(t-.5)
 const xcoord=u=>side*lerp(.0118,.061,u)
 const co=(x,y,k)=>[x,y,front(x,eyeY+y)+k]
 const coords=[],indices=[],uv=[]
 for(let i=0;i<=20;i++)for(let j=0;j<=7;j++){
  const u=i/20,v=j/7,x=xcoord(u),y=lerp(low(u),top(u),v)
  coords.push(...co(x,y,.00166+.0007*sin(u*PI)*sin(v*PI)))
  uv.push((x-side*.035)/.01365,(y-.0016)/.0142)
  const n=i*8+j
  if(i<20&&j<7)indices.push(n,n+1,n+8,n+8,n+1,n+9)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 socket.add(new T.Mesh(geo,material))
 draw.patch(28,3,(u,v)=>{
  const x=xcoord(u)
  const lift=.0005+.0046*pow(sin(PI*u*.76),1.44)
  return co(x,top(u)+v*lift-.00085,.0027)
 },lash)
 const ln=(a,b,fn,width,col,z=.0028)=>{
  draw.tube(Array.from({length:11},(_,k)=>{let u=lerp(a,b,k/10);return co(xcoord(u),fn(u),z)}),width,col,5,16)
 }
 ln(.02,.97,top,[.00037,.00094,.00123,.0017],lash)
 ln(.41,.995,low,[.0001,.00049,.0011],0x7f4740)
 ln(.14,.84,t=>top(t)+.0066,[.0002,.00049,.00029],0xd69981,.00178)
 for(let j=0;j<3;j++){
   const t=.89+j*.04
   draw.polygon([co(xcoord(t-.05),top(t-.07)+.002,.0029),co(xcoord(t+.156),top(t)+.0065-j*.00087,.003),co(xcoord(min(1,t+.055)),top(min(1,t+.05))-.0009,.00294)],lash)
 }
 draw.flush()
 const brow=group(parent),q=pen(brow,mat)
 q.patch(19,3,(u,v)=>{
  const x=side*(.014+.048*u),y=.0173+.0056*sin(u*PI)-.001*u+(.5-v)*(.0045-.0034*u)
  return [x,y,front(x,y)+.00165]
 },0x243248)
 q.flush()
 // Lids follow the curvature of the face, avoiding billboard eyes in profile.
 const closed=group(parent),lid=pen(closed,mat)
 lid.tube(Array.from({length:11},(_,i)=>{
  const u=i/10,x=xcoord(u),y=eyeY+.003*(u-.5)-sin(u*PI)*.005
  return [x,y,front(x,y)+.0028]
 }),[.00041,.0013,.00173,.0004],lash,6,18)
 lid.flush()
 const grin=group(parent),happy=pen(grin,mat)
 const happyAt=u=>{
   const x=xcoord(u),y=eyeY-.004+.009*sin(u*PI)+.002*(u-.5)
   return [x,y,front(x,y)+.00237]
 }
 happy.tube(Array.from({length:13},(_,i)=>happyAt(i/12)),[.0004,.00165,.00239,.00166,.00054],lash,7,22)
 for(let j=0;j<2;j++){
   const u=.84+j*.063,[x,y]=happyAt(u)
   const endX=x+side*.0081,endY=y+.0046
   happy.tube([happyAt(u),[endX,endY,front(endX,endY)+.0021]],[.00131,.00011],lash,5,5)
 }
 happy.flush()
 return (blink,emotion,look,down,joy)=>{
  const k=max(.09,1-blink-.084*abs(emotion))
  grin.visible=!!joy
  closed.visible=blink>.67&&!joy;socket.visible=!closed.visible&&!joy
  socket.position.set(0,eyeY,blink*.002)
  socket.scale.y=k
  brow.rotation.z=side*(emotion<0?emotion*.085:emotion*.033);brow.position.y=-.0027*emotion+.0038*joy
  pupil.value.set(look,-.029+emotion*.061-.251*down)
 }
}
export function mioFace(parent,mat,light){
 const d=pen(parent,mat)
 const head=new T.BufferGeometry()
 const paint=new Float32Array(vertices.length)
 for(let i=0;i<vertices.length;i+=3){
  const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
  const pink=.39*exp(-sq((abs(x)-.047)/.021)-sq((y+.04)/.014))
  const tint=mix(skin,blush,pink+.16*exp(-sq((y+.042)/.006)-sq(x/.009)))
  const shade=.99-.21*sat((y-.009)/.039)-.066*sat((y+.018)/.023)*sat((.027-y)/.019)-.24*sat((-y-.085)*35)-.13*sat(-z*20)
  tint.multiplyScalar(shade).toArray(paint,i)
 }
 head.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 head.setAttribute('color',new T.BufferAttribute(paint,3))
 head.setIndex(triangles);head.computeVertexNormals()
 const surface=new T.Mesh(head,mat);surface.name='Mio • sculpt';parent.add(surface)
 for(const s of sides){
  d.oval(.077*s,-.034,.001,.014,.023,.013,0xffc3ae,16,12,-.17*s)
  d.oval(.082*s,-.032,.011,.006,.015,.0031,0xcd8372,12,7,-.17*s)
  d.oval(.081*s,-.054,.01,.003,.003,.002,0xffdb91)
  d.oval(.081*s,-.062,.011,.0028,.0056,.0024,0x7bd0d1)
  for(let j=0;j<3;j++){
   const x=(.043+j*.0042)*s,y=-.037-j*.00041
   d.tube([[x-.0013,y-.003,front(x-.0013,y-.003)+.00097],[x+.0012,y+.001,front(x+.0012,y+.001)+.0009]],.00039,0xf28f81,4,2)
  }
 }
 d.oval(.038,-.038,front(.038,-.038)+.0008,.00082,.00073,.0007,0x663840,8,6)
 d.oval(-.0019,-.043,front(-.0019,-.043)+.00033,.00126,.00093,.00106,0xfff6ce,8,6)
 d.tube([[.0003,-.05,front(.0003,-.05)+.001],[.002,-.051,front(.002,-.051)+.001],[.0052,-.049,front(.0052,-.049)+.001]],[.00015,.00072,.0002],0xd2917d,6)
 d.flush()
 const eyes=sides.map(s=>eyeSurface(parent,s,mat,light))
 const mouth=group(parent),q=pen(mouth,mat)
 const at=-.0677
 mouth.position.y=at
 // Change the curvature as well as the opening. Each corner stays on
 // the cheek as the lips go from worried to an open laugh.
 const width=24,rows=5
 q.patch(width,rows,(u,v)=>[(u-.5)*.031,(v-.5)*.002,.075],(u,v)=>v<=.24?0xe7857d:v<.78?0x7e2b42:0x762639)
 const lips=q.flush(),geo=lips.geometry
 const shine=pen(mouth,mat)
 shine.oval(0,0,.0,.0043,.00062,.00038,0xfff4dc)
 const lower=shine.flush()
 const point=geo.attributes.position
 const arch=new Float32Array(width+1)
 for(let j=0;j<=width;j++)arch[j]=sin(j/width*PI)**.79
 return (t,speak,emotion,look,down=0,joy=0)=>{
   const b=(t+.5)%5.9
   const blink=1-T.MathUtils.smoothstep(min(abs(b-2.19),abs(b-2.51),abs(b-5.38)),.027,.108)
   for(let f of eyes)f(blink,emotion,look+.035*sin(3.4*t),down,joy)
   const open=typeof speak==='number'?.00578*speak:speak?.00535*abs(sin(13.57*t+.628*sin(t*7.467)))*(.76+.24*cos(4.21*t)):joy?.0022:0
   const half=.0148+emotion*.00369+joy*.0031-open*.307
   const curl=.0004+.0043*emotion+.0025*joy
   for(let j=0;j<=width;j++){
    const u=j/width,h=arch[j],x=(u-.5)*2*half
    for(let i=0;i<=rows;i++){
     const v=i/rows,y=curl*(sq(u*2-1)-.292)+(.00078+open)*h*(v-.604)*2
     point.setXYZ(i*(width+1)+j,x,y,front(x,at+y)+.00129)
    }
   }
   point.needsUpdate=true
   const y=-.00349-.292*curl-open*1.14
   lower.position.set(0,y,front(0,at+y)+.00087)
   if(!geo.boundingSphere)geo.boundingSphere=new T.Sphere(new T.Vector3(0,0,.076),.031)
 }
}
