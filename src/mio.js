// 白石 澪 · bespoke articulated figure. Field recording kit.
import * as T from 'three'
import {group,inkMaterial,pen,fit,lerp,sat,mix,tone} from './atelier.js'
import {mioFace} from './mioFace.js'
import {mioHair} from './mioHair.js'
const {sin,cos,PI,sqrt,atan2,min,max,abs,acos,hypot}=Math
const navy=0x243452,slate=0x43516f,midnight=0x191e33,ivory=0xffefd9,silk=0xfffbec,skin=0xffd4ba
const blue=0x417989,mint=0x89c8c6,ruby=0x127673,brass=0xffc979,sides=[-1,1]
const cloth=0xe7c9ac,hem=0xd6aa87,cap=0x3f2732
function blouse(torso,mat,sport){
 const d=pen(torso,mat)
 const coat=sport?0xeaf4ef:ivory
 d.revolve([[-.069,.135,.108,0],[.002,.142,.105,.001],[.095,.117,.09,0],[.169,.1,.077,-.003],[.24,.112,.088,.001],[.321,.137,.105,.013],[.392,.143,.091,.005],[.425,.173,.077,0],[.449,.171,.065,.001],[.466,.139,.063,.001],[.48,.099,.06,.001],[.49,.064,.055,.001],[.496,.042,.041,0]],(u,v,[x,y,z])=>{
  if(y<.126)return sport?midnight:navy
  let col=sport?(y<.16?blue:y>.391&&abs(x)>.082?mint:coat):abs(x)<(.019+sat((y-.12)*3)*.06)&&z>0?0xdbecf3:coat
  return tone(col,.944+.025*sin(u*PI*34+v*6)+.031*cos(u*PI*20+v*13)-.057*sat((y-.418)*32)+.013*cos(u*PI*50))
 },52,49,(x,y,z,a,v)=>{
  const p=1+.012*cos(a*15+5*v)+.007*sin(a*32+v*9)
  return [p*x,y,p*z*(sport?1-.224*sat((.095-y)*10):1)]
 })
 d.revolve([[.462,.05,.046,0],[.508,.042,.043,0],[.559,.038,.041,.008],[.588,.047,.051,.015]],(u,v)=>tone(skin,.67+.31*sin(v*PI)),22,12)
 for(let s of sides){
  if(!sport){
   // Folded blouse collar, hand piping, and knit front edge.
   d.polygon([[s*.004,.441,.104],[s*.113,.462,.078],[s*.055,.404,.108]],silk)
   d.polygon([[s*.004,.441,.104],[s*.046,.501,.045],[s*.113,.462,.078]],silk)
   d.tube([[s*.005,.442,.104],[s*.055,.404,.108],[s*.113,.462,.078]],.0019,0xc6b69c,6,8)
   d.tube([[s*.115,.462,.073],[s*.087,.396,.096],[s*.064,.329,.121],[s*.042,.251,.093],[s*.029,.183,.084],[s*.018,.139,.091]],[.008,.007,.007,.008,.007,.008],cloth,8,23)
   // Grosgrain loops curl back to the covered centre, with folded tails.
   d.patch(8,19,(u,v)=>{
    const b=PI*v,a=(u-.5)*2,w=.0064+.009*sin(b)
    return [s*(.004+.047*sin(b)*(.975-.072*a*a)-a*.0036),.425+.008*sin(b)+a*w,.118+.012*sin(b*2)+.0049*sin(a*4+v*4)-.004*v]
   },(u,v)=>u<.1||u>.9?0xe29a83:mix(0x701d3e,0xb3465d,.32+.31*cos(v*4.71)+.31*sin(u*6)))
   d.patch(9,20,(u,v)=>[s*(.005+.024*v+(.012+.01*v)*u+.004*sin(v*PI)),.421-.153*v+.012*abs(u-.5)+.009*s*v,.115+.022*sin(v*3.12)-.01*v+.0025*sin(u*6+.67*v)],(u,v)=>u<.1||u>.9?0xe2ab88:tone(ruby,.87+.17*sin(u*4.8+v*2.9)))
   d.tube([[s*.008,.421,.127],[s*.015,.429,.13],[s*.037,.434,.133]],[.0008,.00123,.00028],0x7b1a3b)
   d.tube([[s*.114,.46,.077],[s*.09,.404,.101],[s*.067,.338,.125],[s*.045,.25,.099],[s*.031,.184,.089],[s*.021,.145,.099]],[.0014,.0013,.0015,.0013,.0014,.0015],0xf4dac3,5,27)
   if(s>0)for(let i=0;i<3;i++)d.oval(0,.301-i*.066,[.122,.101,.085][i],.0041,.0041,.0025,0xb49b86)
   d.tube([[s*.005,.443,.106],[s*.023,.471,.085],[s*.046,.501,.045]],.00149,hem)
  }else{
   d.tube([[0,.383,-.089],[s*.094,.417,-.074],[s*.123,.459,-.022],[s*.091,.492,.035],[s*.042,.466,.071],[s*.011,.431,.094]],[.026,.026,.025,.024,.019,.004],blue,8,19)
   d.tube([[s*.054,.456,.089],[s*.047,.405,.101],[s*.047,.338,.12]],.0024,0xeeedd9,5,11)
   d.oval(s*.047,.338,.121,.003,.008,.003,0xcab17b)
  }
 }
 if(!sport){
  d.oval(0,.425,.122,.011,.012,.008,0x12656a,16,10)
  d.oval(0,.425,.129,.0065,.0075,.004,brass,16,10)
  d.oval(0,.425,.132,.004,.005,.003,0x427988,14,9)
  d.oval(-.001,.427,.135,.0013,.0015,.0004,0xdbfff8,9,6)
 }else{
  d.tube([[0,.432,.09],[0,.393,.101],[0,.326,.12],[0,.243,.092],[0,.172,.076],[0,.119,.091]],.0022,blue,6,25)
  d.oval(0,.414,.1,.004,.013,.004,brass)
  d.tube([[-.091,.388,.085],[-.08,.397,.088],[-.072,.386,.097],[-.062,.403,.095]],.0023,blue)
 }
 d.flush()
}
function skirt(parent,mat){
 const d=pen(parent,mat)
 const pleats=20
 d.patch(pleats*6,42,(u,v)=>{
   const a=u*PI*2,p=1-cos(pleats*a)
   const rip=.0051*p*(1-v)+.002*sin(2*pleats*a)*(1-v)
   const x=(.238-.116*v+.011*sin(PI*v)+.004*sin(v*PI)+rip)*sin(a),z=(.193-.097*v+.009*sin(PI*v*1.6)+rip)*cos(a)
   return [x,-.304+.446*v+.005*(sin(a*6)-p*.269)*(1-v),z]
 },(u,v)=>tone(v<.059&&v>.04?0xb5c0c9:slate,.71+.26*sin(u*PI*2*pleats+2.47)+.051*cos(u*25)),false,true)
 const hemMesh=d.flush(),geom=hemMesh.geometry,base=geom.attributes.position.array.slice()
 d.revolve([[.095,.147,.113,0],[.113,.141,.109,0],[.14,.129,.104,0],[.146,.112,.09,0]],midnight,32,4)
 d.oval(-.031,.124,.106,.0053,.0053,.0037,brass)
 for(let k of [-1,1])d.tube([[k*.068,.142,.086],[k*.073,.118,.094],[k*.075,.096,.097]],.004,navy)
 d.flush()
 let prev=-1
 return (sit,stride,t)=>{
  if(abs(prev-sit)<.001&&stride<.005&&prev===0)return
  prev=sit
  const a=geom.attributes.position
  for(let i=0;i<a.count;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2]
   const k=sat((.12-y)/.415)
   const bend=sin(t+(x>0?0:PI))
   const run=stride*k*k*(.082*bend+.04)
   // In a seated pose the front lies along the thighs while the back
   // tucks underneath at seat level. The fabric keeps its pleated hem.
   const a0=cos(i%121*PI/60),apron=T.MathUtils.smoothstep(a0,-.2,.49)
   const Z=lerp(z,z*(1-k*.73)+k*(.425*apron-.075),sit)+run
   const Y=lerp(y,.134-k*(.225-.112*apron+.076*(1-a0*a0))+.028*apron*sin(k*PI),sit)+abs(run)*.39
   a.setXYZ(i,x,Y,Z)
  }
  a.needsUpdate=true;geom.computeVertexNormals()
 }
}
function arm(torso,mat,s,sport){
 const joint=group(torso,s*.144,.415,.001),elbow=group(joint,0,-.267,0),wrist=group(elbow,0,-.233,.002)
 const d=pen(joint,mat),f=pen(elbow,mat),hand=pen(wrist,mat)
 let sleeve=sport?0xf0f8f1:ivory
 // The bell of the sleeve ends in a rounded cap. The generous overlap
 // inside the cardigan keeps the silhouette smooth when the arm lifts.
 const seam=[[-.31,.004,.004,0],[-.301,.028,.03,0],[-.281,.044,.043,.001],[-.258,.047,.048,0],[-.232,.043,.044,-.001],[-.166,.047,.048,0],[-.071,.05,.053,0],[-.032,.054,.059,0],[0,.055,.06,0]]
 const collar=sport?mint:sleeve
 const pattern=(u,v,[x,y])=>{
   let c=sport?(y>-.069?collar:(u-.5-s*.25)**2<.011?blue:sleeve):sleeve
   const wrinkle=.031*sin(v*30+u*7)+.033*cos(v*58+u*14)
   return tone(c,.971+wrinkle*(1-sat((y+.14)*7)))
 }
 d.patch(28,30,(u,v)=>{
   const t=u*2*PI,a=sat((v-.7667)/.2333)*PI*.5,y=v<.7667?-.31*(1-v/.7667):.052*sin(a)
   const fold=1.+.028*cos(13*t+v*5)*(1-sat((y+.14)*7))
   return [sin(t)*fit(seam,y,1)*cos(a)*fold,y,cos(t)*fit(seam,y,2)*cos(a)*fold]
 },pattern,false,true)
 f.revolve([[-.249,.021,.024,0],[-.212,.025,.026,0],[-.18,.031,.036,0],[-.148,.042,.045,0],[-.101,.043,.044,0],[-.038,.047,.048,0],[.002,.047,.05,0],[.034,.036,.038,0],[.041,.001,.001,0]],(u,v,[x,y])=>{
  if(y<-.213)return skin
  const k=sport?(y<-.17?blue:(u-.5-s*.25)**2<.017?mint:sleeve):y<-.17?cloth:sleeve
  return tone(k,.94+.05*cos(6*u+v*45))
 },28,32,(x,y,z,a,v)=>{
   const r=1+(.012*sin(a*17)-.01*cos(a*14))*sat((-.16-y)*62)
   const t=.021*sin(a*7+v*23)+.014*sin(a*12-v*16)
   const k=r+t*sat((y+.228)*29)
   return [k*x,y,k*z]
 })
 const edge=sport?blue:cloth
 for(let i=0;i<2;i++){
  let y=-.211+i*.038
  const r=i?.0378:.0317
  f.revolve([[y-.00219,r+.0003,r+.004],[y,r+.001,r+.0055],[y+.00219,r+.00074,r+.004]],i?edge:hem,27,4)
 }
 if(!sport){
  // A narrow rib-knit cuff and a tiny button on the stitched tab.
  f.revolve([[-.21,.032,.035],[-.195,.034,.038],[-.17,.037,.044]],(u,v)=>tone(0xf3d8b9,1-.085*Math.cos(56*PI*u)),56,5)
  f.oval(s*.036,-.19,.009,.003,.005,.005,brass)
 }
 if(s===1){
  f.revolve([[-.234,.027,.029],[-.217,.03,.032]],0x463141,18,3)
  f.oval(.028,-.226,.003,.006,.019,.017,brass)
  f.oval(.032,-.226,.003,.004,.015,.014,midnight)
 }
 hand.oval(0,-.029,0,.016,.04,.03,skin,16,12)
 for(let i=0;i<4;i++){
  const z=(1.5-i)*.0141
  const L=[.056,.061,.056,.046][i],fan=(1.5-i)*.0066
  hand.tube([[0,-.05,z],[-s*.003,-.069,z+.002],[-s*(sport?.024:.013),sport?-.078:-.047-L,z+fan],[-s*(sport?.032:.018),sport?-.06:-.051-L,z+fan+.001]],[.0081,.0072,.0063,.0019],skin,8,9)
 }
 hand.tube([[-s*.006,-.021,.02],[-s*.015,-.032,.034],[-s*.019,-.045,.039],[-s*.022,-.057,.033]],[.012,.011,.009,.005],skin,7,7)
 d.flush();f.flush();hand.flush()
 return {joint,elbow,wrist}
}
function leg(parent,mat,s,sport){
 const joint=group(parent,.081*s,0,0),knee=group(joint,0,-.401,0),foot=group(knee,0,-.389,0)
 const d=pen(joint,mat),f=pen(knee,mat),sh=pen(foot,mat)
 const tights=sport?navy:0x373044
 d.revolve([[-.436,.024,.023,0],[-.397,.046,.048,.003],[-.328,.05,.052,-.004],[-.253,.062,.066,-.002],[-.112,.078,.085,-.004],[-.03,.082,.088,-.003],[.032,.064,.068,0],[.047,.006,.006,0]],(u,v,[x,y])=>tone(tights,.84+.19*v),22,22)
 if(!sport){
  const cover=d.flush()
  cover.scale.set(.87,1,.884)
 }
 if(sport){
  d.revolve([[-.246,.078,.081,0],[-.234,.079,.082,0],[-.195,.085,.09,0],[-.059,.091,.098,0],[.066,.078,.095,0],[.092,.067,.075,0]],(u,v,[x,y])=>(u-.5+s*.25)**2<.004||y<-.232?mint:tone(midnight,.925+.12*v+.046*sin(u*PI*18)),40,26)
  d.tube([[s*.059,.035,.07],[s*.078,-.01,.051],[s*.085,-.076,.032]],.0026,0x455975,5,9)
 }
 f.revolve([[-.416,.027,.023,0],[-.366,.03,.035,0],[-.324,.03,.036,-.004],[-.265,.032,.04,-.007],[-.151,.047,.053,-.011],[-.103,.048,.053,-.01],[-.024,.044,.046,0],[.011,.046,.047,.004],[.036,.024,.026,0]],tights,20,20)
 f.revolve([[-.384,.035,.038,0],[-.349,.039,.041,0],[-.327,.036,.041,-.002],[-.321,.034,.038,-.003]],(u,v)=>v>.69&&v<.78?blue:ivory,20,10)
 const sole=(x,y,z,a,v,cx,cz)=>[x-s*.004*sin(a*.5),y,z]
 sh.revolve([[-.083,.043,.118,.053],[-.076,.05,.125,.056],[-.057,.052,.124,.055],[-.054,.051,.122,.056]],(u,v)=>v<.25?cap:0xe4dccc,24,7,sole)
 sh.revolve([[-.055,.052,.123,.055],[-.029,.05,.115,.051],[-.016,.048,.085,.022],[.01,.044,.061,-.004],[.025,.039,.048,-.005]],(u,v,[x,y,z])=>z<-.041?blue:silk,24,11,sole)
 for(let k of sides)sh.tube([[k*.048,-.025,.046],[k*.052,-.035,.057],[k*.051,-.026,.09]],[.002,.004,.0016],blue,5,8)
 for(let i=0;i<4;i++)sh.tube([[-.027,.011-i*.009,.048+i*.016],[0,.016-i*.009,.057+i*.016],[.027,.013-i*.009,.048+i*.016]],.00218,0xede5d7,5,4)
 d.flush();f.flush();sh.flush()
 return {joint,knee,foot}
}


