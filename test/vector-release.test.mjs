// Whoever goes from circuit to circuit all evening leaves nothing behind on the graphics card.
import assert from 'node:assert/strict';
import test from 'node:test';
import {DirectionalLight,FogExp2,Group,HemisphereLight,PerspectiveCamera,Scene,Texture} from '../vector-tide/three.mjs';

// Pens and sheets that draw nothing will do.
const pen=new Proxy({},{get:(own,key)=>key in own?own[key]:key==='measureText'?()=>({width:10}):/ImageData$/.test(key)?(x,y,w=x,h=y)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}):()=>({addColorStop(){}}),set:(own,key,value)=>{own[key]=value;return true}});
globalThis.document={createElement:()=>({width:300,height:150,style:{},getContext:()=>pen})};
// Every texture says once that it has to go to the graphics card. From then on it is counted.
const known=new WeakSet(),plain=Object.getOwnPropertyDescriptor(Texture.prototype,'needsUpdate');let made=[];
Object.defineProperty(Texture.prototype,'needsUpdate',{...plain,set(value){
 if(value===true&&!known.has(this)){const one={gone:0};known.add(this);made.push(one);this.addEventListener('dispose',()=>{one.gone++})}
 plain.set.call(this,value);
}});

const {tracks,buildCourse,rand}=await import('../vector-tide/tracks.mjs');
const {backdrop,dispose,road}=await import('../vector-tide/world.mjs');
const {cities}=await import('../vector-tide/cities.mjs');
const {clearSpots}=await import('../vector-tide/spots.mjs');
const {createDoomVisit}=await import('../vector-tide/doom-visit.mjs');

// One visit: the world is built and looked at in `looks` places, and then it is left. How many
// pictures were made for it, and how many of them are still there?
function visit(id,looks){
 made=[];
 const story=id==='story',course=story?createDoomVisit():buildCourse(tracks.find(one=>one.id===id)),scene=new Scene(),group=new Group(),camera=new PerspectiveCamera(60,16/9,.5,2400);
 scene.fog=new FogExp2(0x334455,.0018);scene.add(new DirectionalLight(),new HemisphereLight());
 const sky=backdrop(scene,course).uniforms;road(scene,course);
 const draw=(course.scenery??cities)({course,scene,group,camera,sky,random:rand(course.seed)});scene.add(group);
 for(let i=0;i<looks;i++){
  const s=i/looks*course.length*(story?3:1),{p,q}=course.at(s,0,6);
  camera.position.copy(p);camera.quaternion.copy(q);camera.updateMatrixWorld();draw(1+s/34,1/60,story?{s}:camera);
 }
 // The renderer makes the picture that holds the bones when it draws them for the first time.
 let bodies=0;
 scene.traverse(o=>{if(o.isSkinnedMesh){bodies++;if(!o.skeleton.boneTexture)o.skeleton.computeBoneTexture()}});
 clearSpots();dispose(scene);
 return {all:made.length,left:made.filter(({gone})=>!gone).length,twice:made.filter(({gone})=>gone>1).length,bodies};
}

test('a world that is left gives back every picture it brought along, and each of them once',t=>{
 for(const [id,looks,least] of [['valley',12,20],['brisbane',12,12],['story',48,20]]){
  // A few things are made once and kept for the next visit. So the second one counts.
  visit(id,looks);const {all,left,twice,bodies}=visit(id,looks);
  t.diagnostic(`${id}: ${all} pictures, ${left} left, ${bodies} bodies with bones`);
  assert.ok(all>=least,id+' brings pictures along');assert.equal(left,0,id+' leaves pictures behind');assert.equal(twice,0,id+' gives a picture back twice');
  if(id==='story')assert.ok(bodies>10);
 }
});
