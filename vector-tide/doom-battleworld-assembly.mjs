// Two crust plates are literally shared by both shots. Their edges nest into
// openings in the new globe; these are not arbitrary props in the next scene.
import {Section,TAU} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';
import {Color,DataTexture,RGBAFormat,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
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
 const key=.88*p.z/r+.40*p.y/r-.24*p.x/r;
 return '#'+pigment.set(c).multiplyScalar(.44+.80*Math.max(0,key)).getHexString();
};
const face=(i,j)=>[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
const key=([i,j])=>i+'/'+j;
const tessellation=slots.map(({cells})=>new Set(cells.map(key)));

function plate(k,parent,slot,index){
 const terrain=slot.cells.map(([i,j])=>face(i,j));
 const vertices=terrain.flat().map(([i,j])=>point(i,j));
 const midpoint=vertices.reduce((p,x)=>p.add(x),v(0,0,0)).multiplyScalar(1/vertices.length);
 const sect=new Section(),rim=new Map();
 for(const [k,cell] of terrain.entries()){
  const points=cell.map(([i,j])=>point(i,j));
  sect.face(points.map(p=>paint(slot.colors[k%slot.colors.length],p)),...points.map(p=>p.sub(midpoint).toArray()));
  for(let j=0;j<4;j++){
   const a=cell[j],b=cell[(j+1)%4],id=[key(a),key(b)].sort().join('-');
   if(rim.has(id))rim.delete(id);else rim.set(id,[a,b]);
  }
 }
 for(const [a,b] of rim.values()){
  const f=([i,j],scale)=>point(i,j).multiplyScalar(scale).sub(midpoint).toArray();
  sect.face(index?'#8d5459':'#44747d',f(a,1),f(b,1),f(b,.84),f(a,.84));
  sect.face(warm,f(a,1.002),f(b,1.002),f(b,.987),f(a,.987));
 }
 const actor=k.actor(parent,index?'Copper fork · shared Earth crust':'Teal ridge · shared Earth crust',0,0,0,sect);
 dressWorldRock(actor,midpoint.toArray());
 return {actor,midpoint};
}

export function battleworldAssembly(k,earth,anchor,course){
 const g=k.site(.724,-65,59),core=new Section();
 g.name='Battleworld · assembly';
 g.userData.dynamic=true;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(tessellation.some(slot=>slot.has(key([i,j]))))continue;
  const colors=j<3?['#605678','#7c566e']:j>7?['#b28b89','#8f758d']:['#9f634f','#655785','#577d70','#436871'];
  const patch=Math.floor((i+1.12*Math.sin(j*1.8))/2.8)+Math.floor((j+.74*Math.cos(i*2))/2.9)*3;
  const points=face(i,j).map(([a,b])=>point(a,b));
  const color=colors[(patch%colors.length+colors.length)%colors.length];
  core.face(points.map(p=>paint(color,p)),...points.map(p=>p.toArray()));
 }
 const globe=k.actor(g,'New globe · two open crust sockets',0,0,-15,core);
 dressWorldRock(globe);
 const belt=new Section();
 const rim=(j,r)=>{const a=j*TAU/20,x=r*Math.cos(a),z=r*Math.sin(a);return [x,.31*z+.13*x,z*.90];};
 for(let i=0;i<20;i++)if(i%9!==0)
  belt.face('#d390a4',rim(i,39),rim(i+1,39),rim(i+1,39.46),rim(i,39.46));
 const ring=k.actor(globe,'Orbital signature of the new Battleworld',0,0,0,belt);
 const tiles=slots.map((slot,i)=>plate(k,g,slot,i));
 const lines=tiles.map(()=>Array.from({length:3},()=>{
  const strand=k.block(g,mint,0,0,0,1,1,1);strand.name='Doom’s binding thread';
  strand.userData.opticalOnly=true;strand.visible=false;
  return strand;
 }));
 const home=g.position.y;
 const target=v(0,0,0),pull=v(0,0,0),root=v(0,0,0),curve=v(0,0,0),next=v(0,0,0),edge=v(0,0,0),up=v(0,1,0);
 return p=>{
  const broken=p>=2.10&&p<2.23,assembly=p>=2.654&&p<2.798;
  const crossing=!!course&&p>=2.176&&p<2.272;
  g.visible=broken||assembly||crossing;
  if(!g.visible)return;
  globe.visible=assembly;
  g.position.y=home+(assembly?-101*(1-ramp(p,2.654,2.707))-94*ramp(p,2.767,2.798):0);
  globe.scale.setScalar(.81+.19*ramp(p,2.685,2.737));
  const spin=ramp(p,2.738,2.78)*.28;
  globe.rotation.y=spin;
  ring.visible=p>=2.735;
  ring.scale.setScalar(.80+.20*ramp(p,2.735,2.756));
  for(const [i,{actor,midpoint}] of tiles.entries()){
   const {from,offset,turn,first,last}=slots[i];
   actor.visible=assembly||broken||(crossing&&i===1);
   if(broken||crossing){
    earth.localToWorld(target.set(...from));
    if(crossing&&i===1){
     // Follow the same copper plate between the establishing shot and
     // the shields. It crosses the windshield high, then climbs left.
     const carry=ramp(p,2.176,2.201),depart=ramp(p,2.251,2.272);
     const f=course.at(p*course.length+78+52*depart,-9-52*depart,0);
     pull.copy(f.p);pull.y+=25+63*depart;
     target.lerp(pull,carry);
    }
    g.worldToLocal(actor.position.copy(target));
    actor.rotation.set(-.22+.35*ramp(p,2.109,2.22),.19+i*.22+.59*ramp(p,2.195,2.252),.42-i*.89);
    actor.scale.setScalar(.91+(.19+i*.07)*ramp(p,2.126,2.228));
    lines[i].forEach(x=>x.visible=false);
   }else{
    const progress=ramp(p,first,last),loose=1-progress;
    globe.localToWorld(target.copy(midpoint));g.worldToLocal(target);
    actor.position.copy(target).addScaledVector(pull.set(...offset),loose);
    actor.rotation.set(turn[0]*loose,spin+turn[1]*loose,turn[2]*loose);
    actor.scale.setScalar(globe.scale.x*(.84+.16*progress));
    // Each luminous line is tied to the raised hand, not to the sky or
    // camera. Its curve shortens with the moving crust and cuts at docking.
    root.copy(anchor());g.worldToLocal(root);
    curve.copy(root).lerp(actor.position,.54);curve.y+=14-i*3;
    edge.copy(root);
    const tension=ramp(p,2.676,2.686)*(1-ramp(progress,.83,1));
    for(const [j,strand] of lines[i].entries()){
     strand.visible=tension>.018;
     const t=(j+1)/3;
     next.copy(root).multiplyScalar((1-t)**2).addScaledVector(curve,2*t*(1-t)).addScaledVector(actor.position,t*t);
     strand.position.copy(edge).lerp(next,.5);
     pull.subVectors(next,edge);
     strand.scale.set(.25+.27*tension,pull.length()+.02,.25+.27*tension);
     strand.quaternion.setFromUnitVectors(up,pull.normalize());
     edge.copy(next);
    }
   }
  }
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
