// The shield, pilot and impact share the keep’s upright frame. The same
// distance clock drives the orbit, breach, shutters and the city handoff.
import {Mesh,SphereGeometry,ShaderMaterial,AdditiveBlending,Vector3} from './three.mjs';
import {Section,sides,TAU} from './city-geometry.mjs';
import {hero} from './doom-cast-forms.mjs';
import {ramp} from './route-doom.mjs';

const slate=0x40435a,wall=0x777788,ink=0x221e33,copper=0xc38b63;
const blue='#b2f5ff',gold='#ffd273',ruby='#f16963';

function keep(k,site){
 const s=new Section();
 // A terraced outcrop reaches below the water. The parapet drums run
 // down into this bench rather than perching on a floating box.
 const ring=(r,d,y)=>Array.from({length:10},(_,i)=>{
  const a=(i+.5)*TAU/10;
  return [-53+r*Math.cos(a),y,-3+d*Math.sin(a)];
 });
 const rim=ring(26,23,1),edge=ring(29,25,-6);
 const foot=ring(33,30,-site.position.y-10),crag=ring(31,27,-24);
 for(let i=0;i<10;i++){
  crag[i][1]-=i*7%11;
  crag[i][0]+=i%2?3:-2;
 }
 for(let i=0;i<10;i++){
  const j=(i+1)%10;
  s.face(0x4b4153,foot[i],foot[j],crag[i]);s.face(0x544659,crag[i],foot[j],crag[j]);
  s.face(0x6b596a,crag[i],crag[j],edge[j]);s.face(0x534355,crag[i],edge[j],edge[i]);
 }
 s.hull(0x5e5a67,edge,rim,false);
 for(let i=0;i<rim.length;i++)s.face(0x555568,rim[i],rim[(i+1)%10],[-53,1,-3]);
 s.block(slate,-53,8,-4,32,15,15);
 for(const [x,z,h] of [[-68,5,20],[-38,5,18],[-65,-14,24],[-44,-14,22]]){
  s.drum(wall,x,.7,z,5.25,4.8,h-1,8);
  s.drum(slate,x,h-.3,z,5.4,5.4,1.5,8);
  if(z<0){
   s.drum(0x623b51,x,h+1.2,z,5.4,0,x<-50?8:5,8);
  }else for(let i=0;i<8;i++){
   const p=(u,y)=>[x+5.14*Math.cos((i+u)*TAU/8),h+y,z+5.14*Math.sin((i+u)*TAU/8)];
   s.face(wall,p(.2,1),p(.8,1),p(.8,2.55),p(.2,2.55));
  }
  for(const d of [-1,0,1]){
   const a=(d-.5)*Math.PI/4+Math.PI/2;
   const p=(u,y)=>[x+4.78*Math.cos(a)+u*Math.sin(a),h+y,z+4.78*Math.sin(a)-u*Math.cos(a)];
   s.face(ink,p(-.56,-6),p(.56,-6),p(.56,-2),p(-.56,-2));
   const lit=(u,y)=>[x+4.83*Math.cos(a)+u*Math.sin(a),h+y,z+4.83*Math.sin(a)-u*Math.cos(a)];
   s.face(gold,lit(-.16,-5.2),lit(.16,-5.2),lit(.16,-2.8),lit(-.16,-2.8));
  }
 }
 // A pair of blast shutters seals the vault. Each carries one half of
 // the emblem so the silhouette splits as the jewel is exposed.
 s.block(ink,-53,9.2,3.6,16,16.4,1);
 s.block(0x3a3648,-53,2.3,9,20,2.7,12);
 for(const d of sides){
  s.block(slate,-53+d*7.8,10,7,2.6,15,8);
  s.block(copper,-53+d*7.8,10,11.08,.56,14,.25);
 }
 s.block(wall,-53,17.7,7.4,18.5,1.6,9);
 s.block(copper,-53,16.95,11.89,18.55,.36,.14);
 s.drum(ink,-55,3.62,8,3,2,1.1,8);
 s.drum(copper,-55,4.72,8,2.1,2.1,.26,8);
 k.faces(site,s);
 return sides.map(d=>{
  const door=new Section(),p=(x,y,z=0)=>[x*d,y,z];
  door.face(0x702535,p(0,3.64),p(6.6,3.64),p(6.6,17),p(0,17));
  door.face(0xb44a47,p(5.8,3.65,.02),p(6.3,3.65,.02),p(6.3,17,.02),p(5.8,17,.02));
  const rim=(i,r)=>p(Math.sin(i*Math.PI/12)*r,10.27+Math.cos(i*Math.PI/12)*r,.04);
  for(let i=0;i<12;i++)door.face(ruby,rim(i,5.3),rim(i+1,5.3),rim(i+1,5.1),rim(i,5.1));
  door.face(ruby,p(0,14,.08),p(1.86,13.3,.08),p(1.64,11.26,.08),p(0,10.1,.08));
  door.face(ink,p(.28,12,.11),p(1.49,12.54,.11),p(1.29,11.71,.11),p(.6,11.54,.11));
  for(let j=0;j<3;j++){
   const x=.43+j*.59,y=6.2+j*.87,end=2.54+j*.78;
   door.face(ruby,p(x,10.6,.09),p(x+.33,10.6,.09),p(end,y+.38,.09),p(end,y,.09));
   door.face(ruby,p(end,y,.09),p(end+.47,y+.47,.09),p(end+.21,y+1.78,.09),p(end-.19,y+.73,.09));
  }
  return k.actor(site,'HYDRA vault shutter '+d,-53,0,11.29,door);
 });
}

