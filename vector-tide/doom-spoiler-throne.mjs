import {AdditiveBlending,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';
import {Section as Plain,sides,coats} from './city-geometry.mjs';
// Ivory, pewter and those who stand at its sides (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({
 stone:[0xd6ccba,0x545f77,0x25232b,0x10101a],steel:[0x96a0b1],crystal:[0x193e39],cloth:[0x141621,0x211e31,0x7c1838,0x344760,0x8b3141,0x332826,0x7e513f],
 skin:[0xc19881],bronze:[0xa67b7d]}));
import {limb,disc} from './doom-cast-forms.mjs';
import {eyeGlow} from './doom-lap3-eyes.mjs';

// Ivory needs headroom. At full white every facet clipped under the key.
const pearl=0xd6ccba, silver=0x96a0b1, shadow=0x545f77;
const ink=0x141621, green='#66ffbe', jade=0x193e39;

// Lower footprint matches the original seat; the white fan replaces its crown. It wears
// this file's palette, so it is built here and handed back.
export function ivoryThrone(s=new Section()){
 s.block(shadow,0,47,4,49,16,31);
 for(let i=0;i<4;i++)s.block(i%2?silver:pearl,0,46+i*3,22-i*3,51-i*3,3,12);
 s.block(pearl,0,56,7,42,7,19);
 s.block(silver,0,60,4,36,2.4,19);
 s.block(pearl,0,79,-5,29,37,5);
 for(const d of sides){
  for(let i=0;i<5;i++){
   const a=5+2.5*i,b=9+4*i,y=112-4*i;
   s.face([silver,pearl,shadow,silver],[d*a,73,-.52],[d*b,y,-3],[d*(b+4),y-7,-5],[d*(a+5),71,-1]);
  }
  s.block(pearl,d*20,66,5,8,13,19);
  s.beam(silver,[d*22,72,12],[d*16,79,-2],3);
 }
 // The court stands beside the seat, each on a step of their own.
 for(const d of sides){
  s.block(silver,d*26,53.1,12,7,9.8,7);
  s.block(pearl,d*33.4,50.1,3,17,7.8,14);
  s.block(silver,d*31,52.6,-11.4,12,12.8,8.4);
  s.block(pearl,d*39.6,48.6,-13,8,8.8,8);
 }
 s.face(pearl,[-5,108,-.45],[0,116,-1],[5,108,-.45],[0,100,-.45]);
 disc(s,shadow,0,98,-.2,1.4,1.4,8);
 return s;
}

function figure(kind){
 const s=new Section();
 const white=kind==='Reed'||kind==='Court', rock=kind==='Thing', flame=kind==='Human Torch';
 const c=white?pearl:rock?0x25232b:flame?0xff7024:kind==='Wanda'?0x7c1838:kind==='Doctor Strange'?0x344760:ink;
 const dark=white?silver:rock?0x10101a:flame?0xba2a16:0x211e31;
 const bright=rock?0xff7145:flame?0xffe073:white?pearl:0xa67b7d;
 const w=rock?1.8:kind==='Reed'?1.16:1;
 s.face([dark,c,c,bright],[-w,2,0],[w,2,0],[w*1.6,5.7,0],[-w*1.6,5.7,0]);
 s.block(c,0,4.25,-.35,2*w,2.6,.8);
 s.block(flame?bright:kind==='Court'?silver:rock?c:0xc19881,0,6.5,0,1.35*w,1.3,1.12);
 if(kind==='Sue'||kind==='Wanda')s.block(kind==='Sue'?0x332826:0x7e513f,0,6.35,-.48,1.6,1.6,.9);
 for(const d of sides){
  limb(s,dark,[d*.63*w,2.4,0],[d*.85*w,.3,.2],.51*w,.36*w,4);
  limb(s,c,[d*1.32*w,5.45,0],[d*1.76*w,3.05,.2],.52*w,.31*w,4);
  if(rock){
   s.beam(bright,[d*.95,3.1,.06],[d*.23,3.95,.07],.08,.08);
   s.beam(bright,[d*.23,3.95,.07],[d*1.0,5.32,.08],.08,.08);
  }
  if(flame){
   s.face([dark,c,bright],[d*1.2,2,.5],[d*2.1,4.9,.49],[d*1.4,4.18,.51]);
   s.face([c,bright,pearl],[d*1,5.9,.5],[d*1.26,7.9,.51],[d*.32,6.45,.53]);
  }
 }
 if(kind==='Doctor Strange')s.face(0x8b3141,[-1.8,2.2,-.8],[1.8,2.2,-.8],[1.42,5.7,-.8],[-1.42,5.7,-.8]);
 if(kind==='Wanda')for(const d of sides)s.face(0xbb5268,[d*.87,7.43,.59],[0,6.92,.62],[d*.58,6.73,.6]);
 return s;
}

// The light that holds them. It is strongest at the floor and the lid and
// thin in the middle, with slow bands climbing through it. The sheet behind
// does most of the work: whoever is inside becomes a shape against it.
// Everything runs on distance, so a pause or a chapter jump is exact.
function stasisField(){
 const phase={value:0},sheet=strength=>new ShaderMaterial({
  uniforms:{phase,strength:{value:strength}},transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
  vertexShader:`varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float phase,strength;varying vec2 at;
   void main(){
    float side=smoothstep(0.,.10,at.x)*smoothstep(0.,.10,1.-at.x);
    float ends=pow(abs(at.y-.5)*2.,2.4);
    float band=.5+.5*sin(at.y*21.-phase+sin(at.x*5.+phase*.4)*.7);
    float glow=(.50+.55*ends+.20*band*band)*side;
    gl_FragColor=vec4(mix(vec3(.10,.72,.45),vec3(.52,1.,.80),ends*.6+band*.14),strength*glow);
    #include <colorspace_fragment>
   }`
 });
 const plane=new PlaneGeometry(7.3,11.1),behind=sheet(.74),before=sheet(.17);
 return {phase,strengths(k){behind.uniforms.strength.value=.74*k;before.uniforms.strength.value=.17*k},dress(pod){
  for(const [z,material] of [[-3.05,behind],[3.05,before]]){
   const field=new Mesh(plane,material);
   field.name='Stasis light';field.position.set(0,6.4,z);pod.add(field);
  }
 }};
}

