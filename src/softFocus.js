import * as T from 'three'
import {mobile} from './platform.js'
// For story shots only. Read the actual image depth, so the irises and
// the crown stay in focus while points of light soften in the distance.
export function softFocus(renderer){
 const target=new T.WebGLRenderTarget(1,1,{
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  samples:mobile?0:Math.min(4,renderer.capabilities.maxSamples),
  depthBuffer:true,stencilBuffer:false,generateMipmaps:false
 })
 const u={image:{value:target.texture},depth:{value:target.depthTexture},px:{value:new T.Vector2()},range:{value:new T.Vector3()},grade:{value:new T.Vector3()}}
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
 vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 v;
 uniform sampler2D image,depth;
 uniform vec2 px;
 uniform vec3 range,grade;
 void main(){
  float d=texture2D(depth,v).x;
  float z=range.x*range.y/(range.y-d*(range.y-range.x));
  float amount=abs(1.-range.z/z);
  float blur=grade.x*smoothstep(.121,1.,amount);
  vec3 center=texture2D(image,v).rgb;
  vec3 col=center;
  if(blur>.07){
   vec2 q=vec2(1.,.31);
   for(int j=0;j<${mobile?5:12};j++){
    float r=sqrt((float(j)+.431)/${mobile?'5.':'12.'});
    vec2 at=v+q*px*r*blur;
    col+=texture2D(image,at).rgb;
    q=mat2(-.737369,.67549,-.67549,-.737369)*q;
   }
   col*=${mobile?'0.1666667':'0.0769231'};
  }
  float mid=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(mid),col,1.076);
  col=col*vec3(1.015,1.005,1.003)+vec3(.002,.003,.009);
  col*=1.-.34*dot(v-.5,v-.5);
  col=mix(col,col*vec3(.365,.48,.79)+vec3(.021,.019,.044),grade.y);
  col=mix(col,col*vec3(.686,.809,.96)+vec3(.024,.04,.05),grade.z);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),m)
 const eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 function draw(scene,camera,focus=4,radius=0,night=0,rain=0){
  const prev=renderer.getRenderTarget(),{width:w,height:h}=renderer.domElement
  target.setSize(w,h)
  u.px.value.set(1/w,1/h)
  u.range.value.set(camera.near,camera.far,focus)
  u.grade.value.set(radius*Math.min(w,h)/720*(mobile?.77:1),night,rain)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(prev)
  renderer.render(quad,eye)
 }
 draw.dispose=()=>{target.dispose();m.dispose();quad.geometry.dispose()}
 return draw
}
