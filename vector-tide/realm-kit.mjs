// What the last lap's cities and the Office of Otherwise are built with: walls
// to draw on, stroke letters, ropes with lamps, and small things in great number.
// Everything writes into a Section, so a number is lit paint, a hex string is
// light, and a whole street still costs two draws.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';

const {sin,cos,max,min,hypot,floor}=Math;
export const clamp=x=>max(0,min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
// Up over a…b and down again over c…d.
export const swell=(p,a,b,c,d)=>ease((p-a)/(b-a))*(1-ease((p-c)/(d-c)));
// Something that drops, lands and rings once or twice before it lies still.
export const settle=(x,stiff=4,ring=9)=>x<=0?0:1-Math.exp(-stiff*x)*cos(ring*x);
// With less motion the clock stands at nought, and then nobody is caught in mid-air
// either. An act that leaps, falls or is thrown shows its settled moments, and cuts
// from one to the next halfway between them. Before the first and after the last of
// them the distance counts as always. What walks, rides on rails or builds itself up
// beside the road moves at the rider's own pace and needs none of this.
export const still=(t,p,rests)=>{
 if(t!==0||p<=rests[0]||p>=rests.at(-1))return p;
 let i=1;while(p>=rests[i])i++;
 return p-rests[i-1]<rests[i]-p?rests[i-1]:rests[i];
};
// The same for a small thing that only drops: it is up, or it has come to rest.
export const fallen=(t,x,stiff,ring)=>t===0?+(x>0):settle(x,stiff,ring);

// ── Letters ────────────────────────────────────────────────────────────────
// Plain capitals on a grid four wide and six high, as pen strokes. They work
// without a canvas, so a sign is the same in the tests and in the game.
const pen={
 A:'00 04 26 44 40,02 42',B:'00 06 36 45 44 33 42 41 30 00,03 33',C:'45 36 16 05 01 10 30 41',D:'00 06 26 44 42 20 00',
 E:'46 06 00 40,03 33',F:'46 06 00,03 33',G:'45 36 16 05 01 10 30 41 43 23',H:'00 06,40 46,03 43',I:'00 06',J:'36 31 20 10 01',
 K:'00 06,46 03 40',L:'06 00 40',M:'00 06 23 46 40',N:'00 06 40 46',O:'10 01 05 16 36 45 41 30 10',P:'00 06 36 45 44 33 03',
 Q:'10 01 05 16 36 45 41 30 10,22 40',R:'00 06 36 45 44 33 03,23 40',S:'45 36 16 05 04 13 33 42 41 30 10 01',T:'06 46,26 20',
 U:'06 01 10 30 41 46',V:'06 20 46',W:'06 10 24 30 46',X:'00 46,06 40',Y:'06 23 46,23 20',Z:'06 46 00 40',
 0:'10 01 05 16 36 45 41 30 10',1:'04 26 20',2:'05 16 36 45 44 00 40',3:'06 46 23 33 42 41 30 10 01',4:'30 36 02 42',
 5:'46 06 03 33 42 41 30 10 01',6:'45 36 16 05 01 10 30 41 42 33 03',7:'06 46 10',8:'13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33',
 9:'43 13 04 05 16 36 45 41 30 10 01','-':'03 33','.':'00 01','·':'03 04','!':'06 02,00 01','?':'05 16 36 45 44 22 21,20 20','&':'40 05 16 26 35 02 01 10 20 43','’':'06 05'
};
const inks=new Map();
export function glyph(c){
 if(!inks.has(c)){
  const lines=(pen[c]||'').split(',').filter(Boolean).map(line=>line.split(' ').map(([x,y])=>[+x,+y]));
  inks.set(c,{lines,wide:lines.length?max(...lines.flat().map(([x])=>x)):1.2});
 }
 return inks.get(c);
}
const gap=1.9;
export const textWidth=(text,size)=>([...text].reduce((sum,c)=>sum+glyph(c).wide+gap,0)-gap)*size/6;

// ── Walls ──────────────────────────────────────────────────────────────────
// A flat wall to draw on: `u` runs right and `v` up from its foot as seen from
// outside, `out` towards the viewer. At yaw 0 it faces +z.
export function wall(s,x,y,z,yaw=0){
 const c=cos(yaw),n=sin(yaw),at=(u,v,out=0)=>[x+c*u+n*out,y+v,z-n*u+c*out];
 const w={at,s,
  quad(colour,u0,v0,u1,v1,out=.08){s.face(colour,at(u0,v0,out),at(u1,v0,out),at(u1,v1,out),at(u0,v1,out));return w},
  // A round or many-sided plate, and the ring around it.
  disc(colour,u,v,r,n=8,out=.08,turn=0){
   const p=i=>at(u+r*cos((i+turn)*TAU/n),v+r*sin((i+turn)*TAU/n),out);
   for(let i=1;i<n-1;i+=2)i+2<n?s.face(colour,p(0),p(i),p(i+1),p(i+2)):s.face(colour,p(0),p(i),p(i+1));
   return w;
  },
  hoop(colour,u,v,r,wide,n=8,out=.14,turn=0){
   const p=(i,q)=>at(u+q*cos((i+turn)*TAU/n),v+q*sin((i+turn)*TAU/n),out);
   for(let i=0;i<n;i++)s.face(colour,p(i,r),p(i,r+wide),p(i+1,r+wide),p(i+1,r));
   return w;
  },
  // An opening with a pointed or a soft head.
  arch(colour,u0,v0,u1,v1,out=.08,head=.3){
   const h=(v1-v0)*head,m=(u0+u1)/2,d=(u1-u0)*.2;
   s.face(colour,at(u0,v0,out),at(u1,v0,out),at(u1,v1-h,out),at(u0,v1-h,out));
   const tops=Array.isArray(colour)?[colour[3],colour[2],colour[2],colour[3]]:colour;
   s.face(tops,at(u0,v1-h,out),at(u1,v1-h,out),at(m+d,v1,out),at(m-d,v1,out));
   return w;
  },
  // Something solid that stands out of the wall. Its back is never seen.
  box(colour,u0,v0,u1,v1,from,to){
   const f=[at(u0,v0,to),at(u1,v0,to),at(u1,v1,to),at(u0,v1,to)],b=[at(u0,v0,from),at(u1,v0,from),at(u1,v1,from),at(u0,v1,from)];
   s.face(colour,...f);
   for(let i=0;i<4;i++){const j=(i+1)%4;s.face(colour,f[j],f[i],b[i],b[j])}
   return w;
  },
  text(colour,words,u,v,size,{weight=.16,align=.5,out=.16}={}){
   const k=size/6,half=weight*size/2;
   let left=u-textWidth(words,size)*align;
   for(const c of words){
    const {lines,wide}=glyph(c);
    for(const line of lines)for(let i=1;i<line.length;i++){
     const a=[left+line[i-1][0]*k,v+line[i-1][1]*k],b=[left+line[i][0]*k,v+line[i][1]*k];
     const l=hypot(b[0]-a[0],b[1]-a[1])||1,dx=l>.001?(b[0]-a[0])/l:1,dy=(b[1]-a[1])/l;
     const ex=dx*half,ey=dy*half,nx=-dy*half,ny=dx*half;
     s.face(colour,at(a[0]-ex-nx,a[1]-ey-ny,out),at(b[0]+ex-nx,b[1]+ey-ny,out),at(b[0]+ex+nx,b[1]+ey+ny,out),at(a[0]-ex+nx,a[1]-ey+ny,out));
    }
    left+=(wide+gap)*k;
   }
   return w;
  },
  // Frame, two leaves and a step. The light over it is what you see at speed.
  door(u,v,wide,high,leaf,{frame=0xe9e2d2,light='#ffcf86',arch=0}={}){
   const h=wide/2;
   w.quad(frame,u-h-.35,v,u+h+.35,v+high+.4,.1);
   if(arch)w.arch(leaf,u-h,v,u+h,v+high,.18,arch);else w.quad(leaf,u-h,v,u+h,v+high,.18);
   w.quad(0x20242f,u-.07,v,u+.07,v+high*.8,.22);
   if(light)w.quad(light,u-h*.62,v+high*.5,u+h*.62,v+high*.86,.24);
   return w;
  },
  // A striped cloth over a shop window. It hangs out and throws its own shade.
  awning(u0,u1,v,depth,drop,[a,b],n=6){
   for(let i=0;i<n;i++){
    const l=mix(u0,u1,i/n),r=mix(u0,u1,(i+1)/n),c=i%2?b:a;
    s.face(c,at(l,v-drop,depth),at(r,v-drop,depth),at(r,v,.1),at(l,v,.1));
    s.face(c,at(l,v-drop-.45,depth),at(r,v-drop-.45,depth),at(r,v-drop,depth),at(l,v-drop,depth));
   }
   return w;
  },
  balcony(u0,u1,v,depth,{floor=0x5b4b55,rail=0xe9e2d2,high=2.4,posts=5}={}){
   w.box(floor,u0,v-.5,u1,v,0,depth);
   const bar=(a,b,y,t)=>s.face(rail,at(a,y,b[0]),at(b[1],y,b[2]),at(b[1],y+t,b[2]),at(a,y+t,b[0]));
   for(const y of [v+high-.28,v+high*.46]){bar(u0,[depth,u1,depth],y,.28);bar(u0,[0,u0,depth],y,.28);bar(u1,[depth,u1,0],y,.28)}
   for(let i=0;i<=posts;i++){const u=mix(u0,u1,i/posts);w.quad(rail,u-.1,v,u+.1,v+high,depth+.02)}
   return w;
  }};
 return w;
}

// ── Solids ─────────────────────────────────────────────────────────────────
// A ring of corners, clockwise from above as Section.hull wants them.
export const ringOf=(x,y,z,r,n,turn=.5,deep=1)=>Array.from({length:n},(_,i)=>{const a=-(i+turn)/n*TAU;return [x+r*sin(a),y,z+r*deep*cos(a)]});
export const slab=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
// A face has at most four corners, so Section.hull can only close a ring of four.
// `lid` closes a ring of any number, `can` is a hull with both of its ends closed.
export function lid(s,colour,ring){for(let i=1;i+1<ring.length;i+=2)s.face(colour,ring[0],...ring.slice(i,i+3))}
export function can(s,colour,a,b){s.hull(colour,a,b,false);lid(s,colour,b.slice().reverse());lid(s,colour,a)}
// A roof with a ridge along x. `hip` pulls both ends of the ridge in. `at` puts
// the whole thing in somebody else's frame.
const here=(x,y,z)=>[x,y,z];
export function roof(s,colour,x0,x1,z0,z1,y,high,{hip=0,edge=null,thick=.5,at=here}={}){
 const z=(z0+z1)/2,a=at(x0+hip,y+high,z),b=at(x1-hip,y+high,z),[sun,shade]=Array.isArray(colour)?colour:[colour,colour];
 const ring=h=>slab(x0,x1,z0,z1,h).map(c=>at(...c)),p=ring(y);
 s.face(sun,p[3],p[2],b,a);s.face(shade,p[1],p[0],a,b);
 s.face(shade,p[2],p[1],b);s.face(shade,p[0],p[3],a);
 if(edge!==null)s.hull(edge,ring(y-thick),p,false);
}
export function lamp(s,x,y,z,r,colour,tall=1.25){
 const h=r*tall,m=[[x-r,y,z],[x,y,z-r],[x+r,y,z],[x,y,z+r]];
 for(let i=0;i<4;i++){const j=(i+1)%4;s.face(colour,m[i],[x,y+h,z],m[j]);s.face(colour,m[j],[x,y-h,z],m[i])}
}

// ── Ropes ──────────────────────────────────────────────────────────────────
export const hang=(a,b,sag,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)];
export function rope(s,colour,a,b,sag=2,thick=.16,n=8){
 for(let i=0;i<n;i++){
  const p=hang(a,b,sag,i/n),q=hang(a,b,sag,(i+1)/n),t=thick/2;
  s.face(colour,[p[0],p[1]-t,p[2]],[q[0],q[1]-t,q[2]],[q[0],q[1]+t,q[2]],[p[0],p[1]+t,p[2]]);
 }
}
export function lampRope(s,a,b,{sag=2,n=7,r=.42,colours=['#ffcf7a'],cord=0x2a2433,drop=.5}={}){
 rope(s,cord,a,b,sag,.14,max(4,n));
 for(let i=1;i<n;i++){const [x,y,z]=hang(a,b,sag,i/n);lamp(s,x,y-drop,z,r,colours[i%colours.length])}
}

