// Wayside scenery for the third lap. Plain street furniture and torn sky:
// it gives the drives between the story shots speed, scale and a direction.
// The lamps tell their own small story. They burn in the first streets, turn
// cold under the green sky, are mostly dead past the tower, and then a new
// set comes alight one pair at a time on the last approach.
// Everything is placed by distance, so a seek or a pause is always exact.
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
 MeshLambertMaterial,Object3D,ShaderMaterial,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {ramp} from './route-doom.mjs';

const clamp=x=>Math.max(0,Math.min(1,x));
const ink=0x222438,shade=0x37364c,steel=0x66718a,rust=0x7d5550,stone=0x5b5470;

// Tears open only on the travelling shots and are shut again before the next
// landmark take, so they never stand behind a subject. Seen from, distance,
// degrees off the road, width, height, lift, lean, light at the horizon, top
// of that sky, then opening and closing distances.
const tears=[
 [2.226,660,-19,330,300,34,.16,0xffb873,0x7d2f52,2.187,2.209,2.258,2.279],
 [2.250,780,17,230,200,58,-.12,0xa9d8ff,0x2f4f9e,2.212,2.234,2.260,2.280],
 [2.432,900,-13,330,270,26,-.15,0xf2a3cf,0x43247a,2.405,2.429,2.462,2.482],
 [2.566,720,-17,320,300,36,.14,0xffa777,0x742845,2.541,2.562,2.600,2.626],
 [2.604,760,19,330,290,40,-.17,0xa6e0f5,0x27568f,2.572,2.596,2.616,2.638]
];
function tornSky(scene,course,haze){
 const xyz=[],corner=[],shape=[],low=[],high=[],lay=[],index=[],up=new Vector3(0,1,0);
 for(const [i,[from,reach,off,wide,tall,lift,lean,foot,crown]] of tears.entries()){
  const f=course.at((from-2)*course.length),first=xyz.length/3;
  const out=f.forward.clone().setY(0).normalize().applyAxisAngle(up,-off*Math.PI/180);
  const at=out.clone().multiplyScalar(reach).add(f.p);
  const a=new Color(foot).toArray(),b=new Color(crown).toArray();
  for(const [x,y] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){
   xyz.push(at.x,at.y+lift,at.z);corner.push(x,y);shape.push(wide,tall,i*3.7+1.3);
   low.push(...a);high.push(...b);lay.push(i,lean,-out.z,out.x);
  }
  index.push(first,first+1,first+2,first+2,first+1,first+3);
 }
 const geometry=new BufferGeometry().setIndex(index);
 for(const [name,data,n] of [['position',xyz,3],['corner',corner,2],['shape',shape,3],['low',low,3],['high',high,3],['lay',lay,4]])
  geometry.setAttribute(name,new Float32BufferAttribute(data,n));
 const uniforms={clock:{value:0},open:{value:tears.map(()=>0)},haze:{value:haze||new Color(0x3b2a40)}};
 const sheet=new Mesh(geometry,new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:DoubleSide,
  vertexShader:`
   attribute vec2 corner;attribute vec3 shape,low,high;attribute vec4 lay;
   uniform float open[${tears.length}];
   varying vec2 at,size;varying float seed,gape,lean,slide;varying vec3 foot,crown;
   void main(){
    gape=open[int(lay.x+.5)];
    vec2 to=normalize(cameraPosition.xz-position.xz);
    // A closed tear folds to nothing and costs no pixels.
    vec3 world=position+vec3(to.y,0.,-to.x)*corner.x*shape.x*step(.002,gape)+vec3(0.,corner.y*shape.y,0.);
    at=corner;size=shape.xy;seed=shape.z;lean=lay.y;foot=low;crown=high;
    // The far side lags behind the opening, so it reads as a place and not a print.
    slide=dot(to,lay.zw)*150.;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   uniform float clock;uniform vec3 haze;
   varying vec2 at,size;varying float seed,gape,lean,slide;varying vec3 foot,crown;
   float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   // Straight runs between random heights: the same facets as the city.
   float crack(float x,float row){float i=floor(x);return mix(hash(vec2(i,row)),hash(vec2(i+1.,row)),x-i);}
   void main(){
    float y=at.y,s=seed;
    float open=gape*pow(max(0.,4.*y*(1.-y)),.62);
    float mid=(y-.5)*lean+.07*(crack(y*5.,s)-.5);
    float left=mid-open*(.050+.125*crack(y*8.,s+1.)+.022*crack(y*29.,s+2.));
    float right=mid+open*(.050+.125*crack(y*7.,s+3.)+.022*crack(y*26.,s+4.));
    float d=max(left-at.x,at.x-right)*size.x,soft=max(fwidth(d),.2);
    float inside=1.-smoothstep(-soft,0.,d);
    // The far side, in metres: a sky, a low sun, two ridges.
    vec2 v=vec2(at.x*size.x+slide,y*size.y);
    float h=size.y*.30,rise=clamp((v.y-h)/(size.y*.62),0.,1.);
    vec3 far=mix(foot,crown,pow(rise,.72));
    float sun=length(v-vec2((hash(vec2(s,9.))-.5)*50.,h+size.y*.17))-size.y*.062;
    far=mix(far,mix(foot,vec3(1.),.55),1.-smoothstep(-soft,soft,sun));
    far+=foot*.16*exp(-max(sun,0.)*.045);
    float back=h+size.y*.115*crack(v.x*.034+s,s+5.),front=h-size.y*.07+size.y*.13*crack(v.x*.052-s,s+6.);
    far=mix(far,mix(crown,foot,.34)*.80,1.-smoothstep(-soft,soft,v.y-back));
    far=mix(far,crown*.42,1.-smoothstep(-soft,soft,v.y-front));
    // A thin broken rim, thicker on one side, like the edge of a pane.
    float rim=mix(1.6,4.6,step(mid,at.x));
    float edge=inside*smoothstep(-rim-soft,-rim,d);
    // One slow swell in ten seconds. It must never read as a flash.
    float breath=.93+.07*sin(clock*.6+s*5.);
    vec3 lip=mix(vec3(1.,.95,.86),foot,.45);
    float spill=(1.-inside)*(.26*exp(-max(d,0.)*.16)+.10*exp(-max(d,0.)*.035))*smoothstep(0.,.25,open)*(1.-smoothstep(.42,.5,abs(at.x)));
    vec3 tone=mix(mix(foot,crown,.25),mix(far,lip,edge*.88),inside);
    gl_FragColor=vec4(mix(tone,haze,.12*inside),max(inside,spill*breath)*min(1.,gape*3.));
    #include <colorspace_fragment>
   }`
 }));
 sheet.name='Torn sky';sheet.frustumCulled=false;sheet.renderOrder=103;scene.add(sheet);
 let warm=false;
 return (t,p)=>{
  let live=false;
  for(const [i,tear] of tears.entries()){
   const [a,b,c,d]=tear.slice(9);
   uniforms.open.value[i]=ramp(p,a,b)*(1-ramp(p,c,d));
   live||=uniforms.open.value[i]>.002;
  }
  // Compile behind the title card. No shader may arrive in the middle of a ride.
  sheet.visible=live||!warm;warm=true;
  uniforms.clock.value=t;
 };
}

