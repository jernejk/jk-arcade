// The crown mountain, a real road cut, and a living new world on the
// far side. All are original fan staging, separate from the broken Earth.
import {Section as Plain,TAU,sides,coats} from './city-geometry.mjs';
// The seat: polished dark stone, jade, bronze (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({
 iron:[0x1b212c,0x2b2e44,0x634851],stone:[0x49465a,0x6a6485],steel:[0x929daa],bronze:[0x997257],crystal:[0x305c52,0x51765c,0x1f453d,0x092731,0x2c5951]}));
import {carve,disc,limb} from './doom-cast-forms.mjs';
import {ivoryThrone,spoilerCourt} from './doom-spoiler-throne.mjs';
import {completedWorld,dressWorldRock} from './doom-battleworld-assembly.mjs';
import {Color,Vector3} from './three.mjs';
import {eyeGlow} from './doom-lap3-eyes.mjs';
import {lap3EndTime} from './doom-lap3-end.mjs';

const obsidian=0x1b212c,stone=0x49465a,slate=0x6a6485,jade=0x305c52,metal=0x929daa,bronze=0x997257;
const gold='#ffcd83',mint='#a7f1cf',lavender='#d595d6';

// Flat inlay rather than a full beam: fewer hidden faces on dense stone.
function stripe(s,c,a,b,width){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
 const x=-dy*width/(2*d),y=dx*width/(2*d);
 s.face(c,[a[0]+x,a[1]+y,a[2]],[b[0]+x,b[1]+y,b[2]],
   [b[0]-x,b[1]-y,b[2]],[a[0]-x,a[1]-y,a[2]]);
}

// Crown the vault with the same slanted iron brows and green slits as
// the seated mask. From road level the opening becomes its mouth.
function visor(s,d){
 const p=(x,y,z)=>[x*d,y,z];
 s.face([metal,stone,obsidian,stone],p(0,54,47),p(32,40,47),p(9,39,49),p(0,42,51));
 s.face([obsidian,stone,jade,obsidian],p(3,43,51),p(32,40,47.4),p(20,33,48),p(4,36,51));
 s.face(['#52a28b',mint,'#51a28b'],p(5,40,51.3),p(24,39,48.9),p(6,37.6,51.3));
 s.face([metal,stone,obsidian],p(0,49,51),p(4,36,51.2),p(0,34,54));
 s.face([stone,obsidian,metal],p(22,32,47.4),p(33,40,47),p(27,19,48.6));
 // Two pennants hang from the fluted outer piers.
 const x=d*49;
 s.beam(bronze,[x-9,40,46],[x+9,40,46],1.8);
 s.beam(stone,[x,40,46],[x,36,28],5);
 for(const side of sides){
  const u=x+side*7.5;
  s.face([0x51765c,0x1f453d,0x092731,0x2c5951],[x,40,47],[u,40,47],[u,7,49],[x,-2,51]);
  stripe(s,gold,[x,30,47.95],[x+side*4.2,23,48.7],.57);
  stripe(s,gold,[x+side*4.2,23,48.7],[x,14,49.7],.57);
 }
 s.face(mint,[x,26,48.6],[x+1.7,22.7,48.95],[x,18.2,49.42],[x-1.7,22.7,48.95]);
}

