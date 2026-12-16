// Rin's train-ticket bookmark. Its reverse changes through the semester.
// This is a small curved prop, including the perforation and the ink marks.
import * as T from 'three'
const {PI,sin,cos}=Math
function paper(g,edition){
 const end=edition==='both',hurt=edition==='score'
 const ink='#203e63',red='#b65253'
 const grad=g.createLinearGradient(0,10,512,256)
 grad.addColorStop(0,'#c5e2e2');grad.addColorStop(.54,'#d8ece7');grad.addColorStop(1,'#b2d1de')
 g.fillStyle=grad;g.fillRect(0,0,512,256)
 g.strokeStyle='#77b4bf';g.lineWidth=1
 for(let i=0;i<512;i+=12){
  g.beginPath()
  for(let x=0;x<520;x+=5)g.lineTo(x,i+.94*sin(x*.305)+sin(x*.088)*1.76)
  g.globalAlpha=.38;g.stroke()
 }
 g.globalAlpha=1;g.fillStyle='#76abba';g.fillRect(0,0,512,22)
 g.fillStyle='#5591a2';g.fillRect(465,0,47,256)
 g.fillStyle='#f0fbfc';g.font='bold 11px Arial'
 g.fillText('K A M O   /   M E M O R A N D U M                  •                 K Y O T O      0 4 – 0 8',16,15)
 g.save();g.translate(482,25);g.rotate(PI*.5)
 g.font='16px monospace';g.fillText('A    2 6 – 0 4 – 0 8',0,0);g.restore()
 g.strokeStyle='#518398';g.setLineDash([4,6]);g.beginPath();g.moveTo(451,8);g.lineTo(451,256);g.stroke();g.setLineDash([])
 function line(points,w=3,c=ink){
  g.beginPath();g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function ring(x,y,a,b,angle,fill,rot=2*PI){
  g.beginPath();g.ellipse(x,y,a,b,angle,0,rot)
  if(fill){g.fillStyle=fill;g.fill()}
  g.strokeStyle=ink;g.lineWidth=3;g.stroke()
 }
 function write(v,x,y,px=20,c=ink){
  g.fillStyle=c;g.font='600 '+px+'px "Yu Mincho","KaiTi",serif'
  g.fillText(v,x,y)
 }
 function turtle(x,y,r,s){
  g.save();g.translate(x,y);g.rotate(r);g.scale(s,s)
  ring(-31,29,11,19,.51,'#95c5bb');ring(27,27,10,19,-.55,'#95c5bb')
  line([-49,9,-65,3,-47,-7])
  ring(53,-2,26,22,-.19,'#abcfc2')
  ring(63,-7,2.9,3.2,0,ink);line([62,6,67,8,74,4],2.4)
  ring(-5,1,51,35,.021,'#7ca7a2')
  line([-54,13,-26,18,1,19,28,15,43,8],3)
  line([-26,2,-22,-14,-3,-22,14,-13,19,2,5,18,-15,17,-26,2,-53,-3])
  line([-22,-14,-34,-27]);line([14,-13,24,-27]);line([19,2,44,-7])
  line([-40,3,-37,7],2);line([-35,2,-32,7],2);line([-31,1,-28,7],2)
  g.restore()
 }
 g.save();g.translate(18,30);g.rotate(-.025)
 if(hurt){
  write('６月 １０日　水',10,32,24)
  write('中 間',36,111,26)
  write('５７',152,126,71,red)
  for(let i=0;i<7;i++)line([148+i*3,117-i*10,267+22*sin(i),58+13*i,138+i,78+i*8],3.25)
  line([16,137,138,137,288,134,381,137],1.5)
  write('もう一度',243,188,21)
 }else{
  write('毎週、水曜日。',4,31,22)
  write(end?'８／５':'７／８',337,28,19)
  if(end){
   turtle(108,111,-.152,1.18)
   turtle(272,107,.083,1)
   for(let j=0;j<3;j++)line([47+j*81,158-j*2,62+j*81,160-j*2,106+j*81,158-j*2],2)
   for(let j=0;j<3;j++)line([348+10*j,69+6*j,353+16*j,49+11*j],2)
   write('凛',377,165,22)
  }else{
   write('５ km',91,113,37)
   write('期 末',282,112,35)
  }
  for(const x of [58,249]){
   const y=end?174:83,a=27
   line([x,y,x+a,y+1,x+a-1,y+a,x-1,y+a,x,y],2.1)
   if(end){
    line([x+3,y+10,x+13,y+22,x+29,y-5],4,red)
    write(x===58?'５ km':'期 末',x+38,y+20,18)
   }
  }
 }
 g.restore()
}
export function bookmark(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.PlaneGeometry(.122,.061,16,8),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,2.01*p.getX(i)**2+.0011*sin(p.getY(i)*83))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:0xfff9e8,side:T.DoubleSide}))
 mesh.name='蓝色车票';mesh.renderOrder=1
 let last=''
 function place(parent,edition){
  if(!edition){mesh.visible=false;return}
  mesh.visible=true
  if(mesh.parent!==parent)parent.add(mesh)
  if(edition!==last){
   paper(canvas.getContext('2d'),edition)
   tex.needsUpdate=true;last=edition
  }
  if(edition==='both'){
   mesh.position.set(-.021,-.078,-.006)
   mesh.rotation.set(0,-PI/2,.071)
  }else{
   mesh.position.set(.061, .754, -.573)
   mesh.rotation.set(-PI/2,0,PI-.258)
  }
 }
 return {mesh,place}
}

export function workbook(){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=450
 const g=canvas.getContext('2d')
 g.fillStyle='#2a405d';g.fillRect(0,0,640,450)
 const paper=g.createLinearGradient(0,0,640,0)
 for(const [p,c] of [[0,'#e7e2ce'],[.441,'#fffdf6'],[.496,'#b9baa9'],[.51,'#f5f2de'],[1,'#fff7ee']])paper.addColorStop(p,c)
 g.fillStyle=paper;g.fillRect(6,6,628,438)
 g.fillStyle='#a4b5bf'
 for(let j=0;j<2;j++)for(let i=0;i<17;i++)g.fillRect(23+315*j,80+i*21,279,.87)
 function label(str,x,y,col='#31546a',px=17){
  g.font='italic '+px+'px Georgia, serif';g.fillStyle=col;g.fillText(str,x,y)
 }
 label('Differential Calculus',28,49,undefined,22)
 label('   1.       f’(x) = 2x + 3',27,99)
 label('   2.       g(x) = sin x',27,141)
 label('              g’(x) = cos x',27,164,'#b65e50')
 label('   3.       (u v)’ = u’ v + u v’',27,206)
 label('              x = 0  →  y = −1',27,248)
 label('              x = 1  →  y = 0',27,269)
 g.fillStyle='#7894a1';g.fillRect(469,94,1.5,192);g.fillRect(349,221,256,1.5)
 g.lineWidth=3;g.strokeStyle='#394f81';g.beginPath()
 for(let j=-107;j<=110;j++)g.lineTo(462+j,245-j*j*.011)
 g.stroke()
 label('slope  =  Δ y / Δ x',397,351)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.PlaneGeometry(.342,.246,32,6),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.0046*Math.sin(Math.abs(p.getX(i))*20))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:0xd7d4c3}))
 mesh.rotation.set(-PI/2,0,-.046);mesh.name='微积分笔记'
 const pen=new T.Mesh(new T.CylinderGeometry(.004,.0044,.162,9),new T.MeshBasicMaterial({color:0x314576}))
 pen.position.set(.151,-.017,.007);pen.rotation.z=-.125;mesh.add(pen)
 return mesh
}
