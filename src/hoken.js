// Health room west of Camphora, #11. Hero elevation to the north.
// The stepped street wall and terrace are drawn in the survey frame.
import * as T from 'three'
import {dressed} from './cladding.js'
import plan from './campusSurvey.json'
import {archHead,archStones} from './vault.js'
import {blackPines} from './kuromatsu.js'
import {rng} from './space.js'
const {PI,sin,cos,hypot,atan2,ceil,floor,min,max,abs}=Math,Q=PI/2,both=[1,-1]
export function healthRoom(c,t){
 const {owned,fabric,frame,granite,marble,lights,brass,ash,paving,kit,occlude}=t
 const r=rng(4163)
 const planB=plan.buildings.find(q=>q.sid===692)
 const [[ring],,H]=planB.parts[0]
 const face=f=>fabric.wall(...f.p(0,0),f.a)
 const ink=0x332f29,iron=0x3d3931,silver=0xb9b6af,ivory=0xd3c7aa,skirt=0x695e55,dim=0x918679,wall=0xb7866e,shade=0x766454
 const m='asuka'
 const brick=dressed(m,wall)||c.mat('brick',wall)
 if(brick.userData.relief)owned.push(brick)
 const pale=c.mat('stone',0xd9cab0),cap=c.mat('concrete',0x898076),metal=c.mat('iron',0xb8baba)
 const stoneLintel=c.mat('stone',0x82735d),umber=c.mat('stone',0x635744)
 const terracotta=[0x936854,0xb6866e,0xb48978,0x996757,0xaa7661]
 const O=frame(-51.314,-8.102,PI-.008657)
 const plaque=0x273333
 c.footprint([ring],'#bb8872',11)
 fabric.horizontal([ring],H,'concrete',0x898379)
 O.b(15.31,H*.48,-4.341,41.602,H*.95,6.023,0x58483f)
 const sep=(f,x,y,z,w,h,d,color,a)=>f.b(x,y,z,w,h,d,color,0,a)
 const selection=(x,y)=>new T.Color().setRGB(.192+r()*.52,.1+r()*.523,y>4?.524:.269)
 function reveal(f,l,u,b,v,d=.265){
    const g=face(f)
    g.flat(l,u,b,-d-.077,.024,m,wall,true,.486,.93)
    g.side(l,b,v,-d-.079,.003,m,wall,true,.914,.386)
    g.side(u,b,v,-d-.079,.003,m,wall,false,.974,.385)
 }
 // A door or a sash below a shaped masonry arch. The entrance surround is
 // pale stone with two rounded mouldings. No decals for the headers.
 function cut(f,x,y,w,h,rise,door=false,mull=true,blocked=0){
   const g=face(f),l=x-w/2,u=x+w/2,d=-.239,header=y+h,top=header+rise+.089
   reveal(f,l,u,y,header)
   const windowTint=selection(x,y)
   if(door)windowTint.setRGB(.276,.355,.438)
   g.panel(l,u,y,top,d-.024,'alloy',ink)
   let bar=y+(door?.98:h*.67)
   g.pane(l+.038,u-.038,y+.041,top-.027,d,fabric.room,windowTint)
   for(let a of [l+.036,u-.036,x])if(a!==x||mull)g.band(a-.033,a+.033,y,header,d-.021,d+.091,'alloy',iron,.851)
   if(door){
    f.b(x,y+.149,d+.064,w,.229,.069,iron)
    for(let s of both)f.b(x+s*.119,y+1.043,d+.069,.039,.39,.14,brass)
    f.b(x,header,d+.059,w,.171,.137,ink)
    f.b(x,header-.086,d+.144,.493,.048,.092,silver)
    if(!blocked){
     f.b(x+.467,1.824,d+.101,.31,.411,.023,0xefebdb)
     f.text('保 健 室\n　案 内',x+.472,1.864,d+.124,.24,.225,'#6a4541')
    }
   }else{
    g.band(l,u,bar-.031,bar+.031,d-.004,d+.039,'alloy',iron,.97,false)
    g.band(l,u,y-.067,y+.053,d-.022,d+.067,'alloy',ink,.99,false)
    if(w>1.185)g.band(l,u,bar*.52+y*.48-.013,bar*.52+y*.48+.016,d-.012,d+.033,'alloy',iron,.95,false)
    if(y<3&&w>1.338)g.panel(l+.061,u-.077,y+.073,y+.579,d+.012,'alloy',0x777d72)
    g.band(l-.082,u+.082,y-.142,y-.011,d-.062,.112,'cutgrain',0x686050)
    g.band(l-.062,u+.062,y-.041,y+.017,.091,.138,'alloy',0x998d7b)
   }
   if(rise){
     const a=archHead(c,f,x,header,-.143,w,rise,top,.291,brick,w>.9?21:13)
     archStones(c,f,a,door?.062:.021,door?.222:.144,door?.139:.071,door?[pale]:terracotta,door?19:15)
     let last
     const seg=door?27:15
     for(let k=-seg/2;k<=seg/2;k++){
       let t=2*k/seg*a.a
       if(last!==undefined){
        const p=(r,v)=>[...a.on(v,r),d+.077]
        f.beam(p(a.radius-.028,last),p(a.radius-.028,t),door?.048:.038,ink,6)
        if(door)for(let ring of [.081,.218])f.beam([...a.on(last,a.radius+ring),.142],[...a.on(t,a.radius+ring),.142],.023,ivory,6)
       }
       last=t
     }
     if(w>1){
       for(let j=-2;j<=2;j++){
         let ang=j*.295*a.a
         const [v,Y]=a.on(ang)
         f.b(v,(header+Y)*.5,d+.052,.031,Y-header,.062,iron)
       }
       f.b(x,header,d+.078,w,.089,.144,iron)
     }
     if(door)for(let s of both){
       f.b(x+s*(w/2+.107),header-h/2,.05,.219,h,.193,pale)
       for(let v of [.081,.212])f.cy(x+s*(w/2+v),header-h/2,.153,.029,.028,h,ivory,8)
     }
   }else{
     g.flat(l,u,header,d-.093,.009,m,wall,false,.342,.771)
     g.band(l,u,header-.112,header,d-.007,d+.073,'alloy',iron)
     g.panel(l,u,header,top,.001,m,wall)
     let n=ceil(w/.089)
     for(let j=0;j<n;j++)g.panel(l+j*w/n+.002,l+(j+1)*w/n-.003,header+.01,header+.234,.014,'mortar',terracotta[j%5])
     if(w>1.553)g.band(x-.017,x+.017,bar-.022,header,d+.044,d+.068,'alloy',iron)
   }
   return top
 }
 // Wall continuous around an opening, including any lower panel.
 function bay(f,l,u,y,H,b,w,h=2.16,rise=0,door=false,simple=false){
   const g=face(f)
   if(w<=0){g.panel(l,u,y,H,0,m,wall,y>2?.947:.836,1);return}
   const x=(l+u)/2,L=x-w/2,R=x+w/2
   g.panel(l,L,y,H,0,m,wall,y>2?.947:.861,1)
   g.panel(R,u,y,H,0,m,wall,y>2?.947:.861,1)
   g.panel(L,R,y,b,0,m,wall,.82,.947)
   let top=cut(f,x,b,w,h,rise,door,!simple,simple)
   g.panel(L,R,top,H,0,m,wall,.99,1)
 }
 // The window rhythm changes near the hospital stair. The north face is
 // laid out against the jamb of the arched doorway rather than the roof centre.
 const CL=4.39
 for(let j=0;j<ring.length;j++){
   const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length]
   const w=hypot(u-x,v-z),a=atan2(z-v,u-x)
   const f=frame((x+u)/2,(z+v)/2,a)
   c.screen(...f.p(0,-.461),w-.77,a,.037,H-.123)
   const g=face(f),L=-w/2,R=w/2
   if(j===5){
     const x0=O.inv(u,v)[0],X=O.inv(x,z)[0]
     for(let [a,b] of [[X,-2.017],[2.017,5.865]]){
        for(let k=0;k<2;k++)bay(O,a,b,k?CL:.031,k?H:CL,k?4.918:1.083,1.693,2.574)
     }
     bay(O,-2.017,2.017,.031,CL,.534,1.938,2.19,.947,true)
     bay(O,-2.017,2.017,CL,H,4.432,1.978,2.942)
     bay(O,5.865,9.668,0,CL,.381,1.628,2.262,.813)
     bay(O,5.865,9.668,CL,H,5.95,.876,.633,.436)
     bay(O,9.668,10.15,0,CL,.111,0)
     bay(O,14.18,16.866,0,CL,.111,0)
     const m0=(16.866-9.668)/4
     for(let i=0;i<4;i++){
        const l=9.668+i*m0
        bay(O,l,l+m0,CL,H,5.86,.901,.705,.447,false,true)
     }
     for(let i=0;i<2;i++)bay(O,10.15+i*2.015,12.165+i*2.015,.024,CL,2.304,.819,.673,.397,false,true)
     bay(O,16.866,x0,0,CL,.514,0)
     bay(O,16.866,x0,CL,H,4.363,1.919,2.113,.945,true,true)
     for(let u of [5.891,9.637,16.903]){
       O.cy(u,H/2,.095,.061,.067,H,0x79634f,8)
       for(let k=0;k<4;k++)O.b(u,1.273+2.114*k,.085,.181,.043,.202,0x625541)
     }
   }else{
     const ct=w<1.47?0:max(1,Math.round(w/3.763))
     if(!ct)g.panel(L,R,.013,H,0,m,wall)
     else for(let i=0;i<ct;i++){
        const x=L+w*i/ct,z=x+w/ct
        for(let k=0;k<2;k++)bay(f,x,z,k?CL:.011,k?H:CL,k?5.043:1.124,ct===1&&w<2.42?.881:1.492,k?2.209:2.315,(j===1||j===4)&&i%3===0?.647:0)
     }
   }
   g.band(L,R,.054,.407,-.04,.039,'cutgrain',skirt,.912,false)
   g.band(L,R,.403,.453,-.041,.063,'alloy',dim,.914,false)
   g.band(L-.121,R+.121,H-.123,H+.143,-.22,.117,'cutgrain',0x988872,.956,true,true)
   g.band(L-.128,R+.128,H+.143,H+.19,-.247,.149,'alloy',0x625b52,.936,true,true)
 }

 // Brick balcony, shaped stone brackets and the interwar porch lanterns.
 O.b(0,3.954,.711,3.56,.237,1.729,stoneLintel)
 O.b(0,4.125,.712,3.639,.119,1.786,pale)
 O.b(0,4.699,1.384,3.574,1.087,.313,brick)
 O.b(0,5.244,1.388,3.607,.082,.359,umber)
 const sign=0x332a24
 for(let s of both){
   O.b(s*1.621,4.702,.677,.329,1.091,1.432,brick)
   O.b(s*1.619,5.24,.68,.343,.079,1.411,umber)
   O.b(s*1.272,3.799,.721,.192,.159,1.682,ivory)
   O.b(s*1.272,3.703,.377,.183,.158,.843,stoneLintel)
   O.b(s*1.272,3.648,.149,.176,.132,.372,pale)
   O.b(s*1.516,2.834,.124,.218,.903,.138,shade)
   O.cy(s*1.516,2.834,.209,.069,.067,.778,0xf6efc8,10)
 }
 O.b(-1.655,1.696,.148,.347,1.008,.071,sign)
 O.text('健\n康\n管\n理\n室',-1.65,1.673,.193,.217,.861,'#f6e4bf')
 O.b(-2.135,1.688,.138,.449,.313,.234,0x788379)
 O.b(-2.134,1.666,.263,.351,.067,.124,skirt)
 O.b(-2.135,2.063,.056,.312,.238,.128,0xac9051)
 O.text('11',-2.134,2.072,.132,.259,.185,'#231d15')
 // Low accessibility ramp and return on the entrance landing.
 const l=-6.013,u=-1.141,top=.536,low=.084,slope=(top-low)/(u-l)
 const z0=.362,z1=1.96
 const slopeY=x=>x<l?low:x>u?top:low+(x-l)*slope
 O.b(.773,.29,1.087,3.827,.482,2.217,cap)
 O.b(.773,.509,1.087,3.829,.053,2.218,pale)
 const alpha=atan2(top-low,u-l),run=hypot(top-low,u-l)
 O.b((l+u)/2,(top+low)/2-.061,(z1+z0)/2,run,.124,z1-z0,cap,0,alpha)
 for(let j=0;j<3;j++)O.b(2.809+.339*j,.071+(2-j)*.085,1.113,.342,.151+(2-j)*.169,2.115,cap)
 function guard(f,p,q,dy,tint=metal,H=.86,rail=.03){
   const [x,z]=p,[X,Z]=q
   let n=max(1,ceil(hypot(X-x,Z-z)/1.019)),a=dy(x),b=dy(X)
   for(let i=0;i<=n;i++){
    const v=i/n
    f.cy((1-v)*x+v*X,(1-v)*a+v*b+H/2,(1-v)*z+v*Z,.022,.022,H,tint,7)
   }
   for(let h of [.19,H*.613,H])f.beam([x,a+h,z],[X,b+h,Z],h===H?rail:.017,tint,8)
 }
 for(let z of [z0+.03,z1-.03]){
   guard(O,[l,z],[u,z],slopeY)
   O.b((l+u)/2,(top+low)*.5,z,run,.134,.098,0x887f71,0,alpha)
 }
 guard(O,[u,2.113],[2.647,2.113],slopeY)
 const info=O.sub(6.946,1.197,-.072)
 for(let s of both)info.b(s*1.879,1.239,0,.081,2.457,.081,iron)
 info.b(0,1.685,0,3.925,1.355,.178,0x716354)
 info.b(0,1.682,.087,3.803,1.211,.039,0xe0dccd)
 info.text('お知らせ　　健康管理室',-.017,2.123,.121,2.637,.174,'#4d4234')
 for(let j=-3;j<=3;j++){
   let x=j*.482
   info.b(x,1.567,.133,.431,.694,.026,j%3?0xfbf7ec:0xd4e5e2)
   for(let k=0;k<6;k++)info.b(x,1.839-.097*k,.148,k===0?.282:.241+.129*r(),k===0?.039:.013,.009,j%2===0?0x895446:0x4d756c)
 }
 info.bl(0,0,3.877,.197)
 for(let k=0;k<5;k++){
   const f=O.sub(-1.538+.791*k,2.613)
   f.b(0,.22,0,.675,.299,.31,0x725140)
   f.b(0,.364,0,.691,.068,.352,0x925d34)
   c.bush(...f.v(0,.361,0),.304,.312,.618,0x587633)
   for(let j=0;j<7;j++)f.orb(.52*r()-.26,.581+.091*r(),.192*r()-.096,.054,.059,.064,j%2?0xe9c69e:0xb84f61,6)
   f.bl(0,0,.676,.31)
 }
 // A separate strip of permeable paving continues under the upper flight.
 const paver=paving.court
 O.b(11.72,.069,2.242,17.379,.086,4.619,paver)
 O.b(11.68,.119,4.537,17.461,.135,.147,0x959484)
 for(let k=0;k<8;k++)O.b(4.483+2.091*k,.118,4.174,.851,.026,.244,0x625e51)
 // Exterior escape stair reaches the first-floor landing. The 2D obstacle is
 // confined to the handrails, with the stepped floor solved by the same positions.
 const a=11.018,b=17.437,n=24,end=19.969,y1=4.348
 const depth=(b-a)/n,up=(y1-low)/n,cz=1.61,d=1.691
 for(let k=0;k<n;k++){
    let x=a+depth*(k+.5)
    let y=low+up*(k+1)
    O.b(x,y-.031,cz,depth+.037,.066,d,0x7c725f)
    O.b(x-depth*.469,y-.085,cz,.047,up+.014,d,0xa69a81)
    O.b(x-depth*.445,y+.003,cz,.089,.018,d+.022,0x4a4538)
 }
 O.b((b+end)/2,y1-.123,1.181,end-b+.063,.251,2.453,0xbeb194)
 for(let s of both){
   let z=cz+s*d/2
   O.b((a+b)*.5,(y1+low)*.5-.044,z,hypot(y1-low,b-a)+.144,.231,.101,0xb8a583,0,atan2(y1-low,b-a))
   guard(O,[a+.061,z],[b,z],x=>low+(x-a)/(b-a)*(y1-low)+.09,0xc5bca2,.985)
   if(s===1)guard(O,[b,z],[end,z],()=>y1,0xbdae94,.989)
   O.bl((a+b)*.5,z,b-a,.127)
   for(let x of [b+.083,end-.092])O.b(x,y1*.5,z,.134,y1,.164,0xb9ac94)
 }
 guard(O,[end,cz+d/2],[end,.085],()=>y1,dim,.99)
 O.bl(end,1.258,.135,2.418)
 O.bl((end+b)/2,cz+d/2,end-b,.151)
 O.cy(18.684,7.761,.817,1.927,1.927,.179,pale,32)
 O.cy(18.684,7.861,.799,1.932,1.932,.077,dim,32)
 // Grilles and coping visible from the tower.
 for(let [x,d,w] of [[-3.201,2.981,1.284],[15.704,6.102,1.679],[34.397,4.51,1.506]]){
    O.b(x,H+.67,-d,w,1.339,w*.936,brick)
    O.b(x,H+1.369,-d,w+.283,.192,w*1.071,pale)
    O.b(x,H+.871,-d+w*.468,w*.607,.694,.071,ink)
    for(let i=0;i<6;i++)O.b(x,H+.59+.109*i,-d+w*.468+.073,w*.63,.055,.106,shade)
 }
 for(let j=0;j<4;j++){
   let x=2.39+1.848*j
   O.b(x,H+.462,-4.265,1.526,.921,3.876,0xb7ada0)
   for(let k=-3;k<=3;k++)O.b(x+.191*k,H+.98,-4.265,.041,.112,4.024,dim)
 }
 const pine=blackPines(c,owned)
 pine(-55.638,.067,-14.324,9.318,11536,.175,.369)
 c.block(-55.638,-14.324,.541,.533)
 for(let k=0;k<6;k++)c.bush(-50.155-2.107*k,.087,-16.144-.649*k,1.772,1.133+r()*.51,1.827,k%2?0x47612e:0x536832)
 occlude(O,0,.074,1.739,6.847,5.119,true)
 c.landmarks.push({id:692,no:11,name:planB.label,x:-51.31,z:-11.63,yaw:0})
 function height(X,Z){
   const [x,z]=O.inv(X,Z)
   if(x>l-.023&&x<u&&z>=z0-.02&&z<z1+.06)return slopeY(x)
   if(x>=u&&x<2.689&&z>.001&&z<2.21)return top
   if(x>=2.689&&x<3.701&&z>.037&&z<2.189)return .146+max(0,2-floor((x-2.639)/.339))*.169
   if(x>=a&&x<b&&abs(z-cz)<d*.536)return low+up*(1+floor((x-a)/depth))
   if(x>=b&&x<end&&z>0&&z<cz+d*.5+.027)return y1
   return null
 }
 return {height,view:['健康管理室',-46.288,-20.756,-2.537,.178]}
}
