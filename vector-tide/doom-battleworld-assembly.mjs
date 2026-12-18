// Two crust plates are literally shared by both shots. Their edges nest into
// openings in the new globe; these are not arbitrary props in the next scene.
import {Section,TAU} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';
import {Color,Quaternion,DataTexture,RGBAFormat,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
 Float32BufferAttribute} from './three.mjs';

const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const ramp=(p,a,b)=>ease((p-a)/(b-a));
const mint='#73e8be',warm='#ffc687';
const r=30,n=14,m=10;
const slots=[
 {cells:[[5,5],[5,6],[5,7],[6,5],[6,6]],colors:['#55848c','#648c75','#82a184','#6d9586'],from:[-35,22,27],
  offset:[-42,39,21],turn:[.32,-.68,-.73],first:2.683,last:2.722},
 {cells:[[8,3],[9,3],[8,4],[9,4],[9,5]],colors:['#bd845d','#b35f73','#cd9269','#b87482'],from:[28,-14,34],
  offset:[-5,-24,44],turn:[-.50,.60,.92],first:2.696,last:2.735}
];
const point=(i,j)=>{
 const a=(i/n-.5)*TAU,b=(j/m-.5)*Math.PI;
 return v(r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a));
};
const pigment=new Color(),paint=(c,p)=>{
 const key=(.82*p.z+.43*p.y-.37*p.x)/r;
 return '#'+pigment.set(c).multiplyScalar(.23+1.32*Math.max(0,key)).getHexString();
};
const key=([i,j])=>i+'/'+j;
const tessellation=slots.map(({cells})=>new Set(cells.map(key)));
const face=(i,j,w=1)=>[[i,j],[i+w,j],[i+w,j+1],[i,j+1]];
const midOcean=['#a4634c','#654984','#55846e','#3d6270'];
const poles=['#554470','#834e70','#c5887e','#aa8395'];

// One set of districts at both distances. Subdivide the longitude
// on the large final limb without moving a single border or socket.
function crust(s,closed){
 const steps=closed?2:1;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(tessellation.some(slot=>slot.has(key([i,j]))))continue;
  const patch=Math.floor((i+1.12*Math.sin(j*1.8))/2.8)+Math.floor((j+.74*Math.cos(i*2))/2.9)*3;
  const color=j<3?poles[(i+j)%2]:j>7?poles[2+(i+j)%2]:midOcean[(patch+4)%4];
  for(let t=0;t<steps;t++){
   const cell=face(i+t/steps,j,1/steps);
   if(j===0)cell.splice(1,1);
   if(j===m-1)cell.pop();
   const points=cell.map(([a,b])=>point(a,b));
   s.face(points.map(p=>paint(color,p)),...points.map(p=>p.toArray()));
  }
 }
}

// Cancel internal edges so each whole plate gets one uninterrupted
// weld. Run it on the outward face so it still reads after docking.
function inlay(s,slot,index,midpoint,closed){
 const rim=new Map(),steps=closed?2:1;
 for(const [k,[i,j]] of slot.cells.entries())for(let t=0;t<steps;t++){
  const cell=face(i+t/steps,j,1/steps),points=cell.map(([a,b])=>point(a,b));
  s.face(points.map(p=>paint(slot.colors[k%slot.colors.length],p)),...points.map(p=>p.sub(midpoint).toArray()));
  for(let e=0;e<4;e++){
   const a=cell[e],b=cell[(e+1)%4],id=[key(a),key(b)].sort().join('-');
   if(rim.has(id))rim.delete(id);else rim.set(id,[a,b,cell[(e+3)%4],cell[(e+2)%4]]);
  }
 }
 for(const [a,b,c,d] of rim.values()){
  const f=([i,j],scale)=>point(i,j).multiplyScalar(scale).sub(midpoint).toArray();
  const lip=([i,j],[u,v])=>f([i+(u-i)*.065,j+(v-j)*.065],1.009);
  if(!closed)s.face(index?'#8d5459':'#44747d',f(a,1),f(b,1),f(b,.84),f(a,.84));
  s.face(index?warm:mint,f(a,1.009),f(b,1.009),lip(b,d),lip(a,c));
 }
}
function orbit(s){
 const rim=(j,radius)=>{
  const a=j*TAU/28,x=radius*Math.cos(a),z=radius*Math.sin(a);
  return [x,.31*z+.13*x,z*.90];
 };
 for(let i=0;i<28;i++){
  if(i%14!==3)s.face(['#b47384',warm,warm,'#b47384'],rim(i,39),rim(i+1,39),rim(i+1,40.1),rim(i,40.1));
  if(i%7<4)s.face(mint,rim(i,41),rim(i+1,41),rim(i+1,41.4),rim(i,41.4));
 }
}
export function completedWorld(s){
 crust(s,true);
 slots.forEach((slot,i)=>inlay(s,slot,i,v(),true));
 orbit(s);
 return r;
}

