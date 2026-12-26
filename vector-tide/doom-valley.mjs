import {Section,TAU,sides,coats} from './city-geometry.mjs';
import {point,v} from './moon-forms.mjs';
import {ramp} from './route-doom.mjs';
import {wakandaInvasion} from './doom-wakanda-invasion.mjs';
import {bind} from './vigil-bind.mjs';
import {standField} from './vigil-field.mjs';
import {gate} from './vigil-gate.mjs';
import {towers} from './vigil-landing.mjs';

const ink=0x1e273b,deep=0x114154,teal=0x26817e,copper=0xc27654,bronze=0x93513b,
 gilt=0xffbf71,cream='#ffda90',violet='#bd96ff',mint='#86ffe0',jade=0x276355;
const colors=[0x243146,0x30505c,0x496067,0x3c5655];
const crowns={bronze:[copper,bronze],gold:[gilt],lacquer:[teal,deep]},crown=coats(crowns);

// Match Section.beam's rectangular cross section. A strut socketed at
// both ends needs only the four long faces. Keep any exposed end solid.
function strut(s,color,a,b,width,depth=width,exposed){
 const axis=b.clone().sub(a).normalize();
 const u=(Math.abs(axis.z)>.99?v(0,1):v(0,0,1)).cross(axis).normalize().multiplyScalar(width/2);
 const w=u.clone().cross(axis).normalize().multiplyScalar(depth/2);
 const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
  p.clone().addScaledVector(u,i).addScaledVector(w,j).toArray());
 const start=ring(a),end=ring(b);
 s.hull(color,start,end,false);
 if(exposed==='start')s.face(color,...start);
 if(exposed==='end')s.face(color,...end.reverse());
}

// The stacked drums share a vertical axis. Seal only the side of each
// joint that projects beyond its neighbour, including the thin ledges.
function collar(s,color,y,r,top,h,n,exposed){
 const point=(i,r,y)=>[r*Math.cos(i*TAU/n),y,r*Math.sin(i*TAU/n)];
 let a=point(0,r,y),b=point(0,top,y+h);
 for(let i=1;i<=n;i++){
  const c=point(i,r,y),d=point(i,top,y+h);
  if(top)s.face(color,a,b,d,c);
  else s.face(color,a,b,c);
  if(exposed==='top')s.face(color,[0,y+h,0],d,b);
  if(exposed==='bottom')s.face(color,[0,y,0],a,c);
  a=c;b=d;
 }
}

// Stepped basalt escarpments. Each split upper edge is also the next
// face's lower edge. The highlands sit behind the close cultivated shelves.
// Along the high fields the close strip makes room for farmland, and the far
// one steps back behind its crest.
function highlands(k,{course,random,group},fields){
 for(const side of sides)for(const far of [true,false]){
  const n=far?42:76,step=.32/n;
  let last;
  for(let i=0;i<=n;i++){
   const at=.438+step*i,f=course.point(at);
   const valley=at>.577&&at<.716,open=fields.holds(at)&&fields.holds(at-step);
   const x=far?205+random()*92+(fields.holds(at)?fields.back(at):0):56+random()*28;
   const h=far?44+random()*114:(valley?-8:0)+random()*18;
   const p=(dx,y,z=0)=>point(f,side*dx,y,z).toArray();
   const section=[p(x*.64,-f.p.y-30),p(x*.81,h*.44-12,4),p(x,h,-3),p(x+45,h+3,7),p(x+100,-f.p.y-30)];
   if(last&&(far||!open)){
    const patch=new Section();
    for(let j=0;j<4;j++){
     const cap=j===2;
     patch.face(cap?jade:colors[j],last[j],section[j],last[j+1]);
     patch.face(cap?0x407563:colors[(j+1)%4],section[j],section[j+1],last[j+1]);
    }
    k.faces(group,patch);
   }
   last=section;
  }
 }
}