function mountain(s){
 // Cross-section rings are joined in world space, including the vault
 // underside. The shoulder columns are outside the real banked road.
 const depth=[45,22,-8,-35],profiles=[
  [25,28,33,68,62],[26,29,38,78,68],[26,30,42,84,72],[29,32,40,75,71]
 ];
 const bore=(i,z)=>{
  const [base,shoulder,top]=profiles[z];
  return [[-base,-53],[-base,18],[-shoulder+8,top-4],[0,top],
   [shoulder-8,top-4],[base,18],[base,-53]][i].concat(depth[z]);
 };
 const rim=(i,z)=>{
  const [,,,wide,peak]=profiles[z];
  return [[-wide,-49],[-wide+3,19],[-wide+15,peak-23],[5,peak],
   [wide-15,peak-15],[wide-2,31],[wide,-46]][i].concat(depth[z]+(i%2?0:-2));
 };
 for(let j=0;j<depth.length-1;j++)for(let i=0;i<6;i++){
  s.face([stone,obsidian,jade,jade,obsidian,stone][i],bore(i,j),bore(i+1,j),bore(i+1,j+1),bore(i,j+1));
  s.face([obsidian,stone,slate,stone,slate,stone][i],rim(i,j),rim(i+1,j),rim(i+1,j+1),rim(i,j+1));
 }
 for(const z of [0,3])for(let i=0;i<6;i++)
  s.face([
    [obsidian,stone,slate,stone,metal,stone][i],[stone,slate,stone,slate,stone,obsidian][i],
    [jade,stone,metal,slate,stone,obsidian][i],[obsidian,jade,slate,metal,slate,stone][i]
  ],bore(i,z),bore(i+1,z),rim(i+1,z),rim(i,z));
 // Pick out the faceted gable with an inset flared crown and a
 // second line framing the rough-cut entrance. This isn't a tunnel portal.
 for(const d of sides){
  stripe(s,0x2b2e44,[d*51,35,45.4],[0,57,45.4],3.8);
  stripe(s,bronze,[d*48,35.8,46.1],[0,55.4,46.1],1.45);
  stripe(s,gold,[d*44,36.5,46.56],[0,54.5,46.56],.35);
 }
 s.face('#7fd5af',[-3.6,52.5,46.65],[0,58,46.65],[3.6,52.5,46.65],[0,48,46.65]);
 for(const d of sides){
  visor(s,d);
  // Forward buttresses and inward inlays make the entrance readable even
  // against the planet. The solid crust slopes up behind the paving stones.
  s.beam(obsidian,[d*36,-50,43],[d*40,52,33],13,15);
  s.beam(stone,[d*51,-44,17],[d*61,42,2],20,16);
  s.face(slate,[d*34,-39,50],[d*68,-47,28],[d*54,31,35],[d*36,41,44]);
  s.face(stone,[d*46,3,45],[d*68,15,26],[d*59,42,17],[d*45,56,29]);
  stripe(s,bronze,[d*32,1,46],[d*34,27,46],3.1);
  stripe(s,gold,[d*32,2,46.6],[d*34,26,46.6],.56);
  stripe(s,lavender,[d*55,8,38],[d*67,20,20],.48);
  for(let z=0;z<depth.length-1;z++){
   // Recessed galleries climb out of the dark as the pilot passes.
   // Follow the bore's taper through every span to avoid floating windows.
   const panel=(t,y,inset=.14)=>[d*(profiles[z][0]*(1-t)+profiles[z+1][0]*t-inset),y,
    depth[z]*(1-t)+depth[z+1]*t];
   s.face([obsidian,stone,stone,obsidian],panel(.09,1),panel(.09,17),panel(.91,17),panel(.91,1));
   for(const t of [.24,.5,.76]){
    s.face([jade,obsidian,obsidian,jade],panel(t-.085,3,.24),panel(t-.085,13,.24),
     panel(t+.085,13,.24),panel(t+.085,3,.24));
    s.face(z===2?gold:mint,panel(t-.04,9,.31),panel(t,15,.31),panel(t+.04,9,.31),panel(t,6,.31));
   }
   const h=profiles[z][2]-4,hh=profiles[z+1][2]-4;
   stripe(s,mint,[d*(profiles[z][1]-8),h-.55,depth[z]],[d*(profiles[z+1][1]-8),hh-.55,depth[z+1]],.36);
  }
 }
 // Each arch is cut from the bore at that exact depth. One edge
 // enters the rock, the other steps into the vault. The resulting
 // soffits continue down the jambs to the waterline.
 for(let j=0;j<depth.length;j++){
  const frame=(i,u,d)=>{
   const [x,y,z]=bore(i,j);
   return [x-Math.sign(x)*u,y-(i>=2&&i<=4?u:0),z+d];
  };
  const ring=i=>[frame(i,-1.4,-1.6),frame(i,-1.4,1.6),frame(i,2,1.6),frame(i,2,-1.6)];
  for(let i=0;i<6;i++){
   s.hull(i===0||i===5?slate:bronze,ring(i),ring(i+1),false);
   const foot=(i,u)=>i===0||i===6?[frame(i,u,1.72)[0],-.8,depth[j]+1.72]:frame(i,u,1.72);
   s.face(j<2?mint:gold,foot(i,.65),foot(i,1.35),foot(i+1,1.35),foot(i+1,.65));
  }
  const h=profiles[j][2]-2,z=depth[j];
  // A pendant keystone repeats the lozenge on the entrance crest.
  for(const d of sides){
   s.face([bronze,metal,obsidian],[d*4,h-.6,z+1.67],[0,h+.9,z+1.67],[0,h-4.8,z+1.67]);
   s.face(j<2?mint:gold,[d*2,h-.65,z+1.73],[0,h+.4,z+1.73],[0,h-3.2,z+1.73]);
  }
 }
}

