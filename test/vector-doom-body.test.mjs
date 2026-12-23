// The moving parts of a scene joined into one body: place-bind.mjs. They only join where there is
// a scene to draw, so nearly all other tests of the story look at the loose parts. These two make
// sure that both show the same thing.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry,Color,Group,InstancedMesh,Matrix3,Matrix4,Mesh,MeshBasicMaterial,MeshLambertMaterial,PerspectiveCamera,Scene,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {bind} from '../vector-tide/place-bind.mjs';
import {lapTime} from '../vector-tide/place-kit.mjs';
import {rand} from '../vector-tide/tracks.mjs';

const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const corners=o=>o.geometry.index?.count??o.geometry.attributes.position.count;

test('a part of a body is where it would be on its own, in the same colour, and gone when it is hidden',()=>{
 const scene=new Scene(),root=new Group(),box=new BoxGeometry(1,2,3),was=[];root.name='A thing';root.userData.dynamic=true;scene.add(root);
 const add=(parent,material,name)=>{const mesh=new Mesh(box,material);mesh.name=name;parent.add(mesh);return mesh};
 const paint=new MeshLambertMaterial({color:'#c03020'}),shine=new MeshBasicMaterial({color:'#40ffd0'}),signal=new MeshBasicMaterial({color:'#ff6338'});signal.userData.changes=true;
 const wide=add(root,paint,'wide'),arm=add(wide,paint,'arm'),lamp=add(arm,shine,'lamp'),mirrored=add(root,paint,'mirrored'),away=add(root,paint,'away'),light=add(root,signal,'signal');
 const carts=new InstancedMesh(box,new MeshLambertMaterial(),3);carts.name='carts';carts.frustumCulled=false;root.add(carts);
 for(let i=0;i<3;i++){carts.setMatrixAt(i,new Matrix4().makeScale(0,0,0));carts.setColorAt(i,new Color([0xff0000,0x00ff00,0x0000ff][i]))}
 // Wider than tall, with an arm that is turned: that is no longer a turn and a size.
 wide.scale.set(1.6,1,.8);arm.position.set(1,1,0);mirrored.scale.x=-1;
 for(const o of [wide,arm,lamp,mirrored,away,light])was.push({o,at:()=>o.matrixWorld,tone:o===light?new Color(1,1,1):o.material.color.clone(),kind:o===light?'signal':o.material===shine?'lamp':'wall'});
 for(let i=0;i<3;i++){const tone=new Color();carts.getColorAt(i,tone);was.push({o:carts,at:()=>{const m=new Matrix4();carts.getMatrixAt(i,m);return m.premultiply(carts.matrixWorld)},tone,kind:'wall'})}
 const bodies=bind(scene,root);
 assert.equal(bodies.length,3,'one draw for the walls, one for the lamps, one for the lamp that changes');
 assert.ok(bodies.some(({material})=>material===signal),'and that one keeps its material');
 assert.equal(bodies.filter(o=>o.castShadow).length,1,'one draw for all their shadows');
 const [{geometry,skeleton}]=bodies,{position,normal,color,skinIndex}=geometry.attributes,bone=new Matrix4(),p=new Vector3(),q=new Vector3(),n=new Vector3(),tone=new Color();
 assert.equal(geometry.index.count,was.length*box.index.count);
 const place=turn=>{
  root.position.set(400,3,-900);root.rotation.y=turn;wide.rotation.z=.4*turn;arm.rotation.set(turn,.5,-turn);lamp.position.y=turn;mirrored.position.set(-4,turn,2);
  carts.setMatrixAt(1,new Matrix4().makeRotationY(turn).setPosition(9,0,turn*3));away.visible=turn>1;
  scene.updateMatrixWorld(true);skeleton.update();
 };
 for(const turn of [0,.7,1.9]){
  place(turn);
  let seen=0;
  for(let i=0;i<position.count;i++){
   const j=skinIndex.getX(i),{at,o,tone:own}=was[skeletonOrder(j)],home=at(),k=i%box.attributes.position.count;
   bone.fromArray(skeleton.boneMatrices,j*16);
   if(!shown(o)||Math.abs(home.determinant())<1e-9){assert.ok(bone.elements.every(v=>v===0),o.name+' is folded away');continue}
   p.fromBufferAttribute(position,i).applyMatrix4(bone);
   q.fromBufferAttribute(box.attributes.position,k).applyMatrix4(home);seen++;
   assert.ok(p.distanceTo(q)<1e-3,o.name+' is '+p.distanceTo(q)+' m off');
   assert.ok(Math.hypot(color.getX(i)-own.r,color.getY(i)-own.g,color.getZ(i)-own.b)<1e-6,o.name+' has its colour');
   // The slope of the face, the way the shader works it out.
   const m=new Matrix3().setFromMatrix4(bone).elements,[a,b,c]=[0,3,6].map(e=>new Vector3().fromArray(m,e)),flip=a.dot(b.clone().cross(c))<0?-1:1;
   n.fromBufferAttribute(normal,i);const slope=b.clone().cross(c).multiplyScalar(n.x).add(c.clone().cross(a).multiplyScalar(n.y)).add(a.clone().cross(b).multiplyScalar(n.z)).multiplyScalar(flip).normalize();
   q.fromBufferAttribute(box.attributes.normal,k).applyNormalMatrix(new Matrix3().getNormalMatrix(home));
   assert.ok(slope.distanceTo(q)<1e-3,o.name+' catches the light like before');
   for(const body of bodies)assert.ok(body.visible&&body.boundingSphere.distanceToPoint(p)<1e-3,'the lens knows how far it reaches');
  }
  assert.equal(seen,(turn>1?7:6)*box.attributes.position.count);
 }
 // Whatever is painted on a corner stays with its part, whoever comes first in the body.
 function skeletonOrder(j){const part=skeleton.bones[j];return part.parent===carts?6+part.i:was.findIndex(({o})=>o===part)}
 signal.color.set('#00ff88');assert.ok(bodies.find(({material})=>material===signal).material.color.equals(tone.set('#00ff88')));
 root.visible=false;scene.updateMatrixWorld(true);assert.ok(bodies.every(o=>!shown(o)));
 assert.equal(bind(scene,new Group()).length,0,'nothing to join, nothing to draw');
});

