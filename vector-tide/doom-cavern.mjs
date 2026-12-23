import {CanvasTexture,DynamicDrawUsage,Float32BufferAttribute,Sphere,SRGBColorSpace} from './three.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {v,point} from './moon-forms.mjs';
import {ramp} from './route-doom.mjs';
import {bind} from './vigil-bind.mjs';

const joint=.7545,end=.758;
const basalt=0x2f253c,iron=0x354159,oak=0x995e45,rust=0xaa6443,steel=0x83909b;
const extent=(f,x,y,z=0)=>point(f,x,y,z).toArray();

// Clockwise around the opening viewed from the car. Every seam
// uses the actual edge of the next row, including the two skewed corners.
function throat(w,b,h,rect=false){
 const e=rect?h:h-3,q=rect?h:h-1;
 return [[-w,b],[-w,2],[-w,9],[-w,e],[-w*.83,q],[-10,h],[0,h],[10,h],
  [w*.83,q],[w,e],[w,9],[w,2],[w,b],[10,b],[0,b],[-10,b]];
}

function join(s,front,back,color){
 for(let i=0;i<front.length;i++){
  const j=(i+1)%front.length;
  s.face(color(i,0),front[i],back[i],back[j]);
  s.face(color(i,1),front[i],back[j],front[j]);
 }
}

// The recess behind the suspended ledge, and the far peaks. The lip is the first
// row of the mine. What stands between the two, bed by bed, is the bay with the
// old steps (vigil-rest.mjs): the second row is buried in it and closes every gap.
function mountain(k,{course,group},mouth,lip){
 const f=course.point(mouth),s=new Section(),g=k.node(group,0,0,0,'Mountain face');
 const arc=rows=>rows.map(p=>extent(f,...p));
 const ledge=arc([[-28,-26,8],[-26,3,5],[-27,14,3],[-25,19,-2],[-22,23,-6],
  [-14,22,-9],[-1,23,-10],[14,22,-9],[21,25,-8],[25,20,-3],[27,12,3],[26,3,5],
  [28,-26,8],[13,-33,8],[0,-30,7],[-13,-33,8]]);
 const face=arc([[-46,-40,8],[-42,4,3],[-41,17,-6],[-38,27,-14],[-27,31,-22],
  [-14,32,-24],[-1,33,-25],[14,32,-24],[27,34,-22],[39,28,-14],[43,15,-6],[46,2,2],
  [46,-40,6],[13,-47,0],[0,-44,0],[-13,-47,0]]);
 const towers=arc([[-128,-105,33],[-92,53,4],[-85,106,-31],[-65,85,-55],[-59,129,-67],
  [-35,95,-91],[-2,86,-103],[27,132,-87],[49,91,-78],[78,105,-71],[88,79,-36],[115,39,-17],
  [128,-110,16],[63,-119,-32],[0,-122,-37],[-67,-126,-23]]);
 const crest=arc([[-211,-118,10],[-201,77,-25],[-138,151,-76],[-108,123,-92],[-81,176,-114],
  [-41,120,-158],[5,149,-140],[38,190,-150],[84,109,-104],[116,141,-84],[161,110,-66],[228,64,-42],
  [262,-128,-4],[105,-140,-66],[0,-161,-86],[-156,-149,-79]]);
 const shade=[0x4c4157,0x61576a,0x433850,0x70596a,0x383047,0x514151,0x3e3a52];
 join(s,lip,ledge,(i,j)=>i<12?shade[(i+j*3)%7]:basalt);
 join(s,ledge,face,(i,j)=>i===5||i===6?0x372c44:shade[(i*2+j)%7]);
 join(s,face,towers,(i,j)=>shade[(i*3+j)%7]);
 join(s,towers,crest,(i,j)=>i<11&&i>1&&j?[0x85738b,0x786677,0x988199][i%3]:shade[(i+j)%7]);
 // Carry the mountain over the full length of the shaft; its far side
 // slopes back into the apron enclosing the mouth of the van.
 let last=crest;
 const span=[-216,-202,-156,-105,-85,-41,3,42,83,124,165,205,216,126,0,-126];
 for(let j=1;j<=3;j++){
  const f=course.point(.717+.012*j),q=1-j*.18;
  const next=crest.map((_,i)=>{
   const a=(i-6)*Math.PI/16;
   return extent(f,span[i]*q,i>=12||!i?-f.p.y-34:(75+79*q+29*Math.sin(7*i+j))*Math.cos(a));
  });
  join(s,last,next,(i,n)=>shade[(i+j+n)%7]);last=next;
 }
 // Rust-red mineral seams split at real vertices of the mountain.
 for(const i of [2,4,8,10])s.beam(0x9b675e,towers[i],crest[i],1.1);
 k.faces(g,s);
}

