// Two crust plates are literally shared by both shots. Their edges nest into
// openings in the new globe; these are not arbitrary props in the next scene.
import {Section,TAU} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';
import {shadeless,strands} from './realm-kit.mjs';
import {Color,Quaternion,DataTexture,RGBAFormat,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
 SRGBColorSpace,Float32BufferAttribute} from './three.mjs';

const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const ramp=(p,a,b)=>ease((p-a)/(b-a));
const arc=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
const mint='#73e8be',warm='#ffc687';
const r=30,n=14,m=10;
const slots=[
 {cells:[[5,5],[5,6],[5,7],[6,5],[6,6]],color:'#adffdc',from:[-35,22,27],
  cradle:[-41,57,14],roll:.64,first:2.698,last:2.722},
 {cells:[[8,3],[9,3],[8,4],[9,4],[9,5]],color:'#ffcf94',from:[28,-14,34],
  cradle:[20,-36,47],roll:-.39,first:2.709,last:2.735}
];
// Every torn edge, including the close-up weld, samples the same fault.
// Keep the poles closed and the longitude seam periodic.
const point=(i,j)=>{
 const u=i*TAU/n,vary=Math.sin(j*Math.PI/m);
 const a=u-Math.PI+.098*vary*Math.sin(u*4+j*2.5);
 const b=(j/m-.5)*Math.PI+.061*vary*Math.sin(u*5-j*1.2);
 return v(r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a));
};
const pigment=new Color(),paint=(c,p,ambient=.17)=>{
 const key=(.78*p.z+.46*p.y-.41*p.x)/r;
 return '#'+pigment.set(c).multiplyScalar(ambient+1.11*Math.max(0,key)).getHexString();
};
const key=([i,j])=>i+'/'+j;
const tessellation=slots.map(({cells})=>new Set(cells.map(key)));
const face=(i,j,w=1)=>[[i,j],[i+w,j],[i+w,j+1],[i,j+1]];
// One set of districts at both distances. Subdivide the longitude
// on the large final limb without moving a single border or socket.
function crust(s,closed){
 const steps=closed?2:1;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(tessellation.some(slot=>slot.has(key([i,j]))))continue;
  for(let t=0;t<steps;t++){
   const cell=face(i+t/steps,j,1/steps);
   if(j===0)cell.splice(1,1);
   if(j===m-1)cell.pop();
   const points=cell.map(([a,b])=>point(a,b));
   s.face(points.map(p=>paint(0xffffff,p)),...points.map(p=>p.toArray()));
  }
 }
}