// A street lamp bolted to the outside of the deck. The bracket, the mast and
// the hood are one piece; the glass is separate so it can cool on its own.
function lamp(){
 const s=new Section(),ring=(x,y,w,d)=>[[x-w,y,-d],[x+w,y,-d],[x+w,y,d],[x-w,y,d]];
 s.beam(shade,[13.4,-1.3,0],[16.2,-1.0,0],.8,1.1);
 s.hull(ink,ring(16.1,-2,.62,.62),ring(16.1,-.2,.52,.52));
 s.hull([shade,shade,steel,steel],ring(16.1,-.2,.27,.27),ring(16.5,6.6,.16,.18));
 s.beam(steel,[16.5,6.5,0],[14.1,8.0,0],.25,.3);
 s.face(rust,[16.55,5.4,.12],[16.5,6.2,.12],[15.3,7.2,.12]);
 s.hull([ink,ink,shade,shade],ring(13.7,8.0,1.02,.56),ring(13.8,8.5,.60,.34));
 for(const [a,b] of [['#ffffff','#b9b9b9']])s.hull([a,a,b,b],ring(13.7,7.72,.84,.42),ring(13.7,7.99,.94,.50));
 return s;
}
// A gantry that used to carry signs across the whole road. The arm is torn
// off past the middle. Its soffit clears the ship and the lens by a storey.
function gantry(long){
 const s=new Section(),box=(x,y,w,d)=>[[x-w,y,-d],[x+w,y,-d],[x+w,y,d],[x-w,y,d]];
 s.beam(shade,[-13.4,-1.4,0],[-18.6,-1.4,0],1.7,3.2);
 s.hull(ink,box(-18.4,-5,1.9,2.1),box(-18.4,.4,1.6,1.8));
 s.hull([shade,shade,stone,stone],box(-18.4,.4,1.15,1.3),box(-17.7,15.6,.78,.95));
 const rail=long?[[-17.7,15.2],[-11,16.7],[-4,17.3],[2.6,16.7],[6.4,15.3]]:[[-17.7,15.2],[-12.4,16.4],[-8.0,16.1],[-5.4,14.7]];
 for(let i=1;i<rail.length;i++){
  const [x,y]=rail[i-1],[a,b]=rail[i],t=i/rail.length;
  for(const z of [-1.05,1.05]){
   s.beam(i%2?shade:stone,[x,y,z],[a,b,z],.72-.22*t,.42);
   s.beam(ink,[x,y+2.5-1.5*t,z],[a,b+2.3-1.6*t,z],.42,.32);
   s.beam(steel,[x,y,z],[a,b+2.3-1.6*t,z],.24,.2);
  }
  s.beam(rust,[a,b,-1.05],[a,b,1.05],.32);
  // Working light under the span, with every third length missing.
  if(i%3)s.face(['#ffffff','#ffffff','#8f8f8f','#8f8f8f'],[x+.5,y-.42,-.34],[x+.5,y-.42,.34],[a-.5,b-.40,.34],[a-.5,b-.40,-.34]);
 }
 // Bent bars and one loose cable at the break.
 const [ex,ey]=rail.at(-1);
 for(const [dx,dy,z] of [[1.9,-.7,-1],[1.3,-1.9,.9],[2.5,.4,.2]])s.beam(rust,[ex-.2,ey,z*.9],[ex+dx,ey+dy,z],.17);
 s.beam(ink,[ex-.6,ey-.2,.4],[ex-.2,ey-3.1,.7],.13);
 s.beam(ink,[ex-.2,ey-3.1,.7],[ex+.5,ey-4.4,.5],.12);
 // A knee brace carries the arm into the post.
 s.beam(stone,[-17.9,8.6,0],[-12.2,15.6,0],.85,.7);
 return s;
}
// The last approach: a split stone needle with a cut lens held in the gap.
function needle(){
 const s=new Section(),block=(x,y,w,d)=>[[x-w,y,-d],[x+w,y,-d],[x+w,y,d],[x-w,y,d]];
 s.beam(shade,[13.4,-1.6,0],[18.4,-1.6,0],1.5,3);
 s.hull(ink,block(18.4,-9,2.3,2.3),block(18.4,.6,1.9,1.9));
 s.hull(stone,block(18.4,.6,2.15,2.15),block(18.4,1.5,1.75,1.75));
 for(const d of [-1,1]){
  s.hull([shade,shade,stone,stone],block(18.4+d*.86,1.5,.56,1.15),block(18.4+d*.72,17.2,.30,.62),false);
  s.face(steel,[18.4+d*.42,17.2,-.62],[18.4+d*1.02,17.2,-.62],[18.4+d*.80,20.6,0]);
  s.face(stone,[18.4+d*1.02,17.2,.62],[18.4+d*.42,17.2,.62],[18.4+d*.80,20.6,0]);
  s.face(shade,[18.4+d*1.02,17.2,-.62],[18.4+d*1.02,17.2,.62],[18.4+d*.80,20.6,0]);
 }
 // The lens, and the thin line of light it throws down between the halves.
 const g=i=>[18.4+.72*Math.cos(i*TAU/6),15.1,.72*Math.sin(i*TAU/6)];
 for(let i=0;i<6;i++){
  s.face(['#ffffff','#d8d8d8','#d8d8d8'],[18.4,17.4,0],g(i),g(i+1));
  s.face(['#8c8c8c','#d8d8d8','#d8d8d8'],[18.4,12.7,0],g(i+1),g(i));
 }
 for(const z of [-.3,.3])s.face(['#c4c4c4','#c4c4c4','#3a3a3a','#3a3a3a'],[18.18,12.6,z],[18.62,12.6,z],[18.62,1.7,z],[18.18,1.7,z]);
 return s;
}