// The three original figures and their crests share one sheet of pigment.
// Paint their strokes once so the shield rings and bowstring have a definite
// layer order even at the grazing angle of the moving camera.
function pigment(){
 if(typeof document==='undefined')return null;
 const sheet=document.createElement('canvas'),tile=256;
 sheet.width=3*tile;sheet.height=2*tile;
 const c=sheet.getContext('2d');
 const chalk='#fff2ca',ochre='#ffb36c',red='#d16449',coal='#6a3540';
 function stroke(color,...points){
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
 }
 function limb(color,[x,y],[u,v],w){
  const angle=Math.atan2(v-y,u-x),a=Math.sin(angle)*w,b=Math.cos(angle)*w;
  stroke(color,[x+a,y-b],[u+a,v-b],[u-a,v+b],[x-a,y+b]);
 }
 function disc(color,x,y,w,h,n=8){
  stroke(color,...Array.from({length:n},(_,i)=>[x+w*Math.sin(TAU*i/n),y+h*Math.cos(TAU*i/n)]));
 }
 function shield(x,y,r){
  for(const [color,size] of [[red,1],[chalk,.81],[red,.61],[coal,.47]])disc(color,x,y,r*size,r*size,12);
  stroke(chalk,...Array.from({length:10},(_,i)=>{
   const t=TAU*i/10,w=(i%2?.21:.46)*r;
   return [x+w*Math.sin(t),y+w*Math.cos(t)];
  }));
 }
 function wings(){
  for(const d of sides){
   const p=(x,y)=>[d*x,y];
   stroke(ochre,p(.12,.14),p(.98,.72),p(.83,.28),p(.16,-.11));
   stroke(chalk,p(.09,-.16),p(.8,.21),p(.6,-.17),p(.14,-.37));
   stroke(red,p(.09,-.46),p(.56,-.24),p(.32,-.58),p(.04,-.74));
  }
 }
 function bow(){
  const tip=[.35,.91],grip=[-.42,0],heel=[.35,-.91];
  for(const d of sides){
   limb(ochre,[.38,d*.92],[-.23,d*.6],.08);
   limb(ochre,[-.21,d*.65],grip,.08);
   limb(chalk,d>0?tip:heel,[.75,0],.032);
  }
  limb(chalk,[-.81,0],[.81,0],.055);
  stroke(chalk,[-.98,0],[-.59,.28],[-.64,0],[-.59,-.28]);
 }
 for(let kind=0;kind<3;kind++)for(let crest=0;crest<2;crest++){
  c.save();
  c.translate(tile*(kind+.5),tile*(crest+.5));c.scale(119,-119);
  if(crest){
   c.scale(.67,.91);
   if(kind===0)shield(0,0,.88);
   else if(kind===1){wings();disc(chalk,0,.26,.16,.24,6);}
   else bow();
  }else{
   // Strong negative space between the running legs. A broken shoulder
   // trails off into separate chips, as in the first three wall paintings.
   if(kind===1)wings();
   limb(red,[-.15,-.16],[-.33,-.56],.126);
   limb(ochre,[-.32,-.51],[-.68,-.82],.097);
   limb(ochre,[.04,-.13],[.4,-.44],.115);
   limb(chalk,[.36,-.4],[.51,-.85],.09);
   stroke(ochre,[-.38,.43],[.13,.46],[.28,.2],[.1,-.06],[.17,-.27],[-.23,-.28],[-.34,.01]);
   disc(chalk,-.11,.7,.21,.22);
   limb(chalk,[-.28,.32],[-.68,.05],.09);
   if(kind===0)shield(-.53,.08,.44);
   if(kind===1)stroke(chalk,[-.26,.32],[.18,.31],[-.04,-.06]);
   if(kind===2){
    c.save();c.translate(-.47,.14);c.scale(.52,.79);bow();c.restore();
   }
   for(let i=0;i<10;i++){
    const x=.26+(i%5)*.147,y=.47-Math.floor(i/5)*.35+.16*Math.sin(i*9+kind);
    const h=.159-.019*(i%5);
    stroke(i<3?chalk:i%3?red:ochre,[x,y],[x+h,y+h*.37],[x-h*.19,y+h]);
   }
  }
  c.restore();
 }
 // Faint dry-brush gaps break up the solid fills without moving noise.
 c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.31)';
 for(let i=0;i<3600;i++)c.fillRect(i*479%sheet.width,i*313%sheet.height,1+i%5,1+i%2);
 const map=new CanvasTexture(sheet);
 map.colorSpace=SRGBColorSpace;map.anisotropy=4;
 return map;
}

