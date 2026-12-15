import * as T from 'three'
import {casting,castingType} from './nameplate.js'
import {roomEmitters} from './luminaires.js'
const {PI,sin,cos}=Math,Q=PI/2
export function reception(c,t,m){
 const {G,block,white,washed,faced,cut,alloy,mint,slate,bright,occlude}=m
 const {frame,lights,paving,pine,oak,honey,cream}=t
 // Actual visible-depth information desk, cabinets and overlight. The
 // public counter is external; the closed office is not a walking area.
 const I=G.sub(-10.135,-5.75,.009),W=9.831,D=9.988,A=W/2,Z=D/2
 for(let s of [-1,1]){I.bl(s*(A-.081),0,.198,D);I.bl(0,s*(Z-.079),W,.216)}
 I.bl(0,-1.001,W,.164)
 I.rect(0,0,W,D,'#b8afa3')
 let room=roomEmitters(c,'Information',I,[-4.97,-.15,-5.07],[5.07,4.28,5.12],3.33)
 const dim=casting(c,0x576062,.443,.591,false)
 const pale=c.mat('plaster',0xe1e1d8)
 const black=c.mat('concrete',0x363839)
 const inner=c.mat('concrete',0x878f93)
 const pane=c.keep(new T.MeshPhongMaterial({
  color:0x42686c,transparent:true,opacity:.316,shininess:126,specular:0xacb8bb,
  depthWrite:false,side:T.FrontSide}))
 pane.name='総合案内所 / low-iron clear'
 pane.userData.noShadow=true
 pane.userData.glaze=true
 const U=I.sub(A,0,Q),F=I.sub(0,Z),B=I.sub(0,-Z,PI)
 // Back, service partitions, ceiling, thin standing-seam fascia and drip.
 I.b(0,.09,0,W,.18,D,inner)
 I.b(-A+.083,1.967,0,.174,3.881,D,washed)
 I.b(-.811,1.957,-1.001,W-1.711,3.726,.145,pale)
 I.b(3.552,1.053,-.994,1.347,1.951,.107,dim)
 I.b(-1.813,2.012,.716,.141,3.674,3.73,pale)
 I.b(-2.017,1.22,3.411,.188,2.211,2.648,honey)
 I.b(-1.862,3.426,0,.498,1.241,D,white)
 I.b(.42,3.955,.399,W+2.276,.172,D+2.192,pale)
 I.b(.42,4.053,.399,W+2.412,.061,D+2.279,dim)
 I.b(.42,4.097,.399,W+2.007,.07,D+1.952,slate)
 for(let j=0;j<22;j++)I.b(-5.231+j*.54,4.154,.407,.027,.061,D+1.947,dim)
 for(let f of [I.sub(.42,6.518),I.sub(6.479,.397,Q),I.sub(.42,-5.744,PI),I.sub(-5.644,.396,-Q)]){
  f.b(0,3.974,0,12.24,.197,.062,alloy)
  f.b(0,3.88,-.034,12.13,.031,.123,dim)
  for(let i=-3;i<=3;i++)f.b(i*1.621,3.973,.031,.01,.193,.007,0x4a5252)
 }
 for(let f of [U,F,B]){
  let width=f===U?D:W,k=width/9
  f.b(0,.642,-.103,width,1.154,.207,inner)
  block(f,0,1.224,0,width+.094,.08,.311,cut)
  f.b(0,.229,.001,width,.212,.031,slate)
  for(let j=-4;j<=4;j++){
   let x=j*k
   f.b(x,.719,.016,k-.009,.787,.042,j%4===1?faced:cut)
   f.b(x+.5*k-.022,2.539,-.029,.057,2.664,.127,alloy)
   f.b(x+.5*k-.022,2.556,.034,.023,2.641,.025,dim)
   f.b(x,3.487,-.014,k-.064,.719,.029,pane)
   if(f!==U||j!==2)f.b(x,2.152,-.007,k-.074,1.73,.018,pane)
   if(f===F&&j<0||f===B||f===U&&j<=-2){
    let count=f===B?30:13+j%4*2
    f.b(x,2.094,-.211,k-.058,1.674,.035,inner)
    for(let a=0;a<count;a++)f.b(x,2.928-.055*a,-.103,k-.063,.017,.059,cream,0,0,.332)
    f.b(x,2.939-count*.055,-.105,k-.059,.033,.086,dim)
   }
   if(j%3===0)f.b(x+.5*k-.134,2.505,-.227,.235,2.772,.241,washed)
   if(j%3===1)room?.window(...ITriplet(f,x,2.293,-.252),2.83,.917,f.a-I.a)
  }
  for(let y of [1.263,1.309,2.982,3.083,3.822])f.b(0,y,.004,width+.051,.047,.166,y>3?alloy:dim)
  f.b(0,3.027,-.009,width,.073,.181,dim)
  f.b(-width/2+.03,2.535,-.042,.098,2.649,.15,alloy)
  f.b(0,3.129,-.147,width,.055,.514,alloy)
  f.b(0,3.104,.089,width,.024,.051,dim)
  occlude(f,0,.07,.074,width+1.176,1.422,true)
 }
 function ITriplet(f,x,y,z){let [u,v]=I.inv(...f.p(x,z));return [u,y,v]}
 for(let x of [-3.592,-.139,3.134])for(let z of [3.194,.362,-3.212]){
   I.b(x,3.796,z,1.279,.092,.189,alloy)
   for(let a of [-.062,.062])I.b(x,3.727,z+a,1.191,.048,.048,lights)
   room?.bar(x,3.631,z,1.134,1.42,[.939,1.,.983])
 }
 // Jade fascia and cast aluminium letters.
 U.b(1.343,2.866,.139,4.416,.453,.137,dim)
 U.b(1.343,2.858,.218,4.34,.412,.047,pine)
 castingType(c,U,'info',1.179,2.854,.251,2.939,.208,.022,bright)
 for(let j=0;j<3;j++)U.b(2.222,1.193+j*.031,.278,1.947-j*.023,.021,.746-j*.03,j===1?dim:cut)
 U.b(2.222,1.278,.302,1.884,.018,.698,slate)
 U.b(2.234,2.456,-.059,1.044,1.012,.032,pane)
 U.b(2.224,1.936,-.068,1.106,.055,.065,alloy)
 U.bl(2.204,.293,1.974,.658)
 // Ticket tray, desk phones, ledgers, suspended schedule.
 for(let i=0;i<3;i++)U.b(1.817,1.299+i*.017,.317,.284,.015,.195,i===1?0xddd8cb:mint,.094)
 U.text('総合案内所',2.243,.738,.063,1.351,.227,0x2d433e,'transparent','sans')
 for(let x of [-2.344,1.347,3.671]){
  U.b(x,1.013,-.492,1.377,.098,.637,oak)
  U.b(x,1.091,-.56,.341,.031,.215,black)
  U.b(x,1.241,-.555,.074,.31,.088,black)
  U.b(x,1.478,-.524,.576,.352,.077,black,.153,0,.13)
  U.b(x,1.448,-.488,.276,.168,.061,dim,.153,0,.13)
  U.b(x+.082,1.463,-.453,.04,.015,.008,bright)
 }
 I.b(.91,1.157,-.631,4.663,1.935,.677,dim)
 for(let j=0;j<6;j++)for(let i=0;i<4;i++){
  let x=-1+j*.749,y=.43+i*.463
  I.b(x,y,-.278,.729,.444,.034,0xc6c4b6)
  I.b(x,y+.064,-.244,.161,.036,.041,black)
  I.b(x,y-.066,-.255,.141,.044,.025,cream)
 }
 for(let j=0;j<21;j++)I.b(-1.014+j*.071,2.298,-.537,.061,.328,.207,[mint,honey,dim,bright][j%4])
 c.npc(...U.v(2.172,.184,-1.217),PI-U.a,5)
 c.npc(...F.v(1.642,.184,-1.473),PI-F.a-.651,6)
 // Separate printed notice and maps on the entry side, correctly lit.
 const M=F.sub(1.24,.263)
 M.b(0,1.972,0,1.518,1.61,.098,alloy)
 M.b(0,1.953,.053,1.451,1.568,.018,pale)
 M.text('京都大学　本部構内案内図',0,2.615,.069,1.404,.119,'#233835','transparent','sans')
 M.b(0,2.163,.075,1.356,.687,.015,0xd8dfc1)
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   let col=[0xe3ae64,0x9dbbb1,0xdb9458,0x91a991,0x6f93a9,0x86998a]
   let v=(i+19)*(j+37)
   if((i===4&&j<3)||(v%5===0))continue
   M.b((i-3.47)*.161,2.16+(j-2.5)*.11,.087,.137-.012*(v%4),.036+.012*(v%5),.013,col[v%6])
 }
 M.b(0,2.032,.091,.079,.089,.014,0xbb4034)
 M.text('現在地　正門　　総合案内所',0,1.706,.072,1.274,.087,pine,'transparent','sans')
 for(let i=0;i<3;i++)M.b((i-1)*.436,1.462,.073,.408,.261,.018,[0x7d9794,0x8c9c6c,0xb96148][i])
 U.b(.097,1.745,.197,.771,1.131,.073,pale)
 U.text('入構の際は\n案内所にて\n受付をお願い\nいたします',.097,1.873,.241,.654,.592,pine,'transparent','sans')
 U.text('京都大学',.097,1.413,.241,.376,.115,0x863d32,'transparent','sans')
 for(let i of [-1,1])U.b(.097+i*.327,.691,.202,.031,1.238,.041,alloy)
 F.b(3.423,.593,.149,1.291,.964,.315,0x994f48)
 F.b(3.423,.651,.311,1.181,.691,.023,pale)
 F.text('消 火 器',3.423,.672,.328,1.024,.255,0x9c3f29,'transparent','sans')
 F.bl(3.423,.153,1.328,.341)
}
