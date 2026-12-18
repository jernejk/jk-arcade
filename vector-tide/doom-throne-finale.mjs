// The crown mountain, a real road cut, and a living new world on the
// far side. All are original fan staging, separate from the broken Earth.
import {Section,TAU,sides} from './city-geometry.mjs';
import {disc} from './doom-cast-forms.mjs';
import {dressWorldRock} from './doom-battleworld-assembly.mjs';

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
  [25,28,33,68,68],[26,29,38,78,81],[26,30,42,84,92],[29,32,40,75,79]
 ];
 const bore=(i,z)=>{
  const [base,shoulder,top]=profiles[z];
  return [[-base,-2],[-base,18],[-shoulder+8,top-4],[0,top],
   [shoulder-8,top-4],[base,18],[base,-2]][i].concat(depth[z]);
 };
 const rim=(i,z)=>{
  const [base,,,wide,peak]=profiles[z];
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
  s.beam(bronze,[d*32,1,46],[d*34,27,46],3.1,.9);
  s.beam(gold,[d*32,2,46.6],[d*34,26,46.6],.35,.28);
  s.beam(lavender,[d*55,8,38],[d*67,20,20],.22);
  for(let z=0;z<depth.length-1;z++){
   const h=profiles[z][2]-4,hh=profiles[z+1][2]-4;
   stripe(s,mint,[d*(profiles[z][1]-8),h-.55,depth[z]],[d*(profiles[z+1][1]-8),hh-.55,depth[z+1]],.36);
  }
 }
 // Metallic chamfers hang from a solid slab, never over the ship envelope.
 for(const z of [42,21,-7,-33]){
  for(const d of sides){
   s.beam(metal,[d*25,3,z],[d*24.5,19,z],1.7,1.8);
   s.beam(bronze,[d*24.5,19,z],[d*19,29,z],1.5,1.6);
   stripe(s,gold,[d*24,12,z+.91],[d*24,19,z+.91],.24);
  }
  s.beam(stone,[-19,29,z],[0,33,z],1.4,1.1);
  s.beam(stone,[0,33,z],[19,29,z],1.4,1.1);
 }
}

function makePlanet(k,parent){
 const s=new Section(),n=24,m=10,r=66;
 // Terrain districts stitched around a complete globe, deliberately not
 // Earth's blue oceans and fractured continental silhouette. All terrain
 // is actual spherical geometry; changing camera angle preserves the limb.
 const land=[[39,85,76],[91,55,96],[160,98,71],[60,79,117],[148,108,94],[62,97,72]];
 const seeds=[[0,.1,2],[.55,-.49,4],[1.08,.56,1],[1.44,-.21,3],[2.4,.01,5],[2.84,.76,2],[3.01,-.48,4],
  [3.88,.28,5],[4.58,-.53,3],[4.85,.36,0],[5.32,-.24,2],[5.58,.73,1],[5.94,-.21,0]];
 const pt=(a,b,rr=r)=>[rr*Math.cos(b)*Math.sin(a),rr*Math.sin(b),rr*Math.cos(b)*Math.cos(a)];
 const rgb=(c,f)=>'#'+c.map(x=>Math.round(Math.max(0,Math.min(255,x*f))).toString(16).padStart(2,'0')).join('');
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const a=i*TAU/n,b=(i+1)*TAU/n,lo=(j/m-.5)*Math.PI,hi=((j+1)/m-.5)*Math.PI;
  const u=(a+b)/2,v=(lo+hi)/2;
  let patch=0,best=-10;
  for(const [lon,lat,id] of seeds){
   const d=Math.cos(lon-u)*Math.cos(lat)*Math.cos(v)+Math.sin(v)*Math.sin(lat)
    +.074*Math.cos(i*2.399+j*1.31+id*5.83);
   if(d>best){best=d;patch=id;}
  }
  const polar=Math.max(0,Math.min(.42,(Math.abs(v)-.96)*.95));
  const tint=([lon,lat])=>{
   const sun=.89*Math.cos(lon+.77)*Math.cos(lat)+.43*Math.sin(lat);
   const relief=.94+.08*Math.sin(lon*11+lat*15)*Math.cos(lat*21-lon*3);
   const facets=.97+.07*Math.cos(i*2.65+j*1.37+patch);
   const shade=.46+.90*Math.max(0,sun)+.13*Math.max(0,-sun)**3;
   const stone=land[patch].map((x,c)=>x+([170,142,150][c]-x)*polar);
   return rgb(stone,shade*relief*facets);
  };
  const corners=[[a,lo],[b,lo],[b,hi],[a,hi]];
  s.face(corners.map(tint),...corners.map(([x,y])=>pt(x,y)));
 }
 // Three latitude-like sutures drift across the luminous patchwork. They
 // sit just clear of the surface, not on a billboard in front of the room.
 for(const [base,drift,c] of [[-.38,.115,'#a67261'],[.29,.137,'#609b89']]){
  for(let i=0;i<24;i++){
   const a=i*TAU/24,b=(i+1)*TAU/24,v=x=>base+drift*Math.sin(3*x+.25)+.045*Math.sin(x*7);
   s.face(c,pt(a,v(a),r*1.006),pt(b,v(b),r*1.006),pt(b,v(b)+.010,r*1.006),pt(a,v(a)+.010,r*1.006));
  }
 }
 // A sparse debris belt with separated inside/outside lanes gives the
 // full silhouette a wholly different read from the earlier broken Earth.
 for(const [radius,width,c] of [[88,.62,'#b07d97']]){
  const point=(q,dr)=>{const a=q*TAU/28,x=(radius+dr)*Math.cos(a),z=(radius+dr)*Math.sin(a);
   return [x,.31*z+.13*x,z*.90];};
  for(let i=0;i<28;i++)if(i%13!==0)s.face(c,point(i,0),point(i+1,0),point(i+1,width),point(i,width));
 }
 const world=k.actor(parent,'Battleworld · intact world behind the crown',45,179,-228,s);
 world.userData.opticalOnly=true; // purely celestial; well outside and above the route
 dressWorldRock(world);
 // Celestial paint belongs in the far sky, not the dust fog at the road.
 world.traverse(mesh=>{if(mesh.material){mesh.material=mesh.material.clone();mesh.material.fog=false;}});
 return world;
}

