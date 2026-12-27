import {Section as Plain,sides,TAU,coats} from './city-geometry.mjs';
// Painted carriages, the armour of the beasts and a red cape (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({
 iron:[0x22283f],steel:[0x5a6984,0x7b8097],bronze:[0xb17256,0xb58a69],brass:[0xd7a66d],
 lacquer:[0xc9ccb9,0xc1c8ca,0xf29532],cloth:[0xc42e37,0x8d1737]}));
import {v,point} from './moon-forms.mjs';
import {hero} from './doom-characters.mjs';
import {forms} from './moon-forms.mjs';
import {batch} from './world.mjs';
import {breach} from './breach.mjs';
import {jets} from './jets.mjs';
import {sway} from './meadow.mjs';
import {spot} from './spots.mjs';
import {flex} from './place-flex.mjs';
import {bind} from './place-bind.mjs';
import {Float32BufferAttribute} from './three.mjs';
import {squadLight} from './doom-power.mjs';

const onyx=0x182035,slate=0x37475e,glass=0x214560,teal=0x2f727d;
const copper=0xb17256,stone=0x958c8f,brass=0xd7a66d,steel=0x718699;
const lit='#ffe2a4',honey='#ffb05d',blue='#6fe2ff',porcelain='#dff9ff';
const dim='#577ba3',night='#334766',lastGold='#ecc18e',lastBlue='#7fbed7';
// After the return, show a block-wide break in occupancy rather than a
// uniformly dim city. The architecture and footprint remain recognizable.
const blackout=(quiet,x)=>quiet&&x<0;
function rise(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}

// Adjoining masonry keeps its street faces and exposed ledges. Skip only
// the named face buried in its neighbour, or both end caps of a through piece.
function clad(s,hidden,color,x,y,z,w,h,d){
 const a=x-w/2,b=x+w/2,k=z-d/2,f=z+d/2;
 const ring=t=>[[a,t,k],[b,t,k],[b,t,f],[a,t,f]];
 const bottom=ring(y-h/2),top=ring(y+h/2);
 for(let i=0;i<4;i++){
  if((i===0&&hidden==='back')||(i===2&&hidden==='front'))continue;
  const j=(i+1)%4;
  s.face(color,bottom[i],top[i],top[j],bottom[j]);
 }
 if(hidden!=='top'&&hidden!=='caps')s.face(color,...top.reverse());
 if(hidden!=='bottom'&&hidden!=='caps')s.face(color,...bottom);
}
function band(s,hidden,color,x,y,z,r,top,h,n=8){
 const ring=(radius,t)=>Array.from({length:n+1},(_,i)=>[x+radius*Math.cos(i*TAU/n),t,z+radius*Math.sin(i*TAU/n)]);
 const a=ring(r,y),b=ring(top,y+h);
 for(let i=0;i<n;i++){
  const j=i+1;
  s.face(color,a[i],b[i],b[j],a[j]);
  if(hidden==='bottom')s.face(color,[x,y+h,z],b[j],b[i]);
  if(hidden==='top')s.face(color,[x,y,z],a[i],a[j]);
 }
}

// The cape behind the hammer is five stiff strips, in one piece with the figure. Take
// them out and hang cloth from the same shoulders, so that the wind can have it.
function drape(figure,wind){
 const body=figure.children.find(o=>o.isMesh&&o.material.isMeshLambertMaterial),{geometry}=body;
 const at=geometry.attributes.position,old=geometry.index.array,kept=[];
 for(let i=0;i<old.length;i+=3){
  const three=[old[i],old[i+1],old[i+2]];
  if(three.every(j=>at.getZ(j)>-3.4))kept.push(...three);
 }
 geometry.setIndex(kept);
 const s=new Section(),columns=10,rows=6;
 // Wider and further out towards the hem, with folds that begin at the shoulders.
 const cut=(i,j)=>{
  const u=i/columns*2-1,v=j/rows;
  return [u*(3.68+1.5*v),11.35-10.65*v,-.6-3.1*v+.34*Math.sin(i*1.9)*v];
 };
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++)
  s.face((i>>1)%2?0xc42e37:0x8d1737,cut(i,j),cut(i,j+1),cut(i+1,j+1),cut(i+1,j));
 s.lit.mesh(figure,body.material);
 const cloth=figure.children.at(-1),n=cloth.geometry.attributes.position.count;cloth.name='Cape';
 // It hangs from the shoulders of a body that bends, so it goes wherever they go.
 cloth.geometry.setAttribute('joint',new Float32BufferAttribute(Array.from({length:n*4},(_,i)=>i%4===0||i%4===3?1:0),4));
 cloth.geometry.setAttribute('limbs',new Float32BufferAttribute(new Float32Array(n*3),3));
 return sway(cloth,{from:[0,11.2,-.6],to:[0,.7,-3.7],wind,ripple:.4,beat:2.1});
}

