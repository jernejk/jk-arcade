// A racer on the road: the ship with its ground shadow, light, shield and pulse
// ring, and the pads, boxes and sparks it drives over. The renderer places them;
// everything that moves or glows on a racer lives here, in ships and in fx.
import * as T from './three.mjs';
import { makeShip } from './ships.mjs';
import { deckLight } from './plasma.mjs';
import { wrap } from './tracks.mjs';
import { texture } from './world.mjs';
import { clamp } from './race.mjs';

const V=T.Vector3, PI=Math.PI;
function decal(geometry,map,opacity=1,blend=T.NormalBlending){
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,blending:blend,side:T.DoubleSide}));
 mesh.material.forceSinglePass=true;
 return mesh;
}
function radial(tint){
 return texture(128,128,p=>{
  const f=p.createRadialGradient(64,64,1,64,64,63);
  f.addColorStop(0,tint);f.addColorStop(.56,tint+'91');f.addColorStop(1,tint+'00');
  p.fillStyle=f;p.fillRect(0,0,128,128);
 });
}

export function dressing(root,race){
 const marked=new T.Group();root.add(marked);
 const padTex=texture(256,512,p=>{
  p.fillStyle='#28f8df8a';p.fillRect(0,0,256,512);
  p.strokeStyle='#b8fff6';p.lineWidth=8;p.strokeRect(0,0,256,512);
  p.strokeStyle='#ffffff';p.lineWidth=25;
  for(let i=0;i<4;i++){const y=5+125*i;p.beginPath();p.moveTo(18,y+96);p.lineTo(128,y+24);p.lineTo(238,y+96);p.stroke()}
 });
 const itemTex=texture(256,256,p=>{
  p.fillStyle='#2f215d';p.fillRect(0,0,256,256);p.strokeStyle='#ffd767';p.lineWidth=21;p.strokeRect(8,8,240,240);
  p.fillStyle='#fff8bc';p.font='italic 900 208px "Exo 2", sans-serif';p.textAlign='center';p.fillText('?',125,196);
 });
 const gem=new T.OctahedronGeometry(1), cube=new T.BoxGeometry(1.85,1.85,1.85);
 const yellow=new T.MeshBasicMaterial({map:itemTex});
 const lime=new T.MeshLambertMaterial({color:'#85fff2',emissive:'#25d3cc'});
 const glow=radial('#fff4bd'), green=radial('#00ffe4');
 const list=[];
 for(const [i,g] of race.layout.entries()){
  if(race.format==='tour')continue;
  const f=race.course.at(g.s,g.x,.115);
  const n=new T.Group();n.position.copy(f.p);n.quaternion.copy(f.q);marked.add(n);
  if(g.type==='pad'){
   const pad=decal(new T.PlaneGeometry(5.1,11.5,1,6),padTex);
   const pos=pad.geometry.attributes.position,inv=f.q.clone().invert();
   for(let j=0;j<pos.count;j++){
    const v=race.course.at(g.s+pos.getY(j),g.x+pos.getX(j),.24).p.sub(f.p).applyQuaternion(inv);
    pos.setXYZ(j,v.x,v.y,v.z);
   }
   n.add(pad);
   list.push({g,i,n});continue;
  }
  const prize=g.type==='box', m=new T.Mesh(prize?cube:gem,prize?yellow:lime);
  m.position.y=1.9;m.rotation.z=prize?.16:0;n.add(m);
  const lamp=decal(new T.PlaneGeometry(5,5),prize?glow:green,.72,T.AdditiveBlending);
  lamp.rotation.x=-PI*.5;lamp.position.y=.03;n.add(lamp);
  list.push({g,i,n,m});
 }
 return (t,s)=>{
  if(race.done){marked.visible=false;return}
  for(const {g,i,n,m} of list){
   const d=wrap(g.s-s+35,race.course.length)-35;
   n.visible=d<420&&(!m||race.me.collected.get(i)!==Math.round((s-g.s)/race.course.length));
   if(n.visible&&m){m.rotation.y=t*1.6;m.position.y=1.95+.17*Math.sin(t*3+i)}
  }
 };
}

// Clip the same triangles as the road to the footprint of each ship.
// Sampling only the centreline lets a flat decal cut through a bank or crest.
// One reusable strip supports both shadow and light, even across the lap seam.
// It reaches further back than forward: that is where the flames shine.
function contactPatch(group,{deck,count,step}){
 const ahead=3,behind=5,strips=ahead+behind+1;
 const geometry=new T.PlaneGeometry(1,1,1,2*strips);
 const {position,uv}=geometry.attributes;
 position.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage);
 geometry.boundingSphere=new T.Sphere(new V(0,0,3),10);
 const inv=new T.Quaternion(),left=new V(),right=new V(),p=new V();
 let n;
 function edge(){
  for(let i=0;i<2;i++){
   const x=i?3.4:-3.4;
   p.lerpVectors(left,right,clamp((x-left.x)/(right.x-left.x)));
   position.setXYZ(n,p.x,p.y+.075,p.z); // above the painted start line
   uv.setXY(n++,.5+p.x/5.4,.5-p.z/6.4);
  }
 }
 function ground(s){
  inv.copy(group.quaternion).invert();
  const first=Math.floor(s/step)-behind;
  n=0;
  for(let i=first;i<=first+strips;i++){
   const j=2*wrap(i,count);
   left.fromBufferAttribute(deck,j).sub(group.position).applyQuaternion(inv);
   if(i!==first)edge(); // diagonal from previous right vertex to current left
   right.fromBufferAttribute(deck,j+1).sub(group.position).applyQuaternion(inv);
   edge();
  }
  position.needsUpdate=uv.needsUpdate=true;
 }
 return {geometry,ground};
}

export function vehicle(color,id,roadSurface){
 const group=new T.Group(), body=makeShip(id);
 group.add(body);
 const {geometry,ground}=contactPatch(group,roadSurface);
 const shade=decal(geometry,radial('#000116'),.82);
 // UVs outside the disc sample its transparent border, even at a distance.
 shade.material.map.generateMipmaps=false;
 shade.material.map.minFilter=T.LinearFilter;
 // Photo mode and the pace of the ship both work through the opacity.
 const glow=new T.Mesh(geometry,deckLight(body.userData.flame,body.userData.ports,color));
 glow.name='Deck light';
 glow.onBeforeRender=()=>{glow.material.uniforms.power.value=glow.material.opacity*2;glow.material.uniformsNeedUpdate=true};
 group.add(shade,glow);
 const veil=new T.Mesh(new T.IcosahedronGeometry(2.45,1),new T.MeshBasicMaterial({color:0x62fff9,transparent:true,wireframe:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}));
 veil.position.y=1.5;veil.visible=false;group.add(veil);
 const ring=new T.Mesh(new T.TorusGeometry(1,.023,6,46),new T.MeshBasicMaterial({color:0xff85d4,transparent:true}));
 ring.position.y=1.27;ring.rotation.x=PI*.5;ring.visible=false;group.add(ring);
 return {group,body,shade,glow,veil,ring,ground};
}

export function animate(obj,t,v,boost,steer,height){
 obj.body.position.y=height;
 obj.body.userData.update(t,v,boost,steer);
 obj.glow.material.opacity=.35+.2*boost;
}
