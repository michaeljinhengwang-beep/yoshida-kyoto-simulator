export function mapDraw(el,c,world,pos,yaw,stamp,goal,mini){
 const ctx=el.getContext('2d'),[x0,z0,x1,z1]=world.bounds,w=el.width,h=el.height
 if(mini&&world.stacks){
  const room=world.stacks.where(pos.x,pos.z,pos.y)
  if(room)return readingMap(ctx,room,yaw,goal)
 }
 const sc=mini?3.1:Math.min((w-70)/(x1-x0),(h-70)/(z1-z0)),cx=mini?pos.x:(x1+x0)*.5,cz=mini?pos.z:(z1+z0)*.5
 const X=x=>w/2+(x-cx)*sc,Z=z=>h/2+(z-cz)*sc
 ctx.fillStyle=world.bounds[0]>0?'#92ac87':'#c1cfb3';ctx.fillRect(0,0,w,h)
 ctx.strokeStyle='#405e4d14';ctx.lineWidth=1
 const grid=mini?20:x1-x0>800?100:25
 for(let x=x0;x<=x1;x+=grid){ctx.beginPath();ctx.moveTo(X(x),0);ctx.lineTo(X(x),h);ctx.stroke()}
 for(let z=z0;z<=z1;z+=grid){ctx.beginPath();ctx.moveTo(0,Z(z));ctx.lineTo(w,Z(z));ctx.stroke()}
 ctx.lineJoin=ctx.lineCap='round'
 const path=p=>{ctx.beginPath();for(let [x,z] of p)ctx.lineTo(X(x),Z(z))}
 for(let s of c.roads){path(s.p);ctx.strokeStyle='#8d906e88';ctx.lineWidth=Math.max(6,s.w*sc+2);ctx.stroke();ctx.strokeStyle=s.color;ctx.lineWidth=Math.max(4,s.w*sc);ctx.stroke()}
 for(let s of c.shapes){path(s.p);ctx.closePath();if(s.holes)for(let ring of s.holes){ctx.moveTo(X(ring[0][0]),Z(ring[0][1]));for(let [x,z] of ring)ctx.lineTo(X(x),Z(z));ctx.closePath()}ctx.fillStyle=s.color;ctx.fill('evenodd');ctx.strokeStyle='#6f5d4955';ctx.lineWidth=1.5;ctx.stroke()}
 const circle=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#fffdf4';ctx.lineWidth=3;ctx.stroke()}
 for(let s of c.spots)circle(X(s.x),Z(s.z),s===goal?12:8,s===goal?'#e78e2b':s.id==='bus'?'#3c77bd':s.items?'#965196':stamp.has(s.id)?'#1c6859':'#ac5645')
 const points=[]
 if(!mini)world.views.forEach(([label,x,z],i)=>{
   let u=X(x),v=Z(z)
   const free=(a,b)=>a>=23&&a<=w-23&&b>=23&&b<=h-23&&!points.some(p=>Math.hypot(p.u-a,p.v-b)<43)
   if(!free(u,v)){
    // Search around the actual location so labels cannot climb out of the map.
    slots: for(let r=1;r<=5;r++)for(let j=0;j<r*8;j++){
     const a=j*Math.PI/(4*r),U=u+Math.sin(a)*r*46,V=v-Math.cos(a)*r*46
     if(free(U,V)){u=U;v=V;break slots}
    }
   }
   points.push({u,v,i})
   ctx.strokeStyle='#163c3799';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(x),Z(z));ctx.lineTo(u,v);ctx.stroke()
   circle(u,v,20,'#154746');ctx.font='bold 21px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#fffce6';ctx.fillText(i+1,u,v+7)
 })
 ctx.save();ctx.translate(X(pos.x),Z(pos.z));ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(15,15);ctx.lineTo(0,9);ctx.lineTo(-15,15);ctx.closePath()
 ctx.fillStyle='#163948';ctx.strokeStyle='#fffff9';ctx.lineWidth=4;ctx.stroke();ctx.fill();ctx.restore()
 ctx.textAlign='center';ctx.fillStyle='#143a42';ctx.font='bold 23px Segoe UI';ctx.fillText('N',mini?w/2:30,31)
 return points
}

// Indoor plans use the east entrance at the bottom, just as on the
// published sheets. North is to the right, not at the top of the page.
function readingMap(ctx,{u,v,n,angle},yaw,goal){
 const sc=5.53,X=x=>177+sc*x,Z=z=>315+sc*z
 ctx.save()
 ctx.fillStyle='#123843';ctx.fillRect(0,0,354,354)
 ctx.beginPath()
 for(const [x,z] of [[-25,0],[25,0],[25,-52],[.1,-52],[.1,-41],[-25,-41]])ctx.lineTo(X(x),Z(z))
 ctx.closePath();ctx.fillStyle='#eeeae1';ctx.fill()
 const block=(x,z,w,d,col='#bacbcc')=>{ctx.fillStyle=col;ctx.fillRect(X(x-w/2),Z(z-d/2),w*sc,d*sc)}
 const word=(t,x,z,col='#234451',size=19)=>{
  ctx.font='bold '+size+'px "Microsoft YaHei",sans-serif'
  ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText(t,X(x),Z(z)+size*.37)
 }
 function flight(x,z){
  block(x,z,4.94,8.31,'#ba643f')
  for(let k=-3;k<=3;k++)block(x,z+k,3.82,.244,'#ffedcc')
 }
 if(n===1){
  block(-14,-10,19,16,'#d5c7aa');word('自习室',-14,-9)
  block(-11,-27,19,12);word('服务台',-6,-19)
  block(12,-34,22,10,'#b8d4be');word('共享',11,-34)
  for(let j=0;j<5;j++)block(18.3,-5-j*2.23,9,1.36)
  word('期刊',17,-16)
  word('入口',0,-3.162,'#285a66',17)
  flight(4.356,-11.55)
 }else if(n===2){
  for(let j=0;j<6;j++)block(-13.016+j*3.873,-33.21,1.64,9.34)
  for(let j=0;j<7;j++)block(-19.98,-4.489-j*5.287,6.747,1.38)
  word('日文开架',-6,-25)
  for(let j=0;j<5;j++)block(18,-36.2+j*2.592,7,1.37)
  block(-1.69,-10.81,8.24,7.68,'#8c9da0')
  block(-1,-3.36,22,2.66,'#d8b982')
  word('外文',15,-39,'#244858',17);word('文库',-4,-17)
  flight(4.356,-11.55)
 }else{
  block(-3.22,-18.751,16.31,17.455,'#cfc0ad')
  word('大厅',-3,-18)
  block(-17.514,-5.34,12.446,9.29)
  block(19.19,-48.94,11.177,5.37)
  word('讨论',17,-42)
  block(19.84,-5.28,9.89,8.79,'#bdd4bc');word('静音',18,-7,'#285146',16)
  block(2.16,-4.22,17.57,7.99,'#c69795');word('媒体',2,-5)
  word('电脑',18,-15,'#224755',17)
  word('阅览席',-7,-32)
 }
 flight(11.205,-25.19)
 word('EV',16,-20.93,'#a6402d',20)
 word(n+'F',-6,-46,'#fff1bc',33)
 word('N →',6,-44,'#264854',16)
 ctx.translate(X(u),Z(v));ctx.rotate(yaw+angle)
 ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(14,14);ctx.lineTo(0,9);ctx.lineTo(-14,14);ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#fffcf4';ctx.fillStyle='#117f8a';ctx.stroke();ctx.fill()
 ctx.restore()
 return []
}
