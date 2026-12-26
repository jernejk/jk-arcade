// The timeline grows across the sky behind the real road and Loki's
// physical stage. It is not a billboard or a foreground obstacle.
import {BackSide,BufferGeometry,CanvasTexture,DoubleSide,Float32BufferAttribute,Mesh,Quaternion,ShaderMaterial,SphereGeometry,SRGBColorSpace,Vector3} from './three.mjs';
import {Section,coats} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

export function timelineGrowth(p){
 return ramp(p,1.912,1.958)*(1-ramp(p,2.001,2.042));
}

function atlas(){
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');
 let state=7261;
 const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 // The trunk rises out of the luminous horizon. Forks bend and taper,
 // with many slower green stars visually caught at the split points.
 const trunks=[
  [493,491,451,383,163,257,0,69,15],
  [507,492,513,349,320,66,151,-25,20],
  [527,491,576,327,591,65,490,-21,22],
  [545,490,600,300,797,91,846,-32,18],
  [549,491,613,383,886,310,1029,61,13],
 ];
 const boughs=trunks.map(t=>t.slice());
 const tips=[];
 function point(d,t){
  const a=1-t,b=a*a*a,k=3*a*a*t,l=3*a*t*t,m=t*t*t;
  return [b*d[0]+k*d[2]+l*d[4]+m*d[6],b*d[1]+k*d[3]+l*d[5]+m*d[7]];
 }
 for(const [index,stem] of trunks.entries()){
  for(let i=0;i<4;i++){
   const t=.27+i*.135+rng()*.04,[x,y]=point(stem,t);
   const side=(i+index)%2?1:-1,dx=side*(64+rng()*129),dy=63+rng()*85;
   const branch=[x,y,x+dx*.35,y-dy*.14,x+dx*.65,y-dy*.81,x+dx,y-dy,3.6+2.4*rng()];
   boughs.push(branch);
   for(let j=0;j<2;j++){
    const [a,b]=point(branch,.50+j*.25),dx2=(j?1:-1)*(26+rng()*54),dy2=22+rng()*56;
    const twig=[a,b,a+dx2*.12,b-dy2*.42,a+dx2*.78,b-dy2*.69,a+dx2,b-dy2,1.0+1.6*rng()];
    boughs.push(twig);tips.push([twig[6],twig[7]]);
   }
   tips.push([branch[6],branch[7]]);
  }
 }
 const stroke=(d,colour,width,blur=0)=>{
  c.beginPath();c.moveTo(d[0],d[1]);c.bezierCurveTo(...d.slice(2,8));
  c.strokeStyle=colour;c.lineWidth=width;c.shadowBlur=blur;c.shadowColor='#28ddab';c.stroke();
 };
 c.lineCap='round';
 for(const d of boughs){
  stroke(d,'rgba(25,111,85,.29)',d[8]*2.8,21);
  stroke(d,'rgba(42,151,109,.78)',d[8]*1.16,9);
  stroke(d,'rgba(147,255,156,.95)',Math.max(.75,d[8]*.23),5);
  // Fine returning strands split from and rejoin the same bough.
  if(d[8]>3){
   for(const side of [-1,1]){
    const fibre=d.slice();
    fibre[2]+=side*d[8]*1.73;fibre[4]-=side*d[8]*.95;
    stroke(fibre,side===1?'#86ffb9':'#50d587',Math.max(.85,d[8]*.079),2);
   }
  }
 }
 c.shadowBlur=0;
 for(const [x,y] of tips){
  const r=1.7+rng()*3.4;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  c.fillStyle=rng()>.8?'#d4ffc7':'#7af5bf';c.fill();
 }
 // Pinpoints are sparse and fixed in the same world-facing sky as the boughs.
 c.fillStyle='rgba(137, 239, 196, 0.67)';
 for(let i=0;i<190;i++){
  const x=rng()*1024,y=rng()*500,r=.65+rng()*1.25;
  c.fillRect(x,y,r,r);
 }
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
 return map;
}

