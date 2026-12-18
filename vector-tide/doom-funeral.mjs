import {Section,TAU} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

export const funeralAt=1.902;
export function funeralRaft(k,site){
 const water=new Section(),wood=new Section();
 water.face(0x354e67,[20,-1.8,-23],[53,-1.8,-23],[53,-1.8,16],[20,-1.8,16]);
 for(const [x,z,w] of [[21,-4,5],[41,5,6],[23,7,3],[36,-12,8],[31,12,4]]){
  water.face(0x567a88,[x-w,-1.77,z],[x+w,-1.77,z-.2],[x+.7,-1.77,z+.16]);
 }
 const lake=k.actor(site,'Reflections in the lake',0,0,0,water);
 const surface=lake.children.find(o=>o.isMesh);
 if(surface){
  surface.material=surface.material.clone();
  surface.material.transparent=true;surface.material.depthWrite=false;
  surface.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 waterPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n waterPoint=position.xz;');
   shader.fragmentShader='varying vec2 waterPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 edge=(waterPoint-vec2(36.5,-3.5))/vec2(16.5,19.5);
    float ripple=sin(waterPoint.y*7.2+sin(waterPoint.x*.87))*.045;
    outgoingLight+=vec3(.07,.14,.21)*(.11+max(0.,ripple));
    diffuseColor.a*=.72*(1.-smoothstep(.32,.99,length(edge)))+ripple*(1.-smoothstep(.4,.94,length(edge)));
    #include <opaque_fragment>`);
  };
 }

 wood.hull(0x6b4b3f,[[-2.7,.2,-3.8],[2.7,.2,-3.8],[3.3,.2,3.4],[-3.3,.2,3.4]],
  [[-3.1,.62,-4.5],[3.1,.62,-4.5],[3.7,.62,3.7],[-3.7,.62,3.7]]);
 for(const z of [-2.2,0,2.2])wood.face(0x9b795a,[-2.6,.628,z],[2.6,.628,z],[2.6,.628,z+.18],[-2.6,.628,z+.18]);
 // Wreath and a cold-white triangle sitting inside copper contacts.
 for(let i=0;i<12;i++){
  const a=i*TAU/12,b=(i+1)*TAU/12;
  const v=(ang,r,y)=>[Math.cos(ang)*r,y,Math.sin(ang)*r];
  wood.face(i%3===0?0x8f9770:i%3===1?0x426454:0x567860,v(a,2.15,.72),v(b,2.15,.72),v(b,1.62,.82),v(a,1.62,.82));
  wood.face(i%2?0xd0a676:0x997052,v(a,1.17,.75),v(b,1.17,.75),v(b,.78,.85),v(a,.78,.85));
 }
 wood.face('#b9f5ff',[-.67,.87,.36],[.67,.87,.36],[0,.87,-.72]);
 const raft=k.actor(site,'Proof That Tony Stark Has a Heart · floating arc reactor',26,0,2,wood);
 return (t,p)=>{
  const drift=ramp(p,1.885,1.919);
  raft.position.set(25+8*drift,-1.66+.055*Math.sin(drift*9),3-14*drift);
  raft.rotation.y=-.21+.26*drift;
 };
}
