import * as T from 'three'
import {space,shadowMaterial} from './space.js'
const {sin,cos,PI}=Math,Q=PI/2
// One local frame, two independently rolling wheels and a freewheel crank.
// Body coordinates match the rider's foot targets in bodyLanguage.
export function bicycle(stationary=false){
 const root=new T.Group(),parts=[]
 function part(x=0,y=0,z=0){
  const c=space(()=>720)
  c.group.position.set(x,y,z);root.add(c.group);parts.push(c)
  return c
 }
 const rubber=0x1b2228,paint=0x266167,trim=0xc8ac76,steel=0xb9c0b8,leather=0x724437
 const c=part(),wheels=[],feet=[],crank=part(0,.291,-.221)
 const torus=(p,x,y,z,r,w,m,a=2*PI)=>{
  const ring=new T.TorusGeometry(r,w,7,Math.max(15,Math.round(a*8)),a)
  p.mesh(ring,m,x,y,z,Q);ring.dispose()
 }
 const rod=(a,b,r=.014,m=paint)=>c.beam(a,b,r,m)
 const back=[0,.326,.419],front=[0,.326,-.675],post=[0,.741,.02],base=[0,.291,-.221],head=[0,.769,-.589]
 rod(post,base,.022);rod(base,[0,.694,-.608],.023)
 rod([0,.669,-.017],[0,.713,-.605],.016)
 rod([0,.681,-.606],[0,.839,-.578],.023)
 rod([0,.819,-.578],[0,1.057,-.604],.015,steel)
 rod([0,.721,.011],[0,.812,.04],.015,steel)
 rod([0,.788,.026],[0,.795,.037],.024,trim)
 for(const f of [-1,1]){
  const z=f===1?back[2]:front[2]
  const h=part(0,.326,z);wheels.push(h.group)
  torus(h,0,0,0,.307,.019,rubber)
  torus(h,0,0,0,.289,.009,steel)
  h.cyl(0,0,0,.026,.026,.135,steel,12,0,Q)
  for(let i=0;i<22;i++){
   const a=i*PI/11
   h.beam([i%2?.031:-.031,0,0],[0,.29*sin(a),.29*cos(a)],.00225,0x98a09f,4)
  }
  h.box(0,.249,0,.021,.055,.014,0xd89936)
  torus(c,0,.326,z+.039,.35,.013,paint,PI)
  const a=[f*.063,.327,back[2]],b=[f*.053,.327,front[2]]
  rod(a,base,.012);rod(a,post,.009);rod(b,head,.014)
  rod(b,[0,.654,-.636],.009,steel)
  rod([0,1.055,-.601],[f*.17,1.073,-.624],.012,steel)
  rod([f*.17,1.073,-.624],[f*.265,1.067,-.544],.017,leather)
  rod([f*.14,1.068,-.619],[f*.227,1.002,-.646],.006,steel)
  c.ball(f*.154,1.085,-.618,.016,.015,.016,trim)
  rod([f*.178,1.041,-.619],[f*.086,.937,-.679],.003,rubber)
  rod([f*.086,.937,-.679],[0,.686,-.627],.003,rubber)
  rod(a,[f*.063,.699,.57],.009,steel)
  rod([f*.063,.699,.596],[f*.063,.699,.128],.009,steel)
  rod([f*.063,.699,.128],post,.009,steel)
  crank.beam([f*.077,0,0],[f*.09,f*.162,0],.014,steel)
  crank.beam([f*.09,f*.162,0],[f*.178,f*.162,0],.009,steel)
  const foot=part(f*.131,0,0)
  foot.box(0,0,0,.111,.021,.076,rubber)
  foot.box(0,0,.039,.071,.012,.003,0xffbc4f)
  feet.push([foot.group,f])
  if(stationary){
   rod([f*.293,.049,.419],a,.024,0x454b55)
   c.box(0,.028,z,.68,.055,.111,0x313742)
   rod([f*.245,.047,-.651],b,.025,0x515761)
  }
 }
 torus(crank,.069,0,0,.095,.009,steel)
 for(let j=0;j<6;j++)crank.beam([.069,0,0],[.069,.094*sin(j*PI/3),.094*cos(j*PI/3)],.009,steel)
 for(let f of [-1,1])rod([.074,.291+f*.093,-.221],[.074,.326+f*.043,.419],.006,rubber)
 c.cyl(.073,.326,.419,.044,.044,.02,steel,13,0,Q)
 c.cyl(0,.291,-.221,.029,.029,.157,steel,12,0,Q)
 c.ball(0,.812,.054,.097,.028,.094,leather)
 c.ball(0,.811,-.042,.046,.022,.105,leather)
 c.box(0,.698,.589,.11,.02,.028,steel)
 c.box(0,.673,.602,.08,.038,.022,0xe83925)
 c.cyl(0,.796,-.639,.042,.042,.067,steel,12,0,0,Q)
 c.cyl(0,.796,-.674,.033,.033,.005,0xffecb3,12,0,0,Q)
 if(stationary)c.box(0,1.084,-.657,.164,.081,.098,0x475964,0,0,-.34)
 for(let p of parts)p.finish()
 const shade=new T.Mesh(new T.PlaneGeometry(1.02,2.53),shadowMaterial())
 shade.rotation.x=-Q;shade.position.set(0,.015,-.12);root.add(shade)
 function turn(phase,spin){
  crank.group.rotation.x=phase
  for(let [p,f] of feet){p.position.y=.291+f*cos(phase)*.162;p.position.z=-.221+f*sin(phase)*.162}
  for(let w of wheels)w.rotation.x=-spin
 }
 turn(0,0)
 return {root,turn,dispose(){for(let p of parts)p.dispose();shade.geometry.dispose();root.removeFromParent()}}
}