// What the first five do while the sixth comes down: they look up, brace when the jets come
// over them, and square up to whatever is next. In the measures of place-flex.mjs, with how
// far each of them has to turn round and how deep they breathe.
const drill=[
 {turn:.7,up:[-.42,.16,0],hip:[0,-.8,.35],lean:[.17,0,0],head:[-.17,0,0],arm:[0,1.4,1.1],deep:.045,held:(x,y)=>Math.abs(x)>3.9&&y<7.4},
 {turn:-.84,up:[-.44,-.2,0],hip:[-.15,-.45,.15],lean:[.04,-.2,.05],head:[0,.17,0],arm:[.2,1.7,-.3],deep:.02,held:(x,y,z)=>x>3.4&&z>1.7&&y>7},
 {turn:0,up:[-.36,.34,0],hip:[0,-1.1,.15],lean:[.2,.16,0],head:[-.14,-.14,0],arm:[0,0,0],deep:.016},
 {turn:0,up:[-.34,-.34,0],hip:[.1,-.65,-.1],lean:[.03,.14,-.05],head:[0,-.1,.04],arm:[0,0,0],deep:.016},
 {turn:.64,up:[-.46,-.12,0],hip:[.1,-.9,.3],lean:[.11,-.15,0],head:[-.06,.12,0],arm:[.35,1.3,.5],deep:.02,held:(x,y,z)=>x<-.4&&z>1.75&&y>3.9}
].map(one=>({...one,now:{lean:[0,0,0],head:[0,0,0],hip:[0,0,0],arm:[0,0,0],feet:[[0,0,0],[0,0,0]]}}));
// Everybody at story distance `p`. Whoever turns round takes a step with each foot, and a foot
// that stands stays where it is.
function ranks(bodies,t,p){
 for(const [i,{turn,up,hip,lean,head,arm,deep,now}] of drill.entries()){
  const late=.0005*(i*3%5),q=p-late,look=1-rise((q-.0085)/.006),brace=rise((q-.0105)/.003)*(1-rise((q-.0155)/.004)),ready=rise((q-.0195)/.0045);
  const breath=Math.sin(t*1.5+i*1.9),left=turn*(1-rise((p-.009)/.012));
  for(let k=0;k<3;k++){
   now.head[k]=up[k]*look+head[k]*ready;now.lean[k]=lean[k]*ready;now.hip[k]=hip[k]*ready;now.arm[k]=arm[k]*ready;
  }
  now.head[0]+=.2*brace-.5*deep*breath;now.lean[0]+=.13*brace+deep*breath-.05*look;now.hip[1]-=.5*brace+deep*(1+breath);
  for(const side of [0,1]){
   const w=rise((p-.0102-.0042*side)/.0044),off=turn*(1-w)-left,x=side?2.03:-2.03,foot=now.feet[side];
   foot[0]=x*Math.cos(off)-x+.3*Math.sin(off);foot[2]=.3*Math.cos(off)-.3-x*Math.sin(off);foot[1]=turn?.85*Math.sin(Math.PI*w):0;
  }
  bodies[i].set(now);
 }
}

// Six figures take the steps in two ranks, with one last arrival by air.
// The same steps, perfectly empty, greet the driver on the way home.
function steps(k,at,quiet){
 const plaza=k.site(at,39);
 plaza.rotation.y-=.60;
 plaza.name=quiet?'Empty steps':'Assembly steps';
 const s=new Section(),edge=quiet?lastGold:lit,ext=plaza.position.y+12;
 band(s,'top',onyx,0,-ext,0,17.2,17.2,ext,12);
 for(let j=0;j<12;j++){
  const a=TAU*j/12;
  s.block(slate,17.2*Math.cos(a),-ext/2,17.2*Math.sin(a),2.7,ext+1,2.7);
 }
 band(s,'top',copper,0,-2,0,17.2,19.1,2.3,16);
 band(s,'caps',edge,0,.3,0,19.1,19.1,.38,16);
 band(s,'caps',slate,0,.68,0,19.1,18,1.92,16);
 band(s,'bottom',steel,0,2.6,0,18,18,.4,16);
 // A curved back row, joined to the landing at z=0.
 for(let j=0;j<10;j++){
  const lip=(v,h,r=17)=>[Math.cos(Math.PI*v/10)*r,h,-Math.sin(Math.PI*v/10)*r];
  s.face(slate,lip(j,3),lip(j,5.5),lip(j+1,5.5),lip(j+1,3));
  s.face(steel,[0,5.5,0],lip(j,5.5),lip(j+1,5.5));
 }
 s.block(slate,0,4.21,0,34,2.5,.24);
 s.block(edge,0,4.92,.16,32,.19,.17);
 for(const side of sides){
  for(let j=0;j<3;j++){
   const x=side*(17-j*1.6),h=10+j*2;
   s.block(onyx,x,h*.5,-9,1.56,h,2);
   s.block(quiet?slate:brass,x,h-.4,-9,1.6,.76,2.1);
   clad(s,'back',quiet?j===1?lastGold:night:honey,x,h-3.45,-7.94,.4,5,.15);
  }
 }
 // The lower apron picks up the brass ribs and chevrons of the el.
 for(let i=0;i<8;i++){
  const p=(a,r,h)=>[r*Math.cos(a*Math.PI/8),h,r*Math.sin(a*Math.PI/8)];
  s.face(onyx,p(i,18.88,.8),p(i+1,18.88,.8),p(i+1,18.88,-7),p(i,18.88,-7));
  const a=p(i,19,-6.8),b=p(i,19,.63);
  s.beam(quiet?slate:brass,a,b,.52,.59);
  s.beam(edge,p(i+.18,19,-1.08),p(i+.5,18.48,-3.39),.21);
  s.beam(edge,p(i+.82,19,-1.08),p(i+.5,18.48,-3.39),.21);
 }
 s.drum(copper,0,-7.44,0,18.2,19.12,.58,16);
 // A row of inset aisle lights identifies the same stairs in the dark.
 for(let i=-4;i<=4;i++){
  const x=i*3.5;
  const slit=(c,w,h,z)=>s.face(c,[x-w,3.84-h,z],[x+w,3.84-h,z],[x+w,3.84+h,z],[x-w,3.84+h,z]);
  slit(onyx,1.26,.17,.16);
  slit(quiet?i%2?lastGold:night:lit,1.05,.08,.20);
 }
 if(!quiet){
  // Contact shadows stay on the horizontal tiers when the crew turns.
  for(const [x,y,z,r] of [[-11,5.5,-4.5,4.27],[11,5.5,-4.5,3.14],[-8.25,3,5,2.6],[8.25,3,5,2.6],[0,3,10,3.13]]){
   const ring=a=>[x+r*Math.cos(a*TAU/10),y+.045,z+1.33*Math.sin(a*TAU/10)];
   for(let i=0;i<10;i++)s.face(0x3d4761,ring(i),ring(i+1),[x,y+.045,z]);
  }
 }
 k.faces(plaza,s);
 if(quiet)return;
 const cast=[['giant',-11,5.5,-4.5,1,.44],['hammer',11,5.5,-4.5,.86,-.4],
  ['spy',-8.25,3,5,.68,.18],['archer',8.25,3,5,.7,-.24],['captain',0,3,10,.81,.04],
  ['hover',-2,17.5,-6,.76,0]];
 // The finish looks down the same street. Only its architecture persists
 // across the time jump, even when a long lens can see all the way back.
 const team=k.node(plaza,0,0,0,'The six');
 const figures=cast.map(([kind,x,y,z,scale,yaw])=>{
  const pivot=k.node(team,x,y,z);
  hero(k,pivot,kind,scale);
  pivot.rotation.y=yaw;
  return pivot;
 });
 const last=figures.at(-1),up=v(0,1,0);
 const bodies=drill.map(({held},i)=>flex(figures[i].children[0],{held,wide:2.03,bend:.68}));
 const cape=drape(figures[1].children[0],v(1,.35,-1.5).applyAxisAngle(up,plaza.rotation.y-.4).toArray());
 const flame=jets(sides.map(d=>({from:[d*1.34,.1,0],to:[d*1.34,-7.4,0],radius:.6})),{name:'Repulsors'});
 last.add(flame.mesh);
 const waiting=squadLight(team,{armour:last.children[0],hammer:figures[1].children[0],captain:figures[4].children[0]});
 return (t,p)=>{
  // The rider has passed them long before the river.
  team.visible=p<.04;
  if(!team.visible)return;
  const lift=1-rise((p-.002)/.0165);
  last.position.set(-2+9*lift,17.5+23*lift+.42*Math.sin(t*2.5),-6-10*lift);
  last.rotation.set(-lift*.37,-.13-.4*lift,-lift*.33);
  flame.set(t,.6+.4*lift);
  const turn=1-rise((p-.009)/.012);
  figures[0].rotation.y=.44+turn*.7;
  figures[1].rotation.y=-.40-turn*.84;
  figures[4].rotation.y=.04+turn*.64;
  // The jets overhead blow the cape about while they brake.
  cape.set(t,.8+1.1*rise((p-.007)/.007)*(1-rise((p-.019)/.009)));
  ranks(bodies,t,p);
  // Once everybody stands where they stand this frame.
  waiting(t,p);
 };
}