export function timelineSky({course,scene,camera}){
 if(!scene||!camera||typeof document==='undefined')return ()=>{};
 const tangent=course.point(.972).forward;
 const direction=new Vector3(tangent.x,0,tangent.z).normalize(),side=new Vector3(-direction.z,0,direction.x);
 const growth={value:0},surge={value:0},uniforms={growth,surge,atlas:{value:atlas()},direction:{value:direction},side:{value:side}};
 const material=new ShaderMaterial({uniforms,side:BackSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float growth,surge;uniform sampler2D atlas;uniform vec3 direction,side;
   varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);
    float az=atan(dot(d,side),dot(d,direction));
    float y=asin(clamp(d.y,-1.,1.));
    vec2 uv=vec2(.5+az/2.96,y/.88);
    float scope=(1.-smoothstep(1.19,1.48,abs(az)))*smoothstep(-.017,.041,y);
    vec4 ink=texture2D(atlas,clamp(uv,0.,1.));
    float level=y+.18*abs(az);
    float reach=1.-smoothstep(growth*.83,growth*.83+.18,level);
    // Light progresses outward along the canopy after the keeper lifts.
    float wave=1.-smoothstep(.008,.17,abs(level-surge));
    ink.rgb*=vec3(.70,1.32,.83)+wave*vec3(1.25,1.18,.4);
    float sky=scope*growth*mix(.94,.8,smoothstep(.08,.64,y));
    float branches=ink.a*scope*growth*reach*(1.-smoothstep(.79,.88,y));
    float veil=branches+sky*(1.-branches);
    vec3 dusk=mix(vec3(.003,.021,.028),vec3(.009,.062,.045),exp(-7.*abs(y-.12)));
    vec3 colour=(ink.rgb*branches+dusk*sky*(1.-branches))/max(.0001,veil);
    gl_FragColor=vec4(colour,veil);
    #include <colorspace_fragment>
   }`
 });
 material.addEventListener('dispose',()=>uniforms.atlas.value.dispose());
 const dome=new Mesh(new SphereGeometry(886,28,16),material);
 dome.name='Yggdrasil · emerging cosmic boughs';
 // Similar depth to the ordinary sky, but composited before other alpha
 // layers. Foreground architecture, ship and Loki all write nearer depth.
 dome.renderOrder=-100;dome.frustumCulled=false;dome.visible=false;scene.add(dome);
 return p=>{
  growth.value=timelineGrowth(p);dome.visible=growth.value>0;
  surge.value=-.18+1.3*ramp(p,1.932,1.977);
  if(dome.visible)dome.position.copy(camera.position);
 };
}

export function keeperRise(p){
 return ramp(p,1.918,1.946)*(1-ramp(p,1.969,1.995));
}
// Use the keeper's own silhouette in place of the relay costume. The
// cheeks, brow and swept horns share a surface clear of the dark hair.
// Green cloth over dark leather, the shaded side of the horns gold (see coats() in
// city-geometry.mjs). The lit side of the horns and the face glow and carry none.
const robes=coats({cloth:[0x22735d,0x153f40,0x285952,0x25886b,0x183a3c,0x16403c,0x267654],leather:[0x162034],gold:[0xaa682a]});
function keeperForm(){
 const s=new Section(robes),ink=0x162034,jade=0x22735d,gold='#ffcc63',skin='#ffd2a4';
 s.hull(0x153f40,[[-2.53,.46,-1],[1.46,.83,-1],[1.29,1,-1.42],[-2.36,.57,-1.42]],
  [[-1.56,5.26,-.32],[1.52,5.26,-.32],[1.42,5.35,-.79],[-1.56,5.35,-.79]]);
 s.hull(jade,[[-.85,2.7,-.59],[.85,2.7,-.59],[.85,2.7,.61],[-.85,2.7,.61]],
  [[-1.55,5.28,-.66],[1.55,5.28,-.66],[1.55,5.28,.77],[-1.55,5.28,.77]]);
 s.beam(jade,[-1.29,5.09,0],[-1.91,3.73,.19],.85,.89);
 s.beam(ink,[-1.91,3.85,.18],[-1.46,2.51,.77],.69);
 s.block('#e69c70',-1.45,2.49,.77,.5,.65,.54);
 s.hull(ink,[[-.95,5.01,-.83],[.95,5.01,-.83],[.94,5.06,.53],[-.95,5.06,.53]],
  [[-.71,7.03,-.44],[.71,7.03,-.44],[.82,6.94,.61],[-.82,6.94,.61]]);
 s.face(['#d57b55',skin,'#ffdaaf','#ffe5bd'],[-.38,5.51,.8],[.38,5.51,.8],[.67,6.77,.88],[-.67,6.77,.88]);
 for(const d of [-1,1]){
  const p=(x,y,z)=>[d*x,y,z];
  s.beam(ink,p(.53,2.92,0),p(.7,.48,.11),.86,.97);
  s.block(ink,d*.7,.34,.29,.96,.68,1.46);
  s.face('#39a87c',p(.08,3.06,.66),p(1.39,5.27,.79),p(1.01,5.32,.82),p(0,3.86,.76));
  s.face(0x285952,p(.33,3.12,.38),p(1.09,3.41,.07),p(1.45,.45,-.23),p(.55,1.15,.86));
  s.face('#d39537',p(.19,3.29,.67),p(1.04,3.48,.66),p(.91,3.17,.67),p(0,3.14,.7));
  s.face(gold,p(.18,3.23,.67),p(1.12,3.51,.72),p(1.06,3.38,.7),p(.12,3.17,.69));
  s.face('#347764',p(.56,5.64,.66),p(1.03,5.14,.63),p(1.25,5.28,.58),p(.73,6.01,.73));
  s.face('#f2b745',p(.54,6.51,.94),p(.76,6.67,.84),p(.8,6.04,.61),p(.63,5.97,.72));
  s.face(gold,p(0,3.93,.8),p(1.52,5.23,.8),p(1.05,5.33,.81),p(0,4.24,.83));
  s.face('#b76a42',p(.38,5.51,.8),p(.8,5.87,.43),p(.84,6.75,.48),p(.67,6.77,.88));
  s.face('#362631',p(.07,6.25,.89),p(.56,6.36,.89),p(.44,6.16,.9),p(.15,6.13,.9));
  s.face(gold,p(0,6.46,.94),p(.85,6.71,.81),p(.83,6.99,.76),p(0,6.75,.93));
  // A bright ridge and a darker return on each tapered, recurved horn.
  let last;
  for(const [x,y,z,w] of [[.59,6.77,.73,.33],[1.13,7.46,1,.27],[1.42,8.21,.87,.2],[1.37,8.76,.45,.12]]){
   const row=[p(x-w,y,z),p(x,y,z+w),p(x+w,y,z)];
   if(last){
    s.face('#ffe395',last[0],last[1],row[1],row[0]);
    s.face('#e8a439',last[1],last[2],row[2],row[1]);
    s.face(0xaa682a,last[2],last[0],row[0],row[2]);
   }
   last=row;
  }
  for(let j=0;j<3;j++)s.face(gold,last[j],last[(j+1)%3],p(1.04,9.24,-.12));
 }
 s.face('#ca7957',[0,6.23,.91],[-.13,5.97,1.02],[.1,5.94,.9]);
 s.face('#763e39',[-.29,5.84,.87],[.28,5.86,.87],[.06,5.73,.87]);
 return s;
}

export function stageKeeper(k,tree,fork,start,end){
 const keeper=k.actor(tree,'Loki tending the branches',-26,34,-4,keeperForm());
 keeper.scale.setScalar(2.6);
 // The perch grows from the low fork. Its flat end follows both soles.
 const perch=new Section();
 perch.hull(0x285049,[[-2,0,-2],[2,0,-2],[2,0,2],[-2,0,2]],
  [[2,18,7],[10,18,7],[10,18,13],[2,18,13]]);
 perch.beam('#6db993',[2,17.9,13],[10,17.9,13],.2,.18);
 for(let i=0;i<4;i++){
  const x=i*2.44+2.15,side=i>1?1:-1;
  perch.face(['#206452','#75e8aa','#286b5e'],[side*1.6,0,1.9],[x,17.92,13.03],[x+1.02,17.92,13.03]);
 }
 const root=k.node(tree,-32,16,-14,'Keeper’s living root');
 k.faces(root,perch);

 // One sleeve swings from the shoulder. The thumb and fingertips meet
 // around the end of the actual upper bough, on the road side of his face.
 const sleeve=new Section(robes),elbow=[1.44,-.52,.36],wrist=[2.35,.57,1],pinch=[2.84,1.23,1.12];
 sleeve.beam(0x25886b,[0,0,0],elbow,.92,.86);
 sleeve.beam(0x183a3c,elbow,wrist,.77,.73);
 sleeve.beam('#ffc960',[2.1,.27,.83],wrist,.8,.78);
 sleeve.beam('#f1aa79',wrist,[2.64,1.04,1.1],.62,.56);
 sleeve.beam('#ffcf9a',[2.43,.97,1.17],[2.69,1.53,1.18],.26,.38);
 sleeve.beam('#ffdcac',[2.71,.92,1.18],[3.13,1.23,1.18],.27,.38);
 const arm=k.actor(keeper,'Loki’s raised arm',1.24,4.98,.1,sleeve);
 const grip=k.node(arm,...pinch,'Loki’s fingertips');
 // A mantle fastened at the shoulder trails the raised arm. Each
 // successive fold is longer and responds a little later to the lift.
 const mantle=new Section(robes);
 for(let i=0;i<6;i++){
  const collar=x=>[(3-x)*.45,5.11,-.55];
  const hem=x=>[-1.06*x+1.6,.58+.38*(x%2)+.13*x,-1.68-.62*(x%2)];
  mantle.face(i%2?0x16403c:0x267654,collar(i),hem(i),hem(i+1),collar(i+1));
  mantle.face('#72c37b',hem(i),hem(i+1),hem(i+1).map((n,j)=>n+(j===1?.17:0)));
 }
 const cloth=k.actor(keeper,'Mantle caught in the rising current',0,0,0,mantle);
 const folds=cloth.children.map(o=>({pos:o.geometry.attributes.position,rest:o.geometry.attributes.position.array.slice()}));
 const rest=end.clone().sub(start),length=rest.length(),reach=new Vector3(),identity=new Quaternion();
 rest.normalize();
 fork.name='Loki’s upper branch';
 fork.geometry.translate(-start.x,-start.y,-start.z);
 fork.position.copy(start);
 // Carry the gold of the keeper’s horns from his fingertips down the
 // same three ring centres used to sweep the jointed upper bough.
 const tip=end.clone().sub(start),bend=new Vector3();
 const positions=fork.geometry.attributes.position;
 for(let i=3;i<6;i++)bend.add(new Vector3().fromBufferAttribute(positions,i));
 bend.multiplyScalar(1/3);
 const seed=k.gem(fork,'#fff699',0,0,0,1,1);
 seed.name='The keeper releases one strand';
 fork.material=fork.material.clone();
 const materials=[];
 keeper.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();
  o.material.transparent=true;
  materials.push(o.material);
 });
 return p=>{
  // Until the cut at 1.922 the farewell has the picture to itself. A tall screen
  // would see the crown of the tree above the lake.
  if(p<1.9215)tree.visible=false;
  const height=keeperRise(p),vanish=ramp(p,1.969,1.995);
  keeper.visible=height>0;
  seed.visible=p>1.933&&p<1.945;
  const light=ramp(p,1.933,1.937)*(1-ramp(p,1.945,1.952));
  fork.material.color.setRGB(.17+.83*light,.92-.25*light,.58-.45*light);
  if(seed.visible){
   const move=ramp(p,1.937,1.944);
   seed.position.copy(tip).lerp(bend,Math.min(1,2*move)).multiplyScalar(Math.min(1,2-2*move));
   seed.scale.setScalar(2.35*light*(1-ramp(p,1.943,1.945)));
  }
  root.scale.y=keeper.visible?(5+13*height+7*vanish)/18:1;
  if(!keeper.visible){
   fork.quaternion.identity();fork.scale.setScalar(1);
   return;
  }
  const lift=ramp(p,1.925,1.942),guide=ramp(p,1.942,1.951);
  keeper.position.y=16+18*root.scale.y;
  keeper.rotation.y=.26+.13*lift;
  arm.rotation.z=-.64+1.08*lift-.22*guide;
  const phase=16*(p-1.92)/.07;
  for(const {pos,rest} of folds){
   for(let j=0;j<pos.count;j++){
    const x=rest[j*3],y=rest[j*3+1],z=rest[j*3+2];
    if(y>4)continue;
    const wave=Math.sin(phase+x*.81);
    pos.setXYZ(j,x-.56*lift,y+(.71-.34*x)*lift+.27*wave,z-.95*lift+.4*wave);
   }
   pos.needsUpdate=true;
  }
  const hold=ramp(p,1.918,1.922)*(1-vanish);
  fork.parent.worldToLocal(grip.getWorldPosition(reach)).sub(start);
  fork.scale.setScalar(1+(reach.length()/length-1)*hold);
  fork.quaternion.setFromUnitVectors(rest,reach.normalize()).slerp(identity,1-hold);
  const opacity=ramp(p,1.918,1.9345)*(1-ramp(p,1.978,1.995));
  for(const m of materials){m.opacity=opacity;m.depthWrite=opacity>.999;}
 };
}

// Keep the foreground tree and the crown in the sky at different depths.
// The ribs meet the real roots and taper into fine strands above the lane.
export function livingBoughs(k,trunk,stem,side){
 const s=new Section();
 function bough(path,width){
  let last;
  for(const [i,point] of path.entries()){
   const r=width*(1-.95*i/(path.length-1));
   const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]);
   const edge=tangent.cross(new Vector3(0,0,1)).normalize();
   const cut=(u,z)=>point.clone().addScaledVector(edge,r*u).add(new Vector3(0,0,z*r)).toArray();
   const a=cut(-1,0),b=cut(.12,1),c=cut(1,0),d=cut(-.1,.94);
   if(last){
    s.face(['#0b4339','#1a6753','#37ae7b','#49c687'],last.a,a,d,last.d);
    s.face('#bcffaf',last.d,d,b,last.b);
    s.face(['#48bb7b','#54ee9d','#1c745f','#144d49'],last.b,b,c,last.c);
   }
   last={a,b,c,d};
  }
 }
 const v=(x,y,z)=>new Vector3(x*side,y,z);
 bough(stem,3.25);
 bough([stem[1],v(31,4,8),v(44,9,5),v(51,22,-6),v(68,32,-12),v(84,35,-15)],2.21);
 bough([v(51,22,-6),v(53,34,-22),v(66,47,-33)],1.33);
 bough([stem[3],v(40,36,-22),v(56,58,-34),v(68,70,-49),v(93,86,-56)],2.47);
 bough([v(56,58,-34),v(73,59,-45),v(89,65,-49),v(97,78,-51)],1.19);
 bough([stem[5],v(8,50,-29),v(14,68,-35),v(29,82,-49),v(38,97,-58)],3.12);
 bough([v(14,68,-35),v(11,80,-47),v(12,92,-52),v(26,110,-68)],1.4);
 bough([stem[0],v(34,-6,15),v(49,.1,20),v(62,-.4,18),v(76,3,11)],2.9);
 k.actor(trunk,'Braided roots of the timeline',0,0,0,s);
}

// One fork races out from the arch over the actual bend. The arms spring
// from a shared node, run along opposite shoulders, then meet again at
// the crest of the window. A single shader reveals the whole sweep.
export function newBranch(course,tree,origin){
 const xyz=[],strand=[],index=[];
 function branch(points){
  let last;
  const edge=new Vector3(1,0,0);
  for(let i=0;i<points.length;i++){
   const [point,along,r]=points[i];
   const tangent=points[Math.min(i+1,points.length-1)][0].clone().sub(points[Math.max(i-1,0)][0]).normalize();
   edge.addScaledVector(tangent,-edge.dot(tangent)).normalize();
   const across=tangent.clone().cross(edge);
   const at=xyz.length/3;
   for(let j=0;j<4;j++){
    const u=j*Math.PI*.5;
    xyz.push(...point.clone().addScaledVector(edge,r*Math.sin(u)).addScaledVector(across,r*Math.cos(u)).toArray());
    strand.push(along,j%2);
   }
   if(last!==undefined)for(let j=0;j<4;j++){
    const n=(j+1)%4;
    index.push(last+j,last+n,at+j,at+j,last+n,at+n);
   }
   last=at;
  }
 }
 const road=(p,x,y)=>tree.worldToLocal(course.point(p,x,y).p);
 const split=road(1.96,0,42);
 branch([[origin,0,1.2],[road(1.957,0,46),.045,1.46],[split,.085,1.26]]);
 for(const side of [-1,1]){
  const route=[[split,.085,1.26]];
  for(let j=1;j<=14;j++){
   const t=j/14,p=1.96+t*.04;
   const spread=ramp(t,0,.25),lift=ramp(t,.77,1);
   const x=spread*(26+4*Math.sin(t*15))-9*lift;
   const y=42-36*ramp(t,0,.48)+3*Math.sin(t*13)+6*lift;
   route.push([road(p,x*side,y),.085+.73*t,1.15+.4*Math.sin(t*15)]);
  }
  // Feed the outer root into the arch without crossing the lane.
  const foot=road(2,side*19,0),joint=route.at(-1)[0];
  branch([[joint,.815,1.24],[foot,.86,1.5],[road(2,side*26,-14),.93,2.2]]);
  for(let j=1;j<=6;j++){
   const t=j/6,a=t*Math.PI*.5;
   route.push([road(2,side*19.6*Math.cos(a),13.26+18.2*Math.sin(a)),.815+.185*t,1.39-t*.47]);
  }
  branch(route);
  // The unchosen strands continue upward, clear of the pilot's path.
  for(const i of [4,9]){
   const [from,u]=route[i],p=1.96+.04*i/14;
   branch([[from,u,.96],[road(p+.002,side*32,15),u+.032,.89],[road(p+.0045,side*42,27),u+.06,.66],
    [road(p+.007,side*45,42),u+.093,.44],[road(p+.01,side*65,67),u+.13,.06]]);
  }
 }
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('uv',new Float32BufferAttribute(strand,2));
 const reach={value:0};
 const mesh=new Mesh(geometry,new ShaderMaterial({
  uniforms:{reach},side:DoubleSide,
  vertexShader:`varying vec2 fibre;
   void main(){fibre=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float reach;varying vec2 fibre;
   void main(){
    float behind=reach-fibre.x;
    if(behind<0.)discard;
    float spark=1.-smoothstep(.002,.08,behind);
    float gold=smoothstep(.75,.86,fibre.x);
    vec3 bark=mix(vec3(.028,.31,.17),vec3(.80,.33,.06),gold);
    vec3 heart=mix(vec3(.63,1.,.64),vec3(1.,.88,.51),gold);
    vec3 colour=mix(bark,heart,smoothstep(.5,.96,fibre.y));
    gl_FragColor=vec4(mix(colour,vec3(1.,.98,.59),spark),1.);
    #include <colorspace_fragment>
   }`
 }));
 mesh.name='A new branch opens to the broken Earth';
 tree.add(mesh);
 return p=>{
  reach.value=1.12*ramp(p,1.94,1.987);
  mesh.visible=reach.value>0;
 };
}
