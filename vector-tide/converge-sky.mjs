// Three worlds hang over the last lap and come nearer at every bend. Each tips its
// own landscape towards the road and has one outline, one colour, one way of dying:
//
//   Saltmere     a wide pale bowl, piers over nothing, ships on their sides, a lighthouse
//   Cinderreach  black slabs that part along straight cracks, under leaning chimneys
//   Verdance     a tall tower of drooping terraces that turns to ash from the top
//
// They stand in the sky like a moon: a bearing, a height and an apparent size, all by
// the distance alone. One draw for the bodies and one for whatever is pulled off them.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {airy,cards,quiet} from './realm-air.mjs';
import {beside,ease,lid,mix,ringOf} from './realm-kit.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,PI,max,min,floor}=Math;
export const worlds=['Saltmere','Cinderreach','Verdance'];
export const skySpan=[2.034,2.472],away=640;

// [distance, bearing, height, half its size, roll], angles in radians. A bearing of 0
// looks along -z, as the yaw of the road does. Where the film cuts to a view of its
// own (2.144 to 2.187, and at 2.4155) the bodies take their next place unseen.
const ways=[
 [[2.034,.3,.28,.16,.05],[2.075,.13,.36,.29,.03],[2.1,-.06,.4,.35,0],[2.144,-.12,.44,.38,-.04],[2.187,-.5,.36,.2,.1],[2.26,-.72,.38,.24,.12],[2.32,-1.3,.38,.26,.14],[2.4154,-1.6,.4,.28,.16],
  [2.4156,-2.36,.62,.29,2.92],[2.44,-2.46,.61,.31,2.94],[2.472,-2.92,.57,.35,2.97]],
 [[2.034,-.7,.25,.11,.1],[2.09,-.7,.29,.16,.08],[2.144,-.86,.32,.21,.06],[2.187,-1.06,.38,.31,.05],[2.22,-1.2,.42,.37,.02],[2.25,-1.31,.44,.38,0],[2.288,-1.18,.4,.3,.05],[2.32,-1.6,.34,.23,.08],[2.4154,-1.86,.36,.25,.1],
  [2.4156,-2.64,.3,.25,.2],[2.44,-2.72,.32,.27,.24],[2.472,-3.14,.35,.31,.3]],
 [[2.034,-1.2,.25,.1,-.08],[2.144,-1.35,.28,.14,-.06],[2.187,-1.62,.31,.17,-.05],[2.25,-1.84,.35,.24,-.03],[2.288,-1.8,.4,.33,0],[2.32,-2.1,.41,.37,0],[2.36,-2.2,.43,.38,.03],[2.4154,-2.32,.45,.39,.05],
  [2.4156,-2.1,.33,.27,-.2],[2.44,-2.2,.34,.29,-.24],[2.472,-2.7,.36,.33,-.3]]
];
export function bodyAt(i,p,out=[0,0,0,0]){
 const way=ways[i];let j=1;
 while(j<way.length-1&&way[j][0]<=p)j++;
 const a=way[j-1],b=way[j],k=ease((p-a[0])/(b[0]-a[0]));
 for(let n=0;n<4;n++)out[n]=mix(a[n+1],b[n+1],k);
 return out;
}
// JK's own worlds have the sky to themselves while the film looks at them.
export const skyOpen=p=>p>=skySpan[0]&&p<skySpan[1]&&!(p>=2.144&&p<2.187);

