import {specimens,portColors} from './doom-heist-flight.mjs';
import {Color,MeshBasicMaterial} from './three.mjs';
// From the reversing clock to the six windows on the stolen load. The
// second causeway has its own metalwork, so the player can tell where
// the gate took them before the first skyline has finished surfacing.
import {Section as Plain,TAU,sides,coats} from './city-geometry.mjs';
// Dock gear (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({iron:[0x15243a],steel:[0x425b71],brass:[0xbb7445],lacquer:[0x922f43]}));
import {ramp} from './route-doom.mjs';
import {point} from './moon-forms.mjs';

const ink=0x15243a,steel=0x425b71,brass=0xbb7445,pearl='#ffedbd',mint='#83ffda';

export function serviceDeck(ctx,w,h){
 for(const edge of [0,w]){
  ctx.save();ctx.translate(edge,0);
  if(edge)ctx.scale(-1,1);
  ctx.fillStyle='#263044';ctx.fillRect(32,0,72,h);
  ctx.fillStyle='#0d1627';ctx.fillRect(37,0,62,h);
  ctx.fillStyle='#558780';ctx.fillRect(42,0,4,h);
  ctx.fillStyle='#305b61';ctx.fillRect(92,0,4,h);
  for(let i=0;i<4;i++){
   const y=(i+.5)*h/4;
   ctx.fillStyle='#536076';ctx.fillRect(38,y-27,60,54);
   ctx.fillStyle='#182637';ctx.fillRect(39,y-22,58,44);
   ctx.fillStyle='#80dccc';ctx.fillRect(49,y-4,39,8);
   for(let j=0;j<3;j++){
    const t=y+47+j*22;
    ctx.fillStyle='#94694e';
    ctx.beginPath();ctx.moveTo(58,t);ctx.lineTo(80,t+9);
    ctx.lineTo(80,t+21);ctx.lineTo(58,t+12);ctx.fill();
   }
  }
  ctx.restore();
 }
}

// Pressure vials, ribbed shutters and illuminated pipe runs break the
// wharf's rectangular outline. Everything is in its own roof frame.
export function pressureYard(s,v,h,index){
 const ring=(x,y,z,r)=>Array.from({length:8},(_,i)=>v(x+Math.cos(i*TAU/8)*r,h+y,z+Math.sin(i*TAU/8)*r));
 const shade=index%2?brass:steel;
 for(const x of [4,20,34]){
  s.face(steel,v(x,h,34.15),v(x+1,h,34.15),v(x+1,h-23,34.15),v(x,h-23,34.15));
 }
 // The exit wharf carries the same six empty ports as the load.
 // The rewinding dial picks up their colours in the next bay.
 if(index===0){
  for(const [i,color] of portColors.entries()){
   const x=26-9*(i%3),y=h-8-9*Math.floor(i/3);
   const port=(r,z)=>[v(x-r,y,z),v(x,y+r,z),v(x+r,y,z),v(x,y-r,z)];
   s.hull(color,port(4.2,34.24),port(3.2,34.33),false);
   s.face('#0b1726',...port(3.2,34.33));
  }
 }else for(let j=0;j<5;j++){
  const y=h-8-2.5*j;
  s.face(steel,v(5,y,34.1),v(18,y,34.1),v(18,y-.65,34.1),v(5,y-.65,34.1));
 }
 for(const z of [-19,0,19]){
  s.face(shade,v(-.21,h-.1,z-2),v(-.21,h-.1,z+2),v(-.21,h-21,z+1),v(-.21,h-21,z-1));
 }
 if(index===2)return;
 if(index%2===0){
  // Folded ventilator ridges, glass on the leading side only.
  for(let z=-24;z<32;z+=18){
   s.face(steel,v(2,h,z-9),v(33,h,z-9),v(33,h+6,z),v(2,h+6,z));
   s.face(shade,v(2,h+6,z),v(33,h+6,z),v(33,h,z+8),v(2,h,z+8));
   s.face('#6599ab',v(2,h,z-9),v(2,h+6,z),v(2,h,z+8));
  }
  return;
 }
 for(const [z,rise] of [[15,13],[-7,18]]){
  const band=(r,y)=>ring(15,y,z,r);
  const foot=band(8,0),collar=band(6,3),neck=band(6,rise),rim=band(7,rise+2),lid=band(5,rise+5);
  s.hull(ink,foot,collar,false);s.hull(0x922f43,collar,neck,false);
  s.hull(steel,neck,rim,false);s.hull(ink,rim,lid,false);
  const a=band(6.06,4),b=band(6.06,rise-1);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   s.face(shade,lid[i],lid[j],v(15,h+rise+5,z));
   if(i<2||i>5)continue;
   s.face(['#ff7943','#ffb451','#fe5650','#ab2445'],a[i],a[j],b[j],b[i]);
  }
 }
 s.beam(brass,v(15,h+19,15),v(15,h+19,-7),2.8);
}