// A grove has one crown made from planes, a sunlit crown edge and
// actual forked limbs connecting each clump to the shared trunk.
function grove(k,context,fields){
 const {random}=context;
 for(let i=0;i<101;i++){
  const t=.45+i*.00297,side=i%2?1:-1;
  if(t>.587&&t<.62&&side===-1||t>.49&&t<.535||t>.692)continue;
  const x=side*(38+random()*45),r=3+random()*7,h=r*(1.22+random());
  // On the fields a tree stands on the slope, and never where somebody walks.
  const own=fields.holds(t);
  if(own&&(fields.framed(t,x)||fields.busy(t,x,r+4))){for(let j=0;j<3;j++)random();continue}
  const at=k.site(t,x,own?fields.high(t,x)+2.4:0),s=new Section();
  at.name='Grove '+t;const dark=t>.65||i%3===0;
  // In the flooded fields the rock it grows from is a small green island. On the slopes
  // above them it grows from the ground, where a level rock would show on the lower side.
  const slope=own&&t>=.5565,root=slope?1.6:0;
  if(!slope)s.drum(own?0x5d7d44:colors[1],0,-at.position.y-12,0,r*.90,r*1.3,at.position.y+9,6);
  collar(s,0x5f4340,-3.2-root,r*.24,r*.085,h*.86+3.3+root,6,'top');
  for(let j=-1;j<=1;j++){
   const x=j*r*.7,y=h-(j?2:0),z=j*j*r*.46,w=r*(.64+random()*.34);
   strut(s,0x77504b,v(0,h*.56),v(x,y,z),r*.11);
   const rim=n=>[x+w*Math.cos(n*TAU/6),y+.35*(n%2),z+.85*w*Math.sin(n*TAU/6)];
   for(let n=0;n<6;n++){
    s.face(dark?0x1f4849:0x2f554a,[x,y-w*.36,z],rim(n),rim(n+1));
    s.face(dark?(n%2?0x397069:0x326062):n%3?0x62a769:0x9eaf57,[x+.3,y+w*.54,z],rim(n+1),rim(n));
   }
  }
  k.faces(at,s);
 }
}

function citadel(k,t,x,h,r){
 const g=k.site(t,x,-6),s=new Section(crown);
 g.name='Copper crown';
 const base=g.position.y+12;
 s.drum(ink,0,-base,0,r*1.34,r,base+h*.32,10);
 collar(s,deep,h*.31,r,r*.72,h*.63,10,'top');
 const ring=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 for(let j=0;j<10;j++){
  const a=j*TAU/10,u=ring(a,r*.82,h*.87);
  // Each rib, sill, and inset pane shares a meridian on the shell.
  strut(s,j%2?bronze:copper,v(...ring(a,r*1.05,0)),v(...u),r*.11,r*.16,'end');
  const p=(y,a)=>ring(a,r*(1.16-y*.43),h*y);
  // Copper skirt with two nested lozenges, continuous around the base.
  const b=a+TAU/10;
  const rim=(a,y)=>ring(a,r*(1.1-y*.2),h*y);
  const x=ring((a+b)/2,r*1.09,h*.19);
  s.face(j%2?bronze:copper,rim(a,.32),rim(b,.32),x);
  s.face(j%2?copper:bronze,rim(a,.32),x,rim(a,.09));
  s.face(deep,rim(a,.09),rim(b,.09),x);
  s.face(gilt,rim(b,.32),rim(b,.09),x);
  s.face(cream,rim(a,.325),rim(b,.325),ring((a+b)/2,r*1.067,h*.293));
  for(let b=0;b<4;b++){
   const y=.34+b*.12;
   s.face(b===3&&j%2?cream:mint,p(y,a+.07),p(y+.063,a+.07),p(y+.063,a+.26),p(y,a+.26));
  }
 }
 collar(s,copper,h*.73,r*.91,r*1.27,h*.09,10,'bottom');
 s.drum(gilt,0,h*.82,0,r*1.28,r*1.27,h*.022,10);
 collar(s,ink,h*.842,r*1.26,r*.85,h*.055,10);
 collar(s,cream,h*.895,r*.86,r*.86,h*.016,10,'bottom');
 collar(s,teal,h*.91,r*.88,r*.55,h*.055,10,'bottom');
 s.drum(gilt,0,h*.965,0,r*.57,0,h*.09,10);
 collar(s,cream,h,r*.065,0,r*.96,6);
 k.faces(g,s);
}