// ── Building ───────────────────────────────────────────────────────────────
// A piece is drawn round its own origin and set down by a matrix. Its corners keep
// which world they belong to, where the piece drifts to, and whether they shine.
const spot=(x,y,z,{yaw=0,tip=0,roll=0,size=1}={})=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tip,yaw,roll,'YXZ')),new T.Vector3(size,size,size));
function clay(){
 const xyz=[],tone=[],way=[],kind=[],index=[],p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
 // Two lights that never move: a cold one from high on the left, and a little from us.
 const key=new T.Vector3(-.55,.72,.42).normalize();
 return {
  piece(which,frame,draw,place=spot(0,0,0),drift=[0,0,0]){
   const s=new Section(),m=frame.clone().multiply(place);draw(s);
   for(const [glow,{positions,colors,indices}] of [[0,s.lit],[1,s.lights]])for(let i=0;i<indices.length;i+=3){
    const three=[indices[i],indices[i+1],indices[i+2]],at=three.map(j=>p.fromArray(positions,j*3).applyMatrix4(m).toArray()),first=xyz.length/3;
    n.crossVectors(a.fromArray(at[1]).sub(p.fromArray(at[0])),b.fromArray(at[2]).sub(p)).normalize();
    // Whatever can be seen of them faces us.
    if(n.z<0)n.negate();
    const light=glow?1:.17+.72*max(0,n.dot(key))**1.4+.12*max(0,n.z);
    three.forEach((j,c)=>{xyz.push(...at[c]);tone.push(colors[j*3]*light,colors[j*3+1]*light,colors[j*3+2]*light);way.push(...drift);kind.push(which,glow)});
    index.push(first,first+1,first+2);
   }
  },
  geometry(){
   const g=new T.BufferGeometry().setIndex(index);
   for(const [name,size,list] of [['position',3,xyz],['tone',3,tone],['way',3,way],['kind',2,kind]])g.setAttribute(name,new T.Float32BufferAttribute(list,size));
   return g;
  }};
}
const plate=(s,tone,side,ring,down,[pinch,low]=[.6,.18])=>{
 const cx=ring.reduce((q,[x])=>q+x,0)/ring.length,cz=ring.reduce((q,[,,z])=>q+z,0)/ring.length,y=ring[0][1];
 const row=(k,h)=>ring.map(([x,,z],i)=>[cx+(x-cx)*k,y-h*(1+.35*sin(i*2.4)),cz+(z-cz)*k]);
 const a=row(.98,down*.16),b=row(pinch,down*.6),c=row(low,down);
 lid(s,tone,ring.slice().reverse());s.hull(side[0],a,ring,false);s.hull(side[1],b,a,false);s.hull(side[2],c,b,false);
};

