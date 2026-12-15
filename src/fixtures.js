// Street fittings with clear breaks wherever a pedestrian route crosses.
// Frames face +Z. All layout measurements are in metres.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,atan2,max,min,ceil,floor,hypot,abs}=Math,Q=PI/2,both=[-1,1]
export function fittings(c,t){
 const {frame,owned,tree,ash,marble,granite,slate,cream,pine,bronze,lights,paving}=t
 const r=rng(600005),edge=0xbdb7a8,line=0xe1dccd,pipe=0x666760,bolt=0x928e84
 const iron=0x354347,lead=0x2c3230,mint=0x174743
 const amber=0xd5972d,brown=0x4d443b,black=0x333735
 const nickel=new T.MeshStandardMaterial({color:0x9d9b91,metalness:.39,roughness:.41})
 const dark=c.mat('concrete',0x4a4e4b)
 owned.push(nickel)
 const asphalt=c.mat('asphalt',0x625f5b),concrete=c.mat('concrete',0x928d81)
 const W=frame()
 function segment(a,b){
  const w=b[0]-a[0],d=b[1]-a[1]
  return [frame((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(-d,w)),hypot(w,d)]
 }
 function stroke(a,b,th=.104,color=line,y=.054){
  const [f,L]=segment(a,b)
  if(L>.004)f.b(0,y,0,L+.011,.007,th,color)
 }
 function run(p,fun){
  for(let j=1;j<p.length;j++){const [f,len]=segment(p[j-1],p[j]);fun(f,len,j)}
 }
 function curb(f,w,width=.199,height=.143,drain=true,z=0){
  f.b(0,height*.5,z,w+.043,height,width,concrete)
  f.b(0,height-.009,z,w+.041,.046,width-.03,edge)
  if(drain){
   let d=z+width*.5+.154
   f.b(0,.02,d,w+.011,.043,.309,concrete)
   f.b(0,.044,d+.128,w,.008,.025,dark)
   for(let i=0;i<Math.floor(w/8.53);i++){
    let u=(i-.5*floor(w/8.53)+.38)*8.53
    f.b(u,.047,d,.58,.015,.225,lead)
    for(let j=-4;j<=4;j++)f.b(u+j*.064,.054,d,.022,.014,.231,pipe)
   }
  }
  for(let i=1,n=ceil(w/1.465);i<n;i++)f.b((i/n-.5)*w,height+.009,z,.013,.036,width+.002,pipe)
 }
 function wall(f,w,bars=true,base=.981,top=2.078,hedge=false){
  f.b(0,base*.535,0,w,.97*base,.285,granite)
  f.b(0,.143,0,w+.023,.231,.343,slate)
  f.b(0,base+.024,0,w+.031,.109,.367,concrete)
  if(bars){
   const tall=top-base
   for(let h of [base+.146,top-.102])f.b(0,h,0,w,.066,.083,iron)
   let n=max(1,Math.round(w/2.613))
   for(let j=0;j<=n;j++){
    let u=w*(j/n-.5)
    f.b(u,base+tall*.5,0,.099,tall,.092,iron)
    f.b(u,top,0,.122,.063,.112,pipe)
   }
   // Tall iron railings share opaque posts plus a cutout plane per run.
   const g=new T.PlaneGeometry(w,tall-.18)
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*n)
   c.mesh(g,ironRailing,...f.v(0,(base+top+.094)*.5,0),f.a)
  }
  if(hedge){
   let n=ceil(w/1.8)
   for(let i=0;i<n;i++){
     let x=w*((i+.5)/n-.5),[u,v]=f.p(x,-1.069)
     c.bush(u,.053,v,1.432,.857+r()*.428+base,1.285,[0x53662d,0x6a8138,0x687536][i%3])
   }
  }
  f.bl(0,0,w,.338)
 }
 const data=new Uint8Array(512*8*4)
 for(let i=0;i<512*8;i++){
  let u=i%512,k=((u*19)%512)/512,e=(i>>9)
  let h=k<.103?64:41
  data.set([h-7,h+3,h, k<.197?255:0],i*4)
 }
 const railTx=new T.DataTexture(data,512,8)
 railTx.generateMipmaps=true;railTx.minFilter=T.LinearMipMapLinearFilter;railTx.magFilter=T.LinearFilter
 railTx.colorSpace=T.SRGBColorSpace;railTx.wrapS=T.RepeatWrapping;railTx.anisotropy=4;railTx.needsUpdate=true
 const ironRailing=new T.MeshLambertMaterial({map:railTx,side:T.DoubleSide,alphaTest:.256})
 ironRailing.userData.noShadow=true;ironRailing.userData.railing=true;owned.push(railTx,ironRailing)
 function rail(f,w,color=0x645c55,posts=true){
  let n=max(1,Math.round(w/2.781))
  for(let j=0;j<=n;j++){
   let u=w*(j/n-.5)
   f.cy(u,.471,0,.044,.051,.904,color,7)
   f.cy(u,.124,0,.077,.081,.09,edge,7)
   f.cy(u,.863,0,.057,.057,.065,cream,7)
  }
  for(let j of [.476,.88])f.beam([-w/2-.004,j,0],[w/2+.004,j,0],.029,color,6)
  if(posts)f.bl(0,0,w+.071,.107)
 }
 function tactile(f,w,tiles=false){
  const color=0xc9a653
  let n=Math.round(w/.308)
  f.b(0,.061,0,w,.015,.296,color)
  if(!tiles){
   for(let i=0;i<4;i++)f.b(0,.074,(i-1.5)*.066,w,.015,.023,0xd9b657)
  }else for(let i=-floor(n*2);i<=floor(n*2);i++)for(let z of [-.088,-.03,.03,.088])f.cy(i*.069,.078,z,.012,.017,.017,0xe2bc58,5)
  for(let i=1;i<n;i++)f.b((i/n-.5)*w,.069,0,.006,.005,.286,0x816e3e)
 }
 function upright(f,height=1.014,kind=0){
  const m=kind===1?mint:kind===2?brown:nickel
  f.cy(0,height/2,0,.061,.076,height,m,9)
  f.cy(0,.112,0,.107,.116,.085,dark,9)
  f.cy(0,height-.064,0,.069,.069,.091,kind===2?amber:cream,9)
  f.cy(0,height+.018,0,.041,.069,.056,m,9)
  f.bl(0,0,.149,.149)
 }
 function light(f,w=0,h=5.487){
  let mast=0x555b58
  f.cy(0,h*.5,0,.077,.103,h,mast,12)
  f.cy(0,.437,0,.131,.159,.792,iron,11)
  for(let k of [.78,.86,h-.39])f.cy(0,k,0,.116,.116,.066,nickel,9)
  f.beam([0,h-.207,0],[w,h+.087,.43],.066,mast)
  f.b(w,h+.142,.579,.423,.118,.73,pipe,0,0,-.17)
  f.b(w,h+.081,.579,.337,.09,.628,0xcdd5cd,0,0,-.17)
  f.bl(0,0,.22,.24)
 }
 // Group poles by the actual side of the street. Sag is proportional to
 // span. The upper wires and lower bundle run at different elevations.
 function power(points,{side=1,start=1,drops=true,wires=4,short=false}={}){
  let prev=null
  for(let j=0;j<points.length;j++){
   let [x,z]=points[j],[u,v]=points[j+1]||points[j-1]
   let a=atan2(z-v,u-x)+(j<points.length-1?0:PI),h=(short?8.04:10.459)+r()*.328
   const f=frame(x,z,a+Q)
   f.cy(0,h/2,0,.11,.175,h,concrete,9)
   f.cy(0,.447,0,.19,.198,.79,slate,9)
   for(let y of [.673,2.349,4.667,h-1.61,h-.621])f.cy(0,y,0,.157,.159,.091,pipe,9)
   f.b(0,h-.446,.038,2.227,.136,.153,pipe)
   f.b(0,h-2.184,0,1.873,.103,.141,iron)
   for(let s of both){
    f.beam([s*.805,h-.423,0],[0,h-1.393,0],.026,pipe,5)
    f.cy(s*.928,h-.259,0,.064,.061,.268,0xbcc3bc,7)
    f.cy(s*.928,h-.132,0,.093,.086,.056,0xacaea9,7)
   }
   if(drops&&(j+start)%3!==0){
    let x=side*.439
    f.b(x,h-2.07,.224,.753,.078,.714,iron)
    f.cy(x,h-1.599,.173,.317,.308,.891,0x767972,13)
    for(let y of [h-2.061,h-1.94,h-1.158])f.cy(x,y,.173,.335,.335,.061,pipe,11)
    for(let off of [-.139,.026,.195]){
     f.cy(x+off,h-.974,.148,.049,.053,.3,edge,6)
     f.beam([x+off,h-.867,.148],[side*.862,h-.181,0],.009,lead,4)
    }
    f.b(-x,h-2.854,0,.576,.804,.474,pipe)
    f.b(-x,h-2.753,0,.602,.061,.521,bolt)
   }
   if(j%2===1){
    f.b(0,1.5,0,.41,.74,.049,line,side*Q)
    f.b(0,1.79,0,.42,.163,.062,mint,side*Q)
    f.text('吉田本町',side*.034,1.646,0,.353,.127,'#293d3b','#e4e1d9','sans-serif',side*Q)
    f.text('京　都',side*.034,1.357,0,.256,.087,'#384546','#e4e1d9','sans-serif',side*Q)
   }
   f.bl(0,0,.339,.339)
   let tops=[]
   for(let k=0;k<wires;k++){
    let h0=h-([.118,.118,2.18,3.074,3.418][k]||3.66)
    let q=f.v([-.928,.928,.724,-.27,-.25][k]||.361,h0,.012)
    if(prev){
     const p=prev[k],sag=hypot(q[0]-p[0],q[2]-p[2])*(k<2?.019:.031)
     let last=p
     for(let t=1;t<=6;t++){
      let v=t/6,U=[p[0]*(1-v)+q[0]*v,p[1]*(1-v)+q[1]*v-4*v*(1-v)*sag,p[2]*(1-v)+q[2]*v]
      c.beam(last,U,k<2?.0096:k===2?.014:.019,0x2d302e,4);last=U
     }
    }
    tops.push(q)
   }
   prev=tops
  }
 }

 function crossing(x,z,a,len,w=3.727){
  const f=frame(x,z,a),n=floor(len/.837)
  for(let i=0;i<n;i++)f.b(0,.056,(i+(1-n)/2)*.837,w,.009,.423,line)
  for(let j of both)tactile(f.sub(0,j*(len*.5+.386)),1.564,true)
 }
 function traffic(f,arm=3.79,reverse=false){
  const d=reverse?-1:1
  f.cy(0,2.871,0,.086,.139,5.702,iron,11)
  f.bl(0,0,.218,.217)
  f.cy(0,.256,0,.174,.197,.377,pipe,10)
  f.beam([0,5.37,0],[arm,5.37,0],.072,pipe,7)
  f.beam([0,5.711,0],[arm*.761,5.37,0],.044,pipe,6)
  f.b(arm*.534,4.875,0,1.755,.634,.141,cream)
  f.text('京 大 正 門 前',arm*.534,4.973,d*.076,1.594,.26,'#245575','#ebeae4','sans-serif',reverse?PI:0)
  f.text('Kyodai Seimon-mae',arm*.534,4.751,d*.076,1.559,.131,'#245575','#ebeae4','sans-serif',reverse?PI:0)
  f.b(arm,5.062,0,1.219,.484,.348,0x464c47)
  for(let j of [-1,0,1]){
   let x=arm+d*j*.376
   f.cy(x,5.083,d*.193,.169,.173,.09,iron,12,0,0,Q)
   f.cy(x,5.083,d*.257,.143,.14,.061,j===1?0xd0371f:j===0?0x604829:0x19403b,14,0,0,Q)
   f.b(x,5.246,d*.246,.337,.034,.322,lead)
  }
  f.b(0,2.516,.258,.334,.753,.27,lead)
  f.text('人',0,2.382,.398,.247,.255,'#51db9e','#14231f')
  f.cy(0,2.674,.391,.112,.112,.038,0x632925,10,0,0,Q)
 }
 function parking(f,n,w=2.525,d=5.12,side=1,base=.056){
  const span=w*n
  for(let k=0;k<=n;k++){
   f.b(w*(k-n/2),base,0,.073,.006,d+.004,line)
   if(k!==n){
    const x=w*(k+.5-n/2)
    for(let j of both){
     f.b(x+w*.387*j,base+.002,side*d*.5,.621,.006,.068,line)
     f.b(x+j*.681,base+.078,-side*(d*.5-.912),.566,.161,.167,concrete)
     f.b(x+j*.681,base+.158,-side*(d*.5-.917),.452,.01,.121,edge)
    }
   }
  }
  f.b(0,base+.001,-side*d*.5,span,.006,.104,line)
 }
 function loading(f,w,d,color=0xd7ab61){
  for(let s of both){
   f.b(0,.05,s*d*.5,w,.008,.094,color)
   f.b(s*w*.5,.05,0,.094,.008,d,color)
   f.b(0,.052,0,hypot(w,d),.007,.09,color,s*atan2(d,w))
  }
 }
 function extinguisher(f){
  f.b(0,.586,.172,.668,1.061,.363,0x922622)
  f.b(0,1.168,.191,.705,.118,.413,0xa84a3a)
  f.b(0,.646,.362,.596,.942,.034,0xbb3f2c)
  f.b(.219,.678,.391,.049,.185,.032,bolt)
  f.text('消火器',0,.967,.397,.465,.186,'#ede6dc')
  f.b(0,.318,.397,.307,.153,.024,cream)
  f.bl(0,.17,.67,.343)
 }
 function noCar(f,h=2.317){
  f.cy(0,h/2,0,.027,.038,h,pipe,9)
  f.cy(0,h,0,.301,.301,.066,0xc64639,20,0,0,Q)
  f.cy(0,h,.036,.237,.237,.032,0x245184,20,0,0,Q)
  f.b(0,h,.061,.537,.043,.023,0xbf4132,0,-.76)
  f.b(0,h-.511,0,.458,.243,.064,cream)
  f.text('駐車禁止',0,h-.511,.036,.413,.147,'#293c4c')
  f.bl(0,0,.101,.101)
 }
 function serviceBox(f,w=1.844,h=1.987){
  f.b(0,.171,0,w+.228,.267,1.288,ash)
  f.b(0,h*.5+.223,0,w,h,1.156,0x919690)
  f.b(0,h+.251,0,w+.069,.128,1.24,0x6e756d)
  for(let s of both){
   let x=w*.25*s
   f.b(x,h*.5+.211,.596,w*.487,h*.91,.036,0xabae9f)
   f.b(.124*s,1.146,.635,.051,.238,.059,pipe)
   for(let y of [h-.122,.562])for(let k=-2;k<=2;k++)f.b(x,y+.046*k,.625,w*.324,.023,.039,0x687169)
  }
  f.b(w*.216,h*.751,.634,.28,.178,.016,0xd0a249)
  f.bl(0,0,w+.155,1.192)
 }
 return {segment,stroke,run,curb,wall,rail,tactile,upright,light,power,crossing,traffic,parking,loading,extinguisher,noCar,serviceBox,line,pipe,iron,mint,amber,asphalt,concrete,nickel,dark}
}