// Two rigid segments, an elbow pole and a wrist orientation. Solving in
// torso space lets the palm rest on the desk even as the shoulders breathe.
function armsIK(){
 const down=new T.Vector3(0,-1,0),aim=new T.Vector3(),pole=new T.Vector3()
 const fore=new T.Vector3(),q=new T.Quaternion(),inv=new T.Quaternion(),palm=new T.Quaternion(),low=new T.Quaternion(),e=new T.Euler()
 const A=.267,B=.233
 return ({joint,elbow,wrist},s,x,y,z,bias,tilt,twist,bend,amount)=>{
  aim.set(x,y,z).sub(joint.position)
  const d=T.MathUtils.clamp(aim.length(),.042,A+B-.0003)
  aim.normalize()
  pole.set(s*.495,-1,-bias)
  pole.addScaledVector(aim,-pole.dot(aim)).normalize()
  const along=(A*A-B*B+d*d)/(2*d)
  pole.multiplyScalar(sqrt(max(.00001,A*A-along*along))).addScaledVector(aim,along)
  fore.copy(aim).multiplyScalar(d).sub(pole).normalize()
  q.setFromUnitVectors(down,pole.normalize())
  joint.quaternion.slerp(q,amount)
  inv.copy(q).invert()
  q.setFromUnitVectors(down,fore)
  palm.setFromEuler(e.set(tilt,twist,bend,'XYZ')).premultiply(low.copy(q).invert())
  q.premultiply(inv)
  elbow.quaternion.slerp(q,amount)
  wrist.quaternion.slerp(palm,amount)
 }
}