// A stem, a pipe or a root: a tube of `n` sides through any number of points.
// Pass a function of 0…1 as `r` to let it taper, and a function of the side as
// `colour` to let one side of it shine.
export function vine(s,colour,points,r,n=5){
 const h=new T.Vector3(),a=new T.Vector3(1,0,0),b=new T.Vector3(),p=points.map(q=>q.isVector3?q:new T.Vector3(...q)),last=p.length-1;
 let before=null;
 p.forEach((q,i)=>{
  h.subVectors(p[min(last,i+1)],p[max(0,i-1)]).normalize();
  if(Math.abs(a.dot(h))>.98)a.set(0,h.z,-h.y);
  a.addScaledVector(h,-a.dot(h)).normalize();b.crossVectors(h,a);
  const wide=typeof r==='function'?r(i/last):r,ring=Array.from({length:n},(_,j)=>{const w=j/n*TAU,x=wide*cos(w),y=wide*sin(w);return [q.x+a.x*x+b.x*y,q.y+a.y*x+b.y*y,q.z+a.z*x+b.z*y]});
  if(before)for(let j=0;j<n;j++)s.face(typeof colour==='function'?colour(j):colour,before[j],ring[j],ring[(j+1)%n],before[(j+1)%n]);
  before=ring;
 });
}