function makePlanet(k,parent){
 const s=new Section(),radius=completedWorld(s);
 const world=k.actor(parent,'Battleworld · intact world behind the crown',45,179,-228,s);
 world.children[0].geometry.scale(66/radius,66/radius,66/radius);
 world.userData.opticalOnly=true; // purely celestial; well outside and above the route
 dressWorldRock(world,[0,0,0],66);
 // Celestial paint belongs in the far sky, not the dust fog at the road.
 world.traverse(mesh=>{if(mesh.material){mesh.material=mesh.material.clone();mesh.material.fog=false;}});
 return world;
}

function throne(s){
 // Furniture scale is intentionally architectural: a pair of jutting arms,
 // a seat platform, a deep high back and the green face on the crown.
 // The moving plinth remains bedded in the flattened crown even at
 // full lift. The bronze steps form a single silhouette with the arms.
 s.block(obsidian,0,47,4,49,16,31);
 for(let j=0;j<3;j++){
  const y=47+j*3,z=27-j*3;
  s.block(j===2?bronze:stone,0,y,z-6,51-j*3,3,12);
  stripe(s,j===2?gold:bronze,[-24+j*1.5,y+.9,z+.12],[24-j*1.5,y+.9,z+.12],.56);
 }
 s.block(obsidian,0,56,7,42,7,19);
 s.block(bronze,0,60,4,36,2.4,19);
 s.block(jade,0,75,-4,31,26,6);
 s.block(obsidian,0,90,-4.2,32,6,6.6);
 s.face(slate,[-17,87,-.83],[0,111,-.83],[17,87,-.83],[0,66,-.83]);
 s.face(jade,[-11,86,-.72],[0,103,-.72],[11,86,-.72],[0,73,-.72]);
 for(const d of sides){
  // Raised fins continue the chair back above the sitter's shoulders.
  const tip=[d*19,110,-7],root=[d*15,73,-1],rim=[d*23,80,-3];
  s.face([jade,obsidian,bronze],root,rim,tip);
  s.face([slate,stone,metal],root,tip,[d*11,97,-6]);
  stripe(s,gold,[d*15,73,-.8],[d*19,110,-6.8],.64);
  s.block(stone,d*20,66,5,8,13,19);
  s.beam(metal,[d*22,72,12],[d*15,79,-2],4.27);
  stripe(s,gold,[d*16.5,62,14.7],[d*22.5,71,14.7],.72);
  stripe(s,bronze,[d*13,79,-.68],[d*17,90,-.68],.74);
  const a=[d*22,56,1],b=[d*30,100,-6],c=[d*13,81,-1];
  s.face([stone,metal,jade],a,b,c);
  s.face([obsidian,bronze,slate],b,a,[d*28,63,-8]);
  stripe(s,gold,[d*22,56,1.24],[d*30,100,-5.76],.63);
 }
 disc(s,'#ffe0a5',0,98,-.35,1.52,1.52,8);
}

