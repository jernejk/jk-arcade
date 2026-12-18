// The crown mountain, a real road cut, and a living new world on the
// far side. All are original fan staging, separate from the broken Earth.
import {Section,TAU,sides} from './city-geometry.mjs';
import {disc} from './doom-cast-forms.mjs';
import {completedWorld,dressWorldRock} from './doom-battleworld-assembly.mjs';

const obsidian=0x1b212c,stone=0x49465a,slate=0x6a6485,jade=0x305c52,metal=0x929daa,bronze=0x997257;
const gold='#ffcd83',mint='#a7f1cf',lavender='#d595d6';

// Flat inlay rather than a full beam: fewer hidden faces on dense stone.
function stripe(s,c,a,b,width){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
 const x=-dy*width/(2*d),y=dx*width/(2*d);
 s.face(c,[a[0]+x,a[1]+y,a[2]],[b[0]+x,b[1]+y,b[2]],
   [b[0]-x,b[1]-y,b[2]],[a[0]-x,a[1]-y,a[2]]);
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
   s.face([bronze,metal,obsidian],[d*4,h-.6,z+1.6],[0,h+.9,z+1.6],[0,h-4.8,z+1.6]);
   s.face(j<2?mint:gold,[d*2,h-.65,z+1.73],[0,h+.4,z+1.73],[0,h-3.2,z+1.73]);
  }
 }
}

function makePlanet(k,parent){
 const s=new Section(),radius=completedWorld(s);
 const world=k.actor(parent,'Battleworld · intact world behind the crown',45,179,-228,s);
 world.children[0].geometry.scale(66/radius,66/radius,66/radius);
 world.userData.opticalOnly=true; // purely celestial; well outside and above the route
 dressWorldRock(world);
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
function seatActor(k,parent){
 const coat=new Section(),hood=new Section(),sceptre=new Section();
 for(const d of sides){
  coat.face([jade,obsidian,jade,stone],[0,4,5],[d*10,2,5],[d*12,16,1],[0,15,3]);
  coat.face(obsidian,[d*10,2,5],[d*11,3,-5],[d*12,16,-4],[d*12,16,1]);
  coat.face(stone,[0,15,3],[d*12,16,1],[d*6,22,-1],[0,19,4]);
  coat.face(stone,[d*2,4,5.08],[d*7,4,5.08],[d*6,9,4.5],[d*3,8,4.7]);
  coat.face(metal,[d*6,5,5.4],[d*9,5,5.1],[d*10,2,5.8],[d*6,1.4,5.85]);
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
 const sitter=k.actor(parent,'Doom seated above the vault',0,61,13,coat);
 const face=k.actor(sitter,'Throne occupant · green hood',0,23,0,hood);
 sceptre.face(obsidian,[-1.6,-1.6,0],[1.75,-1.6,0],[1.4,8,3.5],[-1.13,8.1,3.6]);
 sceptre.face(metal,[-1.75,-1.6,.13],[1.66,-1.6,.13],[1.4,8,3.62],[-1.22,8.1,3.72]);
 sceptre.face(metal,[-1.24,8.08,3.77],[1.41,7.96,3.77],[2,10.8,4.4],[-1.45,11.2,4.4]);
 stripe(sceptre,gold,[.02,1,1.4],[.1,10.25,4.52],.31);
 const hand=k.actor(sitter,'Throne occupant · resting gauntlet',10,6,1.6,sceptre);
 function update(p,rising){
  const soft=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  const inhale=soft((p-2.858)/.018),recognize=soft((p-2.872)/.038),settle=soft((p-2.910)/.021);
  sitter.rotation.set(.13*(1-inhale)-.26*(recognize-settle),-.19*(1-recognize),.095*(recognize-settle));
  face.rotation.set(.20*(1-recognize)-.26*recognize+.15*settle,.35*(1-recognize)-.04*settle,0);
  hand.rotation.set(.89-.70*recognize+.57*settle,.09+.30*(recognize-settle),-.31+.48*(recognize-settle));
  // The throne carries the actor; this small shift only settles the weight
  // onto the seat as the stage finishes moving.
  sitter.position.y=61+.63*(recognize-settle)*rising;
 }
 return {hand,update};
}

export function throneFinale(k,q,finish){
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
 const seat=new Section();throne(seat);
 const rising=k.actor(g,'Throne rising like a sun',0,18,0,seat);
 const occupant=seatActor(k,rising);
 const planet=makePlanet(k,g);
 function update(p,light){
  const t=Math.max(0,Math.min(1,(p-2.846)/.086)),rise=t*t*(3-2*t);
  rising.position.y=18+9*rise;
  occupant.update(p,rise);
  planet.rotation.set(.28,.16+.37*rise,0);
  // The crown catches the key on the rise. Below it the same light
  // sweeps along the vault and warms at the exit, before open sky.
  if(light&&p>2.846&&p<2.992){
   if(p<2.95){
    const fade=Math.min(1,(2.95-p)/.018);
    g.localToWorld(light.position.set(-9,93+9*rise,33));
    light.color.set(0xffc987);light.intensity=465*rise*fade;
   }else{
    const u=Math.min(1,(p-2.95)/.04);
    g.localToWorld(light.position.set(0,14,57-110*u));
    light.color.setRGB(.24+.76*u,1-.34*u,.78-.46*u);
    light.intensity=505*Math.sin(Math.PI*u);
   }
  }
  g.visible=p>=2.793&&p<=finish;
 }
 return {update,hand:occupant.hand,g};
}
