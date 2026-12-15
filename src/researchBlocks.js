// Engineering laboratory 8, 13 and the three arched-roof blocks. Keep
// the survey returns (and doorway metadata) exactly on their own axes.
const {PI,abs,sin,cos,min,max,hypot,round}=Math,both=[-1,1]
const Q=PI/2,steelGrey=0x737679,alloy=0x777c7e,cement=0xb8b3aa,ivory=0xd8d8cb,ferro=0x514c47,flint=0x383938
const graphite=0x393a37,porcelain=0xe0ddd8,putty=0xbcb9ac
export function researchBlocks(c,t,M,pane,door){
 const {frame,lights,tree,occlude}=t
 function bay(g,l,r,y,Y,z,d,rng,blind=.71,lit=.19,trim=alloy,base=1){
  g.side(l,y,Y,z-d,z,'alloy',trim,true,.91,.41)
  g.side(r,y,Y,z-d,z,'alloy',trim,false,.92,.51)
  g.flat(l,r,Y,z-d,z,'alloy',trim,false,.254,.54)
  g.flat(l,r,y,z-d,z,'alloy',trim,true,.88,.37)
  pane(g,l-.009,r+.009,y-.006,Y+.006,z-d,rng,blind,lit,base)
 }
 function pipes(f,x,H,Z=.126){
  f.cy(x,.497*H,Z,.068,.073,H-.172,0x777873,8)
  for(let j=.434;j<H-.19;j+=2.862){
    f.cy(x,j,Z,.098,.098,.143,alloy,9)
    f.b(x,j,.077,.288,.061,.133,0x767871)
  }
  f.beam([x,H-.315,Z],[x-.405,H-.043,Z],.071,alloy,8)
 }
 function ventilator(g,l,r,y,Y,depth=0){
  g.panel(l,r,y,Y,depth,'mortar',0x363839,.66)
  for(let u=y+.047;u<Y;u+=.097)g.band(l,r,u,u+.057,depth-.024,depth+.105,'alloy',0x868780,.83)
 }

 function institute(b,s,g,f,main,rng){
  const w=s.w,L=-w/2,R=w/2,H=b.roof,sky=H+1.137
  const mat='precast',tone=0xb9b4a9,edge=0xcac6bb
  const lower=4.12,fh=(H+.356-lower)/4
  function slot(l,r,y,u,z=0,m=mat,col=tone){
   g.panel(l,r,y,u,z,m,col,.849,.945)
  }
  if(s.i===7||s.i===17){
   // The upper cantilever is continuous. Under it the upper classroom
   // face retreats; deep fins terminate half way down the apron.
   let leads=s.i===7?1:-1,body=leads>0?R-11.926:L+11.926
   let strip=body-leads*.893
   let lo=leads>0?L:strip+1.48,hi=leads>0?strip-1.48:R
   let lo2=leads>0?strip+1.48:L,hi2=leads>0?R:strip-1.48
   g.band(strip-1.543,strip+1.543,.048,H+.237,-.083,.676,mat,0xc1bcb2,.919,true)
   g.band(strip-.078,strip+.078,lower+.364,H-.15,.692,.724,'mortar',0x595856,.831)
   f.bl(strip,.334,3.177,.77)
   for(let [l,r,n] of [[lo,hi,7],[lo2,hi2,3]]){
    const step=(r-l)/n
    for(let j=0;j<n;j++){
     let x=l+step*j
     g.band(x-.043,x+.24,0,lower+.33,-.469,.232,mat,tone,.938)
     if(j%3===2){
      g.panel(x+.24,x+step,.014,lower+.01,-.326,'mortar',0x4c4541)
      pane(g,x+.27,x+step-.071,.246,3.169,-.274,rng,.24,.36)
     }else{
      g.panel(x+.24,x+step,.014,1.657,-.328,'precast',0x9d9588,.649,.82)
      g.panel(x+.24,x+step,3.079,lower+.411,-.328,'precast',tone,.624,.771)
      pane(g,x+.24,x+step,1.636,3.087,-.328,rng,.851,.14,.45)
     }
     g.side(x+.24,0,lower,-.361,.066,'precast',tone,true)
    }
    for(let k=0;k<4;k++){
     let y=lower+fh*k,Y=y+fh,z=k===3?1.169:k===2?.466:k===1?.217:.319
     let btm=y+(k===0?1.144:1.623),top=Y-(k===3?.731:.381)
     const d=k===3?1.481:1.221
     g.band(l,r,y-.043,btm,-d-.148,z,mat,tone,.853,true,true)
     g.band(l,r,top,k===3?Y+.788:Y,-d-.017,z,mat,tone,.954,true,true)
     for(let j=0;j<n;j++){
      let x=l+step*j
      bay(g,x,x+step,btm-.021,top+.004,z-.12,d,rng,.574,.096,0x666257,.522)
      let mark=j===0?x+.092:x
      g.band(mark-.093,mark+.096,k===3?btm-.93:btm-.671,top+.052,-d-.194,z+.119,mat,edge,.911)
      if(k<2)g.band(x+.051,x+step-.051,top-.294,top-.217,z-d-.13,z-d+.046,'alloy',ferro)
     }
     g.band(r-.149,r,btm-.68,top+.071,-d-.194,z+.11,mat,edge,.906)
    }
   }
   // The end walls of the cantilever enclose the dark recess.
   for(let s of both)g.band((R-.105)*s-.124,(R-.105)*s+.124,4.03,H+.78,-1.817,.545,'precast',tone,.926,true,true)
   g.band(L,R,H+.067,sky+.039,-.271,1.184,mat,tone,.988,true,true)
   g.band(L-.039,R+.039,sky+.028,sky+.156,-.244,1.216,'alloy',0x979893)
   return
  }
  if(s.i===2||s.i===12){
   // The western services riser reads as one solid board-cast wall
   // even though it contains a slit and an entrance at the lower level.
   let x=-R*.388,m=main?0x999791:0xaca99f
   slot(L,x-.664,0,H+.993,0,mat,m)
   slot(x+.664,R,0,H+.993,0,mat,m)
   for(let k=0;k<5;k++){
    let y=k*H/5
    bay(g,x-.676,x+.676,y,y+H/5,0,.483,rng,.191,.06,0x4f5351,.411)
    g.band(x-.692,x+.681,y,y+.509,-.408,.011,'alloy',ferro)
   }
   for(let a of [L+.381,R-.412,x+1.112])pipes(f,a,H+.546,.143)
   if(main){
    let x0=1.114
    g.band(x0-4.565,x0+4.578,.066,4.291,-.069,.282,'alloy',graphite)
    for(let s of both)pane(g,x0+2.992*s-1.212,x0+2.992*s+1.212,.372,3.207,.331,rng,.169,.73)
    // Offset door into the shallow black stone surround.
    let d=f.sub(x0,.88)
    door(b,M.wall(...d.p(0,0),d.a),d,-1.676,1.676,3.864,0xa39c8f,rng,true)
    f.bl(x0,.261,9.149,.571)
    for(let k of both){
     f.b(x0+k*4.384,2.089,.851,.326,4.031,1.808,0x888177)
     f.bl(x0+k*4.384,.851,.367,1.808)
    }
    f.b(x0,4.251,1.387,9.781,.473,3.421,0x77716c)
    f.b(x0,4.513,1.437,9.823,.094,3.426,0xb6b1a9)
    for(let i of both)f.b(x0+i*2.831,3.982,2.227,.283,.089,.284,lights)
   }else for(let i of both)ventilator(g,R-5,R-1,2.185+i*.801,2.988+i*.801,.061)
  }else{
   slot(L,R,0,H+1.082,0,mat,w<4.04?0x79776f:0xa5a19c)
   if(w>6){
    pipes(f,L+.643,H+.664,.153)
    if(s.i===18||s.i===6)ventilator(g,-R*.759,R*.788,2.093,3.373,.117)
   }
  }
  g.band(L,R,H+.94,sky+.057,-.316,.048,mat,tone,.906,true,true)
  g.band(L,R,sky+.041,sky+.144,-.357,.128,'alloy',0x7d807d)
 }
 function instituteRoof(b){
  const f=frame(87.238,-141.677,.0679),y=b.roof
  // IRL the roof equipment is hidden from the ground by a long bank
  // of louvres. Stand-off posts are visible through the horizontal gaps.
  f.b(0,y+.457,0,40.873,.964,42.74,cement)
  f.b(0,y+.986,0,40.898,.129,42.787,0x757471)
  const box=c.mat('concrete',0xa49e95)
  f.b(-2.016,y+3.021,-1.026,13.286,4.083,18.731,box)
  f.b(-2.016,y+5.138,-1.026,13.443,.163,18.942,alloy)
  f.b(13.441,y+2.917,-12.285,5.119,3.881,5.243,box)
  for(let s of both){
   for(let t of [0,PI/2]){
    let q=f.sub(0,0,t+(s<0?PI:0)).sub(0,t?19.762:20.588)
    for(let j=0;j<21;j++)q.b((j-10)*1.867,y+2.336,-.105,.081,2.535,.131,steelGrey)
    for(let j=0;j<19;j++)q.b(0,y+1.353+.116*j,0,37.449,.068,.172,0x908f85,0,0,.343)
   }
   t.roofWork.bank(f.sub(s*12.063,1.581,Q),y+1.038,12,2)
   t.roofWork.duct(f.sub(0,s*14.03),y+1.038,30.483,1.287)
   let v=f.sub(s*4.974,-5.199)
   v.cy(0,y+8.875,0,.029,.083,7.463,0x8d8b82,6)
   v.b(0,y+5.396,0,.332,.533,.436,alloy)
  }
 }

 function vaulted(b,s,g,f,main,rng){
  const {sid,roof:H}=b,E=sid===337,wide=s.w>44,U=s.w*.5,L=-U
  const P=E?4.738:6.576,m=E?0x846860:sid===262?0x846d60:0x826b64
  const fh=(H-P)/6,base='ashlar'
  const plaster=0xb5b2a8,slate=0x777671
  if(s.w<7.3){
   g.panel(L,U,.018,P,0,base,plaster,.619,.869)
   g.panel(L,U,P,H,0,'kiln',m,.813,.983)
   g.band(L,U,P-.17,P+.219,-.241,.082,'precast',plaster,.873)
   return
  }
  // Pale lower podium: long elevations, service doors and internal
  // passages. Give public doors a landing and a return, not a raised box.
  const n=wide?14:3
  for(let k=0,lower=E?1:2;k<lower;k++){
   const y=k*P/lower,Y=(k+1)*P/lower
   const top=y===0?3.102:Y-.711
   const step=(s.w-1.836)/n
   let at=L
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step,isDoor=main&&y===0&&i===Math.floor(n/2)
    const r=isDoor?1.516:step*.247
    let sill=isDoor?.174:y+(k===0?1.022:.886)
    g.panel(at,x-r,y,Y,0,base,plaster,.774,.921)
    g.panel(x-r,x+r,y,sill,0,base,plaster,.723,.915)
    if(isDoor)door(b,g,f,x-r,x+r,top,0x898884,rng,true)
    else bay(g,x-r,x+r,sill,top,0,.336,rng,.893,.251,0x7b796f,.545)
    g.panel(x-r,x+r,top,Y,0,base,plaster,.862,.821)
    at=x+r
   }
   g.panel(at,U,y,Y,0,base,plaster,.789,.894)
  }
  g.band(L,U,P-.162,P+.187,-.069,.145,'precast',plaster,.847)
  g.band(L,U,P+.188,P+.262,-.046,.229,'alloy',0x968c79,.89)
  if(wide){
   let north=cos(s.a)<0
   const gap=E?2.291:2.16
   for(let k=0;k<6;k++){
    let y=P+fh*k,Y=y+fh
    // Slit in the long elevation. East-facing stair faces and unused
    // north bays have a different rhythm from the regular south side.
    let continuous=!E||!north
    const radius=continuous?gap:.319,n=E?(north?7:6):7
    if(continuous){
     g.panel(-radius,radius,y,Y,-.118,'alloy',0x333a3e)
     for(let j=0;j<4;j++){
      let u=radius*(j*.5-1)
      g.band(u-.048,u+.059,y,Y,-.145,.071,'alloy',0x757875)
      pane(g,u+.054,u+radius*.5-.032,y+.719,Y-1.524,-.061,rng,.27,.104,.433)
     }
     for(let j of [.659,fh-1.487])g.band(-radius,radius,y+j-.051,y+j+.048,-.062,.081,'alloy',alloy)
    }else g.panel(-radius,radius,y,Y,0,'kiln',m,.896,.969)
    for(let side of both){
     const l=side>0?radius:L,r=side>0?U:-radius,step=(r-l-1.183)/n
     let at=l
     for(let j=0;j<n;j++){
      const x=l+(side>0?.336:.847)+step*(j+.5)
      const low=north&&(j===2&&k>=4||j===0&&k===2)
      const half=low?.759:step*(E?.218:.215)
      const bottom=y+fh*(low?.487:.31),top=Y-.737
      let a=x-half,e=x+half
      g.panel(at,a,y,Y,0,'kiln',m,.946,.988)
      g.panel(a,e,y,bottom,0,'kiln',m,.942,.977)
      g.panel(a,e,top,Y,0,'kiln',m,.984,.823)
      bay(g,a,e,bottom,top,0,.314,rng,.957,.092,slate,.489)
      g.band(a-.144,e+.144,top-.029,top+.12,-.171,.177,'alloy',0xc1bcb4,.936)
      g.band(a-.024,e+.024,bottom-.055,bottom+.039,-.31,.048,'alloy',0x474640,.941)
      g.band(x-.029,x+.029,bottom,top,-.266,-.218,'alloy',0x797970,.913)
      at=e
     }
     g.panel(at,r,y,Y,0,'kiln',m,.952,.986)
    }
   }
  }else{
   const lowX=E?-.801:-1.29,highX=E?.728:2.887
   // The survey has inset end walls under the steel vault.
   g.panel(L,lowX,P,H,0,'kiln',m,.87,.899)
   g.panel(highX,U,P,H,0,'kiln',m,.84,.993)
   g.panel(lowX,highX,P-.1,H,-.133,'alloy',0x232727)
   let center=E?1.935:-2.939
   for(let k=0;k<6;k++){
    const y=P+(k+.5)*fh
    if(!E)pane(g,lowX+.031,highX-.031,y-.854,y+.549,-.04,rng,.289,.116)
    for(let j of both){
     let x=center+j*1.302
     if(k>=3&&E)continue
     if(x<lowX||x>highX){
      g.band(x-.551,x+.551,y-.914,y+.836,-.026,.139,'precast',0x62534d,.764)
      pane(g,x-.479,x+.479,y-.79,y+.727,.151,rng,.779,.033,.553)
     }
    }
   }
   if(E){
    const l=center-1.186,r=center+1.186
    let bottom=H-3*fh
    g.band(l,r,bottom,H-.39,-.016,.561,'alloy',0x3a3835)
    for(let j=0;j<6;j++){
     let y=bottom+.163+j*(H-.693-bottom)/6
     g.panel(l+.079,r-.079,y,y+(H-.692-bottom)/6-.088,.57,'alloy',j%3===0?0x929c9f:0x7b888d)
    }
    g.band(l-.04,r+.04,bottom-.113,bottom,-.083,.631,'alloy',alloy)
    g.band(center-.037,center+.037,P+.051,bottom,-.231,.226,'alloy',bronzeShade)
   }
   for(let x of [lowX,highX])g.band(x-.099,x+.099,P+.138,H,-.176,.344,'kiln',0x614f49,.934)
  }
 }
 const bronzeShade=0x544640
 function lab(b,s,g,f,main,rng){
  const H=b.roof,w=s.w,n=main?9:w<12?2:Math.max(2,round(w/4.476))
  const q=(w-.572)/n,L=-w/2,R=w/2,face=0xd1d0c6,Y=H/5
  for(let k=0;k<5;k++){
   let y=Y*k,a=y+(k===0?.796:.661),u=y+Y-.643
   for(let j=0;j<n;j++){
    const x=q*(j+.5-n*.5),l=x-q/2,r=x+q/2
    if(!k&&main&&j===2){
     door(b,g,f,l+.343,r-.343,u,alloy,rng,true)
     for(let k0 of both)g.band(x+k0*(q/2-.158)-.173,x+k0*(q/2-.158)+.173,0,u,-.43,.153,'precast',face)
    }else{
     const head=u-.456
     g.band(l,r,y,a,-.309,.056,'precast',face,.895,false)
     bay(g,l+.042,r-.042,a,head,0,.407,rng,.892,.298,0x6d6f6b,.439)
     // Opaque panel at the bottom and a vent in the transom.
     g.band(l+.041,r-.038,a,a+.617,-.381,-.117,'alloy',0x989385,.931)
     g.band(l+.072,r-.076,head,u,-.549,-.163,'alloy',0x807e75,.818)
     g.band(l+.047,r-.049,head-.051,head+.047,-.418,-.097,'alloy',alloy)
     for(let s of both)g.band(x+s*.853-.037,x+s*.853+.037,a+.144,u,-.426,-.269,'alloy',alloy)
    }
    g.band(l,r,u,y+Y,-.223,.051,'precast',face,.824,false)
   }
  }
  for(let j=0;j<=n;j++){
   let x=q*(j-n*.5)
   g.band(x-.309,x+.309,.074,H+.319,-.426,.319,'precast',face,.968)
  }
  g.band(L,R,H-.47,H+.394,-.481,.34,'precast',face,.887,true,true)
  if(main){
   const mid=q*(2.5-n*.5)
   f.b(mid,3.741,1.373,11.249,.412,3.154,0x9f9d9a)
   f.b(mid,3.944,1.397,11.417,.136,3.254,porcelain)
   for(let s of both){
    let x=mid+s*4.841
    f.b(x,1.817,1.831,.385,3.55,.511,ivory)
    f.bl(x,1.831,.435,.526)
   }
   for(let j=0;j<14;j++){
    f.b(0,H+.491+.123*j,-1.288,w-.473,.067,.157,0x7d7e79,0,0,.37)
    if(!(j%2))f.b((j-6)*3.137,H+1.29,-1.311,.066,2.016,.184,slateTint)
   }
   for(let x of [R-.467,L+.466])pipes(f,x,H,.421)
  }
 }
 const slateTint=0x636667
 function facade(b,s,primary,rng){
   const {sid}=b
   if(![262,271,293,337,347].includes(sid))return false
   const {x,z,w,a}=s,f=frame(x,z,a),g=M.wall(x,z,a)
   const main=primary&&hypot(primary.x-x,primary.z-z)<.11
   if(w>2.72)c.screen(...f.p(0,-1.526),w-1.424,a,.118,b.roof-.424)
   if(sid===347)institute(b,s,g,f,main,rng)
   else if(sid===293)lab(b,s,g,f,main,rng)
   else vaulted(b,s,g,f,main,rng)
   return true
 }
 return {facade,instituteRoof}
}