// Seat the ruler in front of the existing high back, not painted onto
// it. A separate face and forearm give the throne rise one motivated beat.
function seatActor(k,parent,spoilers=false){
 const jade=spoilers?0xd6ccba:0x305c52,obsidian=spoilers?0x657186:0x1b212c;
 const stone=spoilers?0xb9bdc8:0x49465a,slate=spoilers?0x8b96aa:0x6a6485;
 const bronze=spoilers?0xa8a496:0x997257,gold=spoilers?'#fff7df':'#ffcd83';
 // He wears cloth and steel. In ivory the robe is wool, and the plates under it are pewter.
 const worn=coats({cloth:[jade,0x1c463b,0x49826b,0x8f9bae,0xe0d7c5],steel:[metal,slate,stone,0xd5dadd,0xacc5ca],iron:[obsidian],bronze:[bronze]});
 const coat=new Section(worn),hood=new Section(worn),legs=new Section(worn),sceptre=new Section(worn);
 for(const d of sides){
  coat.face([jade,obsidian,jade,stone],[0,4,5],[d*10,2,5],[d*12,16,1],[0,15,3]);
  coat.face(obsidian,[d*10,2,5],[d*11,3,-5],[d*12,16,-4],[d*12,16,1]);
  coat.face(stone,[0,15,3],[d*12,16,1],[d*6,22,-1],[0,19,4]);
  // Both knees project over the seat. Armoured boots meet the top step.
  const knee=[d*6,5.3,6.64],heel=[d*6,-4.1,6.9];
  limb(legs,jade,[d*4,5,-1],knee,4.5,3.4,4);
  limb(legs,metal,knee,heel,3.3,2.4,5);
  stripe(legs,obsidian,[d*6,5.2,9.93],[d*6,-4.1,9.35],1.4);
  limb(legs,obsidian,heel,[d*6,-4.3,10.8],2.6,2.3,5);
  limb(coat,stone,[d*8,16,.1],[d*10,6,1.6],3.3,2.4,4);
  if(d<0){
   limb(coat,metal,[d*10,6,1.6],[d*14.7,9.2,5.4],2.4,1.9,4);
   limb(coat,slate,[d*14.7,9.2,5.4],[d*17,9.2,5.9],2.2,1.8,4);
  }
  hood.face(obsidian,[0,11,-1],[d*7,3,-2],[d*6,-4,-1],[0,-5,3]);
  hood.face(jade,[0,11,-1],[d*6,5,2],[d*6,-4,1],[0,3,4]);
  hood.face([metal,slate,stone,metal],[0,8,2.8],[d*4.1,3,4.05],[d*3,-3,4.05],[0,-4,4.55]);
  hood.face([0xd5dadd,metal,slate],[0,5.1,4.41],[d*.87,.32,4.65],[0,-.32,5.27]);
  hood.face([metal,slate,0xacc5ca],[d*3.68,1.31,4.18],[d*2.25,-2.3,4.49],[d*.84,-.35,4.87]);
  stripe(hood,obsidian,[d*.66,-1,4.84],[d*.66,-2.6,4.74],.41);
  disc(coat,gold,d*4.7,15.47,4.24,1.08,1.08,6);
  stripe(coat,bronze,[d*4.7,15,4.17],[0,12.7,4.65],.45);
  hood.face(obsidian,[d*3.4,3.45,4.15],[d*.55,3.2,4.55],[d*.55,1.35,4.7],[d*3.17,1.6,4.25]);
  stripe(hood,mint,[d*3.1,2.48,4.27],[d*.63,2.28,4.77],.26);
 }
 // Hood depth and a raised cowl keep the neck in shadow during the lean.
 carve(hood,[spoilers?0x8f9bae:0x1c463b,jade,spoilers?0xe0d7c5:0x49826b],[[-4,6.1,3,-1],[3,7.4,4.5,-1],[8,5.6,3.2,-1],[11,1.6,2,-1]],7);
 // Let the coat move over the thighs without the boots sliding. Seat
 // the lowest bevel of both heels on the bronze tread at full lift.
 const sole=Math.min(...legs.lit.positions.filter((_,i)=>i%3===1));
 k.actor(parent,'Doom · boots on bronze tread',0,54.5-sole,13,legs);
 const sitter=k.actor(parent,'Doom seated above the vault',0,61,13,coat);
 const face=k.actor(sitter,spoilers?'Throne occupant · ivory hood':'Throne occupant · green hood',0,23,0,hood);
 const wrist=[0,7.8,3.4];
 limb(sceptre,metal,[0,0,0],wrist,2.6,1.9,6);
 limb(sceptre,bronze,[0,6.8,3],wrist,2.2,2.15,5);
 limb(sceptre,slate,wrist,[0,10.7,4.2],2.2,1.96,6);
 for(let i=-1;i<=1;i++)stripe(sceptre,metal,[i,8.7,5.87],[i,10.5,6.1],.65);
 disc(sceptre,mint,0,9.2,6.32,.86,.78,6);
 const hand=k.actor(sitter,'Throne occupant · resting gauntlet',10,6,1.6,sceptre);
 // Four iron fingers above the knuckles. At the very end they close.
 const grip=new Section(worn);
 for(let i=0;i<4;i++){
  const x=-1.35+.9*i,top=i===0||i===3?2.1:2.6;
  limb(grip,i%2?slate:metal,[x,0,0],[x,top,.35],.42,.34,5);
  stripe(grip,obsidian,[x,top*.55,.47],[x,top*.55+.2,.47],.5);
 }
 const fingers=k.actor(hand,'Throne occupant · closing fingers',0,10.5,4.3,grip);
 // His eyes, in the slits of the mask: dark until the end looks at him.
 const eyes=eyeGlow(sides.map(d=>[d*1.87,2.39,4.95]),2.7,1.25,'#74ffc2');
 face.add(eyes.mesh);eyes.set(0);
 const soft=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
 const bearing=new Vector3();
 // `end` is the end of the ride: seconds since the crown, and the lens in
 // the throne's frame. He leans to it, turns his mask to it and closes his
 // raised hand on it.
 function update(p,rising,end){
  const inhale=soft((p-2.858)/.018),recognize=soft((p-2.872)/.038),settle=soft((p-2.910)/.021);
  sitter.rotation.set(.06*(1-inhale)-.115*(recognize-settle),-.12*(1-recognize),.045*(recognize-settle));
  face.rotation.set(.44-.42*recognize+.23*settle,.35*(1-recognize)-.12*settle,.06*(recognize-settle));
  hand.rotation.set(.89-.70*recognize+.57*settle,.09+.30*(recognize-settle),-.31+.48*(recognize-settle));
  fingers.rotation.set(0,0,0);
  // The throne carries the actor; this small shift only settles the weight
  // onto the seat as the stage finishes moving.
  sitter.position.y=61-.61*(recognize-settle)*rising;
  sitter.position.z=13;
  eyes.set(0);
  if(!end||end.e<=0)return;
  const {e,lens}=end;
  const lean=soft((e-3.9)/1.8),raise=soft((e-4.3)/1.5),close=soft((e-5.6)/.9);
  const flare=soft((e-11.15)/.2)*(1-.55*soft((e-11.5)/1.1));
  sitter.rotation.x+=.21*lean;sitter.position.z=13+1.6*lean;
  // The mask finds the lens and stays on it.
  sitter.updateMatrixWorld(true);
  sitter.worldToLocal(bearing.copy(lens)).sub(face.position);
  const yaw=Math.max(-.9,Math.min(.9,Math.atan2(bearing.x,bearing.z)));
  const pitch=Math.max(-.45,Math.min(.45,-Math.atan2(bearing.y,Math.hypot(bearing.x,bearing.z))));
  const find=soft((e-4.6)/1.4);
  face.rotation.x+=(pitch-face.rotation.x)*find;
  face.rotation.y+=(yaw-face.rotation.y)*find;
  face.rotation.z*=1-find;
  hand.rotation.x+=(.42-hand.rotation.x)*raise;
  hand.rotation.y+=(-.55-hand.rotation.y)*raise;
  hand.rotation.z+=(.62-hand.rotation.z)*raise;
  fingers.rotation.x=1.85*close;
  eyes.set(.5*soft((e-4.4)/2)+.3*soft((e-8)/3)+1.5*flare);
  eyes.mesh.scale.set(1+.35*flare,1+.2*flare,1);
 }
 return {hand,face,update};
}