// One draw for the stone of each kind and one for its lights, however many
// stand along the road. A post climbs out from under the deck well ahead of
// the ship, and is only ever switched on or off at a cut or out of sight.
// One that reaches over the road swings up from outside the rail instead: a
// straight climb would push its arm through the deck. `hinge` is that foot.
function row(scene,course,name,section,posts,{ahead,rise,light,hinge}){
 const holder=new Group();
 section.lit.mesh(holder,new MeshLambertMaterial({vertexColors:true,side:DoubleSide}));
 section.lights.mesh(holder,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}));
 const parts=holder.children.map(({geometry,material},j)=>{
  const mesh=new InstancedMesh(geometry,material,posts.length);
  mesh.name=name+(j?' · light':'');mesh.frustumCulled=false;scene.add(mesh);
  return mesh;
 });
 const pose=new Object3D(),tint=new Color(),turn=new Object3D();
 turn.rotation.y=Math.PI;turn.updateMatrix();
 const swing=new Matrix4(),scale=new Vector3();
 const homes=posts.map(post=>{
  const f=course.at(post.q*course.length);
  // Turn a piece round rather than mirroring it, which would light it inside out.
  return {...post,p:f.p,up:f.up,q4:post.side<0?f.q.clone().multiply(turn.quaternion):f.q.clone()};
 });
 for(let i=0;i<homes.length;i++)parts[1].setColorAt(i,tint.setScalar(1));
 let warm=false;
 return (t,p)=>{
  let n=0;
  for(const home of homes){
   const lead=home.q-(p-2);
   if(p<home.from||p>=home.to||lead>ahead||lead<-.012)continue;
   const up=ramp(ahead-lead,0,rise);
   if(up<.004)continue;
   pose.position.copy(home.p).addScaledVector(home.up,hinge?0:-24*(1-up));
   pose.quaternion.copy(home.q4);pose.scale.setScalar(home.size??1);pose.updateMatrix();
   if(hinge){
    const [x,y]=hinge,a=-Math.sign(x)*1.9*(1-up),grow=ramp(up,0,.3);
    swing.makeRotationZ(a).scale(scale.setScalar(grow));
    swing.setPosition(x-grow*(x*Math.cos(a)-y*Math.sin(a)),y-grow*(x*Math.sin(a)+y*Math.cos(a)),0);
    pose.matrix.multiply(swing);
   }
   for(const mesh of parts)mesh.setMatrixAt(n,pose.matrix);
   light(tint,home,lead,p,t);
   parts[1].setColorAt(n++,tint);
  }
  for(const mesh of parts){
   mesh.count=warm?n:Math.max(1,n);mesh.visible=n>0||!warm;
   mesh.instanceMatrix.needsUpdate=true;
  }
  parts[1].instanceColor.needsUpdate=true;warm=true;
 };
}