function scepter(k,site){
 const staff=new Section();
 staff.beam(copper,[0,0,0],[3.2,8.4,0],.49,.44);
 staff.beam(gold,[.02,.2,.24],[3.19,8.4,.24],.13);
 // A long asymmetric blade, gilded fork and a cold blue casing around
 // a warm core. The haft stays in its socket throughout the reveal.
 staff.face(0xe5c38e,[2.63,7.49,0],[4.55,8.01,0],[7.16,12.08,0],[4.76,10.22,0]);
 staff.face(gold,[4.55,8.01,.02],[7.16,12.08,.02],[5.42,9.02,.02]);
 staff.face(gold,[3.43,8.17,.08],[2.52,10.48,.08],[1.32,11.11,.08],[2.61,7.22,.08]);
 staff.face('#3e9dfc',[2.56,9.09,.22],[3.68,10.94,.22],[4.8,9.68,.22],[3.71,8.25,.22]);
 const relic=k.actor(site,'Loki’s scepter · the Mind Stone',-55,4.98,8,staff);
 const stone=k.gem(relic,blue,3.68,9.54,.27,.81,1.05,.72);
 stone.name='Scepter crystal';
 k.gem(relic,'#fff1a1',3.68,9.54,.87,.41,.59,.36);
 return relic;
}

function dome(site){
 const shatter={value:0},fade={value:0};
 // A convex surface keeps its depth against the tower roofs as we bank.
 // The fracture starts where the repulsor lands. Distance from that
 // point determines when each plate lifts away from the shield.
 const shield=new Mesh(new SphereGeometry(1,20,7,0,TAU,0,Math.PI/2),new ShaderMaterial({
  uniforms:{shatter,fade},blending:AdditiveBlending,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 shell;
   void main(){shell=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 shell;uniform float shatter,fade;
   void main(){
    vec2 u=shell.xy-vec2(0.,.434);
    float d=length(u),a=atan(u.y,u.x);
    vec2 cell=vec2(atan(shell.z,shell.x)*5.,shell.y*14.);
    cell.x+=mod(floor(cell.y),2.)*.5;
    float h=fract(sin(dot(floor(cell),vec2(31.27,47.59)))*763.29);
    float line=1.-smoothstep(.005,.043,min(abs(fract(cell.x)-.5),abs(fract(cell.y)-.5)));
    float pulse=shatter*1.82;
    float hole=smoothstep(d+.16*h,d+.19+.16*h,pulse);
    float rim=pow(1.-abs(shell.z),3.);
    float arc=1.-smoothstep(.012,.055,abs(d-pulse));
    float scar=1.-smoothstep(.013,.085,abs(sin(8.*a+sin(37.*d)*.75)));
    float flash=(arc*.85+scar*.82)*smoothstep(.0,.1,shatter)*(1.-smoothstep(.8,1.,shatter));
    vec3 light=vec3(.16,.48,1.)*(.13+line*.17+rim*.51)+vec3(.91,.97,1.)*flash;
    gl_FragColor=vec4(light,fade*(1.-hole));
   }`
 }));
 shield.position.set(-53,1,-4);shield.scale.set(32,38,32);
 shield.name='HYDRA energy shield fractures';site.add(shield);
 const hit=new Vector3(0,Math.sin(Math.PI/7),Math.cos(Math.PI/7)).multiply(shield.scale).add(shield.position);
 return {shatter,fade,shield,hit};
}

export function hydraFort(k,at){
 const site=k.site(at);site.name='Strucker’s HYDRA fortress';site.userData.dynamic=true;
 const shutters=keep(k,site),relic=scepter(k,site),{shatter,fade,shield,hit}=dome(site);
 const suit=k.node(site,-37,20,19,'Iron Man circles the HYDRA shield');
 const iron=hero(k,suit,'hover',.82);
 const jets=new Section();
 for(const d of sides){
  const x=d*1.76;
  jets.face(['#6abaff',blue,'#427abf'],[x-.49,.07,0],[x+.49,.07,0],[x,-5,0]);
  jets.face(['#6abaff',blue,'#427abf'],[x,.07,-.5],[x,.07,.5],[x,-5,0]);
 }
 const flame=k.actor(iron,'Boot repulsors',0,0,0,jets);
 const ray=k.block(site,blue,-53,15,25,1,1,1),palm=new Vector3();
 ray.name='Shield strike';
 return (t,p)=>{
  site.visible=p<.201;
  if(!site.visible)return;
  const flight=ramp(p,.148,.165),bank=ramp(p,.156,.162),away=ramp(p,.164,.173);
  const a=-.67+1.20*flight+1.17*away;
  suit.position.set(-53-36*Math.sin(a),16+6*Math.sin(flight*Math.PI)+20*away+42*(1-ramp(p,.124,.148)),37*Math.cos(a)-4);
  suit.rotation.set(.35+.27*away,-.27+.87*bank+.6*away,.38-.57*bank-.67*away,'YXZ');
  flame.scale.y=.7+.18*Math.sin(t*17)+.64*away;
  shatter.value=ramp(p,.161,.1675);
  fade.value=ramp(p,.134,.149)*(1-ramp(p,.166,.1675));
  shield.visible=fade.value>0;
  const fire=ramp(p,.159,.161)*(1-ramp(p,.162,.164));
  ray.visible=fire>0;
  if(ray.visible){
   palm.set(4.86,6.42,1.42).multiplyScalar(iron.scale.x).applyQuaternion(suit.quaternion).add(suit.position);
   ray.position.lerpVectors(palm,hit,.5);
   ray.quaternion.setFromUnitVectors(new Vector3(0,0,1),palm.clone().sub(hit).normalize());
   ray.scale.set(.46*fire,.46*fire,palm.distanceTo(hit));
  }
  relic.visible=p>=.1675;
  shutters.forEach((door,i)=>door.position.x=-53+sides[i]*6.5*ramp(p,.1675,.1715));
 };
}
