// Each cut has its own outline and crown. Paint once at high resolution, then
// composite the stones on the board at native screen density.
window.Jewels=(()=>{
'use strict';
const tau=2*Math.PI;
function path(c,p){
  c.beginPath();
  p.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.closePath();
}
function fill(c,p,colour){path(c,p);c.fillStyle=colour;c.fill()}
function line(c,p,colour,w=1){path(c,p);c.strokeStyle=colour;c.lineWidth=w;c.stroke()}
function grad(c,a,b,colours){
  const g=c.createLinearGradient(...a,...b);
  colours.forEach((color,i)=>g.addColorStop(i/(colours.length-1),color));
  return g;
}
function glow(c,x,y,r,rgb,power=1){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [t,v] of [[0,1],[.23,.47],[.6,.13],[1,0]]) g.addColorStop(t,'rgba('+rgb+','+power*v+')');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function sparkle(c,x,y,r,colour='#fffbe1'){
  c.save();c.translate(x,y);
  c.beginPath();c.moveTo(0,-r);
  for(let i=0;i<4;i++){c.quadraticCurveTo(.08*r,-.08*r,r*.7,0);c.rotate(Math.PI/2)}
  c.closePath();c.fillStyle=colour;c.fill();c.restore();
}
const cuts=[
  // Heart, lozenge, step-cut hexagon, pointed leaf, cushion and star.
  [[0,-25],[12,-35],[26,-35],[37,-25],[40,-10],[34,4],[0,38],[-34,4],[-40,-10],[-37,-25],[-26,-35],[-12,-35]],
  [[0,-42],[31,-13],[40,0],[0,42],[-40,0],[-31,-13]],
  [[-19,-35],[19,-35],[39,0],[19,35],[-19,35],[-39,0]],
  [[25,-39],[28,-13],[24,10],[10,27],[-10,36],[-29,37],[-31,16],[-28,-6],[-16,-24],[1,-33]],
  [[-21,-34],[23,-34],[35,-21],[35,21],[21,35],[-21,35],[-35,21],[-35,-21]],
  [[0,-43],[13,-19],[39,-13],[23,8],[25,35],[0,25],[-25,35],[-23,8],[-39,-13],[-13,-19]]
];
const colours=[
  ['#4b083f','#970547','#e51059','#ff427b','#ff7e99','#ffc9cd','#fff1da','#ff90b1'],
  ['#082e74','#0353a3','#008ee2','#06c4f4','#4fe8ff','#aeffff','#e6ffff','#3ef9fa'],
  ['#6b2509','#ba4907','#f7820b','#ffb81e','#ffdb43','#fff19b','#fff8dd','#ffe966'],
  ['#004236','#007147','#04a366','#23d67c','#64f393','#baffad','#e7ffe0','#86ff88'],
  ['#38086e','#6714b0','#8c37dc','#b85bf9','#da86ff','#ecbbff','#fff2ff','#e195ff'],
  ['#142076','#2834bd','#3c55ef','#5a84ff','#98afff','#bce6ff','#f1faff','#96ceff']
];
function cut(index){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const c=cv.getContext('2d');c.scale(2.56,2.56);c.translate(50,50);
  c.lineJoin='round';
  const p=cuts[index], col=colours[index];
  const inner=p.map(([x,y],i)=>[x*(index===5?.57:.59),y*(index===0 && i===0?.35:.57)-3]);
  c.save();c.translate(0,4);c.shadowColor='#06071b';c.shadowOffsetY=8;c.shadowBlur=12;
  fill(c,p,'#140e2b');line(c,p,'#110a25',4);c.restore();
  c.save();c.translate(0,2.6);line(c,p,col[0],3.5);c.restore();
  fill(c,p,col[2]);
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length;
    const [x,y]=p[i], [x1,y1]=p[j];
    const top=y+y1 < -19, left=x+x1<0;
    const mid=[(x+x1)*.44,(y+y1)*.44];
    const face=top ? left?[6,4,5]:[5,3,4] : left?[3,1,4]:[1,2,3];
    fill(c,[p[i],p[j],inner[j],inner[i]],col[face[1]]);
    fill(c,[p[i],mid,inner[i]],col[face[0]]);
    fill(c,[mid,p[j],inner[j]],col[face[2]]);
    fill(c,[p[i],p[j],mid],col[top?5:2]);
    fill(c,[inner[j],mid,inner[i]],grad(c,mid,inner[j],[col[top?3:0],col[top?5:3]]));
  }
  fill(c,inner,grad(c,[-10,-20],[8,23],[col[4],col[3],col[2],col[3]]));
  c.save();path(c,inner);c.clip();
  fill(c,[[-42,-30],[28,-27],[-30,14]],'#ffffff38');
  fill(c,[[36,-19],[16,27],[-27,26]],'#ffffff12');
  glow(c,1,17,22,hex(col[5]),.72);
  c.restore();
  line(c,inner,grad(c,[0,-12],[0,20],['#ffffffb5','#ffffff18',col[7]]),1.1);
  line(c,p,grad(c,[-18,-35],[21,35],[col[6],col[4],col[1],col[7]]),2.1);
  const [gx,gy]=[[-22,-28],[-12,-24],[-15,-29],[-12,-19],[-21,-28],[-8,-18]][index];
  glow(c,gx,gy,15,'255,255,245',.72);
  sparkle(c,gx,gy,8,'#fff');sparkle(c,gx+9,gy-1,2.4);
  return cv;
}
function hex(str){return [1,3,5].map(i=>parseInt(str.slice(i,i+2),16)).join(',')}
const atlas=cuts.map((_,i)=>cut(i));
function stone(c,id,x,y,size=100){
  c.drawImage(atlas[id],x-size/2,y-size/2,size,size);
}
function box(c,x,y,w,h,r,color,stroke=0){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function lantern(c,x,y,dir){
  c.save();c.translate(x,y);
  if(dir===7)c.rotate(Math.PI/2);
  box(c,-48,-48,96,96,14,grad(c,[-45,-50],[41,50],['#ffee96','#d87c1d','#ffd25e']));
  box(c,-44,-44,88,88,10,'#814019');
  box(c,-42,-42,84,84,9,grad(c,[0,-42],[0,42],['#eb9437','#934619','#ffc15b']));
  glow(c,0,0,69,'255,229,95',.94);
  for(let i=0;i<2;i++){
    fill(c,[[33,-14],[51,0],[33,14]],'#a35c1a');
    fill(c,[[36,-10],[48,0],[36,10]],'#fff8b0');
    sparkle(c,0,-45,6);
    c.rotate(Math.PI);
  }
  c.restore();
}
function tray(){
  const cv=document.createElement('canvas');cv.width=cv.height=1536;
  const c=cv.getContext('2d');c.scale(1536/748,1536/748);
  const gold=grad(c,[0,0],[105,748],['#ffeeba','#ce813a','#fff0b3','#9f5a26','#ffd484']);
  box(c,3,4,742,742,40,'#120e2b');
  box(c,6,6,736,736,37,gold,3);
  box(c,10,10,728,728,33,grad(c,[0,0],[0,748],['#644278','#30264b','#483059']));
  box(c,17,17,714,714,23,'#181633');
  box(c,17,17,714,714,23,gold,1.5);
  for(let i=0;i<49;i++){
    const x=24+i%7*100,y=24+Math.floor(i/7)*100;
    const pair=i%2?['#30294e','#242446']:['#39335c','#292849'];
    box(c,x+1,y+1,98,98,13,grad(c,[x,y],[x,y+99],pair));
    box(c,x+2,y+2,96,96,13,'#ac9add20',1.4);
  }
  for(let j=0;j<4;j++){
    c.save();c.translate(374,374);c.rotate(j*Math.PI/2);c.translate(-374,-374);
    c.beginPath();c.moveTo(12,102);c.bezierCurveTo(14,52,9,14,56,13);c.lineTo(99,13);
    c.strokeStyle='#fbd892';c.lineWidth=2;c.stroke();
    for(const i of [0,1]){
      c.save();if(i)c.transform(0,1,1,0,0,0);
      fill(c,[[10,16],[19,16],[12,69],[9,53]],'#dfa556');
      fill(c,[[14,20],[25,23],[19,40]],'#ffe7a0');
      fill(c,[[12,76],[15,85],[12,96],[9,85]],'#fedf8d');
      c.restore();
    }
    fill(c,[[17,3],[29,16],[16,30],[3,17]],'#f7c46c');
    fill(c,[[17,7],[25,16],[16,25],[7,17]],'#62417e');
    sparkle(c,16,16,7);
    for(let i=1;i<7;i++)sparkle(c,i*100+24,12,3.7,'#ffdd96');
    fill(c,[[344,12],[374,3],[404,12],[374,19]],'#f7c46c');
    fill(c,[[355,12],[374,6],[393,12],[374,17]],'#664290');
    sparkle(c,374,11,5);c.restore();
  }
  return cv;
}
const frame=tray();
return {frame,stone,sparkle,glow,lantern,box,fill,grad,colours};
})();