// ── Saltmere ───────────────────────────────────────────────────────────────
// Nothing is left of the sea but a dark pool. The rest is salt.
const salt=[0x9fb4c6,0x8ca4b8,0xb4c5d2],shore=0x35485e,timber=0x1c2938;
export function hullOnItsSide(s,dark=0x1a2636,deck=0x5d7488){
 // Stem to stern along z, keel to the left: she has rolled right over on her bilge.
 const rows=[[-1,.05,.5],[-.72,.34,.42],[-.2,.46,.34],[.35,.46,.34],[.8,.36,.4],[1,.26,.48]].map(([z,wide,rise])=>[[0,-rise*.4,z],[.32,wide*.9,z],[.66,wide,z],[.66,-.1,z],[.3,-.42*wide-.1,z]]);
 for(let i=1;i<rows.length;i++)for(let j=0;j<5;j++){const k=(j+1)%5;s.face(j===2?deck:dark,rows[i-1][j],rows[i][j],rows[i][k],rows[i-1][k])}
 for(const row of [rows[0],rows.at(-1)])lid(s,dark,row);
 for(const [z,long] of [[-.35,1.25],[.3,1.05]]){s.beam(dark,[.6,.2,z],[.6+long,.42,z+.05],.055);s.beam(dark,[.6+long*.4,.3,z],[.6+long*.72,.02,z+.42],.035);s.beam(dark,[.62,.24,z+.4],[.6+long*.9,.38,z+.04],.014)}
 s.block(deck,.78,.2,.72,.3,.36,.34);
}
function saltmere(put,r){
 const base=spot(0,0,0,{tip:.72}),n=30;
 // A coast has bays and points: the same ones all the way down to the pool.
 const coast=Array.from({length:n},(_,i)=>{const a=i/n*TAU;return 1-.1*sin(a*3+.6)-.07*sin(a*5+2)-.05*r()});
 const rim=(k,y,shift=0)=>coast.map((c,i)=>{const a=-(i+.5)/n*TAU,q=k*(1+(c-1)*(.5+k*.6));return [100*q*sin(a)+shift,y,72*q*cos(a)]});
 const edge=rim(1,9);
 put(0,base,s=>{
  // Every line where the water once stood has left its own step.
  const steps=[edge,rim(.88,1),rim(.7,-2,2),rim(.4,-5,14)];
  for(let j=1;j<steps.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n;s.face(j===1?shore:salt[j%3],steps[j-1][i],steps[j-1][k],steps[j][k],steps[j][i])}
  lid(s,salt[2],steps.at(-1).slice().reverse());
  // The old channel still runs across it to the open side, almost dry.
  const bed=[[-58,-30],[-30,-19],[-14,-4],[12,0],[26,14],[20,34],[34,58]];
  for(let i=1;i<bed.length;i++){const [a,b]=bed[i-1],[c,d]=bed[i],l=Math.hypot(c-a,d-b),x=(d-b)/l,z=-(c-a)/l,w=j=>2.2+j*.9,y=2.1;s.face(0x3d566d,[a-x*w(i-1),y,b-z*w(i-1)],[c-x*w(i),y,d-z*w(i)],[c+x*w(i),y,d+z*w(i)],[a+x*w(i-1),y,b+z*w(i-1)])}
  const under=edge.map(([x,,z],i)=>[x*.7,-20-8*sin(i*2.1),z*.7]),tip=edge.map(([x,,z])=>[x*.2,-40,z*.2]);
  s.hull(shore,under,edge,false);s.hull(0x182435,tip,under,false);
 });
 // The piers go on where the water stopped, and then the ground stops as well.
 for(const [a,long] of [[1.3,78],[.95,60],[-.55,66],[-1.5,84]])put(0,base,s=>{
  s.block(timber,0,0,long/2,6,2.4,long);for(let z=6;z<long;z+=11)for(const x of [-2.4,2.4])s.block(timber,x,-10,z,1.6,20,1.6);
  s.block(timber,0,5,long-5,8,8,7);
 },spot(76*sin(a),9,54*cos(a),{yaw:a}));
 for(const [x,z,yaw,size] of [[-40,22,-1.05,34],[56,20,-2.1,27],[40,-20,-.7,19],[-2,-30,-2.4,16]])put(0,base,s=>hullOnItsSide(s,0x141f2e,0x8196a6),spot(x,2,z,{yaw,size}));
 // A dark town along part of the far shore, and the one tall thing in this world.
 for(let i=0;i<13;i++){const a=PI-.62+(i+floor(i/5)*1.2)*.075,h=7+17*r()*(1-Math.abs(i-6)/9);put(0,base,s=>{s.block(timber,0,h/2,0,9,h,8);s.hull(shore,[[-5,h,-5],[5,h,-5],[5,h,5],[-5,h,5]],[[-4,h+5,0],[4,h+5,0],[4,h+5,.2],[-4,h+5,.2]],false)},spot(90*sin(a),6,64*cos(a),{yaw:a}))}
 put(0,base,s=>{
  for(let i=0;i<5;i++)s.drum(i%2?timber:0xa9bccb,0,i*17,0,9.5-i*1.05,8.5-i*1.05,17,8);
  s.drum(timber,0,85,0,8,8,2.4,8);s.drum('#e7dcb4',0,87.4,0,3.6,3.6,7,6);s.drum(timber,0,94.4,0,6.6,.4,8,8);
 },spot(-70,7,-34,{tip:-.4,size:1.15}));
}