// Light only the occupied rooms. Each pane is one quad on the street face,
// recessed between the projecting piers. Both visits share the masonry,
// setbacks, beacon positions and window seed.
function tower(k,g,quiet,id,w,d,h,tone,detail,x=g.position.x){
 const s=new Section(),base=-g.getWorldPosition(v()).y-7;
 const shuttered=blackout(quiet,x);
 const fascia=quiet?slate:stone;
 const edge=shuttered?night:quiet?id%2?lastBlue:lastGold:id%2?blue:lit;
 clad(s,'top',tone,0,(base+h)/2,0,w,h-base,d);
 s.block(fascia,0,h,0,w+.9,1.5,d+.9);
 clad(s,'bottom',slate,0,h+2,0,w*.72,3,d*.7);
 for(const [side,n] of [[1,w],[-1,d]]){
  const face=(u,y,depth)=>side===1?[u,y,d/2+depth]:[Math.sign(-x)*(w/2+depth),y,u];
  const nx=detail?6:5,ny=Math.min(detail?16:13,Math.ceil((h+8)/5));
  const pane=(color,u,w,v,h,r)=>s.face(color,face(u,v,r),face(u+w,v,r),face(u+w,v+h,r),face(u,v+h,r));
  for(let i=0;i<6;i++)pane(shuttered?0x152137:quiet?glass:side===1?teal:0x689599,(i-2.85)*n/6,n*.114,-4.32,2.46,1.32);
  const pitch=(h+8)/ny;
  for(let j=0;j<ny;j++){
   const r=j*13+id*11+side*7+23;
   const sill=-8+(j+.27)*pitch;
   pane(quiet?0x17253e:0x22293e,-n*.48,n*.96,sill,pitch*.54,.095);
   pane(quiet?0x38425a:0x8a7d80,-n*.47,n*.94,sill-.16,.23,.17);
   for(let i=0;i<nx;i++){
    const seed=(r*(i+7)+i*3+j*17)%47;
    // Keep the occupied rooms warm on one side of the avenue. On the
    // other side the same rooms are visible only as dark glass.
    // A few occupied rooms survive on the dark side: two homes in the
    // spire and a light in a lower block. Use the road-facing wall only.
    const survivor=shuttered&&side===1&&(detail&&j===8&&(i===2||i===3)
     ||detail&&j===12&&i===2||!detail&&id%4===0&&j===4&&i===2);
    if(!survivor&&(seed>31||(quiet&&(shuttered?seed%2:seed%5===1))))continue;
    const color=survivor?lastGold:shuttered?0x1b2a43:quiet
     ?seed<5?lastGold:seed<11?'#d28c60':seed<20?lastBlue:'#577596'
     :seed<5?lit:seed<11?honey:seed<20?'#91c6dc':'#487898';
    const y=-8+(j+.32)*pitch,a=n*((i+.29)/nx-.5),b=a+n*.46/nx;
    pane(color,a,b-a,y,pitch*.42,.21);
    if(id%3!==1&&(!quiet||id===3))pane(onyx,(a+b)/2-.09,.18,y,pitch*.42,.25);
   }
  }
  for(let i=0;i<=nx;i+=2){
   const u=(i/nx-.5)*(n-.9);
   const pier=i===0||i===nx,c=pier?fascia:slate,span=pier?.62:.315;
   // The hidden backs of the flutes sit inside the solid tower.
   pane(c,u-span,2*span,-9,h+8.8,.68);
   for(const a of sides){
    const q=u+a*span;
    s.face(c,face(q,-9,0),face(q,-9,.68),face(q,h-.2,.68),face(q,h-.2,0));
   }
   if(!pier)pane(quiet?slate:0x7b8097,u-.17,.34,-9,h+8.6,.72);
  }
 }
 // Each fire escape is a stack of balconies, with a stair that reaches
 // exactly from one landing to the next. The last landing meets the roof.
 if(!detail&&[0,4,6,10].includes(id)){
  const x0=w*.18,front=d*.5,z=front+2.65;
  const count=Math.max(2,Math.floor(h/7)),dy=h/count;
  for(let j=0;j<=count;j++){
   const y=j*dy;
   clad(s,'back',onyx,x0,y,front+1.36,9,.43,2.97);
   s.face(steel,[x0-4.48,y+1.39,z],[x0-4.48,y+1.58,z],[x0+4.48,y+1.58,z],[x0+4.48,y+1.39,z]);
   for(const a of sides){
    const x=x0+a*4.38;
    s.face(slate,[x-.1,y,z],[x-.1,y+1.58,z],[x+.1,y+1.58,z],[x+.1,y,z]);
    s.face(steel,[x,y+1.39,z],[x,y+1.58,z],[x,y+1.58,front],[x,y+1.39,front]);
   }
   if(j===count)continue;
   const q=j%2?1:-1,b=(t,r)=>[x0+q*(t-.5)*6.68,y+t*dy,z+r];
   s.face(slate,b(0,.12),b(0,1.52),b(1,1.52),b(1,.12));
   s.face(steel,b(0,1.52),b(1,1.52),[x0+q*3.34,y+dy+.55,z+1.52],[x0-q*3.34,y+.55,z+1.52]);
  }
 }
 // Deep fluted storefronts break the repeating windows at road level.
 clad(s,'top',onyx,0,-3.1,0,w+2.3,3.85,d+2.3);
 clad(s,'bottom',quiet?slate:stone,0,-1.19,0,w+3.61,.6,d+3.61);
 s.block(shuttered?night:quiet?lastGold:id%2?lit:blue,0,-1.46,0,w+3.72,.21,d+3.72);
 if(detail){
  for(const side of sides){
   s.block(copper,side*(w*.5-2),h*.5,d/2+.3,.92,h,1.66);
   clad(s,'back',edge,side*(w*.5-2),h*.77,d/2+1.17,.41,h*.42,.16);
  }
  for(const y of [h*.52,h-2])s.block(slate,0,y,0,w+1.7,1,d+1.7);
 }else if(id%3===0){
  // Rooftop water tanks, fixed to the parapet by a four-legged cradle.
  for(const x of sides)for(const z of sides)s.beam(copper,[x*3.4,h+3,z*3.4],[x*2.2,h+8,z*2.2],.56);
  band(s,'top',0x814d49,0,h+7,0,4.3,4.3,6);
  s.drum(onyx,0,h+13,0,4.7,0,3);
 }
 k.faces(g,s);
}