// Cancel internal edges so each whole plate gets one uninterrupted
// weld. Run it on the outward face so it still reads after docking.
function inlay(s,slot,index,midpoint,closed){
 const rim=new Map(),steps=closed?2:1;
 for(const [i,j] of slot.cells)for(let t=0;t<steps;t++){
  const cell=face(i+t/steps,j,1/steps),points=cell.map(([a,b])=>point(a,b));
  s.face(points.map(p=>paint(slot.color,p,.43)),...points.map(p=>p.sub(midpoint).toArray()));
  for(let e=0;e<4;e++){
   const a=cell[e],b=cell[(e+1)%4],id=[key(a),key(b)].sort().join('-');
   if(rim.has(id))rim.delete(id);else rim.set(id,[a,b,cell[(e+3)%4],cell[(e+2)%4]]);
  }
 }
 for(const [a,b,c,d] of rim.values()){
  const f=([i,j],scale)=>point(i,j).multiplyScalar(scale).sub(midpoint).toArray();
  const edge=index?.065:.108;
  const lip=([i,j],[u,v])=>f([i+(u-i)*edge,j+(v-j)*edge],1.009);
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
 // Land each loose plate on its lowest corner, keeping the painted
 // face turned towards the road until the final rotation into its socket.
 const forward=v(0,0,1),normal=midpoint.clone().normalize();
 const flat=new Quaternion().setFromUnitVectors(normal,forward);
 const dock=new Quaternion().setFromAxisAngle(v(0,1,0),.29)
  .multiply(new Quaternion().setFromAxisAngle(forward,slot.roll)).multiply(flat);
 const position=actor.children[0].geometry.attributes.position,vertex=v();
 let floor=0;
 for(let j=0;j<position.count;j++)
  floor=Math.min(floor,vertex.fromBufferAttribute(position,j).applyQuaternion(dock).y);
 const base=new Section(),ring=(j,w,y)=>[w*Math.cos(j*TAU/6),y,w*.72*Math.sin(j*TAU/6)];
 for(let j=0;j<6;j++){
  const a=ring(j,17,0),b=ring(j+1,17,0),u=ring(j,16,-1.5),w=ring(j+1,16,-1.5);
  base.face(['#677d87','#273043','#455162'],[0,0,0],a,b);
  base.face([slot.color,slot.color,'#624c60','#624c60'],a,b,w,u);
  base.face(['#34435b',j%2?'#435369':'#122235','#16142c'],u,w,[1,-10,-2]);
 }
 const shelf=k.actor(parent,index?'Copper landing':'Teal landing',0,0,0,base);
 return {actor,midpoint,flat,dock,floor,shelf,cradle:v(...slot.cradle)};
}

// The ridge stays in the sky through the edits from the broken Earth to
// the wharf, summit and tower. Carry the arc in the current sky frame:
// the road turns through more than half a circle between these views.
// Blend into and out of that frame with the actual crust, never a proxy.
function drift({actor,flat},camera,course){
 const local=actor.parent.quaternion.clone().invert(),spin=new Quaternion(),pose=new Quaternion();
 const forward=v(0,0,1),up=v(0,1,0),sky=v();
 return p=>{
  const free=ramp(p,2.17,2.183)*(1-ramp(p,2.687,2.695));
  const view=camera||course.at(p*course.length);
  const q=camera?view.quaternion:view.q;
  const time=(p-2.17)/.517,phase=time*TAU;
  // After the wharf the crust is carried off ahead of the ship. It thins
  // into the haze behind the skyline, then swings back for the binding.
  const away=arc(p,2.312,2.42,2.548,2.645);
  const distance=185+185*ramp(p,2.174,2.30)+330*away-95*ramp(p,2.659,2.686);
  // Clear the bridge tower and the lifted train. Dip beneath Doom's
  // cape as the binding thread tightens, then land on the empty shelf.
  const x=-.15-.049*Math.cos(phase*1.7)-.025*Math.sin(phase*2.2)
   +.15*arc(p,2.24,2.30,2.317,2.367)+.085*arc(p,2.55,2.586,2.597,2.641)
   +.11*arc(p,2.675,2.682,2.683,2.691);
  const y=.31-.11*away+.044*Math.cos(phase*1.35)+.045*(1-ramp(p,2.183,2.204))
   -.15*arc(p,2.195,2.213,2.233,2.245)+.09*arc(p,2.259,2.30,2.32,2.36)
   +.07*arc(p,2.55,2.58,2.595,2.62)-.19*arc(p,2.646,2.669,2.678,2.687)
   +.12*ramp(p,2.679,2.687);
  sky.set(x,y,-1).multiplyScalar(distance).applyQuaternion(q).add(camera?view.position:view.p);
  actor.parent.worldToLocal(sky);
  pose.copy(local).multiply(q).multiply(spin.setFromAxisAngle(up,.33*Math.cos(phase*1.6)))
   .multiply(spin.setFromAxisAngle(forward,.55+.28*Math.sin(phase*1.46))).multiply(flat);
  actor.position.lerp(sky,free);
  actor.quaternion.slerp(pose,free);
  actor.scale.setScalar(actor.scale.x+(1.12-actor.scale.x)*free);
 };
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
   const fall=ramp(p,2.247,2.268),bank=arc(p,2.194,2.219,2.227,2.249);
   // Bank across the right shoulder before crossing overhead. Leave a
   // window on the left for the other, slower fragment behind it.
   const sweep=arc(p,2.189,2.208,2.21,2.222);
   const rise=arc(p,2.202,2.214,2.231,2.245);
   const f=course.at(p*course.length+76-74*catchUp+97*surge,
    5*(1-catchUp)+10*sweep+13*surge,30-11*catchUp+16*surge+2.7*rise);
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

// A shard of the fluted pedestal breaks free with the figure. Its top
// meets the hem of the existing costume, even as the assembly rises.
function dais(k,smith){
 const s=new Section();
 const edge=(j,y,t=1)=>{
  const a=j*TAU/9,radius=(7.4+.65*Math.sin(3*a))*t;
  return [radius*Math.cos(a),y,radius*Math.sin(a)];
 };
 for(let j=0;j<9;j++){
  const peak=[-1.1,-10,1.6],a=edge(j,0),b=edge(j+1,0);
  s.face([0x242435,0x465368,0x242435],[0,0,0],a,b);
  s.face([mint,'#489679','#306759',mint],a,b,edge(j+1,-.5),edge(j,-.5));
  s.face([0x63717e,0x282937,0x141729],edge(j,-.5),edge(j+1,-.5),peak);
  if(j%3===1)s.face([mint,'#4a997f','#154539'],edge(j,-.5,1.01),edge(j+.22,-.5,1.01),peak);
 }
 return k.actor(smith,'Doom · lifted basalt dais',0,2.73,0,s);
}

export function battleworldAssembly(k,earth,anchor,{course,camera,impact,pair,throne,smith}){
 const pedestal=smith&&dais(k,smith);
 const g=k.site(.724,-65,59),core=new Section();
 g.name='Battleworld · assembly';
 g.userData.dynamic=true;
 crust(core,false);
 // Show a hot mantle deep inside each empty socket. The arriving crust
 // occludes the light at contact, so the weld is driven by geometry.
 for(const [i,slot] of slots.entries())for(const [a,b] of slot.cells){
  const c=i?'#f27744':'#37c7aa';
  core.face([c,'#53213d','#301e44',c],...face(a,b).map(([x,y])=>point(x,y).multiplyScalar(.76).toArray()));
 }
 const globe=k.actor(g,'New globe · two open crust sockets',0,0,-15,core);
 dressWorldRock(globe);
 const belt=new Section();
 orbit(belt);
 const ring=k.actor(globe,'Orbital signature of the new Battleworld',0,0,0,belt);
 const tiles=slots.map((slot,i)=>plate(k,g,slot,i));
 const carry=course&&drift(tiles[0],camera,course);
 const fly=course&&crossing(tiles[1],earth,course,impact);
 const thread=strands(k,g,mint,tiles.length*3,'Doom’s binding thread','Threads that bind the new world');
 const lines=tiles.map((_,i)=>thread.nodes.slice(i*3,i*3+3));
 for(const mesh of thread.meshes)mesh.userData.opticalOnly=true;
 // The globe hangs far from anything its shadow could fall on.
 for(const node of [globe,...tiles.map(tile=>tile.shelf)])shadeless(node,true);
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
   // The loose threads sag beneath the raised forearm. Pull them taut
   // as the crown closes, keeping both tips fixed to the moving wrist.
   if(seat)curve.add(pull.set(side*18,-15,25).applyQuaternion(throne.g.quaternion).multiplyScalar(seat*(1-seal)));
   g.worldToLocal(root);g.worldToLocal(curve);g.worldToLocal(target);
   bind(i,target,width);
  }
 }
 return (p,light)=>{
  if(pedestal){
   const lift=ramp(p,2.653,2.665);
   pedestal.visible=lift>0;
   pedestal.scale.setScalar(lift);
  }
  const broken=p>=2.10&&p<2.23,assembly=p>=2.654&&p<2.798;
  const airborne=!!fly&&p>=2.10&&p<2.358,stitching=!!course&&p>2.745&&p<2.953;
  const aloft=!!carry&&p>2.17&&p<2.695;
  g.visible=broken||assembly||airborne||aloft||stitching;
  if(!g.visible)return;
  globe.visible=assembly;
  g.position.y=home+(assembly?-101*(1-ramp(p,2.654,2.707))-94*ramp(p,2.767,2.798):0);
  const arrive=ramp(p,2.654,2.674);
  globe.scale.setScalar(arrive*(.86+.14*ramp(p,2.685,2.737)));
  const spin=ramp(p,2.738,2.78)*.28;
  globe.rotation.y=spin;
  const seal=ramp(p,2.730,2.746);
  ring.visible=assembly&&seal>0;
  // Expand the belt through the crust like a shock front.
  ring.scale.setScalar(.67+.33*seal);
  for(const [i,{actor,midpoint,dock,floor,shelf,cradle}] of tiles.entries()){
   const {from,first,last}=slots[i];
   actor.visible=assembly||broken||(i?airborne:aloft);
   shelf.visible=assembly;
   if(!assembly){
    lines[i].forEach(x=>x.visible=false);
    if(!actor.visible)continue;
    if(airborne&&i===1){fly(p,light);continue;}
    // Unfold the teal shelf above the western limb, then roll it away
    // from the copper plate's flight path as the driver catches up.
    const peel=ramp(p,2.128,2.175);
    target.set(...from);
    if(!i){
     target.multiplyScalar(.68+.74*peel);
     target.x-=2.7*peel;
     target.z-=13*peel;
     target.y-=6*peel;
    }
    earth.localToWorld(target);
    g.worldToLocal(actor.position.copy(target));
    actor.rotation.set(-.22+.35*peel,-.52-.83*peel,.21+.57*peel);
    actor.scale.setScalar(.91+(.19+i*.07)*ramp(p,2.126,2.228));
    if(aloft)carry(p);
   }else{
    const progress=ramp(p,first,last),arc=4*progress*(1-progress);
    const release=ramp(p,first+.004,last),size=arrive*.89;
    shelf.position.copy(cradle);
    // The ridge turns broadside on descent. Draw the empty landing
    // out of its path so the lower corner clears the inner rim.
    if(!i)shelf.position.x-=6*release;
    shelf.position.y+=floor*size-7*release;
    shelf.rotation.z=(i?1:-1)*.18*release;
    shelf.scale.setScalar(arrive);
    globe.localToWorld(target.copy(midpoint));g.worldToLocal(target);
    actor.position.copy(cradle).lerp(target,progress);
    actor.position.y+=arc*(i?7:23);
    if(!i)actor.position.x+=arc*7;
    actor.position.z+=arc*11;
    actor.quaternion.copy(dock).slerp(globe.quaternion,progress);
    actor.scale.setScalar(size+(globe.scale.x-size)*progress);
    if(!i&&aloft)carry(p);
    if(stitching)continue;
    root.copy(anchor());g.worldToLocal(root);
    curve.copy(root).lerp(actor.position,.54);curve.y+=14-i*3;
    const tension=ramp(p,2.676,2.686)*(1-ramp(progress,.83,1));
    bind(i,actor.position,(.43+.47*progress)*tension);
   }
  }
  if(stitching)lace(p);
  thread.draw();
 };
}