// ── Cinderreach ────────────────────────────────────────────────────────────
const coal=0x241a1c,rust=0x6e3524,iron=0x3b2826,ember='#ff6a26';
function cinderreach(put,r){
 const base=spot(0,-8,0,{tip:.5});
 // One town, cut along straight lines. Corners go round clockwise from above.
 const slabs=[
  [[[-104,-46],[-46,-58],[-30,6],[-96,22]],[-17,5,-3]],[[[-42,-58],[22,-62],[6,4],[-26,6]],[-3,15,-8]],[[[26,-62],[98,-50],[104,2],[10,4]],[17,7,-4]],
  [[[-95,26],[-28,10],[-8,62],[-78,60]],[-13,-9,9]],[[[-23,10],[8,8],[44,60],[-3,62]],[2,-17,14]],[[[13,8],[104,6],[92,54],[49,60]],[15,-7,8]]
 ];
 slabs.forEach(([ring,drift],n)=>{
  const cx=ring.reduce((q,[x])=>q+x,0)/4,cz=ring.reduce((q,[,z])=>q+z,0)/4,deep=30+14*r();
  put(1,base,s=>{
   plate(s,n%2?rust:iron,[coal,coal,0x120d10],ring.map(([x,z])=>[x,0,z]),deep,[.7,.3]);
   // Where it broke it is still hot: a line along the top, and the heat runs down.
   for(let i=0;i<4;i++){const [a,b]=[ring[i],ring[(i+1)%4]],f=([x,z],y,k=1.012)=>[cx+(x-cx)*k,y,cz+(z-cz)*k];
    // Only along the cracks. The outer edge has long gone cold.
    if(Math.abs(a[0]+b[0])>170||Math.abs(a[1]+b[1])>84)continue;
    s.face([ember,ember,'#2a0d0a','#2a0d0a'],f(a,.6),f(b,.6),f(b,-9),f(a,-9));}
  },undefined,drift);
  // Sheds with saw-tooth roofs.
  for(let i=0;i<4;i++){
   const u=.24+.52*(i%2),v=.26+.46*floor(i/2),x=mix(mix(ring[0][0],ring[1][0],u),mix(ring[3][0],ring[2][0],u),v),z=mix(mix(ring[0][1],ring[1][1],u),mix(ring[3][1],ring[2][1],u),v),w=15+8*r(),h=8+11*r();
   put(1,base,s=>{s.block(coal,0,h/2,0,w,h,13);for(let j=0;j<3;j++){const a=(j/3-.5)*w,b=a+w/3;s.face(rust,[a,h,-6.5],[b,h+6,-6.5],[b,h+6,6.5],[a,h,6.5]);s.face(coal,[a,h,6.5],[b,h,6.5],[b,h+6,6.5]);s.face(coal,[b,h,-6.5],[b,h+6,-6.5],[b,h+6,6.5],[b,h,6.5])}},spot(x,0,z,{yaw:.25*(r()-.5)}),drift);
  }
 });
 // The chimneys are the outline. No two lean the same way.
 for(const [x,z,h,lean,n] of [[-82,-34,84,.24,0],[-60,-42,112,.1,0],[-36,-40,74,-.13,1],[-12,-46,138,-.05,1],[12,-50,96,.2,1],[40,-44,122,-.18,2],[64,-38,82,-.04,2],[88,-30,104,-.3,2],[-62,42,46,.3,3],[62,38,50,-.34,5]])put(1,base,s=>{
  s.drum(coal,0,-2,0,7.4,4.7,h,7);s.drum(rust,0,h-10,0,5.9,5.7,5,7);s.drum(iron,0,h-3,0,6.4,6.4,3.5,7);
  s.block(coal,0,6,0,17,12,15);
 },spot(x,0,z,{roll:lean,tip:-.34}),slabs[n][1]);
}

