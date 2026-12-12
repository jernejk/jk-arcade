import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';

// All gates share a pair of vertex-coloured meshes. Only the next two
// are visible. The gold inset matches the scoring window exactly.
function arch({radius:r,core},tint){
 const metal='#192646',edge='#ffd369',pearl='#fff7dc';
 const b=new Section(),frame=new T.Group();
 const arc=(u,depth)=>[r*Math.cos(u),1.8+3.1*Math.sin(u),depth];
 for(let i=0;i<20;i++){
  const u=i*Math.PI/20,v=(i+1)*Math.PI/20;
  b.beam(metal,arc(u,0),arc(v,0),.47,.6);
  b.beam(i%5? tint:pearl,arc(u,.32),arc(v,.32),.22,.12);
 }
 // Second rail gives the arch depth and doubles as a landing light.
 for(let i=0;i<12;i++){
  const u=i*Math.PI/12,v=(i+1)*Math.PI/12;
  b.beam(i%3?tint:edge,arc(u,-1.1),arc(v,-1.1),.14);
 }
 for(const s of [-1,1]){
  const x=r*s;
  b.block(metal,x,.98,0,.46,1.95,.61);
  b.block(tint,x,1,.32,.24,1.87,.12);
  b.block(edge,x,.4,0,.7,.65,.99);
  b.beam(tint,[x,.18,-1],[x,.18,3.5],.24);
  // Paired chevrons point through the opening.
  for(let y of [1.52,2.7]){
   b.beam(tint,[x+s*1.15,y+.39,0],[x+s*.58,y,0],.18);
   b.beam(tint,[x+s*1.15,y-.39,0],[x+s*.58,y,0],.18);
  }
  b.beam(edge,[core*s,.36,.02],[core*s*.65,.36,2],.12);
  b.beam(pearl,[0,5.65,.35],[s*.62,5,.35],.21);
  b.beam(edge,[0,4.35,.35],[s*.62,5,.35],.21);
 }
 b.block(tint,0,.26,0,r*2,.07,.71);
 b.block(edge,0,.31,0,core*2,.06,.86);
 b.lights.mesh(frame,new T.MeshBasicMaterial({vertexColors:true}));
 const star=new T.Mesh(new T.OctahedronGeometry(.67),new T.MeshBasicMaterial({color:edge}));
 star.scale.y=1.48;star.position.y=1.9;
 frame.add(star);
 return frame;
}

// A single short-lived burst rolls along with the pilot. No extra pass over
// the colour buffer, and the camera never has to fly through a solid panel.
function flourish(root){
 const b=new Section(),group=new T.Group();
 for(let i=0;i<26;i++){
  const angle=i*Math.PI*2/26,dx=Math.cos(angle),dy=Math.sin(angle);
  if(dy<-.28)continue;
  const point=(r,z)=>[dx*r*1.35,dy*r,z];
  b.beam(i%2?'#ffdc75':'#fff6dc',point(1.21,.4),point(1.44,-.15),.044);
  if(i%3===0)b.beam('#78fff7',point(1.47,-.25),point(1.8,-.94),.032);
 }
 const paint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 b.lights.mesh(group,paint);
 group.visible=false;
 root.add(group);
 return (course,a,p)=>{
  group.visible=p>=0&&p<1;
  if(!group.visible)return;
  const f=course.at(a.s+3+7*p,a.x,1.68);
  group.position.copy(f.p);group.quaternion.copy(f.q);
  group.scale.setScalar(1.02+3.8*(1-(1-p)**2));
  paint.opacity=(1-p)**1.4;
 };
}

export function arches(root,race){
 const relay=race.relay;
 const tint={brisbane:'#59fff0',maribor:'#f5a9ff',celje:'#89ddff',melbourne:'#ffae78',sydney:'#76fff4',asgard:'#fff689',atlantis:'#ff8bd5',wakanda:'#d895ff'}[race.course.id];
 const first=arch(relay.gates[0],tint);
 const models=relay.gates.map((g,i)=>{
  const mesh=i===0?first:first.clone();
  const f=race.course.at(g.s,g.x);
  mesh.position.copy(f.p);mesh.quaternion.copy(f.q);
  mesh.visible=false;
  root.add(mesh);
  return mesh;
 });
 const burst=flourish(root);
 let last=0,centre=-1;
 return (t,s,motion,review)=>{
  if(last!==relay.marks.length){
   last=relay.marks.length;
   if(relay.marks[last-1]===2)centre=race.time;
  }
  burst(race.course,race.me,motion&&!race.done?(race.time-centre)/.54:1);
  for(const [i,mesh] of models.entries()){
   const distance=relay.gates[i].s-s;
   mesh.visible=review?review.index===i:!race.done&&i>=relay.marks.length&&i<relay.marks.length+2&&distance<280;
   if(!mesh.visible)continue;
   const core=mesh.children[1];
   core.visible=!review||distance>4;
   core.rotation.y=motion?t*2.1:0;core.position.y=1.95+(motion?.18*Math.sin(t*4.8):0);
  }
 };
}