// One small spherical atlas follows the loose plates into their sockets
// and onto the world behind the throne. Bake the sea, desert, ice and
// weather here so the high skyline view costs no additional draw calls.
let patina;
function terrainMap(){
 if(patina)return patina;
 const w=512,h=256,data=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=((x+.5)/w-.5)*TAU,b=((y+.5)/h-.5)*Math.PI,
   X=Math.sin(a)*Math.cos(b),Y=Math.sin(b),Z=Math.cos(a)*Math.cos(b);
  const folds=Math.sin(19*X+9*Y+Math.sin(11*Y-8*Z)*2.4)*Math.cos(16*Z-16*Y+Math.sin(X*13)*1.9);
  const ridge=Math.abs(Math.sin(28*X+31*Y+11*Z+Math.sin(12*Z-X*5)*2.2))**10;
  const wear=Math.sin(59*Z-41*X+12*Y)*Math.cos(43*Y+19*X);
  // A dry ochre basin marks the fork that crosses the road.
  const basin=ramp(.68-X*X-(Y+.32)**2-(Z-.74)**2,-.24,.1)*ramp(X,.28,.59);
  const height=Math.sin(6*X+2*Z+2*Math.sin(4*Y-Z))+.73*Math.cos(7*Y+5*Z-2*X)
    +.24*folds+.095*wear-.22+basin;
  const frost=ramp(Math.abs(Y)+.045*folds,.78,.94);
  const cloud=ramp(Math.sin(Y*29+4*X+2*Math.sin(5*Z+X))+.39*folds+.18*wear,.91,1.47);
  const mist=Math.max(frost,cloud*.83);
  const relief=1+.08*folds+.07*wear-.12*ridge;
  const shelf=ramp(height,-.53,-.04),desert=ramp(height+.18*folds+basin,.4,1.19);
  const land=height>0,i=(y*w+x)*4;
  const tone=(n,day)=>n*relief*(1-mist)+day*mist;
  data[i]=tone(land?71+136*desert:25+21*shelf,241);
  data[i+1]=tone(land?149+21*desert:60+91*shelf,251);
  data[i+2]=tone(land?105+4*desert:112+66*shelf,255);
  data[i+3]=255;
 }
 patina=new DataTexture(new Uint8Array(data.buffer),w,h,RGBAFormat);
 patina.colorSpace=SRGBColorSpace;
 patina.wrapS=RepeatWrapping;
 patina.magFilter=LinearFilter;patina.minFilter=LinearMipmapLinearFilter;
 patina.generateMipmaps=true;patina.needsUpdate=true;
 return patina;
}

export function dressWorldRock(group,center=[0,0,0],radius=r){
 const mesh=group.children.find(o=>o.isMesh),g=mesh.geometry,pos=g.getAttribute('position');
 const indices=g.getIndex().array,uv=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)+center[0],y=pos.getY(i)+center[1],z=pos.getZ(i)+center[2];
  const length=Math.hypot(x,y,z);
  uv[i*2]=Math.atan2(x,z)/TAU+.5;
  // Inlays and the orbit sample the white polar cap. Their gold and
  // mint colours must not inherit the sea beneath them.
  uv[i*2+1]=Math.abs(length-radius)<.001?Math.asin(y/length)/Math.PI+.5:1;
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