// ── Verdance ───────────────────────────────────────────────────────────────
// Terraces like drooping leaves round one trunk, broad below and narrow above.
function verdance(put,r){
 const base=spot(0,-14,0,{tip:.27}),greens=[0x1f5a3c,0x2a6f45,0x174a36,0x35784a],bark=0x2b2a24;
 put(2,base,s=>{
  s.drum(bark,0,-92,0,15,20,40,9);s.drum(bark,0,-52,0,20,7,190,9);
  // What held it to its world hangs down below.
  for(let i=0;i<11;i++){const a=i/11*TAU,q=11+15*r(),l=30+40*r(),f=(k,y)=>[q*k*sin(a),y,q*k*cos(a)];s.beam(bark,f(.8,-84),f(1.9,-92-l*.5),5.4);s.beam(bark,f(1.9,-92-l*.5),f(1.35,-92-l),2.8)}
 });
 // Flat shelves, each off to its own side, with the bare trunk showing between them.
 for(const [i,[y,wide,x,z]] of [[-62,62,14,0],[-20,84,-16,4],[24,68,20,0],[64,50,-14,2],[100,33,9,0]].entries()){
  const n=16,uneven=Array.from({length:n},()=>.86+.24*r());
  put(2,base,s=>{
   const ring=(k,h)=>uneven.map((u,j)=>{const a=-(j+.5)/n*TAU;return [x+wide*k*u*sin(a),y+h,z+wide*k*u*cos(a)*.8]});
   const top=ring(.94,3),lip=ring(1,-1),low=ring(.8,-7),neck=Array.from({length:n},(_,j)=>{const a=-(j+.5)/n*TAU;return [11*sin(a),y-24,11*cos(a)]});
   lid(s,greens[i%2],top.slice().reverse());s.hull(greens[2],lip,top,false);s.hull(0x12302a,low,lip,false);s.hull(0x0d231f,neck,low,false);
   // Round crowns crowd the shelf, taller at the back.
   for(let j=0;j<15-i*2;j++){const a=(j+.5*r())/(15-i*2)*TAU,q=wide*(.5+.3*r()),b=(wide*.13+4)*(.75+.5*r()),X=x+q*sin(a),Z=z+q*cos(a)*.8,c=greens[(i+j)%4];s.drum(c,X,y+2,Z,b*.55,b,b*.62,7);s.drum(c,X,y+2+b*.62,Z,b,b*.42,b*.6,7);s.drum(c,X,y+2+b*1.22,Z,b*.42,.1,b*.16,7)}
   // A torn curtain of vines from the edge.
   for(let j=0;j<n;j+=1){const l=wide*(.12+.42*r()*r()),[X,,Z]=lip[j],[A,,B]=lip[(j+1)%n],w=.18+.25*r();s.face([0x0f2a24,0x0f2a24,0x24553c,0x24553c],[mix(X,A,.5),y-6-l,mix(Z,B,.5)],[mix(X,A,.5+w*.4),y-6-l*.8,mix(Z,B,.5+w*.4)],[mix(X,A,.5+w),y,mix(Z,B,.5+w)],[mix(X,A,.5-w),y,mix(Z,B,.5-w)])}
  });
  // One window under each shelf. They go out with everything above them.
  if(i)put(2,base,s=>{for(const d of [-1,1])s.block(i%2?'#b9d38c':'#8fc79a',d*6.5,y-31,14,2.6,3.4,2)});
 }
 // The top is bare already.
 put(2,base,s=>{for(let i=0;i<8;i++){const a=i/8*TAU,l=20+17*r();s.beam(0x5e5c56,[0,122+i*2,0],[l*sin(a),142+i*3+l*.4,l*cos(a)*.6],2.4);s.beam(0x5e5c56,[l*.6*sin(a),134+i*2.4+l*.2,l*.4*cos(a)],[l*.7*sin(a+.5),152+i*3,l*.5*cos(a)],1.4)}});
}

