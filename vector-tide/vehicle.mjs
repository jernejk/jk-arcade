// A racer on the road: the ship with its ground shadow and light. The renderer
// places it; everything that moves or glows on a racer lives here, in ships and
// in fx. The pads, boxes and crystals it drives over are in pickups.
import * as T from './three.mjs';
import { makeShip } from './ships.mjs';
import { deckLight } from './plasma.mjs';
import { wrap } from './tracks.mjs';
import { texture } from './world.mjs';
import { clamp } from './race.mjs';
export { dressing } from './pickups.mjs';

const V=T.Vector3;
function decal(geometry,map,opacity=1){
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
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
 // The renderer and photo mode still pose a shield and a pulse ring here. Both
 // are drawn for the whole grid at once now, in fx-shells and fx-ripple, so
 // these only take the pose and show nothing.
 const veil=new T.Object3D(),ring=new T.Object3D();
 ring.material=new T.Material();
 group.add(veil,ring);
 return {group,body,shade,glow,veil,ring,ground};
}

export function animate(obj,t,v,boost,steer,height){
 obj.body.position.y=height;
 obj.body.userData.update(t,v,boost,steer);
 obj.glow.material.opacity=.35+.2*boost;
}