function spire(k,g,h,quiet){
 const s=new Section(),edge=quiet?lastGold:lit;
 for(let j=0;j<4;j++){
  const y=h+j*5,w=28-j*5;
  clad(s,'bottom',j%2?slate:steel,0,y+2.5,0,w,5,w);
  s.block(edge,0,y+4.77,0,w+.1,.44,w+.1);
  for(const x of sides){
   s.block(quiet?slate:copper,x*w*.43,y+2.7,w/2,.8,5.5,.92);
   s.face(edge,[x*.48,y+.35,w*.5+.09],[x*(w*.34),y+.35,w*.5+.09],[x*w*.21,y+4,w*.5+.09]);
  }
 }
 band(s,'top',stone,0,h+20,0,6,2.2,12,8);
 s.drum(edge,0,h+31,0,2.5,2.5,1.33,8);
 band(s,'caps',steel,0,h+32,0,1.5,.65,15);
 s.drum(quiet?'#ff9b7d':'#ff7b68',0,h+47,0,.9,.84,1.8);
 k.faces(g,s);
}

function deck(k,g,h,quiet){
 const s=new Section(),edge=quiet?lastBlue:blue;
 // The stepped glass flank tilts inwards beneath a cantilevered flight deck.
 const ring=(x,y,w,d)=>[[x-w,y,-d],[x+w,y,-d],[x+w,y,d],[x-w,y,d]];
 s.hull(glass,ring(0,h,19,19),ring(7,h+35,11,13),false);
 for(const z of sides){
  s.beam(steel,[-19,h,19*z],[-4,h+35,13*z],2.8,2.8);
  s.beam(edge,[-20.5,h,19*z],[-5.5,h+35,13*z],.75,.9);
  s.beam(steel,[19,h,19*z],[18,h+35,13*z],2.8,2.8);
  for(let j=1;j<7;j++){
   const y=h+5*j,q=j/7;
   s.beam(quiet?j%2?night:lastBlue:j%2?dim:blue,[-18+15*q,y,(19.3-6*q)*z],[17,y,(19.3-6*q)*z],.65);
  }
 }
 s.beam(steel,[5,h+12,0],[-28,h+28,0],4.1,4.1);
 band(s,'top',onyx,-18,h+27,0,18,21,2.8,16);
 band(s,'top',edge,-18,h+29.75,0,21,21,.8,16);
 band(s,'bottom',teal,-18,h+30.55,0,21,18.5,1.2,16);
 s.block(onyx,6,h+36,0,24,3,27);
 s.block(steel,16,h+39,0,5.4,21,27.4);
 for(let j=0;j<3;j++){
  clad(s,'top',quiet?slate:brass,6,h+38+j*3,0,16-4*j,2.3,24-j*5);
  clad(s,'bottom',edge,6,h+39.3+j*3,0,16-4*j,.39,24-j*5);
 }
 k.faces(g,s);
}