// The dial is bolted to the left wharf. It winds backwards to the
// instant the spreader lets go, then holds. No ambient clock or timers.
export function transferClock(k,course){
 const frame=course.point(1.061),clock=k.site(1.061,0,0,true);
 clock.name='Borrowed time · dock escapement';clock.userData.dynamic=true;
 clock.position.copy(point(frame,-46,42,8));clock.rotateY(.52);
 const rim=new Section(),hand=new Section();
 const dial=(i,r,z)=>[Math.sin(i*TAU/24)*r,Math.cos(i*TAU/24)*r,z];
 for(const d of sides)rim.beam(steel,[d*12,-18,0],[d*8,-8,0],4);
 for(let i=0;i<24;i++){
  const strip=(c,a,b,z)=>rim.face(c,dial(i,a,z),dial(i+1,a,z),dial(i+1,b,z),dial(i,b,z));
  rim.face(ink,dial(i,16,-2),dial(i+1,16,-2),dial(i+1,16,0),dial(i,16,0));
  strip(i%4?steel:brass,14,16,0);
  strip('#b68d56',13.6,14,0);
  rim.face(ink,dial(i,13.6,0),dial(i+1,13.6,0),[0,0,0]);
  if(i%4){
   rim.face(pearl,dial(i-.1,12.4,.1),dial(i+.1,12.4,.1),dial(i+.1,11,.1),dial(i-.1,11,.1));
  }else{
   rim.face(specimens[i/4],dial(i,13,.1),dial(i+.52,11,.1),dial(i,8.8,.1),dial(i-.52,11,.1));
  }
 }
 k.faces(clock,rim);
 hand.face(mint,[0,10,.21],[.9,0,.21],[0,-2,.21],[-.9,0,.21]);
 hand.face(pearl,[0,0,.27],[-1.2,1,.27],[-6,-4,.27],[.4,-1,.27]);
 const needle=k.actor(clock,'Rewinding transfer hand',0,0,0,hand);
 return p=>{
  clock.visible=p>=1&&p<1.107;
  needle.rotation.z=TAU*(ramp(p,1.011,1.092)-1);
 };
}

// The two arms on each span articulate around the actual knee sockets.
// Both warning lights travel with the truss, then go green as the sled
// gets its clearance. The lowered gate is still above the driving line.
export function drawbridge(k,course,at,open,clear){
 const frame=course.point(at),pivot=k.site(at,0,0,true);
 pivot.name='Sled clearance · '+at;pivot.userData.dynamic=true;
 // Both lamps of a bridge say the same, so they burn the same paint.
 const signal=new MeshBasicMaterial({color:'#ff6338'});signal.userData.changes=true;
 const joints=sides.map(d=>{
  const s=new Section(),x=-d*22;
  const y=19,sign=-d;
  const anchor=point(frame,d*24,y,4.5);
  const p=(u,h,z)=>[u*sign,h,z];
  s.hull(steel,[p(0,-2,-1.8),p(0,-2,1.8),p(0,2,1.8),p(0,2,-1.8)],
   [p(22,-.95,-1),p(22,-.95,1),p(22,.95,1),p(22,.95,-1)]);
  const stripe=(u,h)=>p(u,h,1.835-.8*u/22);
  for(let i=0;i<5;i++){
   const a=i*4+1;
   s.face(i%2?ink:brass,stripe(a,-.8),stripe(a+2,-.8),stripe(a+3,.8),stripe(a+1,.8));
  }
  const hinge=k.actor(pivot,'Retracting arm',...pivot.worldToLocal(anchor).toArray(),s);
  k.block(hinge,signal,x*.945,0,1.13,1.7,1.64,.29);
  return {hinge,sign};
 });
 const stop=new Color('#ff6338'),go=stop.clone().set(mint);
 return p=>{
  pivot.visible=p>=1&&p<at+.04;
  const u=ramp(p,open,clear);
  for(const {hinge,sign} of joints)hinge.rotation.z=sign*1.43*u;
  signal.color.copy(stop).lerp(go,ramp(u,.45,.87));
 };
}