function falls(k){
 const g=k.site(.514,-68,-3),s=new Section();
 g.name='River terraces';
 const pillar=g.position.y+9;
 s.block(ink,0,(32-pillar)/2,0,64,pillar+32,58);
 for(let i=0;i<3;i++){
  const y=30-i*15,z=30+8*i;
  s.block(deep,0,(y-pillar)/2,z-5,64-i*3,pillar+y,12);
  s.block(teal,0,y,z-5,65-i*3,2,13);
  s.block(gilt,0,y-.9,z+1.4,65.14-i*3,.68,1);
  for(let j=-2;j<=2;j++){
   const x=j*10.6,c=j%2?'#36afbb':'#49c9c1',bottom=i===2?-pillar:y-14;
   const a=[x-4.8,y+1.2,z-.7],b=[x+4.8,y+1.2,z-.7];
   const edge=(u,v,w)=>[x+u,v,z+w];
   s.face(c,a,b,edge(4.8,y-.25,3),edge(-4.8,y-.25,3));
   s.face(c,edge(-4.8,y-.25,3),edge(4.8,y-.25,3),edge(5,bottom,6),edge(-5,bottom,6));
   // Facets follow the actual fall line. Each sheet breaks into
   // alternating ribbons of spray where it meets the lower pool.
   for(let n=0;n<6;n++){
    const d=-4.8+1.6*n;
    // A streak hangs a hand's breadth before its sheet all the way down. With its
    // upper edge in the sheet, the two flickered through each other on the way in.
    const hi=edge(d,y-.25,3.06),lo=edge(d,bottom,6);
    const u=.28+.63*((n*7+15+j*2)%9)/8;
    const tip=edge(d+.6,y-.25+(bottom-y+.25)*u,3.06+3*u);
    s.face(n%2?'#28799b':'#77ebda',hi,edge(d+1.59,y-.25,3.06),tip);
    s.face(n%2?'#adf6ef':'#69e5e9',lo,edge(d+1.65,bottom,6),
     edge(d+.86,bottom+(n%3+1)*.73,6.13));
   }
   s.beam('#befff8',a,b,.36);
  }
 }
 k.faces(g,s);
 const streaks=new Section();
 for(let j=0;j<24;j++){
  const x=(j%5-2)*10.6+Math.sin(j*77)*3.6,y=j%11;
  streaks.beam(j%3?mint:'#a9dbff',[x,-y,.22*y],[x,-y-1.75,.22*y+.39],.31,.11);
 }
 const spray=k.node(g,0,0,0,'Whitewater'),drops=[0,1,2].map(i=>k.actor(spray,'Whitewater',0,29-15*i,33.6+i*8,streaks));
 spray.userData.dynamic=true;bind(k,spray);
 return t=>drops.forEach((mesh,i)=>{
  const dy=(t*11+i)%2.2;
  mesh.position.y=29-15*i-dy;mesh.position.z=33.6+8*i+dy*.21;
 });
}

// The shield is woven between two banks of copper tuning forks. Both the
// ribs and the luminous tessellation are sampled in the banked road frame.
function gallery(k,{course,group}){
 const lanes=6,n=16,stations=[],skin=new Section(),traces=new Section();
 for(let i=0;i<=lanes;i++){
  const at=.527+.006*i,f=course.point(at),g=k.site(at,0,0,true);
  g.name='Shield station';
  const arc=[];
  for(let j=0;j<=n;j++){
   const a=j*Math.PI/n;
   arc.push(v(23*Math.cos(a),17+14*Math.sin(a)));
  }
  k.rail(g,copper,arc,.87,v(0,0,1),6).name='Shield rib';
  k.rail(g,i%2?cream:mint,arc.map(p=>v(p.x,p.y-.34,.68)),.22);
  for(const q of [arc[0],arc[n]]){
   const foot=point(f,q.x,-2);
   k.drum(group,deep,foot.x,-14,foot.z,4,foot.y+14.7,4,7,.7,true);
   k.drum(g,teal,q.x,-3,0,2.8,20,2.8,8,.46).name='Shield post';
   k.drum(g,copper,q.x,13,0,1.9,1.9,1.9,8,1.24);
   k.drum(g,cream,q.x,14.88,0,2.36,.55);
   k.gem(g,gilt,q.x,17,0,2,3.6);
   k.rod(g,mint,v(q.x*.92,1),v(q.x*.95,14),.17);
   const edge=Math.sign(q.x)*(f.width/2+.18);
   k.rod(g,copper,v(edge,-2.12),v(q.x,-2.12),1.2);
   k.rod(g,gilt,v(edge+Math.sign(q.x)*2.5,-2.14),v(q.x,6.25),.69);
   // Doubled chevrons echo the flared capital and take the socket load.
   for(const y of [4,8])for(const sign of sides){
    k.rod(g,gilt,v(q.x*.93,y-2),v(q.x*.93,y+.6,sign*2.05),.24);
    k.rod(g,bronze,v(q.x*.93,y+.6,sign*2.05),v(q.x*.93,y+2),.21);
   }
  }
  // A small suspended shield, with its chain ending on the crown
  // of the middle rib. The same split diamond appears on the lights.
  const crest=arc[n/2],pendant=new Section(crown);
  const y=crest.y-4.8;
  pendant.beam(gilt,[0,crest.y,0],[0,y+2,0],.39);
  const a=[0,y+3,0],b=[2.24,y+.55,0],c=[0,y-4.32,0],d=[-2.24,y+.55,0];
  for(const [u,w,color] of [[a,b,teal],[b,c,deep],[c,d,bronze],[d,a,copper]]){
   pendant.face(color,u,w,[0,y,.92]);
   pendant.face(color,w,u,[0,y,-.92]);
   pendant.beam(cream,u,w,.18);
  }
  k.faces(g,pendant);
  k.gem(g,i%2?mint:violet,0,y,.92,.68,1.86,.31);
  const row=arc.map(q=>point(f,q.x,q.y));
  if(i){
   const last=stations[i-1];
   for(let j=0;j<n;j++){
    const a=last[j],b=last[j+1],c=row[j+1],d=row[j];
    const mid=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
    const tones=(j+i)%4<2?['#7049b6','#ba79da','#6954a3','#965ccd']:
     ['#238898','#67cbce','#289cb6','#4ebfc9'];
    const corners=[a,b,c,d];
    for(let r=0;r<4;r++){
     const u=corners[r],w=corners[(r+1)%4];
     skin.face(tones[r],u.toArray(),w.toArray(),mid.toArray());
    }
    // Station ends land inside the copper ribs. Keep the caps where
    // the two diagonals change direction at the luminous centre.
    strut(traces,j%4?gilt:cream,a,d,j%4?.36:.72);
    strut(traces,j%2?cream:mint,a,mid,.18,.18,'end');
    strut(traces,j%2?cream:mint,mid,c,.18,.18,'start');
   }
   strut(traces,cream,last[n],row[n],.48);
  }
  stations.push(row);
 }
 const field=k.actor(group,'Woven shield',0,0,0,skin);
 const web=k.actor(group,'Shield meridians',0,0,0,traces);
 const mat=field.children[0].material=field.children[0].material.clone();
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;
 return (t,p)=>{
  mat.opacity=(.43+.41*ramp(p,.501,.543)+.05*Math.sin(t*2.3))*(1-ramp(p,.62,.628));
  field.visible=web.visible=p>.35&&p<.628;
 };
}