const hazeGlsl=`float veil(vec3 at){float up=(at.y-cameraPosition.y)/max(length(at-cameraPosition),1.);return mix(.86,.1,smoothstep(-.03,.24,up));}`;
export function sky({layer,course}){
 const root=new T.Group(),road=beside(course),mass=clay(),r=rand(2027);
 root.name='Three worlds over the road';root.userData.dynamic=true;layer.add(root);
 const put=(which,frame,draw,place,drift)=>mass.piece(which,frame,draw,place,drift);
 saltmere(put,r);cinderreach(put,r);verdance(put,r);
 const place=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],haze={value:new T.Color(0x433a59)},shared={place:{value:place},haze};
 const own={...shared,apart:{value:0},ash:{value:0},lamp:{value:1}};
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:own,vertexShader:`
  attribute vec3 tone,way;attribute vec2 kind;uniform mat4 place[3];uniform float apart,ash,lamp;varying vec3 vTone;varying float vVeil;${hazeGlsl}
  void main(){
   vec4 at=vec4(position+way*apart,1.);
   at=kind.x<.5?place[0]*at:kind.x<1.5?place[1]*at:place[2]*at;
   vec3 c=tone;
   if(kind.x>1.5){
    // From the top down the green goes, then the light, then the shape is only ash.
    float gone=smoothstep(-26.,26.,position.y-mix(130.,-70.,ash));
    c=mix(c,vec3(1.,.97,.92)*(dot(c,vec3(.42,.5,.3))*1.15+.012),gone);if(kind.y>.5)c*=1.-gone;
   }else if(kind.x<.5&&kind.y>.5)c*=lamp;
   vTone=c*mix(1.,1.5,kind.y);vVeil=veil(at.xyz)*mix(1.,.55,kind.y);
   gl_Position=projectionMatrix*viewMatrix*at;
  }`,fragmentShader:`
  uniform vec3 haze;varying vec3 vTone;varying float vVeil;
  void main(){gl_FragColor=vec4(mix(vTone,haze,clamp(vVeil,0.,1.)),1.);
   #include <colorspace_fragment>
  }`});
 material.name='Three worlds';
 const bodies=quiet(new T.Mesh(mass.geometry(),material));bodies.name='Saltmere, Cinderreach and Verdance';root.add(bodies);
 // Water, embers and leaves leave the world they belong to and go to the next one.
 const at=[],form=[];
 for(let i=0;i<540;i++){
  const which=i%3,a=r()*TAU,q=Math.sqrt(r());
  if(which===0)at.push(-10+62*q*cos(a),12-26*q*sin(a),10,r());else if(which===1)at.push(96*q*cos(a),4+30*q*sin(a),20,r());else{const y=-60+190*r();at.push((74-(y+66)*.28)*sin(a),y,30*cos(a)+20,r())}
  form.push(which,r(),r(),r());
 }
 const loose=airy('Pulled from the worlds',`
  attribute vec4 at,form;uniform mat4 place[3];uniform float time;varying vec2 vAt;varying vec4 vTone;varying float vVeil;${hazeGlsl}
  void main(){
   float age=fract(at.w+time*(.018+.012*form.y)),far=age*age;vec4 from=vec4(at.xyz,1.),aim=vec4(0.,0.,0.,1.);
   vec3 a,b,c;vec2 size;
   if(form.x<.5){a=(place[0]*from).xyz;b=(place[1]*aim).xyz;c=vec3(.5,.68,.8);size=vec2(.55,3.4);}
   else if(form.x<1.5){a=(place[1]*from).xyz;b=(place[2]*aim).xyz;c=vec3(1.,.3,.07);size=vec2(.85,.85);}
   else{a=(place[2]*from).xyz;b=(place[1]*aim).xyz;c=vec3(.15,.27,.15);size=vec2(1.8,1.);}
   // First straight up, then over to whoever pulls hardest.
   vec3 p=a+(b-a)*far*(.35+.5*form.z)+vec3(0.,1.,0.)*sin(age*2.6)*(26.+46.*form.w)+vec3(sin(age*9.+form.z*30.),0.,cos(age*8.+form.w*30.))*5.;
   float turn=form.x<.5?.0:form.w*6.3+time*(form.y-.5)*.9;
   vec4 mv=viewMatrix*vec4(p,1.);mv.xy+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(position.xy*size*(.8+.9*form.y));
   vAt=position.xy;vTone=vec4(c,sin(3.1416*age));vVeil=veil(p);gl_Position=projectionMatrix*mv;
  }`,`
  uniform vec3 haze;varying vec2 vAt;varying vec4 vTone;varying float vVeil;
  void main(){
   float a=(1.-smoothstep(.45,1.,dot(vAt,vAt)))*vTone.a*(1.-.8*vVeil);
   gl_FragColor=vec4(mix(vTone.rgb,haze,vVeil*.6)*a,a);
   #include <colorspace_fragment>
  }`,shared);
 const drift=quiet(new T.Mesh(cards(540,[['at',4,at],['form',4,form]]),loose));drift.name='Water, embers and leaves on their way';drift.renderOrder=2;root.add(drift);
 const now=[0,0,0,0],v=new T.Vector3(),turn=new T.Quaternion(),roll=new T.Quaternion(),big=new T.Vector3(),up=new T.Vector3(0,1,0),front=new T.Vector3(0,0,1),eye=new T.Vector3(),facing=new T.Matrix4();
 return {root,update(t,p,colour){
  root.visible=skyOpen(p);if(!root.visible)return;
  const {x,y,z}=road.frame(p);eye.set(x,y+8,z);
  for(let i=0;i<3;i++){
   bodyAt(i,p,now);const [bearing,high,half,lean]=now;
   v.set(-sin(bearing)*cos(high),sin(high),-cos(bearing)*cos(high)).multiplyScalar(away).add(eye);
   facing.lookAt(eye,v,up);turn.setFromRotationMatrix(facing);
   roll.setFromAxisAngle(front,lean+.02*sin(t*.13+i*2));turn.multiply(roll);
   place[i].compose(v,turn,big.setScalar(away*Math.tan(half)/100));
  }
  own.apart.value=.1+1.05*ease((p-2.19)/.16);own.ash.value=min(1,.12+.88*ease((p-2.2)/.22));own.lamp.value=1-ease((p-2.11)/.03);
  // Between these two the leaves beside the road do it alone.
  drift.visible=p<2.284||p>=2.4;loose.uniforms.time.value=t;if(colour)haze.value.copy(colour);
 }};
}