function plate(k,parent,slot,index){
 const terrain=slot.cells.map(([i,j])=>face(i,j));
 const vertices=terrain.flat().map(([i,j])=>point(i,j));
 const midpoint=vertices.reduce((p,x)=>p.add(x),v(0,0,0)).multiplyScalar(1/vertices.length);
 const sect=new Section();
 inlay(sect,slot,index,midpoint,false);
 const actor=k.actor(parent,index?'Copper fork · shared Earth crust':'Teal ridge · shared Earth crust',0,0,0,sect);
 dressWorldRock(actor,midpoint.toArray());
 return {actor,midpoint};
}

// Peel the fork off the near limb. Turn its amber face down as the
// pilot catches up, then pitch it into the front of the shield landing.
function crossing(plate,earth,course,landing){
 const {actor,midpoint}=plate,origin=v(...slots[1].from);
 const normal=midpoint.clone().normalize(),forward=v(0,0,1),axis=v(1,0,0);
 const peel=new Quaternion().setFromUnitVectors(normal,origin.clone().normalize());
 const flat=new Quaternion().setFromUnitVectors(normal,forward);
 const local=actor.parent.quaternion.clone().invert(),flight=new Quaternion(),tilt=new Quaternion();
 const target=v(),impact=v(),restPoint=v(),vertex=v();
 const restScale=.54;
 const restLocal=new Quaternion().setFromAxisAngle(axis,-.18)
  .multiply(new Quaternion().setFromAxisAngle(forward,-.37)).multiply(flat);
 const rest=landing.parent.quaternion.clone().multiply(restLocal);
 // Set the actual lowest corner on the moving wharf, rather than
 // leaving the recognizable sheet balanced at the height of its pivot.
 let floor=0;
 for(const mesh of actor.children){
  const positions=mesh.geometry?.attributes.position;
  if(!positions)continue;
  for(let i=0;i<positions.count;i++)floor=Math.min(floor,vertex.fromBufferAttribute(positions,i).applyQuaternion(restLocal).y*restScale);
 }
 return (p,light)=>{
  const release=ramp(p,2.130,2.165),carry=ramp(p,2.172,2.184);
  earth.localToWorld(target.copy(origin).multiplyScalar(.80+.55*release));
  actor.quaternion.copy(earth.quaternion).multiply(peel);
  if(carry){
   const catchUp=ramp(p,2.187,2.222),surge=ramp(p,2.222,2.250);
   const fall=ramp(p,2.247,2.268),bank=ramp(p,2.194,2.219)*(1-ramp(p,2.227,2.249));
   const f=course.at(p*course.length+76-74*catchUp+97*surge,-10*(1-catchUp)+9*surge,30-11*catchUp+16*surge);
   landing.localToWorld(impact.set(0,3,0));
   target.lerp(f.p.lerp(impact,fall),carry);
   target.y+=68*fall*(1-fall); // clear the outside rail before descending
   flight.copy(f.q).slerp(landing.parent.quaternion,fall)
    .multiply(tilt.setFromAxisAngle(axis,.48+1.09*bank+.33*fall))
    .multiply(tilt.setFromAxisAngle(forward,-.40+.72*catchUp-.56*surge)).multiply(flat);
   actor.quaternion.slerp(flight,carry);
   if(light&&p<2.266){
    light.position.copy(target);light.position.y-=8;
    light.color.set(warm);light.intensity=690*carry*(1-ramp(p,2.257,2.266));
   }
  }
  const settle=ramp(p,2.266,2.291),airScale=.91+.26*ramp(p,2.126,2.212);
  if(settle){
   landing.localToWorld(restPoint.set(12,-floor+.025,-7.1));
   target.lerp(restPoint,settle);
   actor.quaternion.slerp(rest,settle);
  }
  actor.quaternion.premultiply(local);
  actor.parent.worldToLocal(actor.position.copy(target));
  actor.scale.setScalar(airScale+(restScale-airScale)*settle);
 };
}