export function wayside({scene,course,sky}){
 const r=rand(4417);
 const streets=[[.1885,.272,2.184,2.281],[.4085,.4835,2.319,2.487],[.5405,.629,2.538,2.687]];
 const lamps=streets.flatMap(([a,b,from,to],run)=>{
  const out=[];
  for(let q=a,i=0;q<b;q+=.0056,i++){
   const side=i%2?1:-1;
   // The torn plate dips across the right shoulder here. Leave it the space.
   if(side>0&&q>.200&&q<.240)continue;
   out.push({q,side,from,to,run,dead:r(),size:.94+.12*r()});
  }
  return out;
 });
 // Arms reach in from the left only. The summit, the tower, the patrol and
 // the second summit all stand on the right.
 const spans=[[.4470,1],[.4585,0],[.4705,1],[.5475,1],[.5610,0],[.5745,1],[.5905,0],[.6070,1],[.6215,0]]
  .map(([q,long])=>({q,long,side:1,from:q<.5?2.319:2.538,to:q<.5?2.487:2.687}));
 const needles=[];
 for(let q=.7585;q<.861;q+=.0102)for(const side of [-1,1])needles.push({q,side,from:2.748,to:2.865});

 const amber=new Color(0xffc184),cold=new Color(0x86e6c2),off=new Color(0x2c2f45),ember=new Color(0xb9764f),mint=new Color(0x8ff5cf);
 const streetLight=(c,{run,dead})=>{
  if(run===0)c.copy(dead<.14?off:amber);
  else if(run===1)c.copy(dead<.42?off:cold);
  else c.copy(dead<.76?off:ember);
 };
 const spanLight=(c,{q})=>c.copy(q<.5?cold:off).multiplyScalar(q<.5?.8:1);
 // Each pair wakes about four seconds before the ship arrives, in order, so
 // the light always runs ahead towards the last gate.
 const wake=(c,{q},lead)=>{
  const heat=ramp(.030-lead,0,.011);
  c.copy(off).lerp(Math.round((q-.7585)/.0102)%2?mint:amber,heat).multiplyScalar(1+.16*heat);
 };
 const sheet=tornSky(scene,course,sky?.haze?.value);
 const rows=[
  row(scene,course,'Street lamps',lamp(),lamps,{ahead:.062,rise:.016,light:streetLight,hinge:[16.1,-1.1]}),
  row(scene,course,'Broken gantry · long',gantry(true),spans.filter(s=>s.long),{ahead:.056,rise:.018,light:spanLight,hinge:[-18.4,-1.4]}),
  row(scene,course,'Broken gantry · short',gantry(false),spans.filter(s=>!s.long),{ahead:.056,rise:.018,light:spanLight,hinge:[-18.4,-1.4]}),
  row(scene,course,'Approach needles',needle(),needles,{ahead:.066,rise:.018,light:wake})
 ];
 return (t,p)=>{sheet(t,p);for(const update of rows)update(t,p)};
}
