import * as T from 'three'
import {Wardrobe} from './heroMesh.js'
const V=T.Vector3
// Articulated insert meshes for the macro shots. The same sweeps as the
// wardrobe create the fingertips, nails, bent joints and crease lines.
function surface(group,build,shade){
 const m=new Wardrobe(null)
 build(m)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(m.points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(m.colors,3))
 geo.setIndex(m.indices);geo.computeVertexNormals()
 const hand=new T.Mesh(geo,new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms:{mood:shade},
  vertexShader:`
   varying vec3 pigment,N;varying vec3 coord;
   void main(){
    pigment=color;N=normalMatrix*normal;
    coord=(modelViewMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*vec4(coord,1.);
   }`,
  fragmentShader:`
   varying vec3 pigment,N,coord;uniform vec3 mood;
   void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    float rim=1.-abs(dot(n,normalize(-coord)));
    float k=dot(n,normalize(vec3(-.3,.57,.71)));
    float light=.072+.307*smoothstep(-.07,-.02,k)+.342*smoothstep(.29,.344,k)+.26*max(0.,k);
    vec3 ink=pigment*mix(vec3(.18,.043,.048),mood,light);
    ink+=mood*pow(rim,3.)*.19;
    gl_FragColor=vec4(ink,1.);
    #include <colorspace_fragment>
   }`}))
 group.add(hand)
 const outline=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x1a0d18,side:T.BackSide,fog:false}))
 outline.material.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.000323;')}
 outline.material.customProgramCacheKey=()=>'Seal outline'
 group.add(outline)
}
const skin=0xffdfc5,crease=0xa26954
// Sweep from wrist towards the other hand. The half-finger step between
// the left and right knuckles lets the two rows interlace without crossing.
function interlock(m,s){
 const point=(x,y,z,...rest)=>[s*x,y,z,...rest]
 m.cord([point(122,0,-13,26,21),point(92,4,0,41,21),point(71,9,9,51,20),point(55,11,9,47,15),point(46,13,9,28,6)],skin,23,21,[0,1,0],(p,a)=>{a.shade=.37+.58*T.MathUtils.smoothstep(s*p.x,44,86)},.77)
 for(let i=0;i<4;i++){
  const y=45-25.7*i+(s>0?-12.92:0),off=i===3?15:i===2?4:0
  const tip=-32+off
  m.cord([point(84,y*.68-7,1,10),point(55,y-4,20,12),point(33,y+4,32,10.92),
    point(5,y+6,35,8.67),point(tip+16,y+5,27,7.8),point(tip+6,y+2,13,6.75),point(tip,y,6,1)],
    skin,33,17,[0,1,0],(p,a,b,f)=>{
      const side=s*p.x
      a.shade=(.39+.64*T.MathUtils.smoothstep(side,-3,28))*(.51+.53*T.MathUtils.smoothstep(p.z,19,36))
      if(f>.343&&f<.7)a.shade*=.66+.35*Math.abs(Math.sin(b))
    },.838)
  for(let x of [33,7]){
    const z=x>20?42.63:43.63
    for(let n=-2;n<=2;n++){
      const Y=y+(x>20?4:6)+n*1.387
      m.thread([point(x-3.1,Y,z+.33-.17*n*n),point(x+.36,Y+.31,z+.42-.154*n*n),point(x+3,Y+.51,z-.24-.21*n*n)],.174,crease,5,[0,1,0])
    }
  }
 }
 m.cord([point(85,18,-2,17),point(70,42,-9,15),point(44,55,-13,13),point(14,53,-8,11),point(7,51,-7,2)],skin,15,13,[0,1,0])
 for(let i=0;i<5;i++){
   const y=3+i*2.23
   m.thread([point(88,y,27.8),point(84,y+4,31),point(79,y+6,33.36)],.41,crease,5,[0,1,0])
 }
}
function nearPalm(m,red){
 const turn=red?-1:1
 m.cord([[0,0,-24,21,17],[0,0,3,33,24],[-3,-3,43,43,25],[-4,-8,70,42,22],[-6,-8,80,33,16],[-8,-9,87,25,6]],skin,24,16)
 for(let i=0;i<2;i++){
   const x=red?(-31+i*19):(29-i*18),y=i*2
   m.cord([[x,0,58,11],[x,-8,84,10],[x,-28,98,10],[x-turn*4,-38,84,9],[x-turn*6,-33,65,7],[x-turn*6,-28,61,.7]],skin,17,12)
   m.thread([[x-6,-20,104],[x,-21,107],[x+5,-24,106]],.412,crease,5)
 }
 if(red){
   m.cord([[28,4,19,16],[40,1,42,14],[46,-6,66,12],[34,-18,83,10],[21,-23,87,2]],skin,17,14)
 }else{
   m.cord([[-27,2,29,16],[-43,11,53,15],[-40,26,87,13],[-20,30,111,12],[-6,28,118,10],[-1,27,118,1]],skin,22,15,[0,1,0])
   m.thread([[-29,35,110],[-25,39,108],[-19,41,108]],.55,crease)
 }
}
function extended(m,i,red){
 const x=(red?23:-27)+(red?-1:1)*i*18.9
 if(red){
   m.cord([[x,-3,56,11],[x,3,80,11],[x-9,19,111,10.6],[x-17,38,133,9.2],[x-24,50,142,8.4],[x-26,53,144,.42]],skin,20,14,[1,0,0],null,.85)
   m.cord([[x-17,37,141,4.3,1.3],[x-21,44,145,6.4,1.31],[x-25,48,148,5.94,.84],[x-26,50,149,1,.31]],0xf0bda8,12,10)
   for(let t of [0,2])m.thread([[x-17,18+t,116],[x-12,20+t,121],[x-6,21+t,119]],.39,crease,6)
 }else{
   m.cord([[x,-4,56,11],[x,-12,82,11],[x,-15,111,10.5],[x+4,-7,123,10.1],[x+14,16,127,9.74],[x+18,30,118,8.64],[x+17,32,112,.1]],skin,24,14,[1,0,0],null,.79)
   for(let t of [0,2.3])m.thread([[x-4,-10+t,129],[x+3,-8+t,133],[x+8,-11+t,130]],.49,crease,6)
   m.thread([[x+1,-12,132],[x+5,-4,133],[x+9,5,135]],.27,0xd69578)
 }
}
export function sealHands(parent,actor,meg=false){
 const r=actor.getObjectByName('Bip01_R_Hand'),l=actor.getObjectByName('Bip01_L_Hand')
 const group=new T.Group(),mood={value:new V(1,.81,.68)},tip=new V()
 parent.add(group)
 const parts=[]
 function make(build){
   const o=new T.Group();group.add(o);parts.push(o)
   surface(o,build,mood)
 }
 if(meg){
   make(m=>interlock(m,-1));make(m=>interlock(m,1))
 }else for(const red of [false,true]){
   make(m=>nearPalm(m,red))
   for(let i=0;i<2;i++)make(m=>extended(m,i,red))
 }
 const other=new V(),dir=new V(0,1,0),inverse=new T.Quaternion()
 group.visible=false
 return {group,tip,update(t,kind='G'){
   const red=kind==='K'
   group.visible=meg?t<7.35:kind!=='J'
   if(!group.visible)return
   actor.updateMatrixWorld(true)
   r.getWorldPosition(group.position);l.getWorldPosition(other)
   const angle=actor.rotation.y+Math.PI
   group.quaternion.setFromAxisAngle(dir,angle)
   if(meg){
    group.position.lerp(other,.5)
    const d=other.sub(group.position).applyQuaternion(inverse.copy(group.quaternion).invert()).x-.111
    parts[0].position.x=-d;parts[1].position.x=d
    mood.value.set(.894,.741,.618).multiplyScalar(t>5?.28:1)
    group.rotateX(-T.MathUtils.smoothstep(t,2.74,3.16)*.64)
    tip.set(0,.021,.033)
   }else{
    const u=T.MathUtils.smoothstep(t,red?2.464:4.198,red?2.657:4.466)
    const offset=red?3:0
    parts.forEach((o,i)=>o.visible=Math.floor(i/3)===+red)
    for(let i=1;i<=2;i++)parts[offset+i].rotation.x=-u*(i===1?.76:.592)
    group.rotateZ(red?.197:-.346)
    if(red){mood.value.set(1.174,.726,.693);tip.set(-.006,.052,.147)}
    else{mood.value.set(1.138,.707,1.174);tip.set(-.002,.033,.129)}
   }
   parent.worldToLocal(group.position)
   group.quaternion.premultiply(parent.getWorldQuaternion(inverse).invert())
   group.updateMatrixWorld(true);group.localToWorld(tip)
 }}
}
