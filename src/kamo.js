// Demachiyanagi, looking north. The Takano enters on the east, the Kamo
// on the west, and the gravel spit comes to a point between them.
import * as T from 'three'
import {space,rng,shadowMaterial} from './space.js'
import {riverSky} from './riverLight.js'
import {mobile} from './platform.js'
const {sin,cos,max,min,PI,abs,pow}=Math,Q=PI/2,V=T.Vector3,S=[-1,1]
const right=z=>4.19+.26*sin(z*.119)+max(0,-z-31)*.362
const left=z=>-35.94+1.6*sin(z*.04)-max(0,-z-25)*.225
const fork=z=>-15.635+min(4.165,max(0,-z-7)*.054)
const island=z=>.7+max(0,-z-7)*.259
function geo(p,i,uv,n,c){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(i)
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 else g.computeVertexNormals()
 return g
}
function terrain(c,r){
 const {box:b,cyl:cy,beam}=c
 const wall=c.mat('stone',0x716f65),sand=c.mat('gravel',0xe6d8bb),grey=c.mat('stone',0xabaa97),moss=c.mat('grass',0x80a249)
 function strip(begin,end,edge,list,dz=1){
  for(let k=1;k<list.length;k++){
   const p=[],uv=[],i=[]
   for(let z=begin;z<=end+.01;z+=dz){
    const idx=p.length/3
    for(let m of [k-1,k]){
     const [x,y,,rough=0]=list[m]
     const D=sin(z*2.13+x*1.47)*sin(z*.913+x)
     p.push(edge(z)+x+rough*D,y+.007*D,z)
     uv.push(Math.hypot(x,y)*.356,z*.356)
    }
    if(idx>0)i.push(idx-2,idx,idx-1,idx-1,idx,idx+1)
   }
   const g=geo(p,i,uv)
   c.mesh(g,list[k][2]);g.dispose()
  }
 }
 for(let s of S){
  const edge=s===1?right:left
  const pts=[[-1,-.365,null,.11],[.2,.277,wall,.136],[.734,.364,grey,.165],[3.464,.493,moss,.051],
    [3.72,.504,sand],[7.619,.504,sand],[7.932,.494,sand],[9.67,.495,moss],[13.082,3.907,wall],
    [14.132,4.216,moss],[21.153,4.206,sand],[38.855,4.153,moss]]
  const path=pts.map(([x,y,m,g])=>[x*s,y,m,g])
  if(s<0){
   path.reverse()
   for(let i=path.length-1;i>=1;i--)path[i][2]=path[i-1][2]
  }
  strip(-137,157,edge,path,1)
  for(let j=0;j<228;j++){
   let z=-88+r()*222,x=edge(z)+(r()-.78)*.731*s
   c.ball(x,.084+r()*.083,z,.256+r()*.643,.111+r()*.254,.493+r()*.455,j%3===0?grey:wall,7)
  }
  for(let j=0;j<(mobile?22:38);j++){
   const z=-90+j*215/(mobile?22:38)+r()*1.95,x=edge(z)+s*(13.71+r()*1.39)
   if(abs(z-103)<8||abs(z+43)<7)continue
   const h=5.112+r()*6.73
   c.tree(x,4.14,z,h,j%4?'broad':'pine',j)
   c.bush(x-.43*s,3.925,z,1.857,1.128,5.811,j%2?0x5d7e3f:0x9eaa62)
  }
  for(let j=0;j<77;j++){
   let z=-100+j*3.072,x=edge(z)+s*13.172
   if(abs(z-103)<8||abs(z+43)<7)continue
   b(x,4.485,z,.104,1.048,.107,0x514e49)
   b(x,4.929,z,.225,.095,.216,0x454745)
   beam([x,4.821,z],[edge(z+3.072)+s*13.172,4.821,z+3.072],.054,0x534f42)
  }
  for(let i=0;i<32;i++){
   const z=-112+i*8.4,x=edge(z)+s*(26+r()*4)
   let h=5.81+2.65*(i%4?1:3)+r()*2.118
   const w=5.41+r()*2.674,d=8+r()*3.137
   b(x,h/2+4,z,d,h,w,[0xbbb4a5,0x928673,0xefe4d6,0xbaafa1,0xa3907e][i%5])
   const awning=[0x756250,0x474d55,0x31443f,0x584641][i%4]
   for(let k=0;k<2;k++){
    const u=x-s*(d*.5+.131),v=z+(k?1:-1)*w*.473
    b(u,h/2+4,v,.156,h,.144,awning)
    if(k===1)b(x,h+4.239,z,d+.38,.209,w+.328,awning)
   }
   if(i%6===0){
    const u=x-s*(d*.5+1.978)
    cy(u,9.742,z,.062,.149,11.499,0x605f59,7)
    b(u,14.376,z,2.339,.136,.136,0x4b4743)
    for(let k of S)for(let j=0;j<5;j++){
     const l=z+j*10.08,fn=i=>14.61-1.585*sin(i/5*PI)
     beam([u+k*.851,fn(j),l],[u+k*.851,fn(j+1),l+10.08],.023,0x2e2f2e,4)
    }
   }
   if(i%4){
    for(let j of S)b(x+d*.241*j,h+4.524,z,d*.542,.196,w+1.076,'tile',0,-.239*j)
    b(x,h+5.16,z,.339,.263,w+1.1,'tile')
   }else{
    b(x,h+4.046,z,d+.478,.398,w+.626,0xeee7db)
    b(x-2,h+4.752,z,2.621,1.541,3.141,0xbbb9b2)
   }
   for(let j=1;j<h/2.632;j++){
    b(x-s*d*.5,3.457+j*2.722,z,.142,1.472,w*.83,'glass')
    b(x-s*(d*.5+.286),2.794+j*2.722,z,.728,.14,w*.926,0x6b6864)
    for(let k=-1;k<=1;k++)b(x-s*(d*.5+.114),3.442+j*2.722,z+k*w*.225,.133,1.588,.102,0x756754)
   }
  }
 }
 // Gravel and turf form the two low terraces of the delta.
 for(let s of S){
  const e=z=>fork(z)+s*island(z)
  const p=[],uv=[],indices=[]
  for(let z=-113;z<=-7;z++){
   let k=p.length/3,inner=fork(z),outer=e(z)
   for(let x of (s>0?[inner,outer]:[outer,inner])){
    p.push(x,.436+max(0,min(1,(-z-13)/16))*.426,z)
    uv.push(x*.257,z*.257)
   }
   if(k)indices.push(k-2,k,k-1,k-1,k,k+1)
  }
  const g=geo(p,indices,uv);c.mesh(g,sand);g.dispose()
  for(let z=-109;z<=-7;z++){
   const x=e(z),h=.346+max(0,min(1,(-z-13)/16))*.427
   b(x,h/2,z,.67,h+.176,1.61,wall,s*.271)
   if(z< -18&&r()>.35)c.bush(x-s*.9,h,z,2.247,.382+r()*.604,2.861,0x849540)
  }
 }
 for(let k=0;k<16;k++){
  const z=-91+k*4.884
  if(abs(z+43)<6)continue
  const x=fork(z)+(r()-.5)*island(z)*1.418,h=5.137+r()*6.78
  c.tree(x,.809,z,h,k%4?'broad':'camphor',k)
 }
 // There are two crossings across the branches, with flat turtles among the blocks.
 for(let s of S){
  const z=s<0?-10.711:-12.279
  const x0=fork(z)+s*island(z),x1=(s<0?left:right)(z)
  const n=Math.round(abs(x1-x0)/1.41)
  for(let j=1;j<n;j++){
   let x=x0+(x1-x0)*j/n,v=z+sin(j/n*PI)*.28
   if(j%4===2){
    const m=grey
    c.ball(x,.132,v,.527,.296,.62,m,12)
    c.ball(x,.222,v-.714,.189,.148,.249,m,9)
    for(let d of S)for(let k of S)c.ball(x+.412*d,.137,v+k*.343,.216,.143,.193,m,8)
    cy(x,.396,v,.336,.417,.051,wall,8)
   }else{
    b(x,.116,v,.895,.487,1.357,grey)
    b(x,.344,v,.821,.047,1.267,wall)
   }
   c.contact(x,.006,v,2.012,2.132)
  }
 }
 for(let z of [-43,103]){
  b(-14,4.107,z,72,.691,6.47,grey)
  for(let s of S){
   b(-14,4.765,z+3.223*s,72,.591,.278,wall)
   b(-14,5.309,z+3.223*s,72,.13,.33,grey)
   b(-14,3.549,z+2.624*s,72,.684,.601,wall)
   for(let j=-49;j<=22;j+=1.25)b(j,5.198,z+3.225*s,.117,.497,.139,wall)
  }
  for(let j=0;j<5;j++){
   const x=-40.629+j*13.427
   b(x,1.781,z,1.367,4.713,5.604,wall)
   b(x,3.266,z,2.847,.795,6.093,grey)
   cy(x,6.703,z+3.181,.083,.112,3.157,0x394143,8)
   b(x,8.312,z+3.181,.353,.519,.37,0xeae4cc)
   b(x,8.605,z+3.181,.397,.072,.399,0x343231)
  }
 }
}
function mountains(c,r){
 for(let band=0;band<3;band++){
  const p=[],i=[],color=[]
  const base=111+band*47,C=new T.Color([0x4a7762,0x6f8586,0x7891ac][band])
  for(let j=0;j<=360;j++){
   const a=(j%360)*PI/180,k=p.length/3
   const top=(13+band*10.7+5.9*sin(a*3.124+band*1.635)+4.972*sin(a*9.081+band*.748)+2.231*sin(a*19.139)+r()*1.72)
   for(let h=0;h<4;h++){
    let R=base+h*10+r()*1.5,H=top*h/3
    p.push(sin(a)*R,H-1,cos(a)*R)
    const scale=.46+h*.128+r()*.242
    color.push(C.r*scale,C.g*scale,C.b*scale)
    if(k&&h){let v=k+h;i.push(v-5,v-1,v,v,v-4,v-5)}
   }
  }
  const g=geo(p,i,null,null,color)
  const m=c.keep(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  m.userData.noShadow=true;c.mesh(g,m);g.dispose()
 }
}
function smallThings(c,r,wind){
 const b=c.box
 // Stone banks and the little bench where the pair stopped in April.
 const y=.49,x=7.283,z=10.419
 for(let s of S){
  b(x,.707,z+s*.767,.499,.393,.131,0x414440)
  b(x+.229,1.108,z+s*.767,.065,.682,.064,0x474a4a)
 }
 for(let j=0;j<5;j++)b(x+.116*(j-2),y+.441,z,.106,.069,2.112,'wood')
 for(let j=0;j<2;j++)b(x+.302,1.21+j*.157,z,.067,.146,2.112,'wood')
 c.contact(x,.504,z,1.552,3.415)
 for(let z of [1,21,32,47,69,88,-28]){
  c.tree(right(z)+8.924,.46,z,7.151+r()*3.823,'camphor',z+9)
  c.bush(right(z)+8.374,.438,z,1.846,.817,4.502,0x668638)
 }
 // Small directional variations, not a straight scattering of identical blades.
 const p=[],i=[],colors=[],normal=[]
 for(let q=0;q<(mobile?1700:3750);q++){
  let z=r()*128-32,x=right(z)+(r()<.751?1.03+r()*2.16:8.189+r()*1.388)
  let h=.047+pow(r(),2.7)*.295
  if(abs(z-10.4)<1.4)h*=.51
  const C=new T.Color([0x98a947,0xa1ba54,0x7f9949,0x68955e,0x557c40][q%5])
  for(let j=0;j<6;j++){
   const a=PI*2*r(),w=.008+r()*.009,u=x+(r()-.5)*.146,v=z+(r()-.5)*.124,y=x-right(z)>8?.473:.354+(x-right(z)-.732)*.048
   const k=p.length/3
   p.push(u-w*sin(a),y,v+w*cos(a),u+w*sin(a),y,v-w*cos(a),u+h*.448*cos(a),y+h*(.493+r()*.642),v+h*.448*sin(a))
   i.push(k,k+1,k+2)
   for(let s of [.41,.53,1.237]){
    colors.push(C.r*s,C.g*s,C.b*s)
    normal.push(.21*sin(a),.947,.22*cos(a))
   }
  }
 }
 const g=geo(p,i,null,normal,colors)
 const m=c.keep(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x101200}))
 m.userData.noShadow=true
 m.onBeforeCompile=s=>{
  s.uniforms.waft=wind
  s.vertexShader='uniform float waft;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed=position;
  transformed.x+=smoothstep(.11,.3,color.g)*.046*sin(waft*2.671+position.z*.65+position.x*.691);`)
 }
 c.mesh(g,m);g.dispose()
 for(let i=0;i<365;i++){
  const x=5.246+r()*2.162,z=-26+r()*110,y=.365+(x-right(z)-.73)*.051
  if(abs(z-10.4)<1.28)continue
  if(i%3===0)c.ball(x,y+.16,z,.046,.041,.046,i%4?0xe1dea2:0xd189ae,5)
  if(i%3===1)c.plant(x,y,z,.223+r()*.478,'grass',i)
 }
}
function spring(c,r){
 // Tapered branches and loose blossom sprays, all original geometry.
 const p=[],n=[],colors=[],i=[],uv=[]
 const bark=c.mat('bark',0x5d4843)
 for(let [x,y,z,h] of [[12.44,.466,5.2,7.31],[12.918,.442,14.848,6.859],[12.988,.478,-14.26,8.34],[-15.221,.852,-15.338,7.738],[-18.565,.827,-22.22,9.514],[-37.262,.451,11.415,7.369],[-38,.458,-9.36,7.227]]){
  c.cyl(x-.121,y+h*.194,z,.163,.261,h*.392,bark,10,0,.081)
  c.contact(x,.492,z,2.683)
  for(let j=0;j<15;j++){
   const a=j*2.396,radius=h*(.433+r()*.175)*pow(1-j/16,.535)
   let u=x+cos(a)*radius,v=z+sin(a)*radius,H=y+h*(.48+.472*j/15+r()*.095)
   const start=[x-.19,y+h*(.244+.143*r()),z]
   const mid=[x+(u-x)*.648,H-h*.174,z+(v-z)*.528]
   c.beam(start,mid,.079,bark,7);c.beam(mid,[u,H,v],.041,bark,7)
   for(let q=0;q<5;q++){
    const x1=u+(r()-.5)*2.575,y1=H+(r()-.5)*1.857,z1=v+(r()-.5)*2.644
    if(q<3)c.beam([u,H,v],[x1,y1,z1],.017,bark,5)
    for(let k=0;k<(mobile?16:33);k++){
     const theta=r()*PI*2,beta=(r()-.5)*PI
     const X=cos(beta)*sin(theta),Y=sin(beta),Z=cos(theta)*cos(beta),d=.704+r()*.442
     const pos=[x1+X*d,y1+.758*Y*d,z1+Z*d],s=.084+r()*.206,A=p.length/3
     const hue=new T.Color([0xf9c5c8,0xffecda,0xffdce3,0xf4aebb,0xf9bfc6][k%5]).multiplyScalar(.56+.323*Y+r()*.395)
     for(let j=0;j<4;j++){
      const a=j*Q+theta,R=s*(.836+r()*.498)
      uv.push(j===1||j===2?1:0,j>1?1:0)
      p.push(pos[0]+(sin(a)*Z+cos(a)*X)*R,pos[1]+cos(a)*R,pos[2]+(-sin(a)*X+cos(a)*Z)*R)
      colors.push(hue.r,hue.g,hue.b);n.push(X,Y+.32,Z)
     }
     i.push(A,A+1,A+2,A,A+2,A+3)
    }
   }
  }
 }
 const tex=document.createElement('canvas');tex.width=tex.height=128
 const ctx=tex.getContext('2d')
 for(let i=0;i<62;i++){
  const a=r()*PI*2,d=r()*51,h=5+r()*9
  ctx.fillStyle=i%2?'#fffdf7':'#ffefe6'
  ctx.beginPath();ctx.ellipse(64+d*cos(a),64+d*sin(a),h,h*.631,a,0,PI*2);ctx.fill()
 }
 const map=c.keep(new T.CanvasTexture(tex))
 const m=c.keep(new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.34,side:T.DoubleSide,emissive:0x341923}))
 const o=new T.Mesh(geo(p,i,uv,n,colors),m)
 o.castShadow=!mobile;o.receiveShadow=true;c.group.add(o)
 return o
}
function petals(c,r){
 const p=[],n=mobile?84:186
 for(let i=0;i<n;i++)p.push(r(),r(),r())
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const mat=c.keep(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},warm:{value:0},base:{value:new V()}},
  vertexShader:`
   uniform float t,warm;
   uniform vec3 base;varying float fade,angle;
   void main(){
    vec3 p=position;
    p.y=fract(p.y-t*(.046+.036*position.x));
    p.x=fract(p.x-t*.062);
    p.z=fract(p.z+t*.012);
    angle=t*3.2+p.x*16.;
    vec3 pt=base+vec3((p.x-.61)*14.,p.y*6.-.4,(p.z-.51)*14.);
    pt.xz+=vec2(.55*sin(p.z*31.+t*1.245),.27*cos(t*2.64+p.x*9.));
    vec4 v=modelViewMatrix*vec4(pt,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((12.+position.z*8.)/max(.08,-v.z),1.,13.);
    fade=smoothstep(0.,.091,p.y)*(1.-smoothstep(.76,1.,p.y))*smoothstep(.239,1.172,-v.z);
   }`,fragmentShader:`
    varying float fade,angle;
    uniform float warm;
    void main(){
     vec2 uv=gl_PointCoord-.5;
     uv=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*uv;
     uv.y*=1.35+.69*cos(angle);
     float a=1.-smoothstep(.32,.5,length(uv));
     gl_FragColor=vec4(mix(vec3(1.,.817,.866),vec3(1.,.907,.595),warm),a*fade*.873);
    }`}))
 const o=new T.Points(g,mat)
 o.frustumCulled=false;c.group.add(o)
 return {animate(t,base,w){mat.uniforms.t.value=t;mat.uniforms.base.value.copy(base);mat.uniforms.warm.value=w},dispose(){g.dispose()}}
}
export function kamo(){
 const scene=new T.Scene(),c=space(()=>978),r=rng(80475),wind={value:0},anchor=new V()
 const sky=riverSky(scene)
 mountains(c,r);terrain(c,r);smallThings(c,r,wind)
 const bloom=spring(c,r),dust=petals(c,r)
 c.finish()
 scene.add(c.group)
 const contact=new T.Mesh(new T.PlaneGeometry(1.16,.806),shadowMaterial())
 contact.rotation.x=-Q;scene.add(contact)
 function draw(renderer,camera,t,gold,x,z,april=true,feet=true){
  wind.value=t;anchor.set(x,.441,z)
  bloom.material.color.set(april?0xfff4ef:0x6db353)
  bloom.material.emissive.set(april?0x321920:0x0a1707)
  contact.position.set(x,.522,z);contact.visible=feet
  dust.animate(t,anchor,april?0:1)
  sky.draw(renderer,camera,t,gold,anchor)
 }
 function dispose(){
  sky.dispose();dust.dispose();c.dispose();contact.geometry.dispose();scene.clear()
 }
 return {scene,draw,dispose}
}