// Matched pair of elevated lines. The empty upper track stays behind,
// including the steel bed and its signal boxes, after the express is gone.
function train(k,g,quiet,upper){
 const s=new Section(),stripe=upper?honey:quiet?'#ffd480':blue;
 for(const j of [-1,0,1]){
  const x=j*18.8;
  clad(s,'top',onyx,x,.61,0,18.2,1.22,4.55);
  s.block(quiet?0xc1c8ca:0xc9ccb9,x,3,0,18.4,4.08,5.1);
  clad(s,'bottom',steel,x,5.13,0,17.45,.45,4.28);
  for(const side of sides){
   clad(s,side>0?'back':'front',stripe,x,1.63,side*2.585,18.36,.59,.14);
   clad(s,side>0?'back':'front',onyx,x,3.36,side*2.573,18,1.71,.13);
   for(let bay=-3;bay<=3;bay++){
    const a=x+bay*2.42;
    const color=quiet?Math.abs(bay-j)===2?'#547194':'#ffe9b9':upper?lit:'#a2edff';
    const z=side*2.67;
    s.face(color,[a-1,2.64,z],[a+1,2.64,z],[a+1,4.12,z],[a-1,4.12,z]);
   }
  }
  if(j!==1)s.block(onyx,x+9.4,2.5,0,.65,3,4);
 }
 const dir=upper?1:-1;
 s.block(onyx,dir*28.08,3.43,0,.27,2,4.8);
 for(const z of sides)s.block(lit,dir*28.17,1.8,z*1.7,.5,.76,.76);
 return k.actor(g,upper?'Eastbound express':'Westbound local',0,upper?27:17,upper?-8:6,s);
}
function junction(k,g,quiet){
 g.name=quiet?'Manhattan cross-town junction · silent':'Manhattan cross-town junction';
 const s=new Section(),edge=quiet?dim:honey;
 for(const side of sides){
  const x=25*side,depth=g.position.y+9;
  for(const [h,z] of [[17,6],[27,-8]]){
   s.block(slate,x,(h-depth)/2,z,4.8,h+depth,6);
   s.block(steel,x,h-5,z,7.4,1.1,7.8);
   s.beam(steel,[side*25,h-11,z],[side*17.75,h-2.6,z],1.55,3.1);
   s.beam(steel,[side*25,h-11,z],[side*38,h-2.6,z],1.55,3.1);
   clad(s,'back',quiet?slate:brass,x,h-8,z+3,2.9,11,.8);
  }
  s.block(slate,x,12,-1,4.9,3,15);
  // The signal plate mounts on the face of the deck, wholly in front
  // of the carriage envelope rather than through the line.
  clad(s,'top',onyx,x,19,9.59,7,9,.99);
  s.block(copper,x,23.3,9.59,7.6,.83,1.21);
  for(let j=0;j<3;j++)for(const d of sides){
   const y=22.6-j*1.45,tip=x+2.8*d;
   s.face(edge,[x,y+.24,10.16],[x,y-.24,10.16],[tip,y-1.84,10.16],[tip,y-1.36,10.16]);
  }
 }
 for(const [h,z] of [[17,6],[27,-8]]){
  s.block(onyx,0,h-1.64,z,225,2.22,7);
  s.block(steel,0,h-.67,z,225,.44,7.8);
  for(const d of sides){
   s.block(copper,0,h-.25,z+d*1.66,225,.5,.62);
   s.block(edge,0,h-1.1,z+d*3.54,225,.34,.27);
  }
  for(let i=-11;i<12;i++){
   const p=(u,d,v=0)=>[i*9.5+.55*u,h-2.8+v,z+3.65*d];
   for(const d of sides)s.face(steel,p(-1,d),p(1,d),p(1,d,1.78),p(-1,d,1.78));
   s.face(steel,p(-1,-1),p(1,-1),p(1,1),p(-1,1));
  }
 }
 k.faces(g,s);
 const west=train(k,g,quiet,false);
 const east=!quiet&&train(k,g,false,true);
 // Pass through the two tunnel mouths while offstage. On the return
 // the local crosses more slowly, leaving the upper track conspicuously bare.
 return (p,at)=>{
  west.visible=quiet?p>.593:p<.219;
  if(east)east.visible=west.visible;
  const u=quiet?(p-at+.0125)/.036:(p-at+.011)/.024;
  west.position.x=-Math.min(83,Math.max(-83,182*u));
  if(east)east.position.x=Math.min(83,Math.max(-83,182*u));
 };
}

// A service avenue down at shop level. Each lamp foot, curb and taxi
// inherits the same elevation as its own stretch of pavement.
function avenue(k,{group,course},at,quiet){
 const s=new Section(),height=-4.88;
 for(const side of sides){
  let last;
  // Leave the van's opening and both swinging doors entirely free.
  const start=quiet?1:0;
  for(let i=start;i<=32;i++){
   const p=at-.052+i*.003125,f=course.point(p);
   const pt=(x,y=0)=>point(f,side*x,height+y).toArray();
   const row=[pt(17.72,-f.p.y-6),pt(17.72),pt(23.6),pt(88),pt(88,-f.p.y-6)];
   if(i!==32){
    const a=pt(18.38,.075),b=pt(18.65,.075);
    const fwd=q=>[q[0]+7*f.forward.x,q[1]+7*f.forward.y,q[2]+7*f.forward.z];
    s.face(quiet?slate:stone,a,b,fwd(b),fwd(a));
   }
   if(last){
    for(let j=0;j<4;j++){
     s.face([onyx,0x292f46,slate,onyx][j],last[j],last[j+1],row[j+1],row[j]);
    }
   }
   if(i===start||i===32)s.face(slate,row[0],row[1],row[3],row[4]);
   last=row;
   if(i%4!==0||i===16||(side>0&&i<13))continue;
   const lamp=blackout(quiet,side)?(i===8||i===20?lastGold:night):quiet?i%8?lastGold:night:i%8?honey:lit;
   const x=side*22.53;
   const g=k.site(p,x,height,true),post=new Section();
   post.block(slate,0,5.48,0,.36,11.1,.36);
   post.beam(steel,[0,10.7,0],[-side*2.7,11.84,0],.32);
   post.block(lamp,-side*2.52,11.6,0,1.39,.43,.7);
   k.faces(g,post);
  }
 }
 k.faces(group,s);
 if(quiet)return;
 // A cab heads away from the opening in the sky, leaving a long empty
 // stretch on the return. The route keeps it clear of the overpass piers.
 const cab=new Section();
 const yellow=0xf29532;
 cab.block(onyx,0,.34,0,2.86,.71,5.15);
 cab.block(yellow,0,1.08,0,3.16,1.14,6.4);
 const ring=(w,y,d)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]];
 cab.hull(glass,ring(1.51,1.63,2.1),ring(1.26,2.66,1.21));
 cab.block(yellow,0,2.73,0,2.62,.22,2.56);
 cab.block(lit,0,3.01,0,1.46,.51,.437);
 for(const d of sides)cab.block(lit,d*1.1,1.15,3.22,.66,.45,.15);
 const car=k.actor(group,'Evacuation taxi',0,0,0,cab);
 return p=>{
  car.visible=p<.219;
  const f=course.point(at+.034-.078*rise(p/.11),-20.56,height);
  car.position.copy(f.p);car.quaternion.copy(f.q);
 };
}