test('in a scene the story shows as many triangles as without one, all the way',t=>{
 const c=createDoomVisit(),stage=scene=>{
  const group=new Group(),draw=c.scenery({course:c,group,scene,camera:new PerspectiveCamera(60,1,1,1100),random:rand(c.seed)});scene?.add(group);
  return {group,pose(p){draw(p*lapTime,1/60,{s:p*c.length});group.updateMatrixWorld(true)}};
 };
 const loose=stage(),scene=new Scene(),whole=stage(scene),own=new Matrix4(),zero=1e-6;
 const size=(o,m)=>{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();return o.geometry.boundingSphere.radius*m.getMaxScaleOnAxis()};
 // These only come and go as a whole. What stands still in them is batched with the ground.
 const ground=/^(Prior timeline scenery|Heist timeline scenery|First-lap cavern)$/;
 const moves=o=>{for(;o;o=o.parent)if(o.userData.dynamic&&!ground.test(o.name))return true;return false};
 // What has no size is not there. Air and people are the same in both.
 const solid=o=>o.isMesh&&!o.isSkinnedMesh&&!o.userData.opticalOnly&&!o.geometry.attributes.play&&moves(o);
 const count=group=>{
  let sum=0,bodies=0;
  group.traverseVisible(o=>{
   if(o.isSkinnedMesh){
    // One skeleton for all runs of a body. The first of them counts for all.
    if(!o.userData.reckon)return;
    bodies++;o.skeleton.update();const {index,attributes:{skinIndex}}=o.geometry,{boneMatrices}=o.skeleton;
    for(let i=0;i<index.count;i+=3)if(boneMatrices[skinIndex.getX(index.getX(i))*16+15])sum++;
   }else if(o.isInstancedMesh&&solid(o)){
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,own);if(size(o,own)>zero)sum+=corners(o)/3}
   }else if(solid(o)&&size(o,o.matrixWorld)>zero)sum+=corners(o)/3;
  });
  return [sum,bodies];
 };
 let joined=0,looked=0;
 for(let p=.0005;p<2.99;p+=p<1.33?.0171:.0342){
  loose.pose(p);whole.pose(p);
  const [a]=count(loose.group),[b,bodies]=count(whole.group);joined=Math.max(joined,bodies);looked++;
  assert.equal(b,a,'at '+p.toFixed(4));
 }
 t.diagnostic(looked+' moments, at most '+joined+' bodies at once');
 assert.ok(joined>=5,'they are joined');
 // A painted part that moves and has no slopes would be black.
 const black=[];loose.group.traverse(o=>{if(solid(o)&&o.material.isMeshLambertMaterial&&!o.geometry.attributes.normal)black.push(o.parent.name)});
 assert.deepEqual(black,[]);
});