// Beyond the beacon the shards are land again. Two asymmetrical rocky
// shores flank the turn. Their needle-like keep roofs echo the seat fins.
// All tower roots sit inside the headlands, below the crest of the rock.
function citadels(k,g){
 const s=new Section();
 for(const d of sides){
  const x=d<0?-84:143,z=d<0?-182:-213;
  const top=d<0?11:23;
  const edge=(i,base)=>{
   const a=i*TAU/8,spread=base?1.78:1;
   return [x+Math.cos(a)*spread*40,base?-75:top+Math.sin(3*a)*4,z+Math.sin(a)*spread*26];
  };
  for(let i=0;i<8;i++){
   const a=edge(i,false),b=edge(i+1,false);
   s.face([jade,stone,obsidian,obsidian],a,b,edge(i+1,true),edge(i,true));
   s.face(stone,[x,top,z],a,b);
  }
  for(const [dx,dz,width,height] of [[-24,0,8,23],[2,-8,13,d<0?41:62],[22,4,9,34]]){
   const foot=(j,y,t=1)=>{
    const a=j*TAU/4;
    return [x+d*dx+width*t*Math.cos(a),top+y,z+dz+width*t*Math.sin(a)];
   };
   const spire=[x+d*dx,top+height+width*1.87,z+dz];
   for(let j=0;j<4;j++){
    const a=foot(j,height,.74),b=foot(j+1,height,.74);
    s.face([obsidian,slate,stone,obsidian],foot(j,-5),a,b,foot(j+1,-5));
    s.face([jade,stone,bronze],a,b,spire);
    if(j<2){
     s.face(gold,a,b,foot(j+1,height-.83,.78),foot(j,height-.83,.78));
     // Inset lancets follow the actual flat between adjacent corners.
     const light=(t,y)=>{
      const r=1.012-.26*(y+5)/(height+5),l=foot(j,y,r),h=foot(j+1,y,r);
      return [l[0]+t*(h[0]-l[0]),l[1],l[2]+t*(h[2]-l[2])];
     };
     for(const [start,end,color] of [[5,height*.43,gold],[height*.54,height-4,mint]]){
      s.face(color,light(.42,start),light(.42,end-1),light(.58,end),light(.58,start));
     }
    }
   }
  }
 }
 return k.actor(g,'Battleworld · two citadels beyond the passage',0,0,0,s);
}

