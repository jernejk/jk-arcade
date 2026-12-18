import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('Doom binds the same two Earth pieces into the new globe, then the completed world gets its belt',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=course.scenery({course,group,camera,random:rand(course.seed)});
 const pose=p=>{draw(p*170,1/60,{s:p*course.length});group.updateMatrixWorld(true);};
 const find=name=>group.getObjectByName(name);
 const stage=find('Battleworld · assembly'),core=find('New globe · two open crust sockets');
 const belt=find('Orbital signature of the new Battleworld');
 const earth=find('Earth split into drifting pieces');
 const tiles=[find('Teal ridge · shared Earth crust'),find('Copper fork · shared Earth crust')];
 const finish=find('Battleworld · intact world behind the crown');
 const terrain=[...tiles,core,finish].map(o=>o.children.find(child=>child.isMesh));
 assert.ok(terrain[0].material.map?.isDataTexture,'the terrain has a baked rock surface');
 for(const mesh of terrain){
  assert.equal(mesh.material.map,terrain[0].material.map,'the same rock carries into the finished world');
  const uv=mesh.geometry.getAttribute('uv');
  assert.equal(uv.count,mesh.geometry.getAttribute('position').count);
  assert.ok(uv.array.every(Number.isFinite),'no singular UVs on the fracture or globe poles');
 }
 const strands=stage.children.filter(o=>o.name==='Doom’s binding thread');
 assert.equal(strands.length,6);
 const where=o=>o.getWorldPosition(new Vector3());
 pose(2.17);
 const earlier=tiles.map(where),geometry=tiles.map(x=>x.children[0].geometry);
 assert.ok(earth.visible&&stage.visible&&!core.visible&&earlier.every(x=>x.distanceTo(where(earth))<66));
 assert.ok(strands.every(o=>!o.visible));
 pose(2.704);
 const start=tiles.map(x=>x.position.clone());
 const source=group.children.filter(n=>n.name==='Doom · sovereign of the branch').at(-1)
   .getObjectByName('Doom gauntlet 1').localToWorld(new Vector3(.64,1.61,3.27));
 assert.ok(!earth.visible&&stage.visible&&core.visible&&!belt.visible&&strands.every(n=>n.visible));
 for(const i of [0,3])assert.ok(strands[i].localToWorld(new Vector3(0,-.5,0)).distanceTo(source)<.02);
 assert.ok(tiles.every((x,i)=>x.children[0].geometry===geometry[i]&&where(x).distanceTo(earlier[i])>100));
 pose(2.731);
 assert.ok(strands.slice(0,3).every(o=>!o.visible),'the teal plate docks first');
 assert.ok(strands.slice(3).some(o=>o.visible),'the copper plate is still being drawn in');
 pose(2.745);
 assert.ok(belt.visible&&strands.every(o=>!o.visible),'the sealed world gets the signature visible behind the throne');
 for(const [i,tile] of tiles.entries()){
  assert.ok(tile.position.distanceTo(start[i])>10);
  assert.ok(tile.position.distanceTo(core.position)<30,'the plate pivot is seated on the approximated globe surface');
  assert.ok(tile.scale.equals(core.scale)&&Math.abs(tile.rotation.y-core.rotation.y)<1e-9);
 }
 pose(2.993);assert.equal(stage.visible,false);
 assert.equal(find('Seat above the road').visible,true);
 pose(2.17);
 assert.deepEqual(tiles.map(where),earlier,'chapter seeks reproduce the same origin positions');
});