function skimmers(k){
 const glider=new Section();
 for(const side of sides){
  const silhouette=[[0,1,8],[side*13,0,-4],[side*4,-.14,-2],[0,-.4,-4]];
  glider.hull(copper,silhouette,silhouette.map(([x,y,z])=>[x,y+.75,z]));
  glider.beam(cream,[0,1.32,8],[side*13,.64,-4],.24);
  glider.beam(ink,[side*3,0,1],[side*3,0,-5],1.6);
  glider.beam(mint,[side*3,0,-4],[side*3,0,-8],.62);
 }
 glider.drum(teal,0,.3,1,2.5,.44,2.2,6);
 const g=k.site(.489,0,41),flight=k.node(g,0,0,0,'River patrol');
 flight.userData.dynamic=true;
 for(const d of [-1,0,1]){
  const ship=k.node(flight,d*22,-Math.abs(d)*4,-Math.abs(d)*18);
  k.faces(ship,glider);
 }
 bind(k,flight);
 return (t,p)=>{
  flight.visible=p>.401&&p<.593;
  const u=ramp(p,.45,.504);
  flight.position.set(-99+u*200,11*Math.sin(u*Math.PI),-84+u*167);
  flight.rotation.set(.08,.84,-.42+.7*u);
 };
}

function ridge(k,t){
 const ledge=k.site(t,-31,7),s=new Section();
 ledge.name='Titan’s ridge';
 s.drum(ink,0,-ledge.position.y-8,0,13,9.8,ledge.position.y+8,9);
 s.drum(colors[1],0,-6,0,10,11,5.9,9);
 s.drum(0x765368,0,-.4,0,11,10,1.72,9);
 for(let i=0;i<9;i++){
  const a=TAU*i/9,p=r=>[Math.cos(a)*r,Math.sin(a)*r];
  const [x,z]=p(9.6),[u,w]=p(11);
  s.beam(i%2?bronze:copper,[x,-7,z],[u,-.3,w],1.3);
 }
 k.faces(ledge,s);
 return k.node(ledge,0,1.32,0);
}

export function valley(k,context,m){
 // The forks of the shield and the crowns are worked copper and bronze with gilt
 // tips on painted posts (see coats() in city-geometry.mjs).
 k.coat(crowns);
 const fields=standField(k,context);
 highlands(k,context,fields);grove(k,context,fields);
 for(const [at,x,h,r] of towers)citadel(k,at,x,h,r);
 const update=[falls(k),gallery(k,context),skimmers(k),wakandaInvasion(k),fields.update,gate(k,context,fields.ground.rock).update];
 return {anchor:ridge(k,m.thanos+.006),glim:fields.glim,update:(time,p)=>{for(const fn of update)fn(time,p)}};
}
