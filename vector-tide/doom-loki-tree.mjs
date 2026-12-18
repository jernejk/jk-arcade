// The timeline grows across the sky behind the real road and Loki's
// physical stage. It is not a billboard or a foreground obstacle.
import {BackSide,CanvasTexture,Mesh,Quaternion,ShaderMaterial,SphereGeometry,SRGBColorSpace,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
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
  stroke(d,'rgba(147,234,156,.87)',Math.max(.75,d[8]*.23),5);
 }
 c.shadowBlur=0;
 for(const [x,y] of tips){
  const r=1.3+rng()*2.9;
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
 const growth={value:0},uniforms={growth,atlas:{value:atlas()},direction:{value:direction},side:{value:side}};
 const material=new ShaderMaterial({uniforms,side:BackSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float growth;uniform sampler2D atlas;uniform vec3 direction,side;
   varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);
    float az=atan(dot(d,side),dot(d,direction));
    float y=asin(clamp(d.y,-1.,1.));
    vec2 uv=vec2(.5+az/3.72,y/1.29);
    float scope=(1.-smoothstep(1.39,1.86,abs(az)))*smoothstep(-.012,.066,y);
    vec4 ink=texture2D(atlas,clamp(uv,0.,1.));
    float reach=1.-smoothstep(growth*1.43,growth*1.43+.22,y);
    float sky=scope*growth*mix(.86,.57,smoothstep(.08,.94,y));
    float branches=ink.a*scope*growth*reach;
    float veil=branches+sky*(1.-branches);
    vec3 dusk=mix(vec3(.008,.05,.049),vec3(.026,.146,.105),exp(-7.*abs(y-.12)));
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
  if(dome.visible)dome.position.copy(camera.position);
 };
}

export function keeperRise(p){
 return ramp(p,1.918,1.946)*(1-ramp(p,1.969,1.995));
}
// Use the keeper's own silhouette in place of the relay costume. The
// cheeks, brow and swept horns share a surface clear of the dark hair.
function keeperForm(){
 const s=new Section(),ink=0x162034,jade=0x22735d,gold='#ffcc63',skin='#ffd2a4';
 s.hull(0x153f40,[[-2.53,.46,-1],[1.46,.83,-1],[1.29,1,-1.42],[-2.36,.57,-1.42]],
  [[-1.56,5.26,-.32],[1.52,5.26,-.32],[1.42,5.35,-.79],[-1.56,5.35,-.79]]);
 s.hull(jade,[[-.85,2.7,-.59],[.85,2.7,-.59],[.85,2.7,.61],[-.85,2.7,.61]],
  [[-1.55,5.28,-.66],[1.55,5.28,-.66],[1.55,5.28,.77],[-1.55,5.28,.77]]);
 s.beam(jade,[-1.29,5.09,0],[-1.91,3.73,.19],.85,.89);
 s.beam(ink,[-1.91,3.85,.18],[-1.46,2.51,.77],.69);
 s.block('#e69c70',-1.45,2.49,.77,.5,.65,.54);
 s.block(ink,0,6.08,-.04,1.7,1.96,1.38);
 s.face(['#d57b55',skin,'#ffdaaf','#ffe5bd'],[-.38,5.51,.8],[.38,5.51,.8],[.67,6.77,.88],[-.67,6.77,.88]);
 for(const d of [-1,1]){
  const p=(x,y,z)=>[d*x,y,z];
  s.beam(ink,p(.53,2.92,0),p(.7,.48,.11),.86,.97);
  s.block(ink,d*.7,.34,.29,.96,.68,1.46);
  s.face('#39a87c',p(.08,3.06,.66),p(1.39,5.27,.79),p(1.01,5.32,.82),p(0,3.86,.76));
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
 const root=k.node(tree,-32,16,-14,'Keeper’s living root');
 k.faces(root,perch);

 // One sleeve swings from the shoulder. The thumb and fingertips meet
 // around the end of the actual upper bough, on the road side of his face.
 const sleeve=new Section(),elbow=[1.44,-.52,.36],wrist=[2.35,.57,1],pinch=[2.84,1.23,1.12];
 sleeve.beam(0x25886b,[0,0,0],elbow,.92,.86);
 sleeve.beam(0x183a3c,elbow,wrist,.77,.73);
 sleeve.beam('#ffc960',[2.1,.27,.83],wrist,.8,.78);
 sleeve.beam('#f1aa79',wrist,[2.64,1.04,1.1],.62,.56);
 sleeve.beam('#ffcf9a',[2.43,.97,1.17],[2.69,1.53,1.18],.26,.38);
 sleeve.beam('#ffdcac',[2.71,.92,1.18],[3.13,1.23,1.18],.27,.38);
 const arm=k.actor(keeper,'Loki’s raised arm',1.24,4.98,.1,sleeve);
 const grip=k.node(arm,...pinch,'Loki’s fingertips');
 const rest=end.clone().sub(start),length=rest.length(),reach=new Vector3(),identity=new Quaternion();
 rest.normalize();
 fork.name='Loki’s upper branch';
 fork.geometry.translate(-start.x,-start.y,-start.z);
 fork.position.copy(start);
 const materials=[];
 keeper.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();
  o.material.transparent=true;
  materials.push(o.material);
 });
 return p=>{
  const height=keeperRise(p),vanish=ramp(p,1.969,1.995);
  keeper.visible=height>0;
  root.scale.y=keeper.visible?(5+13*height+7*vanish)/18:1;
  if(!keeper.visible){
   fork.quaternion.identity();fork.scale.setScalar(1);
   return;
  }
  const lift=ramp(p,1.925,1.942),guide=ramp(p,1.942,1.951);
  keeper.position.y=16+18*root.scale.y;
  keeper.rotation.y=.26+.13*lift;
  arm.rotation.z=-.64+1.08*lift-.22*guide;
  const hold=ramp(p,1.918,1.922)*(1-vanish);
  fork.parent.worldToLocal(grip.getWorldPosition(reach)).sub(start);
  fork.scale.setScalar(1+(reach.length()/length-1)*hold);
  fork.quaternion.setFromUnitVectors(rest,reach.normalize()).slerp(identity,1-hold);
  const opacity=ramp(p,1.918,1.9345)*(1-ramp(p,1.978,1.995));
  for(const m of materials){m.opacity=opacity;m.depthWrite=opacity>.999;}
 };
}
