import * as T from 'three'
import {sat,lerp,fit,tone,mix,group,pen,spline} from './atelier.js'
const {PI,sin,cos,abs,sqrt,exp,pow,min,max}=Math
const sides=[-1,1],blush=0xf3817f,skin=0xffe1ca,lash=0x231928
const rings=[
 [-.111,.002,.006,.051],[-.107,.016,.021,.041],[-.096,.036,.044,.024],
 [-.076,.056,.064,.01],[-.054,.07,.076,.003],[-.04,.077,.081,.002],
 [-.023,.08,.084,.001],[.002,.082,.086,0],[.023,.082,.088,-.001],
 [.051,.082,.086,-.003],[.078,.074,.076,-.005],[.097,.059,.06,-.008],
 [.113,.04,.042,-.008],[.124,.003,.001,-.008]
]
const sq=x=>x*x
function profile(x,y){
 const ridge=(.0056*exp(-sq((y+.0445)/.0081))+.0036*exp(-sq((y+.036)/.017)))*exp(-sq(x/.0085))
 const cheek=.0046*exp(-sq((y+.041)/.029))*exp(-sq((abs(x)-.046)/.017))
 const lips=.0038*exp(-sq((y+.068)/.011))*exp(-sq(x/.018))
 return ridge+cheek+lips
}
const front=(x,y)=>fit(rings,y,3)+fit(rings,y,2)*pow(max(.0001,1-sq(x/fit(rings,y,1))),.404)+profile(x,y)
function eyeSurface(parent,side,key,mat,light){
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
     vec3 iris=mix(vec3(.032,.009,.027),vec3(.94,.247,.078),g);
     iris+=vec3(.12,.022,.014)*sin(a*25.)*smoothstep(.5,.82,d)*g;
     iris=mix(iris,vec3(.028,.009,.027),smoothstep(.815,.992,d));
     iris=mix(vec3(.012,.004,.019),iris,smoothstep(.36,.48,length(uv*vec2(1.12,.935))));
     iris+=vec3(.24,.063,.01)*smoothstep(.44,.76,-uv.y)*(1.-smoothstep(.69,.83,d));
     float gleam=1.-smoothstep(.13,.213,distance(uv,vec2(-.37,.31)));
     gleam+=1.-smoothstep(.052,.099,distance(uv,vec2(.45,-.414)));
     gleam+=.65*(1.-smoothstep(.018,.074,distance(uv,vec2(-.61,.091))));
     iris+=vec3(.038,.033,.085)*smoothstep(.18,.41,uv.y);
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
 },0x482732)
 q.flush()
 // Lids follow the curvature of the face, avoiding billboard eyes in profile.
 const closed=group(parent),lid=pen(closed,mat)
 lid.tube(Array.from({length:11},(_,i)=>{
  const u=i/10,x=xcoord(u),y=eyeY+.003*(u-.5)-sin(u*PI)*.005
  return [x,y,front(x,y)+.0028]
 }),[.00041,.0013,.00173,.0004],lash,6,18)
 lid.flush()
 return (blink,emotion,look)=>{
  const k=max(.09,1-blink)
  closed.visible=blink>.67;socket.visible=!closed.visible
  socket.position.set(0,eyeY,blink*.002)
  socket.scale.y=k
  brow.rotation.z=side*emotion*.041;brow.position.y=-.0027*emotion
  pupil.value.set(look,-.03+emotion*.07)
 }
}
export function rinFace(parent,mat,light){
 const d=pen(parent,mat)
 d.patch(80,64,(u,v)=>{
  const a=u*PI*2,y=lerp(-.111,.124,v),x=fit(rings,y,1)*sin(a)
  return [x,y,cos(a)>0?front(x,y):fit(rings,y,3)+fit(rings,y,2)*cos(a)]
 },(u,v,[x,y,z])=>{
  const pink=.45*exp(-sq((abs(x)-.047)/.02)-sq((y+.04)/.012))
  const tint=mix(skin,blush,pink+.16*exp(-sq((y+.042)/.006)-sq(x/.009)))
  return tint.multiplyScalar(.99-.21*sat((y-.009)/.039)-.24*sat((-y-.085)*35)-.13*sat(-z*20))
 },false,true)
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
 d.oval(-.0019,-.043,.0957,.00126,.00093,.00106,0xfff6ce,8,6)
 d.tube([[.0003,-.05,front(.0003,-.05)+.001],[.002,-.051,front(.002,-.051)+.001],[.0052,-.049,front(.0052,-.049)+.001]],[.00015,.00072,.0002],0xd2917d,6)
 d.flush()
 const eyes=sides.map(s=>eyeSurface(parent,s,0,mat,light))
 const mouth=group(parent),q=pen(mouth,mat)
 const at=-.068
 mouth.position.y=at
 q.patch(22,5,(u,v)=>{
  const x=(u-.5)*.032,y=sin(u*PI)*.005*(v-.62)
  return [x,y,front(x,at+y)+.0012]
 },(u,v)=>v<.32?0xe58582:0x933d45)
 const lips=q.flush()
 q.tube(Array.from({length:13},(_,i)=>{
  let x=(i/12-.5)*.033,y=.0039*sq(x/.0165)-.00113
  return [x,y,front(x,at+y)+.00213]
 }),[.00038,.00094,.00082,.00042],0x7f3942,6,17)
 q.oval(.001,-.0049,front(0,at-.0049)+.001,.0047,.00064,.0005,0xfff1df)
 const smile=q.flush()
 return (t,speak,emotion,look)=>{
   const b=(t+.5)%5.9
   const blink=1-T.MathUtils.smoothstep(min(abs(b-2.19),abs(b-2.51),abs(b-5.38)),.027,.108)
   for(let f of eyes)f(blink,emotion,look)
   lips.visible=speak;smile.visible=!speak
   lips.scale.y=.38+1.62*abs(sin(14*t+.6*sin(t*8)))
   lips.position.z=.00081
   smile.scale.y=emotion<-.2?-.45:.67+emotion*.54
   mouth.scale.x=.94+.101*emotion
 }
}