export function battleworldAssembly(k,earth,anchor,{course,impact,pair,throne}){
 const g=k.site(.724,-65,59),core=new Section();
 g.name='Battleworld · assembly';
 g.userData.dynamic=true;
 crust(core,false);
 const globe=k.actor(g,'New globe · two open crust sockets',0,0,-15,core);
 dressWorldRock(globe);
 const belt=new Section();
 orbit(belt);
 const ring=k.actor(globe,'Orbital signature of the new Battleworld',0,0,0,belt);
 const tiles=slots.map((slot,i)=>plate(k,g,slot,i));
 const fly=course&&crossing(tiles[1],earth,course,impact);
 const lines=tiles.map(()=>Array.from({length:3},()=>{
  const strand=k.block(g,mint,0,0,0,1,1,1);strand.name='Doom’s binding thread';
  strand.userData.opticalOnly=true;strand.visible=false;
  return strand;
 }));
 const home=g.position.y;
 const target=v(0,0,0),pull=v(0,0,0),root=v(0,0,0),curve=v(0,0,0),next=v(0,0,0),edge=v(0,0,0),up=v(0,1,0);
 function bind(i,end,width){
  edge.copy(root);
  for(const [j,strand] of lines[i].entries()){
   strand.visible=width>.01;
   if(!strand.visible)continue;
   const t=(j+1)/3;
   next.copy(root).multiplyScalar((1-t)**2).addScaledVector(curve,2*t*(1-t)).addScaledVector(end,t*t);
   strand.position.copy(edge).lerp(next,.5);
   pull.subVectors(next,edge);
   strand.scale.set(width,pull.length(),width);
   strand.quaternion.setFromUnitVectors(up,pull.normalize());
   edge.copy(next);
  }
 }
 const wrist=v(),socket=v();
 function lace(p){
  // Cross from each keel to the opposite rim. The two upper knots
  // coincide when the edges meet. Draw that knot to the moving hand,
  // then cinch the loose ends along the gold lines of the vault.
  const lift=ramp(p,2.853,2.862),seat=ramp(p,2.858,2.865),seal=ramp(p,2.879,2.950);
  const width=(1.65-.61*seat)*ramp(p,2.745,2.753)*(1-ramp(p,2.94,2.953));
  if(lift)throne.hand.localToWorld(wrist.set(0,10.6,4.2));
  for(const [i,{island,tip,side}] of pair.entries()){
   if(seat<1){
    island.localToWorld(root.copy(tip));
    const other=pair[1-i];
    other.island.localToWorld(target.copy(other.corner));
    if(lift)target.lerp(wrist,lift);
   }else target.copy(wrist);
   if(seat){
    throne.g.localToWorld(socket.set(side*44*(1-seal),36.5+18*seal,46.56));
    if(seat<1)root.lerp(socket,seat);else root.copy(socket);
   }
   curve.copy(root).lerp(target,.5);
   if(seat<1)curve.add(pull.set(0,-17,24).applyQuaternion(island.parent.quaternion).multiplyScalar(1-seat));
   if(seat)curve.add(pull.set(side*18*(1-seal),9,25).applyQuaternion(throne.g.quaternion).multiplyScalar(seat));
   g.worldToLocal(root);g.worldToLocal(curve);g.worldToLocal(target);
   bind(i,target,width);
  }
 }
 return (p,light)=>{
  const broken=p>=2.10&&p<2.23,assembly=p>=2.654&&p<2.798;
  const airborne=!!fly&&p>=2.10&&p<2.358,stitching=!!course&&p>2.745&&p<2.953;
  g.visible=broken||assembly||airborne||stitching;
  if(!g.visible)return;
  globe.visible=assembly;
  g.position.y=home+(assembly?-101*(1-ramp(p,2.654,2.707))-94*ramp(p,2.767,2.798):0);
  globe.scale.setScalar(.81+.19*ramp(p,2.685,2.737));
  const spin=ramp(p,2.738,2.78)*.28;
  globe.rotation.y=spin;
  ring.visible=assembly&&p>=2.735;
  ring.scale.setScalar(.81+.19*ramp(p,2.735,2.750));
  for(const [i,{actor,midpoint}] of tiles.entries()){
   const {from,offset,turn,first,last}=slots[i];
   actor.visible=assembly||broken||(airborne&&i===1);
   if(broken||airborne){
    lines[i].forEach(x=>x.visible=false);
    if(airborne&&i===1){fly(p,light);continue;}
    earth.localToWorld(target.set(...from));
    g.worldToLocal(actor.position.copy(target));
    actor.rotation.set(-.22+.35*ramp(p,2.109,2.22),.19+i*.22+.59*ramp(p,2.195,2.252),.42-i*.89);
    actor.scale.setScalar(.91+(.19+i*.07)*ramp(p,2.126,2.228));
   }else if(assembly){
    const progress=ramp(p,first,last),loose=1-progress;
    globe.localToWorld(target.copy(midpoint));g.worldToLocal(target);
    actor.position.copy(target).addScaledVector(pull.set(...offset),loose);
    actor.rotation.set(turn[0]*loose,spin+turn[1]*loose,turn[2]*loose);
    actor.scale.setScalar(globe.scale.x*(.84+.16*progress));
    if(stitching)continue;
    root.copy(anchor());g.worldToLocal(root);
    curve.copy(root).lerp(actor.position,.54);curve.y+=14-i*3;
    const tension=ramp(p,2.676,2.686)*(1-ramp(progress,.83,1));
    bind(i,actor.position,tension>.018?.25+.27*tension:0);
   }
  }
  if(stitching)lace(p);
 };
}