function city(k,at,quiet){
 const hub=k.site(at),cross=junction(k,hub,quiet);
 // Local skyline silhouettes are matched in metric space. The outer city
 // follows the two actual road bends so it cannot drift into either curve.
 const left=k.node(hub,-48,0,-79,'Spire');
 tower(k,left,quiet,2,39,41,76,quiet?slate:0x686174,true);
 spire(k,left,76,quiet);
 const right=k.node(hub,72,0,-80,'Flight deck');
 tower(k,right,quiet,1,43,43,55,glass,true);
 deck(k,right,55,quiet);
 for(const side of sides){
  // Covered elevated station mouths. The two rail beds tuck beneath the
  // upper floors. Glazed sides leave the full carriage envelope open.
  const station=new Section(),depth=hub.position.y+9,x=side*94;
  station.block(onyx,x,(13.8-depth)/2,0,42,13.8+depth,38);
  station.block(steel,x,13.07,0,44,1.28,40);
  for(const z of [-16,-1,15]){
   clad(station,'caps',glass,x,23.4,z,42,19.5,4);
   for(const i of [-1,0,1]){
    clad(station,'caps',slate,x+i*19,23.4,z,2.4,19.5,5);
   }
  }
  station.block(steel,x,33.8,0,44,1.86,39);
  station.block(blackout(quiet,side)?night:quiet?lastGold:lit,x,34.82,0,44,.24,39);
  clad(station,'bottom',slate,x,38,0,40,6.3,34);
  k.faces(hub,station);
 }
 const lots=[
  [-.055,-63,54,47,35],[-.05,55,49,49,70],
  [-.037,-43,35,41,58],[-.029,93,42,60,78],[-.020,-55,39,43,34],
  [-.015,62,35,45,31],[-.006,-45,32,27,36],
  [.0071,54,36,25,23],[.027,-46,34,42,38],[.029,56,36,34,34],
  [.041,-69,45,42,72],[.043,59,34,36,38],
 ];
 for(const [i,[offset,x,w,d,h]] of lots.entries()){
  const g=k.site(at+offset,x);
  g.name=quiet?'Darkened avenues':'Manhattan avenues';
  tower(k,g,quiet,i,w,d,h,[glass,0x64465a,slate,0x485068][i%4],false,x);
 }
 // Setback outlines behind the streets. A broken skyline, rather than a
 // continuous high wall, keeps the view through the portal open.
 const plots=[];
 for(const side of sides)for(let j=0;j<14;j++){
  const u=at-.061+j*.009;
  const x=side*(153+(j%2)*81);
  const g=k.site(u,x);
  // Inside a bend the second row can fold back onto its neighbour.
  if(plots.some(p=>Math.hypot(g.position.x-p.x,g.position.z-p.z)<57)){
   g.removeFromParent();continue;
  }
  plots.push(g.position);
  const s=new Section(),r=32+j*7%14,h=41+(j*37+side*15+22)%94,base=-g.position.y-8;
  const hue=[0x242e47,0x443555,0x2f4861][j%3];
  s.block(hue,0,(h+base)/2,0,r,h-base,41);
  clad(s,'bottom',hue,0,h+5,0,r*.75,11,32);
  if(j%2===0){
   clad(s,'caps',hue,0,h+14,0,r*.5,9,28);
   s.block(blackout(quiet,side)?night:quiet?lastGold:j%3===0?honey:dim,0,h+18.6,0,r*.5+.25,.47,28.1);
   s.face(hue,[.5,h+17,0],[1.5,h+17,0],[1.5,h+29,0],[.5,h+29,0]);
   s.face(hue,[1,h+17,-.5],[1,h+17,.5],[1,h+29,.5],[1,h+29,-.5]);
  }
  for(let y=12;y<h-5;y+=quiet?24:12){
   s.face(blackout(quiet,side)?0x22314a:quiet?y%36===0?lastGold:'#587caa':y%36===0?'#ce9067':'#4e7196',[-r*.4,y,20.6],[r*.4,y,20.6],[r*.4,y+2,20.6],[-r*.4,y+2,20.6]);
  }
  k.faces(g,s);
 }
 return p=>cross(p,at);
}

