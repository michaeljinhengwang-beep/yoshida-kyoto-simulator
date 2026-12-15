import * as T from 'three'
import {divineDog} from './divineDog.js'
import {nue} from './nue.js'
import {maxElephant} from './maxElephant.js'
import {cosmicNoise} from './cosmos.js'
import {anchors} from './infinity.js'
import {release as free} from './arena.js'
import {mobile} from './platform.js'

export const signs={
 J:{cut:2.1,travel:.53,tail:1.16,radius:.74,name:'hound'},
 K:{cut:2.2,travel:.56,tail:1.22,radius:.88,name:'wings'},
 L:{cut:2.4,travel:.59,tail:1.43,radius:1.27,name:'tide'}
}
const V=T.Vector3,S=T.MathUtils.smoothstep
const {sin,cos,max,min,PI}=Math
const colors=[0x79bfff,0xc098ff,0x69ebff]
const screen=`
 varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,.999,1.);}
`
function layer(g,u,frag,order){
 const material=new T.ShaderMaterial({uniforms:u,transparent:order>0,depthWrite:false,depthTest:false,
   vertexShader:screen,fragmentShader:`
 uniform float t,aspect;
 uniform vec3 tint;
 uniform sampler2D tex;
 varying vec2 uv0;
 void main(){
   vec2 p=uv0*2.-1.;
   p.x*=aspect;
   float r=length(p);
   `+frag+`
   #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(new T.PlaneGeometry(2,2),material)
 o.frustumCulled=false;o.renderOrder=order;g.add(o)
}
function studio(g,u){
 layer(g,u,`
   float f=smoothstep(.36,.9,t);
   float angle=atan(p.y,p.x+.00001);
   vec2 flow=p*vec2(.22,.35)+vec2(.13,-.22)*t;
   vec3 noise=texture2D(tex,flow).rgb;
   float filaments=texture2D(tex,vec2(angle*1.27324,.14*r+t*.6)).g;
   float swirl=texture2D(tex,flow*.91+noise.gb*.21+vec2(-.33,.31)*t).g;
   float value=clamp((noise.g*.4+swirl*.6-.19)*1.52,0.,1.);
   float light=.084+pow(value,2.3)*.85;
   light*=exp(-r*r*.68);
   light+=.092*pow(max(0.,1.-abs(r-.72+swirl*.144)),11.);
   light+=max(0.,filaments-.541)*.36*min(r,1.);
   vec3 col=vec3(.002,.003,.011)+tint*light;
   gl_FragColor=vec4(col*(.45+f),1.);
 `,-999)
 layer(g,u,`
   float a=atan(p.y,p.x+.0001);
   float n=texture2D(tex,vec2(a*4.45634+t*.012,.246*r+t*.247)).g;
   float dash=pow(max(.0,n),4.)*smoothstep(.52,1.41,r)*(.27+.46*smoothstep(.56,.9,t));
   float inky=smoothstep(.16,.98,t);
   float w=max(0.,r-.45)*(.24+.47*n)+.16*inky;
   float slash=exp(-30.*abs(p.y+p.x*.28+9.*(t-.236)));
   float pulse=.51*exp(-74.*abs(t-.237))+.31*exp(-92.*abs(t-.511))+.73*smoothstep(.965,1.,t);
   vec3 c=vec3(.002,.001,.006)+tint*dash*2.83+tint*(pulse+slash)*2.;
   gl_FragColor=vec4(c,min(.95,max(pulse+slash,min(.62,w-.17)+dash*.83)));
 `,119)
}
export function shadows({scene,player,camera,strikeLight,tier}){
 const model=player.root,face=anchors(model,1)
 const back=new T.Group(),mount=new T.Group(),rigs=[]
 const u={aspect:{value:1.77},tex:{value:cosmicNoise()},t:{value:0},tint:{value:new T.Color()}}
 studio(back,u)
 const base=new V(0,-125,0),eye=new V(),aim=new V(),up=new V(0,1,0)
 let rig,kind=0,near=.107,fov=58,close=false
 function begin(q){
   kind='JKL'.indexOf(q.kind)
   if(!rigs[kind]){
    const body=new T.Group()
    const pose=[divineDog,nue,maxElephant][kind](body)
    rigs[kind]={body,pose}
   }
   rig=rigs[kind]
   mount.add(rig.body);scene.add(back,mount)
   mount.rotation.set(0,0,0);mount.scale.setScalar(1);mount.position.copy(base)
   fov=camera.fov;near=camera.near;close=true
   u.tint.value.set(colors[kind])
   strikeLight.color.copy(u.tint.value)
 }
 function release(){
   close=false;model.visible=true;back.removeFromParent()
   camera.up.copy(up);camera.near=near;camera.fov=fov;camera.updateProjectionMatrix()
   strikeLight.intensity=0
 }
 function stop(){
   if(close)release()
   rig?.body.removeFromParent()
   mount.removeFromParent()
 }
 function paint(q){
   const cheap=mobile||tier()===2
   if(!close){
     const time=q.t-q.cut,s=min(time/q.travel,1),settle=S(time,q.travel,q.tail)
     const d=q.start.distanceTo(q.dest)
     const elephant=kind===2,bird=kind===1
     mount.visible=true
     mount.position.lerpVectors(q.start,q.dest,elephant?.35+.58*s:s)
     mount.position.y+=bird?.49+1.39*sin(s*PI):elephant?-1.11+1.88*(1.-s)**2:-.94+.41*sin(s*PI)
     mount.rotation.set(0,Math.atan2(q.dest.x-q.start.x,q.dest.z-q.start.z),0)
     mount.scale.setScalar((.33+.67*S(d,.4,4.23))*(bird?.88:elephant?.79:.86)*
       (.24+.76*S(s,0,.27))*(1.-S(settle,.27,.96)))
     rig.pose(.47+.354*s+.176*settle,cheap)
     return
   }
   const t=min(1,q.t/q.cut)
   u.t.value=t;u.aspect.value=camera.aspect
   const cue=S(t,.23,1),toss=S(t,.515,.967)
   model.visible=t<.237;mount.visible=!model.visible
   function shoot(field,roll){
     camera.up.copy(up);camera.position.copy(eye);camera.lookAt(aim);camera.rotateZ(roll)
     camera.fov=field*max(1,min(1.22,1.66/camera.aspect));camera.near=.016
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
   }
   if(model.visible){
     const {x,y,z,center}=face()
     const reach=S(t,.01,.225)
     aim.copy(center).addScaledVector(y,-.15+.037*reach).addScaledVector(z,.104)
     eye.copy(aim).addScaledVector(z,.933-.286*reach).addScaledVector(y,-.05)
       .addScaledVector(x,(kind===1?-1:1)*(.294-.23*reach))
     strikeLight.position.copy(aim).addScaledVector(y,-.54).addScaledVector(z,.46)
     strikeLight.intensity=.43+.86*reach
     shoot(35.67-.93*reach,.083-.194*reach)
   }else{
     const a=S(t,.236,.507)
     const bird=kind===1,elephant=kind===2
     rig.pose(elephant?.222+cue*.508:bird?.106+cue*.624:.104+cue*.626,cheap)
     const h=bird?0:elephant?1.49:.972
     const v=bird?.108:elephant?2.04:1.018+.167*a
     const z=bird?.66:elephant?1.14:.831
     if(t<.511){
       aim.set(0,v,z).add(base)
       eye.set((bird?-.521:elephant?1.053:.63)*(1.-.76*a),v+.176-.17*a,z+(bird?1.63:elephant?4.02:2.061)*(1.-a*.28)).add(base)
       shoot(32-6*a,-.114+.226*a)
     }else{
       const side=bird?-1:1,spin=.101+(elephant?.79:.82)*toss
       const r=(bird?4.38:elephant?6.94:3.51)*(1.-.106*toss)
       eye.set(side*sin(spin)*r,h+(bird?-.47:elephant?-.91:-.541)+toss*.558,cos(spin)*r+.31).add(base)
       aim.set(0,h+.073,.296+.394*toss).add(base)
       shoot(41.75+4.71*toss,side*(.096-.238*toss))
     }
     strikeLight.position.copy(base).add(new V(-1.6,h+1.4,2.23))
     strikeLight.intensity=(elephant?13:8)*(1.+.43*sin(t*29.))
   }
 }
 return {begin,release,stop,paint,dispose(){stop();free(back);for(const item of rigs)if(item)free(item.body)}}
}
