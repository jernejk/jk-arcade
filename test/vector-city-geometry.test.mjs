import test from 'node:test';
import assert from 'node:assert/strict';
import {Triangle, Vector3} from '../vector-tide/three.mjs';
import {Section, TAU} from '../vector-tide/city-geometry.mjs';
import {rim} from '../vector-tide/clock-gates.mjs';
import {windows} from '../vector-tide/clock-skyline.mjs';

// Use the actual triangle winding from both the shaded and luminous batches.
function* triangles(section){
  for(const {positions,indices} of [section.lit,section.lights]){
    const vertex=i=>new Vector3().fromArray(positions,3*indices[i]);
    for(let i=0;i<indices.length;i+=3){
      yield new Triangle(vertex(i),vertex(i+1),vertex(i+2));
    }
  }
}

for(const [shape,width,sweep] of [['solid disc',10,TAU],['hollow ring',2,TAU],['open arc',2,.33]]){
  test(`${shape} has correct triangle winding on both faces and all rim walls`,()=>{
    const section=new Section(), radius=10, segments=12;
    rim(section,0xffffff,0,0,0,radius,width,2,segments,.6,sweep);
    const counts={front:0,back:0,outer:0,inner:0};
    for(const triangle of triangles(section)){
      const {a,b,c}=triangle;
      const normal=triangle.getNormal(new Vector3());
      if(a.z===b.z&&b.z===c.z){
        counts[a.z>0?'front':'back']++;
        assert.ok(a.z*normal.z>0,'flat face points out');
      }else{
        const outer=Math.hypot(a.x,a.y)>radius-width/2;
        counts[outer?'outer':'inner']++;
        const radial=a.x*normal.x+a.y*normal.y;
        assert.ok(outer?radial>0:radial<0,outer?'outer wall faces out':'inner wall faces the opening');
      }
    }
    const solid=width===radius, cap=solid?segments:2*segments;
    assert.deepEqual(counts,{front:cap,back:cap,outer:2*segments,inner:solid?0:2*segments});
  });
}

test('hotel windows face out on all four walls',()=>{
  const section=new Section(), rows=3;
  windows(section,'#fff7d4',18,15,24,rows,()=>0);
  const walls=new Set();
  for(const triangle of triangles(section)){
    const {a,b,c}=triangle;
    const axis=a.x===b.x&&b.x===c.x?'x':'z';
    const normal=triangle.getNormal(new Vector3());
    walls.add(axis+Math.sign(a[axis]));
    assert.ok(a[axis]*normal[axis]>0,`window faces out at ${axis}=${a[axis]}`);
  }
  assert.equal(walls.size,4);
});