// Where everybody stands at the very end, in the frame of the rising seat, and
// how large. The two who were held stand nearest, in front of his knees; the
// rest close in on the arms and the steps at his sides, so the lens passes
// between them on its way to the mask. All of them look at the lens.
const ending={
 Reed:[-19.5,72.5,6,1.8],Sue:[19.5,72.5,6,1.8],Thing:[-26,58,13,1.9],'Human Torch':[26,58,13,1.75],
 Court:[[-31,59,-11,1.5],[31,59,-11,1.5],[39.6,53,-13,1.45]],
 Wanda:[-6.2,56.4,20.5,1.7],'Doctor Strange':[6.6,56.4,20,1.7]
};
const eyesOf=(kind,[x,y,z,size])=>{
 const w=kind==='Thing'?1.8:kind==='Reed'?1.16:1;
 return [-1,1].map(d=>[x+d*.34*w*size,y+6.62*size,z+.66*size]);
};

export function spoilerCourt(k,g,rising){
 const cast=[['Reed',-26,58,11],['Sue',26,58,11],['Thing',-36,54,3],['Human Torch',36,54,4],
  ['Court',-30,59,-10],['Court',30,59,-10],['Court',39,53,-13]];
 const small=[],court=[],marks=[];
 // At the end they are shapes, not paint: their own copy of the stone, darkened.
 let dusk=null;
 const darken=actor=>actor.traverse(o=>{
  if(!o.material?.isMeshLambertMaterial)return;
  dusk??=o.material.clone();o.material=dusk;
 });
 let courtiers=0;
 for(const [kind,x,y,z] of cast){
  const actor=k.actor(rising,'Ivory court · '+kind,x,y,z,figure(kind));actor.scale.setScalar(kind==='Thing'?1.65:1.4);small.push(actor);
  const mark=kind==='Court'?ending.Court[courtiers++]:ending[kind];
  court.push({actor,home:[x,y,z,actor.scale.x],mark});marks.push(...eyesOf(kind,mark));
  darken(actor);
 }
 const prisoners=[],freed=[],field=stasisField();
 for(const [i,kind] of ['Wanda','Doctor Strange'].entries()){
  const x=i===0?17:35;
  const capsule=new Section();
  capsule.block(jade,0,.3,0,8,1,7);
  capsule.block(jade,0,12.5,0,8,1,7);
  for(const d of sides){
   capsule.beam(green,[d*3.8,1,3.4],[d*3.8,12.1,3.4],.18);
   capsule.beam(jade,[d*3.8,1,-3.4],[d*3.8,12.1,-3.4],.7);
  }
  for(let b=0;b<6;b++)capsule.beam(b%2===0?green:jade,[-3.8,2+b*1.8,-3.6],[3.8,2+b*1.8,-3.6],.12);
  const pod=k.actor(g,'Green stasis · '+kind,x,24,54+i*2,capsule);
  pod.rotation.y=-.18;
  const prisoner=k.actor(pod,kind,0,1.6,0,figure(kind));
  prisoner.scale.setScalar(1.25);
  field.dress(pod);
  prisoners.push(prisoner);small.push(pod);
  freed.push({actor:prisoner,pod,mark:ending[kind]});marks.push(...eyesOf(kind,ending[kind]));
  darken(prisoner);
 }
 // Their eyes, all of them in one sheet, in their places of the end.
 const eyes=eyeGlow(marks,1.25,.62,'#74ffc2');
 rising.add(eyes.mesh);eyes.set(0);
 const strength=field.strengths;
 const place=(actor,[x,y,z,size])=>{actor.position.set(x,y,z);actor.scale.setScalar(size);actor.rotation.set(0,0,0)};
 // `e` counts the seconds since the crown. While the lens is under the vault
 // and cannot see the seat, everybody takes the place of the end.
 return (p,e=0)=>{
  // From the approach they are a few grey dots in the haze. They step in with
  // the cut to the throne itself.
  for(const actor of small)actor.visible=p>=2.865;
  field.phase.value=p*210;
  const after=e>=1;
  for(const {actor,home,mark} of court)place(actor,after?mark:home);
  for(const [i,{actor,pod,mark}] of freed.entries()){
   const parent=after?rising:pod;
   if(actor.parent!==parent)parent.add(actor);
   if(after)place(actor,mark);
   else{
    actor.position.set(0,1.6+.32*Math.sin(p*108+i*2),0);actor.scale.setScalar(1.25);
    actor.rotation.set(0,0,.035*Math.sin(p*86+i));
   }
  }
  // The cases stay, empty and nearly dark.
  strength(after?.16:1);
  const dark=after?Math.min(1,(e-1)/3):0;
  dusk?.color.setScalar(1-.88*dark);
  eyes.set(after?.25+.75*Math.min(1,Math.max(0,(e-4.5)/3))+1.3*Math.max(0,1-Math.abs(e-11.3)/.5):0);
 };
}