// The wound is a storm around a throat that leads far away. Seven shards of
// light circle in front of it the other way, and it lights the street below.
function opening(k,gate){
 const n=56;
 const pt=(j,r,z,twist=0)=>{
  const a=TAU*j/n+twist;
  return [Math.cos(a)*r,Math.sin(a)*r,z];
 };
 // No wider than this: the space over the road below stays clear.
 const storm=breach(47,{mouth:.65,name:'Rift'});
 gate.add(storm.mesh);
 const glare=spot('#58b8ff',250,gate);
 const sparks=new Section();
 for(let i=0;i<7;i++){
  const edge=(j,w)=>{
   const u=j/15;
   return pt(i*n/7+j*.72,18+u*30+w*Math.sin(u*Math.PI),-2+u*9);
  };
  for(let j=0;j<15;j++){
   sparks.face(i%2?'#988dff':blue,edge(j,0),edge(j,-2),edge(j+1,-2),edge(j+1,0));
  }
  sparks.face(porcelain,edge(12,0),edge(13,2.1),edge(14,0));
 }
 const swirl=k.actor(gate,'Gravity shear',0,0,0,sparks);
 return (t,p)=>{
  // The lip shudders as the creature breaks through it.
  storm.set(t,1,(p-.074)/.013);
  swirl.rotation.z=-.3*t;
  gate.localToWorld(glare.position.set(0,0,14));
  glare.power=2.4*(1-rise((p-.14)/.06));
 };
}

function leviathan(k,gate,scene){
 const dark=0x22283f,plate=0x5a6984,trim=0xb58a69;
 const body=new Section(),helm=new Section(),wing=new Section();
 const rib=(s,z,w,h,base=0)=>{
  const ring=(offset,scale)=>Array.from({length:8},(_,j)=>{
   const a=TAU*j/8;
   return [scale*w*Math.cos(a),base+scale*h*Math.sin(a),z+offset];
  });
  // Run each ring in XY, then cap the exposed plates with tapered facets.
  const r=ring(0,1),f=ring(4,.86),u=ring(-6,.66);
  for(let j=0;j<8;j++){
   const a=j,b=(j+1)%8;
   s.face(j<4?plate:dark,r[a],r[b],u[b],u[a]);
   s.face(j%2?steel:trim,r[a],f[a],f[b],r[b]);
   s.face(dark,f[a],f[b],[0,base,z+4]);
   s.face(dark,u[a],u[b],[0,base,z-6]);
  }
 };
 rib(helm,0,10,6.6);
 helm.beam(dark,[-6,0,3],[6,0,3],4.4,3.8);
 for(const d of sides){
  const pt=(x,y,z)=>[d*x,y,z];
  helm.beam(trim,pt(1.8,4,5),pt(9,3,0),1.5,1.5);
  helm.beam('#ffb452',pt(.7,1.2,5.2),pt(7,2.0,4.3),.69,.76);
  helm.beam(plate,pt(8,-.5,1),pt(7,-4.4,9),3.8,3);
  const teeth=[pt(5.4,-4.4,8),pt(7,-5.5,8),pt(8.6,-4.4,8),pt(7,-3.3,8)];
  for(let i=0;i<4;i++)helm.face(i%2?trim:brass,teeth[i],teeth[(i+1)%4],pt(3,-6.8,15));
  for(let j=0;j<5;j++){
   helm.face(stone,pt(.45+j,-1,5.3),pt(1.39+j,-1,5.3),pt(.87+j,-2.65-.32*j,5.4));
   helm.beam(j%2?steel:trim,pt(8.6,-.4-.64*j,1+1.43*j),pt(7.8,-2.3-.64*j,2.4+1.43*j),.41);
  }
  // Radial ribs are anchored to a single blade-shaped fin.
  wing.hull(dark,[pt(5,1,-7),pt(15,2,-10),pt(33,-1,-31),pt(6,.3,-18)],
   [pt(5,2,-7),pt(15,3,-10),pt(33,-.4,-31),pt(6,1.3,-18)]);
  wing.beam(trim,pt(15,2,-10),pt(33,-1,-31),1.1,1.3);
  wing.beam(blue,pt(9,2.1,-10),pt(27,.08,-27),.51);
 }
 for(let j=1;j<=8;j++){
  const w=10.4-j*.94,h=6-j*.47,y=Math.sin(j*.64)*3;
  rib(body,-7*j,w,h,y);
  for(const d of sides){
   body.beam(blue,[d*w,y,-7*j],[d*(w*.77),y-2,-7*j+3],.48,.35);
   body.beam(j%2?blue:lit,[d*w*.64,y-h*.68,-7*j],[d*w*.16,y-h,-7*j+2],.37);
   if(j>2)body.beam(plate,[d*w*.8,y,-7*j],[d*w*1.85,y+1,-7*j-10],1.3,1.5);
  }
 }
 const craft=k.actor(gate,'Leviathan',0,0,0,helm);
 k.faces(craft,body);
 const fins=k.actor(craft,'Swept fins',0,0,0,wing);
 // The last battle takes it along, so it has a body of its own.
 if(scene)bind(scene,craft);
 return (t,p)=>{
  const u=rise((p-.059)/.046);
  // The fangs reach about 15 m forward. Start the whole creature behind
  // the dark throat, not in front of it, and keep the original exit pose.
  craft.visible=p>=.059;
  craft.position.set(-4*u,2.7*Math.sin(t*1.13)+3-9*u,-35+112*u);
  craft.rotation.set(.11+.07*Math.sin(t*.9),.03+.11*u,.13*Math.sin(t*1.7));
  fins.rotation.x=.1*Math.sin(t*2.2+.6);
 };
}

function portal(k,at,scene){
 const gate=k.site(at,0,62);
 gate.name='Manhattan sky portal';
 const vortex=opening(k,gate),ship=leviathan(k,gate,scene);
 return (t,p)=>{
  gate.visible=p<.219;
  if(gate.visible){vortex(t,p);ship(t,p)}
 };
}