export function makeMio(sport=false){
 const root=new T.Group(),figure=group(root),pelvis=group(figure),torso=group(pelvis),head=group(torso,0,.654,.013)
 figure.rotation.y=PI
 const light={value:new T.Vector3(1,1,1)},mat=inkMaterial(light)
 const face=mioFace(head,mat,light),tail=mioHair(head,mat)
 blouse(torso,mat,sport)
 const kit=pen(torso,mat),phones=pen(head,mat)
 phones.tube(Array.from({length:23},(_,i)=>[.124*cos(PI*i/22),.162*sin(PI*i/22),-.017]),.008,0x143854,9)
 for(const sign of sides){
  phones.oval(.116*sign,-.013,-.004,.027,.054,.048,0x192f44,18,14)
  phones.oval(.131*sign,-.013,-.004,.023,.048,.043,0x338887,20,16)
  phones.oval(.15*sign,-.013,-.004,.007,.028,.027,0x8ce4d2,18,14)
  phones.oval(.157*sign,-.013,-.004,.003,.021,.020,0x236262,18,14)
 }
 phones.flush()
 kit.tube([[.14,.44,-.067],[.127,.474,.02],[.066,.402,.108],[.012,.323,.134],[-.089,.21,.104],[-.137,.10,.08],[-.16,.028,.038]],.011,0x573d31,8,24)
 kit.oval(-.14,.043,.084,.086,.078,.044,0x8a4e33,22,14)
 kit.polygon([[-.194,.113,.13],[-.10,.113,.13],[-.10,-.012,.13],[-.194,-.012,.13]],0x1d3549)
 kit.polygon([[-.18,.099,.133],[-.114,.099,.133],[-.114,.056,.133],[-.18,.056,.133]],0x76baab)
 kit.oval(-.146,.025,.133,.014,.014,.006,0xd85c3a,14,9)
 for(let i=0;i<2;i++)kit.oval(-.175+.052*i,.119,.123,.015,.022,.015,0xadb4bc,10,8)
 kit.flush()
 const pleats=sport?null:skirt(pelvis,mat)
 const arms=sides.map(s=>arm(torso,mat,s,sport)),legs=sides.map(s=>leg(pelvis,mat,s,sport))
 const reach=armsIK(),target=new T.Vector3(),local=new T.Quaternion()
 let phase=0,motion=0,sit=0,emotion=0,elapsed=0,greeting=0,lower=0,gesture=0,extend=0
 const salute=new T.Quaternion(),undo=new T.Quaternion()
 function update(dt,opts={}){
  const {time=elapsed+dt,speed=0,seated=false,talking=false,mood=.24,look=0,wave=false,reading=false,bench=false,wind=0,pose='',joy=false,shy=false,give=0,glance=0,handle=0,push=0,carry=0,offer=0}=opts
  elapsed=time
  const smooth=(a,b,k)=>dt>.35?b:T.MathUtils.damp(a,b,k,dt)
  motion=smooth(motion,min(1,abs(speed)/1.46),14)
  sit=smooth(sit,+seated,12)
  emotion=smooth(emotion,mood,9)
  greeting=smooth(greeting,+wave,8)
  lower=smooth(lower,Math.min(1,(reading?.9:shy?.5:.0)+glance),11)
  gesture=smooth(gesture,+shy,7)
  extend=smooth(extend,give,9)
  const cafeteria=pose==='cafe',theatre=pose==='media'
  const run=sat((speed-1.67)/1.47),cadence=lerp(1.04,1.51,run)
  phase+=cadence*dt*PI*2*sat(speed/.84)
  const gait=sin(phase)*motion*(1-sit),idle=sin(time*2.7)
  pelvis.position.y=lerp(.863+.0018*idle+motion*(.023*run-(.031+.033*run)*Math.abs(gait)),bench?.516:cafeteria?.57:theatre?.516:.556,sit)
  pelvis.rotation.set(0,-.11*gait,.021*gait+.012*idle*(1-motion))
  torso.rotation.set(.015+.17*motion*run+.054*sit+lower*.094-.045*emotion+.011*idle+(joy?.037:0),.192*gait+.028*cos(time*1.35),-.018*gait)
  head.rotation.set(.023+.013*sin(time*2.5)-.068*run-.087*emotion+lower*.224+.033*extend+(talking?.018*sin(time*5.06):0),-.082*gait+.048*sin(time*1.528)+look*.225+gesture*.133,.036*cos(time*1.17)-.063*emotion+.125*gesture)
  tail.rotation.set(.087+.164*motion+.121*motion*cos(phase*2)+wind*.28+.034*sin(time*2.6),0,-.167*gait+.055*cos(2.64*time)+wind*.19)
  local.copy(pelvis.quaternion).multiply(torso.quaternion).invert()
  for(let i=0;i<2;i++){
   const s=sides[i],{joint:a,elbow:b,wrist:c}=arms[i],leg=legs[i]
   const swing=sin(phase+i*PI)
   const up=s>0?greeting:0
   a.rotation.set(lerp(.104+swing*motion*(.37+.342*run)+.04*idle,bench?-.24:-.512,sit)-up*.69,0,
     s*(.137+.027*cos(time*1.7+i)+run*.09+up*.656))
   b.rotation.set(-.187-run*motion*1.04-sit*(bench?.66:1.12),0,s*(.024-sit*(bench?.216:.27)))
   if(up>.002){
    // Pose the forearm in torso space. A second local elbow bend alone
    // would swing the wrist behind her shoulder in a three-quarter shot.
    salute.setFromEuler(new T.Euler(.258,0,PI-.124-.087*sin(time*7.1),'XYZ'))
    undo.copy(a.quaternion).invert()
    salute.premultiply(undo)
    b.quaternion.slerp(salute,up)
   }
   c.rotation.set(-.09*motion,-s*(.31+.76*run+.94*sit+up*1.176),up*.336*sin(time*7.1))
   if(sit>.001){
    const desk=!bench&&!theatre
    const y=desk?(cafeteria?.814:pose==='books'?.812:.784):.619
    const x=s*(desk?(cafeteria?.189:.123):.068)
    target.set(x,y-pelvis.position.y,desk?(cafeteria?.395:.421):.276).applyQuaternion(local)
    reach(arms[i],s,target.x,target.y,target.z,desk?.761:.329,-1.45,-s*1.465,-s*(desk?.205:.491),sit)
   }
   if(gesture>.001&&i===0){
    reach(arms[i],s,-.057,.385+.008*idle,.208,.661,-2.795,.977,.366,gesture)
   }
   if(extend>.001&&i===1){
    reach(arms[i],s,.132,.283+.032*extend,.164+extend*.274,.866,-1.39,1.39,-.191,sat(extend*2.3))
   }
   if(handle>.001&&i===0)reach(arms[i],s,-.118,.294,.255,.658,-1.56,1.199,-.112,handle)
   if(push>.001&&i===1)reach(arms[i],s,.386,.386,.284,.415,-1.473,-.392,.476,push)
   if(carry>.001){
    const give=offer*(s<0?1:0)
    reach(arms[i],s,s*(.169-give*.069),.142+.182*give+.013*s*idle,.207+.235*give,.646,-1.323,s*(.91-.486*give),.09,carry)
   }
   // Analytic two-link leg solution. An unloaded foot folds up behind
   // the knee on the return arc. Heel / toe roll blend at contact.
   const lift=max(0,cos(phase+i*PI)),Y=pelvis.position.y-.084-motion*(.095+.225*run)*lift*lift
   const Z=motion*swing*(.266+run*.113)-s*.037*(1-motion)
   const L=min(.789,hypot(Y,Z)),base=atan2(Z,Y)
   const bend=acos(T.MathUtils.clamp((L*L-.401**2-.389**2)/(.802*.389),-1,1))
   const hip=-base-atan2(.389*sin(bend),.401+.389*cos(bend))
   leg.joint.rotation.set(lerp(hip,-1.486,sit),.036*s,-.017*s)
   leg.knee.rotation.x=lerp(bend,1.464+.08*i,sit)
   leg.foot.rotation.set(lerp(-hip-bend+.68*run*lift-.13*motion*swing,.019,sit),.073*s,0)
  }
  face(time,talking,emotion,.04*sin(time*2)+.213*look-.046*gesture,lower,+joy)
  pleats?.(sit,motion,phase)
 }
 const disposal=new Set()
 function dispose(){
  root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)disposal.add(o.material)})
  disposal.forEach(m=>m.dispose());root.removeFromParent()
 }
 update(.5)
 root.name='白石 澪'
 return {root,head,update,dispose,light,sport,hand:arms[1].wrist,hands:arms.map(a=>a.wrist)}
}