const soft=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
// How far below their place the two far shores still are.
export const shoreDepth=p=>-154*(1-soft((p-2.923)/.048));
// The light of the end. Alone he is cold green iron in the dark. With the
// court around him the sky behind them turns red and they are shapes against it.
const coldKey=new Color(0x7dffcf),redRim=new Color(0xff4a32),flareTone=new Color(0xc8ffe8);
export function throneFinale(k,q,finish,spoilers=false,camera=null){
 const g=k.site(q,0,0,true),base=new Section();
 g.name='Seat above the road';g.userData.dynamic=true;
 mountain(base);
 // Keep the beacon on the exit lane just past the vault. This puts
 // the crossbar behind the travelling lens before the new world reveal.
 const beacon=new Section();
 for(const d of sides){
  beacon.block(obsidian,15+d*24,-14,-91,6,72,7);
  beacon.beam(bronze,[15+d*24,7,-88],[15+d*20,21,-88],1.1);
  stripe(beacon,gold,[15+d*24,8,-87.32],[15+d*20.1,20.8,-87.32],.52);
 }
 beacon.beam(metal,[-9,23,-91],[39,23,-91],2.7,2.6);
 stripe(beacon,gold,[-8,22.4,-89.61],[38,22.4,-89.61],.53);
 for(const d of sides){
  beacon.beam(0x634851,[15+d*1.2,25,-90],[15+d*10,30,-91],2.2);
  stripe(beacon,gold,[15+d*2.3,25.4,-88.91],[15+d*9.75,29.7,-89.76],.52);
 }
 beacon.face(mint,[12.6,25.25,-89.02],[15,28.85,-89.02],[17.4,25.25,-89.02],[15,22.8,-89.02]);
 k.faces(k.node(g,-5.8,0,35,'Crown exit beacon'),beacon);
 k.faces(g,base);
 // Each seat in its own palette: the ivory one is dressed where it is made.
 const seat=spoilers?ivoryThrone():new Section();if(!spoilers)throne(seat);
 const rising=k.actor(g,'Throne rising like a sun',0,18,0,seat);
 const occupant=seatActor(k,rising,spoilers);
 const stasis=spoilers?spoilerCourt(k,g,rising):null;
 const planet=makePlanet(k,g),banks=citadels(k,g);
 const end={e:0,lens:new Vector3()},mask=new Vector3(),globe=[];
 planet.traverse(o=>{if(o.material?.color)globe.push([o.material,o.material.color.clone()])});
 function update(p,light){
  const t=Math.max(0,Math.min(1,(p-2.846)/.086)),rise=t*t*(3-2*t);
  rising.position.y=18+9*rise;
  end.e=lap3EndTime(p);
  if(end.e>0){
   g.updateMatrixWorld(true);
   if(camera)end.lens.copy(camera.position);
   else g.localToWorld(end.lens.set(-2,107.8,60));
  }
  occupant.update(p,rise,end.e>0?end:null);
  stasis?.(p,end.e);
  planet.rotation.set(.28,.16+.37*rise,0);
  // The last keystone opens onto the new coast, already settled before
  // the travelling lens emerges. Keep the view of the globe clear.
  banks.position.y=shoreDepth(p);
  banks.visible=p>2.923;
  // The crown catches the key on the rise. Below it the same light
  // sweeps along the vault and warms at the exit, before open sky.
  if(light&&end.e>0){
   // The one light of the end sits in front of the mask, a little above it,
   // and brightens as the lens comes up to him. With the court it moves
   // behind them, so that they stand dark against red.
   const e=end.e,find=soft((e-3.4)/3.2),flare=soft((e-11.15)/.2)*(1-.6*soft((e-11.5)/1.1));
   occupant.face.getWorldPosition(mask);
   g.worldToLocal(mask);
   if(spoilers){
    g.localToWorld(light.position.set(mask.x+5,mask.y+9,mask.z+16));
    light.color.copy(redRim).lerp(flareTone,.12*flare);
    light.intensity=(80+760*find-200*soft((e-7)/4))*(1+.18*flare);
   }else{
    g.localToWorld(light.position.set(mask.x-4,mask.y+8,mask.z+17));
    light.color.copy(coldKey).lerp(flareTone,.15*flare);
    // Nearer the mask the same light would burn the iron white: let it ease.
    light.intensity=(60+780*find-260*soft((e-7)/4))*(1+.2*flare);
   }
  }else if(light&&p>2.846&&p<2.992){
   if(p<2.95){
    const fade=Math.min(1,(2.95-p)/.018);
    g.localToWorld(light.position.set(-9,93+9*rise,33));
    light.color.set(spoilers?0xffdfba:0xffc987);light.intensity=(spoilers?150:465)*rise*fade;
    // The first part of the crane belongs to the gate, not to the seat.
    if(p<2.8935){
     const hold=1-soft((p-2.8855)/.008);
     g.localToWorld(light.position.set(...(spoilers?[25,33,72]:[0,40,68])));
     light.color.set(spoilers?0x7dffc6:0x8ff0cb);
     light.intensity=(spoilers?52:150)*soft((p-2.848)/.014)*hold;
    }else light.intensity*=soft((p-2.8935)/.012);
   }else{
    const u=Math.min(1,(p-2.95)/.04);
    g.localToWorld(light.position.set(0,14,57-110*u));
    light.color.setRGB(.24+.76*u,1-.34*u,.78-.46*u);
    light.intensity=505*Math.sin(Math.PI*u);
   }
  }
  // The new world at his shoulder dims with everything else.
  const dim=1-(spoilers?.35:.5)*soft((end.e-.4)/4.8);
  for(const [paint,home] of globe)paint.color.copy(home).multiplyScalar(dim);
  g.visible=p>=2.793&&p<=finish;
 }
 return {update,hand:occupant.hand,face:occupant.face,g};
}