// Wrap the same three pigments over both walls and the underside of the
// roof. The overhead crests are visible between the props in portrait,
// where both walls leave the frame well before the pilot passes them.
function wallPaint(k,g,rows){
 const map=pigment(),panels=[];
 // Each pair is the first rock row and the side. Zero marks the vault.
 const drawings=[
  ['Shield bearer',[[7,-1],[16,1],[28,-1],[37,1],[9,0],[28,0]]],
  ['Winged defender',[[9,1],[21,-1],[30,1],[14,0],[32,0]]],
  ['Archer',[[14,-1],[23,1],[36,-1],[23,0]]]
 ];
 let paint;
 for(const [kind,[name,locations]] of drawings.entries()){
  const art=new Section(),uv=[];
  for(const [start,side] of locations){
   const count=side?5:4,first=side<0?1:side>0?9:4,bands=side?2:4;
   const tint=start<23?'#fff6ea':start<34?'#f6d4c8':'#c59d99';
   for(let i=0;i<count;i++)for(let j=0;j<bands;j++){
    // The diagonal matches join() exactly on twisted facets. Depth
    // bias separates the pigment without lifting it off the rock.
    const corner=(u,v)=>{
     const x=side<0?u/count:side>0?1-u/count:v/bands;
     const y=side<0?v/bands:side>0?1-v/bands:1-u/count;
     uv.push((kind+x)/3,((side?1:0)+y)/2);
     return rows[start+u][first+v];
    };
    art.face(tint,corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1));
   }
  }
  const panel=k.actor(g,'Cave painting · '+name,0,0,0,art);
  const mesh=panel.children[0];
  mesh.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  if(!paint){
   paint=mesh.material.clone();
   Object.assign(paint,{map,transparent:true,depthWrite:false,forceSinglePass:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  }
  mesh.material=paint;panels.push(panel);
 }
 return p=>{
  const light=ramp(p,.695,.702)*(1-ramp(p,.718,.736));
  paint.opacity=.96*light;
  for(const panel of panels)panel.visible=light>0;
 };
}

function tunnel(k,context,mouth){
 const {course,group}=context;
 const g=k.node(group,0,0,0,'Cavern walls'),rock=new Section();
 // Broken, non-concentric strata pinch the tunnel in alternate directions.
 // The minimum section is always outside the banked flight clearance.
 const rows=[];
 for(let j=0;j<=50;j++){
  const t=mouth+(joint-mouth)*j/50;
  const f=course.point(t),q=j/50;
  const depth=4.4+1.3*Math.sin(j*.37);
  const h=25+6*Math.sin(j*.32)+2.6*Math.sin(j*1.9);
  const left=26+2.6*Math.sin(j*.5),right=27+3.3*Math.cos(.35*j);
  const cut=[[-left,-depth],[-left-1,3],[-left+1.6,10],[-left-2,18],
   [-19,21+4*Math.sin(j)],[-10,h],[1+3*Math.cos(j),h+2.6], [9,h+1.1],
   [18,22+3*Math.cos(j)], [right,17],[right-1.2,8],[right+1.7,2],
   [right,-depth],[9,-depth-1],[0,-depth],[-10,-depth-2]];
  const profile=!j?throat(20,-3,16.5):j===50?throat(20.7,-3.6,25.8,true):cut;
  const row=profile.map(([x,y],i)=>extent(f,x,y,!j||j===50?0:1.55*Math.sin(j*2+i*3)));
  if(j){
   const bright=[0x604557,0x866163,0x544257,0x46384b,0x493752,0x704e59];
   const cold=[0x393951,0x46425a,0x36475c,0x243245,0x342c43,0x273449];
   const black=[0x191d31,0x282134,0x1b2133,0x201d2d,0x141528,0x201d32];
   join(rock,rows[j-1],row,(i,n)=>{
    const palette=q>.62?black:j<14||j%11<3?bright:cold;
    return palette[(i*3+j*5+n*(2+j%2))%6];
   });
  }
  rows.push(row);
 }
 mountain(k,context,mouth,rows[0]);
 const exit=course.point(end);
 const flange=(w,b,h)=>throat(w,b,h,true).map(([x,y])=>extent(exit,x,y));
 const outer=flange(20.7,-3.6,25.8),inner=flange(20,-3,25);
 join(rock,rows[50],outer,()=>0x0d0f1c);
 join(rock,outer,inner,()=>0x131627);
 // Veins are inlaid on the shared crease instead of projected onto air.
 for(let i=0;i<31;i+=4){
  let edge=i%8===0?2:10;
  const color=i<11?'#e18264':i<23?'#648da7':'#46506c';
  for(let j=i;j<i+4;j++){
   const next=edge+(j%3===0?1:j%3===1?-1:0);
   rock.beam(color,rows[j][edge],rows[j+1][Math.max(edge,next)],j%2?.36:.18);
   if(next<edge)rock.beam(color,rows[j+1][edge],rows[j+1][next],.22);
   edge=next;
  }
 }
 k.faces(g,rock);
 return wallPaint(k,g,rows);
}

// Bent sleepers, service rails and a sagging power line on the downhill side.
// The cables touch the bolts of the framing at every station.
function workings(k,{course,group},stations){
 const track=new Section();
 for(const side of sides){
  let last;
  for(let j=0;j<=49;j++){
   const t=.7+j*.00109,f=course.point(t);
   const p=(x,y)=>extent(f,side*x,y);
   const row=[p(16.6,-.95),p(19.2,-.95),p(22,-1.73)];
   if(last){
    track.beam(steel,last[0],row[0],.38);
    track.beam(iron,last[1],row[1],.47);
    track.beam(iron,last[2],row[2],1.1);
    track.face(0x403238,last[0],last[2],row[2],row[0]);
   }
   track.beam(0x5b413d,p(15.7,-1.49),p(22.7,-1.84),.7,.7);
   last=row;
  }
  for(let j=1;j<stations.length;j++){
   const [t,h]=stations[j-1],[t1,h1]=stations[j];
   let last;
   for(let i=0;i<=7;i++){
    const u=i/7,f=course.point(t+(t1-t)*u);
    const x=19.35,drop=(j%3+2)*u*(1-u)*3;
    const now=extent(f,x*side,(h+(h1-h)*u)-2.3-drop);
    if(i)track.beam(0x201d2d,last,now,.24);
    last=now;
   }
  }
 }
 k.faces(group,track);
}

function lanterns(k,group,interior){
 const bulbs=new Section(),rows=[];
 function add(f,x,y,z,color,die){
  const p=(a,b,c=0)=>extent(f,x+a,y+b,z+c);
  const start=bulbs.lights.colors.length;
  bulbs.beam(color,p(0,-.83),p(0,.83),1.53,1.34);
  bulbs.beam('#ffebbe',p(0,-.55,.65),p(0,.55,.65),.82,.29);
  rows.push([start,bulbs.lights.colors.length,die]);
 }
 function finish(){
  const lamps=k.actor(group,'Shaft lamps',0,0,0,bulbs);
  interior.push(lamps);
  const attr=lamps.children[0].geometry.attributes.color;
  const palette=attr.array.slice();
  attr.setUsage(DynamicDrawUsage);
  let previous=-1;
  return p=>{
   const time=Math.min(.741,p);
   if(previous===time)return;
   previous=time;
   for(const [a,b,die] of rows){
    const light=1-ramp(time,die-.003,die+.001);
    for(let i=a;i<b;i++)attr.array[i]=palette[i]*light;
   }
   attr.needsUpdate=true;
  };
 }
 return {add,finish};
}

// A heavy left header, a longer right one, then both sides tearing away.
// The last station folds into a V and smothers the remaining light.
function failingGirder(k,g,h,side,at,length,split){
 const s=new Section(),pin=19.3*side;
 // The remaining header and the broken piece have complementary teeth.
 const timber=(x,y=0,z=0)=>[-x*side,y,z];
 s.beam(oak,timber(0),timber(length-.43),1.65,2.45);
 s.beam(iron,timber(0,-.73),timber(length,-.73),.47,2.66);
 s.beam(steel,timber(0,.77),timber(length-.71,.77),.34,2.61);
 for(let j=0;j<3;j++){
  const x=4.7+j*(length-9)/2;
  s.block(rust,-side*x,0,0,.86,2.12,2.91);
  s.block(steel,-side*x,.05,1.5,.44,.46,.2);
 }
 for(let j=0;j<4;j++){
  const z=(j-1.5)*.52;
  s.beam(0xe2a971,timber(length-1.65,.25,z),timber(length+.2-.28*j,.48-.34*j,z),.34,.41);
 }
 // Fragments hammer into the debris catcher. It breaks at the scarf
 // joint, leaving a bent lower strap and a live inspection light on top.
 for(const z of [-1.31,1.31]){
  s.beam(iron,timber(7,.7,z),timber(10,2.3,z),.39);
  s.beam(steel,timber(10,2.3,z),timber(length-1,1.7,z),.3);
  for(let i=0;i<4;i++){
   const x=10+i*(length-11)/3;
   s.beam(rust,timber(x-1,.5,z),timber(x,2.3-i*.2,z),.36);
  }
 }
 s.beam(iron,timber(12.4,0,1.37),timber(18.7,0,1.37),.97,.42);
 s.beam('#ff752e',timber(12.8,0,1.61),timber(18.3,0,1.61),.52,.12);
 s.beam('#ffecaa',timber(13.1,.08,1.68),timber(18,.08,1.68),.2,.1);
 for(let i=0;i<3;i++)s.block(iron,-side*(13.5+2*i),0,1.76,.2,.87,.26);
 const hinge=k.actor(g,'Failing support',pin,h,0,s);
 const lamp=hinge.children[1];
 lamp.material=lamp.material.clone();
 const debris=rockfall(k,g,at,side,h,length);
 // The second, longer header brushes closest to the flight envelope.
 const limit=side*Math.asin((h-(side>0?12.6:13.04))/length);
 return (p,motion)=>{
  const t=Math.max(0,Math.min(1,(p-at+.002)/.007));
  const recoil=motion?.16*Math.sin((t-.72)*Math.PI/.28):0;
  const turn=t<.72?(t/.72)**2:1-recoil;
  hinge.rotation.z=limit*turn;
  lamp.material.color.setScalar(1-ramp(p,at+.0008,at+.004));
  if(split)split.rotation.z=-limit*turn*.76;
  debris(p,motion,hinge.rotation.z);
 };
}

// Two offset fracture planes give the boulders a heavy, uneven silhouette.
// Their bright cleaved edges pick up the orange light from the header.
function boulder(rock,sz,n){
 const a=[],b=[],tilt=Math.sin(n*4.21)*.38,squat=1+.25*Math.cos(6.93*n);
 for(let j=0;j<5;j++){
  const angle=TAU*j/5+n,dx=Math.cos(angle),dz=Math.sin(angle);
  const r=sz*(1+.26*Math.sin(4*j+n));
  a.push([r*dx,sz*(.19*Math.cos(n+j)+tilt*dx-.27),r*dz]);
  b.push([r*(dx*.76+tilt),sz*(squat-tilt*dx-.32),r*dz*.76]);
 }
 for(let j=0;j<5;j++){
  const k=(j+1)%5;
  rock.face(j%3?0x7d5157:0x56465c,a[k],a[j],[sz*tilt,-sz,.21*sz]);
  rock.face(j%2?0x975a58:0x7b5a68,a[j],a[k],b[k]);
  rock.face(j%3?0xad7363:0x94686d,a[j],b[k],b[j]);
  rock.face(j%2?0xd79374:0xcb8072,b[j],b[k],[-.18*sz,sz*squat,.12*sz]);
 }
}

// Each fragment has its own centre, spin, delay, landing point and
// damped rebound. All of a fall fits into one mesh.
function rockfall(k,g,at,side,h,length){
 const rock=new Section(),stones=[];
 for(let i=0;i<20;i++){
  const trapped=i>=13,sign=i%3?side:-side;
  const seed=length+i*5;
  const sz=trapped?1.9+.95*Math.sin(seed)+(side>0&&i===18?2:0):.66+(seed%9)*.23;
  const x=trapped?-side*(6+(length-8)*(i-13)/6):sign*(20.65+(i*3%7)*.58);
  const z=trapped?.64*Math.sin(i*4.5):(i*7%13-6)*1.73;
  const begin=rock.lit.positions.length;
  boulder(rock,sz,seed);
  stones.push({x,z,sign,trapped,begin,end:rock.lit.positions.length,
   delay:trapped?(i*5%7)*.0004:.003+(i*5%13)*.00031,
   start:trapped?32+i%5:19+(i*7%11),land:trapped?sz+.65:sz-1.15+2.9*Math.cos(i*2.63),
   spin:3.3*Math.cos(i*5.1)});
 }
 const actor=k.actor(g,'Rockfall',0,0,0,rock);
 const geo=actor.children[0].geometry,pos=geo.attributes.position,base=pos.array.slice();
 pos.setUsage(DynamicDrawUsage);
 geo.boundingSphere=new Sphere(v(0,14),41);
 let last=-1;
 return (p,motion,angle)=>{
  const value=Math.min(.018,Math.max(0,p-at+.007));
  if(last===value)return;
  last=value;
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const {x,z,sign,begin,end,delay,start,land,spin,trapped} of stones){
   const u=Math.max(0,Math.min(1,(value-delay)/(trapped?.006:.011)));
   const fall=u<.81?(u/.81)**2:1-(motion?.073:0)*Math.sin((u-.81)*Math.PI/.19);
   const turn=trapped?angle+spin*(u-1):spin*u;
   const a=Math.cos(turn),b=Math.sin(turn);
   const dx=trapped?side*19.3+x*c-land*s:x+sign*(1.7-2.6*u);
   const dy=start+((trapped?h+x*s+land*c:land)-start)*fall;
   const dz=trapped?z:z+u*3;
   for(let j=begin;j<end;j+=3){
    pos.array[j]=dx+base[j]*a-base[j+1]*b;
    pos.array[j+1]=dy+base[j]*b+base[j+1]*a;
    pos.array[j+2]=dz+base[j+2];
   }
  }
  geo.computeVertexNormals();pos.needsUpdate=true;
 };
}