// Hammered stone and steel at the river. The two cable runs, the crown
// on each tower and every stay share the same sampled road cross sections.
function crossing(k,{group,course},start,end,quiet){
 const posts=quiet?[start+.0036,end-.0036]:[start+.0067,end-.0067];
 const edge=quiet?dim:lit;
 const width=23.6;
 const anchors=posts.map(u=>{
  const f=course.point(u),g=k.site(u,0,0,true),arch=new Section();
  g.name='East River gateway';
  for(const sign of sides){
   const x=sign*width;
   const a=point(f,x,-2.8);
   k.drum(group,slate,a.x,-8,a.z,6,a.y+8,6,8,.84);
   clad(arch,'top',slate,x,17.8,0,8.4,42,10);
   clad(arch,'top',0x9f7770,x,17,0,6,42,11.4);
   arch.block(copper,x,5,0,9,3.1,11);
   arch.block(stone,x,35.7,0,9.4,2.3,11.8);
   clad(arch,'top',slate,x,39,0,9,4.1,11.56);
   arch.block(edge,x,41,0,9.2,.54,11.7);
   clad(arch,'bottom',stone,x,42,0,9,1.6,11.4);
   arch.drum(copper,x,42.8,0,3.9,0,6,4,Math.PI/4);
   for(const z of [-5.78,5.78]){
    clad(arch,z>0?'back':'front',slate,x,20,z,4,26,.48);
    clad(arch,z>0?'back':'front',stone,x,20,z,3.55,25,.74);
    clad(arch,z>0?'back':'front',edge,x,20,z,.58,22,.9);
    arch.beam(copper,[x+sign*2,29,z],[x,34,z],.72);
    arch.beam(copper,[x-sign*2,29,z],[x,34,z],.72);
   }
   const jamb=[[20,12],[19,19],[16,24],[10.5,28],[0,34]].map(([u,y])=>[sign*u,y]);
   for(let i=1;i<jamb.length;i++){
    const [x1,y1]=jamb[i-1],[x2,y2]=jamb[i];
    for(const z of [-4.4,4.4]){
     arch.face(stone,[x1,y1,z],[x1,37,z],[x2,37,z],[x2,y2,z]);
     arch.beam(quiet?slate:brass,[x1,y1,z],[x2,y2,z],1.09,1.09);
    }
    arch.face(slate,[x1,y1,4.4],[x2,y2,4.4],[x2,y2,-4.4],[x1,y1,-4.4]);
   }
  }
  for(const z of [-4.62,4.62]){
   const d=Math.sign(z);
   for(const sign of sides)for(let i=0;i<5;i++){
    const x=sign*(4+i*3),h=2+i*1.33;
    for(const [w,v,c] of [[.9,z,slate],[.27,z+d*.05,quiet?night:brass]]){
     arch.face(c,[x-w,36.6,v],[x+w,36.6,v],[x+w,36.6-h,v],[x-w,36.6-h,v]);
    }
   }
   const socket=[[0,32],[-1.98,35],[0,38],[1.98,35]].map(([x,y])=>[x,y,z-d*.3]);
   for(const [i,q] of socket.entries()){
    arch.face(quiet?steel:lit,q,socket[(i+1)%4],[0,35,z+d*1.43]);
   }
  }
  clad(arch,'top',copper,0,37.75,0,width*2,1.6,9.6);
  arch.block(edge,0,38.7,0,width*2,.32,9.8);
  k.faces(g,arch);
  return f;
 });
 for(const sign of sides){
  const run=[course.point(start),...anchors,course.point(end)];
  const params=[start,...posts,end],x=width*sign;
  const fix=(f,y)=>point(f,x,y),lip=f=>point(f,sign*(f.width*.5+.4),-1.73);
  for(let i=0;i<3;i++){
   const count=i===1?12:4,points=[];
   for(let j=0;j<=count;j++){
    const u=j/count;
    const f=j===0?run[i]:j===count?run[i+1]:course.point(params[i]+u*(params[i+1]-params[i]));
    const y=i===0?-1+41*u:i===1?40-118*u*(1-u):40-41*u;
    const socket=fix(f,y);
    points.push(socket);
    if(j>0&&j<count){
     const pin=point(f,sign*(f.width*.5+2.55),-1.73);
     k.rod(group,steel,socket,pin,.24);
     k.rod(group,slate,lip(f),pin,.46);
     k.gem(group,copper,pin.x,pin.y,pin.z,.55,.55);
     k.gem(group,edge,socket.x,socket.y,socket.z,.52,.75,.52);
    }else if(y<0){
     // The end shoe grows out of the same underside face as the stays.
     k.rod(group,slate,lip(f),socket,1.13);
     k.oval(group,copper,socket.x,socket.y,socket.z,1.46,1.5,1.46);
    }
   }
   k.rail(group,quiet?steel:brass,points,.51,v(0,1),5);
  }
 }
}

export function manhattan(k,context,m){
 const first=.055,after=m.aftermath,before=context.group.children.length;
 const assembly=steps(k,m.arrival,false);
 steps(k,after-(first-m.arrival),true);
 const banks=[first,after].map((at,i)=>{
  const group=k.node(context.group,0,0,0,'Receding Manhattan skyline · '+(i+1));
  const motion=city(forms({...context,group}),at,i===1);
  if(context.scene)batch(group);
  group.userData.dynamic=true;
  return {group,motion};
 });
 const storm=portal(k,m.portal,context.scene);
 const traffic=avenue(k,context,first,false);
 avenue(k,context,after,true);
 crossing(k,context,.104,.148,false);
 crossing(k,context,.863,.884,true);
 if(context.scene){
  // The skyline of the day it happened, with the trains, the taxi and the one who comes in by
  // air. And the skyline that is left of it.
  const {scene,group}=context,later=banks[1].group;
  bind(scene,later);
  bind(scene,group,{of:group.children.slice(before),skip:o=>o===later,name:'Manhattan · one body'});
 }
 return (t,p)=>{
  assembly(t,p);
  for(const [i,{group,motion}] of banks.entries()){
   const sink=rise((p-(.981+i*.002))/.014);
   group.position.y=-240*sink;group.visible=sink<1;
   motion(p);
  }
  traffic(p);
  storm(t,p);
 };
}