// ── Whole places in two draws ──────────────────────────────────────────────
// Empty one Section into another, standing where `node` stands. A scene built
// piece by piece then still costs one lit and one self-lit draw.
// Or as `base` sees it, for a piece that is going to move.
export function pour(into,from,node,base=null){
 node.updateWorldMatrix(true,false);
 const p=new T.Vector3(),m=node.matrixWorld.clone();
 if(base){base.updateWorldMatrix(true,false);m.premultiply(base.matrixWorld.clone().invert())}
 for(const side of ['lit','lights']){
  const a=from[side],b=into[side],n=b.positions.length/3;
  for(let i=0;i<a.positions.length;i+=3){p.fromArray(a.positions,i).applyMatrix4(m);b.positions.push(p.x,p.y,p.z)}
  for(const c of a.colors)b.colors.push(c);
  for(const i of a.indices)b.indices.push(i+n);
 }
}
// Draw a thing on its own, then set it down in the frame of `parent`, turned,
// tilted or made smaller. That is how a street gets houses that face the rider.
// `into` belongs to `parent`, or to whatever `base` names.
export function put(into,k,parent,[x,y,z],yaw,draw,{scale=1,tilt=0,lean=0,base=parent}={}){
 const s=new Section(),n=k.node(parent,x,y,z);
 n.rotation.order='YXZ';n.rotation.set(tilt,yaw,lean);n.scale.setScalar(scale);
 draw(s,n);pour(into,s,n,base);parent.remove(n);
}
// The ground of a torn piece. `outline` is a list of [x,z], clockwise from above:
// paving on top, a kerb, and below it the earth and the rock that came along.
export function crust(s,outline,y,{paving=0x6a7280,kerb=0x9aa3ad,earth=0x5a4453,rock=0x3f3448,deep=0x1d1828,down=30,seed=3,point=.2}={}){
 const n=outline.length,cx=outline.reduce((a,[x])=>a+x,0)/n,cz=outline.reduce((a,[,z])=>a+z,0)/n;
 const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233+seed*37.7)*43758.5453;return v-floor(v)};
 const ring=(size,h,rough,row)=>outline.map(([x,z],i)=>{const k=size*(1+rough*(wild(i,row)-.5));return [cx+(x-cx)*k,h+rough*7*(wild(i,row+9)-.5),cz+(z-cz)*k]});
 const top=outline.map(([x,z])=>[x,y,z]),rows=[top,outline.map(([x,z])=>[x,y-1.2,z]),ring(.95,y-down*.2,.08,1),ring(.72,y-down*.55,.24,2),ring(point,y-down,.7,3)];
 const [sun,dim]=Array.isArray(paving)?paving:[paving,paving];
 for(let i=0;i<n;i++)s.face([sun,dim,dim],[cx,y,cz],top[(i+1)%n],top[i]);
 for(const [i,tone] of [kerb,[rock,earth,earth,rock],[rock,rock,earth,rock],[deep,rock,rock,deep]].entries())s.hull(tone,rows[i+1],rows[i],false);
 return {top,rows,centre:[cx,y,cz]};
}
// The road climbs, bends and leans; a city beside it stands upright. Everything
// is asked in the road's own terms: q laps along, x metres to the right of the
// middle, y over the deck. The answers are places in the world.
export function beside(course){
 const seen=new Map(),frame=q=>{
  // Asked for by its number, not by what was asked: two distances that share an
  // answer get the same one, whoever comes first.
  const id=Math.round(q*1e7);q=id/1e7;
  if(!seen.has(id)){
   // Whoever walks asks for a new one in every frame, and may do so for hours.
   if(seen.size>5000)seen.clear();
   const {p,forward:f}=course.point(q-floor(q)),h=hypot(f.x,f.z);
   seen.set(id,{x:p.x,y:p.y,z:p.z,fx:f.x/h,fz:f.z/h,yaw:Math.atan2(-f.x,-f.z)});
  }
  return seen.get(id);
 };
 return {frame,yaw:q=>frame(q).yaw,
  at(q,x,y=0,back=0){const f=frame(q);return [f.x-x*f.fz-back*f.fx,f.y+y,f.z+x*f.fx-back*f.fz]},
  // The same without making anything, for what moves.
  set(v,f,x,y,back=0){v.x=f.x-x*f.fz-back*f.fx;v.y=f.y+y;v.z=f.z+x*f.fx-back*f.fz;return v}};
}
// A street along the road from q0 to q1, `near` to `far` metres beside it. It
// climbs and bends with the deck; its ends and its underside are torn. `glow`
// names the sides ('near','far') where the tear is still hot.
export function verge(s,road,[q0,q1],[near,far],{y=-1,tones=[0x8a7a86,0x776874],kerb=0xd9ccc4,earth=0x5a4453,rock=0x3f3448,deep=0x1d1828,down=18,step=14,ragged=2.4,seed=1,glow=''}={}){
 const from=road.at(q0,0),n=max(2,Math.round(hypot(...road.at(q1,0).map((c,i)=>c-from[i]))/step)),mid=(near+far)/2,qm=(q0+q1)/2;
 const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233+seed*37.7)*43758.5453;return v-floor(v)-.5};
 const line=(x,j,rough)=>Array.from({length:n+1},(_,i)=>[mix(q0,q1,i/n)+((i===0||i===n)?wild(i,j)*ragged*.00025:0),x+wild(i,j+3)*rough]);
 const a=line(near,1,glow==='near'?ragged:0),b=line(far,2,ragged);
 const ring=(dy,pinch,rough)=>[...a.map(([q,x],i)=>[q,x,i]),...b.map(([q,x],i)=>[q,x,i+40]).reverse()].map(([q,x,i])=>road.at(mix(q,qm,pinch*.35),mix(x,mid,pinch)+wild(i,dy)*rough,y-dy+wild(i,dy+5)*rough));
 for(let i=0;i<n;i++)s.face(tones[i%tones.length],road.at(...a[i],y),road.at(...a[i+1],y),road.at(...b[i+1],y),road.at(...b[i],y));
 const rows=[ring(0,0,0),ring(1.1,.01,0),ring(down*.32,.07,1.2),ring(down*.68,.34,3),ring(down,.74,5)];
 for(const [i,tone] of [kerb,[rock,earth,earth,rock],[rock,rock,earth,rock],[deep,rock,rock,deep]].entries())s.hull(tone,rows[i+1],rows[i],false);
 // Where it broke off it is still hot: a thin line along the edge, a glow that
 // reaches down unevenly, and here and there a vein through the dark earth.
 for(const [side,x,way] of [['near',a,Math.sign(near-far)],['far',b,Math.sign(far-near)]])if(glow===side)for(let i=0;i<n;i++){
  const p=(e,h,out=.12)=>road.at(mix(x[i][0],x[i+1][0],e),mix(x[i][1],x[i+1][1],e)+out*way,y-h),deep=j=>.4+1.5*(wild(i*3+j,22)+.5)**2;
  s.face(['#ffb27a','#ffb27a','#7a4050','#7a4050'],p(0,-.05),p(1,-.05),p(1,-.05,-.25),p(0,-.05,-.25));
  for(let j=0;j<3;j++)s.face(['#f0905f','#f0905f','#3c1c2c','#3c1c2c'],p(j/3,0),p((j+1)/3,0),p((j+1)/3,deep(j+1)),p(j/3,deep(j)));
  if(wild(i,23)>0){const e=.5+.5*wild(i,24),l=3+5*(wild(i,25)+.5),k=.1*wild(i,26);s.face(['#e88058','#e88058','#4a2034'],p(e-.02,.2,.16),p(e+.02,.2,.16),p(e+k,l,-.4))}
 }
 return {near:a,far:b};
}
// Point `at` from a to b, as long as the way between them: for a rope whose ends
// both move. The thing it is put on is drawn along +z and one metre long.
const ahead=new T.Vector3(0,0,1),reach=new T.Vector3();
export function stretch(at,a,b,thick=1){
 reach.subVectors(b,a);const d=max(.001,reach.length());
 at.position.copy(a);at.quaternion.setFromUnitVectors(ahead,reach.multiplyScalar(1/d));at.scale.set(thick,thick,d);
 return d;
}
// Light throws no shadow, and small things need none. shade.mjs leaves whoever
// brings a depth material alone. It outlives the ride: every ride uses the same one.
const unseen=Object.assign(new T.MeshDepthMaterial(),{dispose(){}});
export function shadeless(node,all=false){
 node.traverse(o=>{if(o.isMesh&&(all||!o.material.isMeshLambertMaterial)){o.customDepthMaterial=unseen;o.castShadow=false}});
 return node;
}
// Small moving things, all of them in two draws. Each is drawn once round the
// origin with add(); put(i) then writes its corners to where `at` stands. No
// shader knows about it, so light, haze and the road test see the real place.
export function puppets(k,parent,name){
 const s=new Section(),spans=[],hold=k.node(parent,0,0,0,name),at=new T.Object3D(),live=[];
 at.rotation.order='YXZ';hold.userData.dynamic=true;
 let sides=[];
 const write=(i,e)=>{
  for(const {mesh,home,face,first} of sides){
   const from=spans[i][first],to=spans[i][first+2],p=mesh.geometry.attributes.position.array;
   if(!e){for(let j=from;j<to;j+=3){p[j]=p[j+2]=0;p[j+1]=-400}continue}
   for(let j=from;j<to;j+=3){
    const x=home[j],y=home[j+1],z=home[j+2];
    p[j]=e[0]*x+e[4]*y+e[8]*z+e[12];p[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];p[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
   }
   if(!face)continue;
   const n=mesh.geometry.attributes.normal.array;
   for(let j=from;j<to;j+=3){
    const x=face[j],y=face[j+1],z=face[j+2];
    n[j]=e[0]*x+e[4]*y+e[8]*z;n[j+1]=e[1]*x+e[5]*y+e[9]*z;n[j+2]=e[2]*x+e[6]*y+e[10]*z;
   }
  }
 };
 return {at,node:hold,
  // Returns the number of the first copy.
  add(draw,copies=1){
   const first=spans.length;
   for(let i=0;i<copies;i++){const a=s.lit.positions.length,b=s.lights.positions.length;draw(s,i);spans.push([a,b,s.lit.positions.length,s.lights.positions.length])}
   return first;
  },
  build(){
   k.faces(hold,s);
   sides=hold.children.map(mesh=>{
    const {position,normal}=mesh.geometry.attributes,lit=mesh.material.isMeshLambertMaterial;
    position.setUsage(T.DynamicDrawUsage);mesh.name=name;mesh.frustumCulled=false;
    if(lit)normal.setUsage(T.DynamicDrawUsage);else mesh.geometry.deleteAttribute('normal');
    return {mesh,home:position.array.slice(),face:lit?normal.array.slice():null,first:lit?0:1};
   });
   shadeless(hold);
   spans.forEach((_,i)=>{write(i,null);live[i]=false});
  },
  put(i){at.updateMatrix();write(i,at.matrix.elements);live[i]=true},
  // For a part that hangs on another: an empty node in the scene leads it.
  follow(i,node){node.updateWorldMatrix(true,false);write(i,node.matrixWorld.elements);live[i]=true},
  hide(i){if(live[i]){write(i,null);live[i]=false}},
  done(){for(const {mesh,face} of sides){mesh.geometry.attributes.position.needsUpdate=true;if(face)mesh.geometry.attributes.normal.needsUpdate=true}}};
}

// ── Many of one small thing ────────────────────────────────────────────────
// One list of numbers for the graphics card, `count` rows of it, that knows which rows
// are new. Most of a city stands still and half of it is behind the rider, so sending
// all of it in every frame would be a lot of work for nothing. Rows go out in bundles
// of 32, and those that nobody draws yet wait until somebody does.
const bundle=5;
function ledger(store){
 const {array,itemSize:wide,count}=store,fresh=new Uint8Array((count>>bundle)+1);
 store.setUsage(T.DynamicDrawUsage);
 return {
  row(i,values){
   let same=true;
   for(let j=0,o=i*wide;j<wide;j++,o++){const v=Math.fround(values[j]);if(array[o]!==v){array[o]=v;same=false}}
   if(!same)fresh[i>>bundle]=1;
  },
  // The first n rows are going to be drawn.
  send(n){
   // Nobody has fetched the last ones? Then one large parcel is as good as many.
   if(store.updateRanges.length>40){store.clearUpdateRanges();store.addUpdateRange(0,array.length)}
   for(let a=0;a<<bundle<n;a++)if(fresh[a]){
    let b=a;while(b<<bundle<n&&fresh[b])fresh[b++]=0;
    store.addUpdateRange((a<<bundle)*wide,(min(count,b<<bundle)-(a<<bundle))*wide);store.needsUpdate=true;a=b;
   }
  }};
}
// One Section, drawn `count` times in at most two draws. Set `at`, then put(i).
// `tinted` says that copies get a colour with tint(): a shader of its own, which
// the renderer should know about before the ride begins. shine() dyes only what lights
// up by itself, like the windows of a house.
const away=new T.Matrix4().makeTranslation(0,-900,0);
// Plain walls, copies and dyed copies each need a program of their own. If they
// shared one material, the renderer would look its program up again at every change
// from one kind to the next, many times in every frame.
const kinds=new WeakMap();
function kindOf(material,tinted){
 if(!kinds.has(material))kinds.set(material,[]);
 return kinds.get(material)[+tinted]??=material.clone();
}
export function flock(k,parent,section,count,name,{shadow=false,tinted=false}={}){
 const hold=new T.Group(),meshes=[],dyes=[];let places=null;
 k.faces(hold,section);if(!shadow)shadeless(hold,true);
 for(const {geometry,material,customDepthMaterial} of hold.children){
  const mesh=new T.InstancedMesh(geometry,kindOf(material,tinted),count);
  if(!shadow)mesh.customDepthMaterial=customDepthMaterial;
  mesh.name=name;mesh.userData.dynamic=true;mesh.frustumCulled=false;mesh.castShadow=shadow;
  // Nobody has been put anywhere yet, least of all at the start of the road. Until
  // done() says how many there are it is one copy, out of sight, like a crowd.
  // What is painted and what shines stand in the same places: one list for both.
  if(places)mesh.instanceMatrix=meshes[0].instanceMatrix;
  else{for(let i=0;i<count;i++)mesh.setMatrixAt(i,away);places=ledger(mesh.instanceMatrix)}
  mesh.count=1;mesh.visible=false;
  if(tinted){mesh.setColorAt(0,new T.Color(1,1,1));dyes.push(ledger(mesh.instanceColor))}
  parent.add(mesh);meshes.push(mesh);
 }
 const at=new T.Object3D(),rgb=[1,1,1];at.rotation.order='YXZ';
 return {at,meshes,
  put(i){at.updateMatrix();places.row(i,at.matrix.elements)},
  // The same for a place that somebody else has worked out.
  place(i,matrix){places.row(i,matrix.elements)},
  // A colour of its own, laid over whatever the thing is made of.
  tint(i,color){color.toArray(rgb);for(const dye of dyes)dye.row(i,rgb)},
  shine(i,color){color.toArray(rgb);dyes.at(-1).row(i,rgb)},
  done(n=count){
   for(const mesh of meshes){mesh.count=n;mesh.visible=n>0}
   places.send(n);for(const dye of dyes)dye.send(n);
  }};
}
// Strands of light between points that move. Each is an empty node, one metre of
// light long, for whoever stretches and hides it; draw() then shows all of them that
// are visible in a single draw.
export function strands(k,parent,color,count,name,drawn){
 const section=new Section();section.block(color,0,0,0,1,1,1);
 const {meshes,place,done}=flock(k,parent,section,count,drawn);
 const nodes=Array.from({length:count},()=>{const node=k.node(parent,0,0,0,name);node.visible=false;return node});
 return {nodes,meshes,draw(){
  let n=0;
  for(const node of nodes)if(node.visible){node.updateMatrix();place(n++,node.matrix)}
  for(const mesh of meshes)mesh.boundingSphere=null;
  done(n);
 }};
}

// ── Patterns ───────────────────────────────────────────────────────────────
// A small repeating picture, painted pixel by pixel so that it needs no canvas.
export function tile(w,h,paint){
 const data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=paint(x,y),i=(y*w+x)*4;data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255}
 const map=new T.DataTexture(data,w,h);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 return map;
}
// Walls covered with it: [[four corners], [u0,v0,u1,v1], [a light per corner]].
export function papered(parent,map,walls,name){
 const xyz=[],uv=[],tone=[],index=[];
 for(const [corners,[a,b,c,d],shade=[1,1,1,1]] of walls){
  const n=xyz.length/3;
  corners.forEach((p,i)=>{xyz.push(...p);tone.push(shade[i],shade[i],shade[i])});
  uv.push(a,b,c,b,c,d,a,d);index.push(n,n+1,n+2,n,n+2,n+3);
 }
 const geometry=new T.BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3));
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide}));
 mesh.name=name;parent.add(mesh);return shadeless(mesh);
}

// ── Curves ─────────────────────────────────────────────────────────────────
// A smooth line through points, sampled once. at(d) gives the place and the
// heading `d` metres along it without making anything new.
export function track(points,step=3){
 const curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new T.Vector3(...p)),false,'centripetal'),length=curve.getLength();
 const n=max(2,Math.ceil(length/step)),spots=curve.getSpacedPoints(n),place=new T.Vector3(),heading=new T.Vector3();
 return {length,spots,place,heading,
  at(d){
   const f=max(0,min(n-.0001,d/length*n)),i=floor(f);
   place.lerpVectors(spots[i],spots[i+1],f-i);
   heading.subVectors(spots[min(n,i+2)],spots[max(0,i-1)]).normalize();
   return place;
  }};
}