function shoring(k,context,interior){
 const {group,course}=context;
 const lamps=lanterns(k,group,interior),actions=[];
 // Station, height of cap, hinged side and failing point on the approach.
 const stations=[[.7002,16.6],[.706,20],[.712,18.2,-1,.704,23.8],[.717,19],
  [.724,20.9,1,.716,27.1],[.731,17.8],[.737,19.7,-1,.729,19.3],[.742,16.6],[.748,15.5],[.753,15.1]];
 workings(k,context,stations);
 // The three headers that give way hang on one node, so that all of their timber
 // is one draw. Each keeps its own hinge, its own light and its own rocks.
 const failing=k.node(group,0,0,0,'Failing headers');
 failing.userData.dynamic=true;interior.push(failing);
 for(const [j,[t,h,broken,at,length]] of stations.entries()){
  const g=k.site(t,0,0,true),s=new Section(),f=course.point(t);
  const twin=length===19.3;
  g.name='Mine frame';
  interior.push(g);
  for(const side of sides){
   const p=(x,y,z=0)=>[side*x,y,z];
   const foot=p(21.2,-6),head=p(19.3,h);
   s.beam(oak,foot,head,1.97,2.23);
   s.beam(iron,p(20.9,-3),p(27,7),1.36);
   s.beam(steel,p(19.3,h-2.3),p(27,h-1.5),1.08);
   for(const y of [1,h-2.3]){
    const x=21.2-1.9*(y+6)/(h+6);
    s.block(iron,side*x,y,0,2.5,1.1,2.7);
    s.block(rust,side*x,y,1.4,1.22,.56,.33);
   }
   if(side!==broken&&!twin)s.beam(j%3?oak:steel,p(20,h-6),p(13,h),1.3,1.94);
   s.beam(iron,p(19.3,h),p(14,23),1.16);
   s.block(iron,side*19.3,h,0,2.92,2.84,3.1);
   s.block(steel,side*19.3,h,1.56,1.5,1.4,.58);
   if(j<8){
    const x=side*16.6,y=h-3.8,z=2.45;
    s.beam(iron,p(19.5,h-2.3,1.3),p(16.6,h-1.8,z),.48);
    s.beam(rust,p(16.6,h-1.8,z),p(16.6,y+.7,z),.21);
    for(const d of [-1,1])s.block(iron,x,y+d*.9,z,1.89,.44,1.64);
    lamps.add(f,x,y,z,j%3?'#ff9243':'#ff633a',Math.min(.735,t-.0004));
   }
  }
  if(broken){
   const stub=new Section(),span=38.6-length;
   const p=(x,y=0,z=0)=>[broken*x,y,z];
   stub.beam(oak,p(0),p(span),1.65,2.45);
   stub.beam(steel,p(0,-1),p(span,-1),.32,2.6);
   stub.beam(iron,p(span,-1),p(span-1.2,-1.65),.31,2.6);
   for(let i=0;i<3;i++)stub.beam(0xe0a56c,p(span-1.2),
    p(span+.4+i*.34,-.61+i*.48,.82-i*.73),.38,.43);
   for(let i=0;i<3;i++)stub.beam(iron,p(1+i*3,1),p(4+i*3,2.7-i*.56),.43);
   stub.beam(steel,p(4,2.7),p(10,1.58),.48);
   const frame=k.node(failing,...g.position.toArray());
   frame.quaternion.copy(g.quaternion);
   const support=k.node(twin?frame:g,-broken*19.3,h,0,'Fractured beam');
   k.faces(support,stub);
   actions.push(failingGirder(k,frame,h,broken,at,length,twin?support:null));
  }else{
   s.beam(oak,[-20,h,0],[20,h,0],1.69,2.44);
   s.beam(iron,[-19,h-.82,0],[19,h-.82,0],.41,2.63);
   for(const side of sides){
    s.beam(iron,[side*13,h,0],[0,h+3.6,0],.77);
    s.block(steel,side*11,h,0,.93,2.29,2.72);
   }
  }
  k.faces(g,s);
 }
 bind(k,failing,{skip:o=>o.name==='Rockfall'||o.isMesh&&o.material.isMeshBasicMaterial});
 actions.push(lamps.finish());
 return actions;
}

export function cavern(k,context,m){
 const paintings=tunnel(k,context,m.slab+.0005);
 const interior=[],actions=shoring(k,context,interior);
 // Bake the fixed trusses with the terrain. The animated shoring and
 // lamps are occluded by the mountain until the turn after the Snap.
 for(const animate of actions)animate(0,false);
 return (t,p)=>{
  paintings(p);
  for(const part of interior)part.visible=p>=.626;
  for(const animate of actions)animate(p,t!==0);
 };
}
