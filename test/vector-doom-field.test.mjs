// The large moments of the last battle that belong to our own people.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {battleground} from '../vector-tide/war-ground.mjs';
import {raise} from '../vector-tide/war.mjs';
import * as diver from '../vector-tide/field-diver.mjs';
import * as flyer from '../vector-tide/field-flyer.mjs';
import * as roof from '../vector-tide/field-roof.mjs';
import * as engine from '../vector-tide/field-catch.mjs';

const c=createDoomVisit(),ground=battleground(c),stage=raise(ground,c.length),{clock}=stage;
const moments=[['Dryfold and Bellows Nine',diver.punch,1.493,1.549,diver.hit],
 ['Kettleback and Imre Loop',flyer.rescue,1.381,1.419,flyer.hit],
 ['The Lidbearers',roof.shelter,1.674,1.721,roof.hit],
 ['Four lines on the engine',engine.haul,1.606,1.619,engine.hit]];

for(const [name,build,from,to,hit] of moments){
 const parent=new Group(),show=build(parent,stage),mesh=parent.getObjectByName(name);
 const {position,part}=mesh.geometry.attributes,{moves,named}=mesh.userData;
 // One corner where the shader puts it.
 const corner=(i,out)=>{
  const k=part.getX(i)*16,x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  return out.set(moves[k]*x+moves[k+1]*y+moves[k+2]*z+moves[k+3],moves[k+4]*x+moves[k+5]*y+moves[k+6]*z+moves[k+7],moves[k+8]*x+moves[k+9]*y+moves[k+10]*z+moves[k+11]);
 };
 const at=(p,t=9)=>show(t?clock.at(p):0,t,p);

 test(name+': the road stays clear, at every second and at rest',t=>{
  const v=new Vector3(),d=new Vector3(),flat=new Vector3();let near=Infinity,low=Infinity,q=(from+to)/2;
  mesh.updateMatrixWorld(true);
  const scan=(p,time)=>{
   at(p,time);
   for(let i=0;i<position.count;i++){
    const k=part.getX(i)*16;if(Math.abs(moves[k])+Math.abs(moves[k+1])+Math.abs(moves[k+2])<.02)continue;
    corner(i,v).applyMatrix4(mesh.matrixWorld);
    let x;[q,x]=stage.back(v.x,v.z,q,flat);
    if(Math.abs(x)>45)continue;
    const road=c.point(q),half=road.width/2+1.38;d.subVectors(v,road.p);
    const side=Math.abs(d.dot(road.right))-half,up=d.dot(road.up);
    if(side<1)low=Math.min(low,up);if(up<11)near=Math.min(near,side);
    assert.ok(side>=1||up>=11,`${name} at ${p.toFixed(4)}: ${side.toFixed(2)} m from the rail, ${up.toFixed(1)} m up`);
   }
  };
  for(let p=from;p<to;p+=.0008)scan(p,9);
  for(let S=hit-.7;S<hit+1;S+=.08)scan(clock.when(S),9);
  scan((from+to)/2,0);
  t.diagnostic('lowest over the road '+low.toFixed(1)+' m, nearest beside it '+near.toFixed(1)+' m from the rail');
 });

 test(name+': one distance is one picture, and rest is rest',()=>{
  const marks=[from+.004,clock.when(hit),clock.when(hit+.5),clock.when(hit+1.6),to-.004].map((p,i)=>Math.min(p,to-.004+i*.0005)),first=marks.map(p=>{at(p);return moves.slice()});
  for(const i of [3,0,4,2,1]){at(marks[i]);assert.deepEqual(moves,first[i])}
  assert.notDeepEqual(first[1],first[2]);
  at(marks[0],0);const still=moves.slice();at(marks[3],0);assert.deepEqual(moves,still);
  at(from-.001);assert.equal(mesh.visible,false);at(to);assert.equal(mesh.visible,false);at(marks[1]);assert.equal(mesh.visible,true);
 });

 test(name+': one draw and a modest number of triangles',t=>{
  const n=mesh.geometry.index.count/3;t.diagnostic(n+' triangles');
  assert.ok(n<5000);assert.ok(Object.keys(named).length>0);
 });
}

test('the glove meets the bow, and holds it there before the wreck comes loose',()=>{
 const parent=new Group(),show=diver.punch(parent,stage),mesh=parent.getObjectByName('Dryfold and Bellows Nine'),{part,position}=mesh.geometry.attributes,{moves,named}=mesh.userData;
 // The outermost points of glove and bow across the road, at second S.
 const across=(S,name,sign)=>{
  show(S,9,clock.when(S));let far=-Infinity;const id=named[name],k=id*16;
  for(let i=0;i<position.count;i++)if(part.getX(i)===id)far=Math.max(far,sign*(moves[k]*position.getX(i)+moves[k+1]*position.getY(i)+moves[k+2]*position.getZ(i)+moves[k+3]));
  return sign*far;
 };
 const glove=S=>across(S,'Bellows Nine · glove',-1),bow=S=>across(S,'Dryfold · bow',1),{hit}=diver;
 assert.ok(glove(hit-1)-glove(hit)>14,'a long way across');
 assert.ok(Math.abs(glove(hit+.7)-glove(hit))<3,'the glove stays');
 assert.ok(bow(hit)-bow(hit+2.6)>40,'and the wreck goes away from the road');
});