// Fine ridgelines and eroded rock, baked once into a small repeating map.
// Shared by the assembly fragments and the finished world; no new surfaces.
let patina;
function terrainMap(){
 if(patina)return patina;
 const w=256,h=128,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=x/w*Math.PI*2,b=y/h*Math.PI-Math.PI/2,
   X=Math.cos(a)*Math.cos(b),Y=Math.sin(b),Z=Math.sin(a)*Math.cos(b);
  const relief=Math.sin(19*X+9*Y+Math.sin(11*Y-8*Z)*2.4)*Math.cos(16*Z-16*Y+Math.sin(X*13)*1.9);
  const ridge=Math.pow(Math.abs(Math.sin(28*X+31*Y+11*Z+Math.sin(12*Z-X*5)*2.2)),10);
  const wear=Math.sin(59*Z-41*X+12*Y)*Math.cos(43*Y+19*X);
  const s=Math.round(219+17*relief-38*ridge+10*wear);
  const i=(y*w+x)*4;data.set([s,s,s,255],i);
 }
 patina=new DataTexture(data,w,h,RGBAFormat);
 patina.wrapS=RepeatWrapping;
 patina.magFilter=LinearFilter;patina.minFilter=LinearMipmapLinearFilter;
 patina.generateMipmaps=true;patina.needsUpdate=true;
 return patina;
}

export function dressWorldRock(group,center=[0,0,0]){
 const mesh=group.children.find(o=>o.isMesh),g=mesh.geometry,pos=g.getAttribute('position');
 const indices=g.getIndex().array,uv=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)+center[0],y=pos.getY(i)+center[1],z=pos.getZ(i)+center[2];
  uv[i*2]=Math.atan2(x,z)/(Math.PI*2)+.5;
  uv[i*2+1]=Math.asin(y/Math.hypot(x,y,z))/Math.PI+.5;
 }
 // A span across the texture seam must sample over the wrap, not across
 // the entire planet. Section vertices are private to each face.
 for(let i=0;i<indices.length;i+=3){
  const tri=[indices[i]*2,indices[i+1]*2,indices[i+2]*2];
  if(Math.max(...tri.map(j=>uv[j]))-Math.min(...tri.map(j=>uv[j]))>.5)
   tri.forEach(j=>{if(uv[j]<.5)uv[j]+=1});
 }
 g.setAttribute('uv',new Float32BufferAttribute(uv,2));
 mesh.material=mesh.material.clone();mesh.material.map=terrainMap();
}