function throne(s){
 // Furniture scale is intentionally architectural: a pair of jutting arms,
 // a seat platform, a deep high back and the green face on the crown.
 s.block(obsidian,0,56,7,42,7,19);
 s.block(bronze,0,60,4,36,2.4,19);
 s.block(jade,0,75,-4,31,26,6);
 s.block(obsidian,0,90,-4.2,32,6,6.6);
 s.face(slate,[-17,87,-.83],[0,111,-.83],[17,87,-.83],[0,66,-.83]);
 s.face(jade,[-11,86,-.72],[0,103,-.72],[11,86,-.72],[0,73,-.72]);
 for(const d of sides){
  s.block(stone,d*20,66,5,8,13,19);
  s.beam(metal,[d*22,72,12],[d*15,79,-2],4.27);
  s.beam(gold,[d*16,67,12],[d*19,73,5],.50);
  s.beam(bronze,[d*13,79,-.68],[d*17,90,-.68],.58);
 }
 disc(s,'#ffe0a5',0,98,-.35,1.52,1.52,8);
}

// Seat the ruler in front of the existing high back, not painted onto
// it. A separate face and forearm give the throne rise one motivated beat.
function seatActor(k,parent){
 const coat=new Section(),hood=new Section(),sceptre=new Section();
 for(const d of sides){
  coat.face(jade,[0,4,5],[d*10,2,5],[d*12,16,1],[d*6,22,-1],[0,15,3]);
  coat.face(obsidian,[d*10,2,5],[d*11,3,-5],[d*12,16,-4],[d*12,16,1]);
  coat.face(stone,[0,15,3],[d*12,16,1],[d*6,22,-1],[0,19,4]);
  coat.face(stone,[d*2,4,5.08],[d*7,4,5.08],[d*6,9,4.5],[d*3,8,4.7]);
  coat.face(metal,[d*6,5,5.4],[d*9,5,5.1],[d*10,2,5.8],[d*6,1.4,5.85]);
  hood.face(obsidian,[0,11,-1],[d*7,3,-2],[d*6,-4,-1],[0,-5,3]);
  hood.face(jade,[0,11,-1],[d*6,5,2],[d*6,-4,1],[0,3,4]);
  hood.face(metal,[0,8,2.8],[d*4.1,3,4.05],[d*3,-3,4.05],[0,-4,4.55]);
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
 return (p,rising)=>{
  const soft=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  const inhale=soft((p-2.858)/.018),recognize=soft((p-2.872)/.038),settle=soft((p-2.910)/.021);
  sitter.rotation.set(.13*(1-inhale)-.26*(recognize-settle),-.19*(1-recognize),.095*(recognize-settle));
  face.rotation.set(.20*(1-recognize)-.26*recognize+.15*settle,.35*(1-recognize)-.04*settle,0);
  hand.rotation.set(.89-.70*recognize+.57*settle,.09+.30*(recognize-settle),-.31+.48*(recognize-settle));
  // The throne carries the actor; this small shift only settles the weight
  // onto the seat as the stage finishes moving.
  sitter.position.y=61+.63*(recognize-settle)*rising;
 };
}

export function throneFinale(k,q,finish){
 const g=k.site(q,0,0,true),base=new Section();
 g.name='Seat above the road';g.userData.dynamic=true;
 mountain(base);
 // Keep the beacon on the exit lane just past the vault. This puts
 // the crossbar behind the travelling lens before the new world reveal.
 const beacon=new Section();
 for(const d of sides){
  beacon.block(obsidian,15+d*24,9,-91,6,22,7);
  beacon.beam(bronze,[15+d*24,7,-88],[15+d*20,21,-88],1.1);
  beacon.beam(gold,[15+d*24,8,-87.65],[15+d*20.1,20.8,-87.65],.41);
 }
 beacon.beam(metal,[-9,23,-91],[39,23,-91],2.7,2.6);
 beacon.beam(gold,[-8,22.4,-89.61],[38,22.4,-89.61],.37);
 for(const d of sides){
  beacon.beam(0x634851,[15+d*1.2,25,-90],[15+d*10,30,-91],2.2);
  beacon.beam(gold,[15+d*2.3,25.4,-89.1],[15+d*9.75,29.7,-89.9],.35);
 }
 beacon.face(mint,[12.6,25.25,-89.02],[15,28.85,-89.02],[17.4,25.25,-89.02],[15,22.8,-89.02]);
 k.faces(k.node(g,-5.8,0,35,'Crown exit beacon'),beacon);
 k.faces(g,base);
 const seat=new Section();throne(seat);
 const rising=k.actor(g,'Throne rising like a sun',0,18,0,seat);
 const occupant=seatActor(k,rising);
 const planet=makePlanet(k,g);
 return p=>{
  const t=Math.max(0,Math.min(1,(p-2.846)/.086)),rise=t*t*(3-2*t);
  rising.position.y=18+9*rise;
  occupant(p,rise);
  planet.rotation.y=.16+.37*rise;
  g.visible=p>=2.793&&p<=finish;
 };
}
