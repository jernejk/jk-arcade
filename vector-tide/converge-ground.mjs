// What the road still passes of the three worlds: a salt flat with ships on it, a
// foundry street that has parted, and the feet of a terraced forest. Each stretch is
// one piece, there is hardly anybody about, and they all look the same way: up.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {airy,cards,quiet} from './realm-air.mjs';
import {beside,ease,lid,mix,put,shadeless,verge} from './realm-kit.mjs';
import {paces,troupe} from './realm-folk.mjs';
import {bodyAt,hullOnItsSide} from './converge-sky.mjs';
import {planSpan,plans} from './converge-plans.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,PI}=Math;
// From where to where each of them is there at all, and how it is seen.
export const stretches={saltmere:[2.045,2.15],cinderreach:[2.176,2.262],verdance:[2.236,2.36]};
const timber=0x232c38,slate=0x39434f,coal=0x211c20,rust=0x5a3328,iron=0x352c30,bark=0x35332f,moss=[0x2c4a3a,0x3b5140,0x4b5648,0x55584f];

// ── Saltmere ───────────────────────────────────────────────────────────────
function saltmere(s,k,root,road,r){
 const tones=[0x8fa0ae,0x82949f,0x99a9b4],land={y:-1.2,tones,kerb:0xa9b8c1,earth:0x4d5b69,rock:0x35414f,deep:0x161d29,down:22,step:11,ragged:5};
 verge(s,road,[.071,.123],[-74,-22],{...land,seed:4});verge(s,road,[.079,.121],[22,64],{...land,seed:9});
 const at=(q,x,yaw,draw,more)=>put(s,k,root,road.at(q,x,-1.2),road.yaw(q)+yaw,draw,more);
 for(const [q,x,yaw,size] of [[.0845,-47,-1.75,15],[.0975,46,-1.3,14],[.1135,-50,-1.9,17]])at(q,x,yaw,a=>hullOnItsSide(a,0x1f2935,0x6b7d8a),{scale:size});
 // Small boats lie where their ropes let them down.
 for(const [q,x,yaw] of [[.0765,-30,-.9],[.0905,-31,-2],[.0868,31,-1.2],[.1065,31,-1.9],[.1182,33,-.6]])at(q,x,yaw,a=>hullOnItsSide(a,timber,0x7c8a92),{scale:3.6});
 // Piers that go on past the edge of the ground.
 for(const [q,d] of [[.0925,-1],[.1035,1],[.116,1]])at(q,d*28,0,a=>{
  a.block(slate,d*32,6,0,64,.8,5);
  for(let i=0;i<9;i++)for(const z of [-2.1,2.1])a.block(timber,d*(1+i*7.7),i<5?2.6:-2,z,.9,i<5?8.4:17,.9);
  for(let i=0;i<8;i++)a.beam(timber,[d*(1+i*7.7),-.4,2.2],[d*(8.7+i*7.7),5.4,2.2],.45);
  for(let i=0;i<4;i++)a.beam(timber,[d*(8+i*15),6,-2.4],[d*(8+i*15),8.4,-2.4],.5);
 });
 // Houses with their shutters closed, on legs that once stood in the sea.
 for(let i=0;i<9;i++){const d=i%2?1:-1;at(.0745+i*.0055,d*(56+6*r()),(r()-.5)*.6,a=>{const h=9+8*r(),w=8+3*r();for(const x of [-w/2+.6,w/2-.6])for(const z of [-3,3])a.block(timber,x,2,z,.8,6,.8);a.block(i%3?slate:0x2c3947,0,5+h/2,0,w,h,8);a.hull(timber,[[-w/2-1,5+h,-5],[w/2+1,5+h,-5],[w/2+1,5+h,5],[-w/2-1,5+h,5]],[[-w/2,10+h,-.1],[w/2,10+h,-.1],[w/2,10+h,.1],[-w/2,10+h,.1]],false);for(const u of [-.25,.25])for(const z of [-4.1,4.1])a.block(0x141b26,w*u,5+h*.55,z,1.8,2.8,.3)})}
 at(.1205,-39,0,a=>{
  a.drum(slate,0,-2,0,11,8.4,7,8);for(let i=0;i<5;i++)a.drum(i%2?timber:0xb3bfc6,0,5+i*10,0,6.6-i*.62,5.98-i*.62,10,8);
  a.drum(timber,0,55,0,5.6,5.6,1,8);a.drum(0x6b6a60,0,56,0,2.2,2.2,4.6,6);a.drum(timber,0,60.6,0,4.4,.2,5,8);
 });
}
export const lampAt=[.1205,-39,57.4];

// ── Cinderreach ────────────────────────────────────────────────────────────
// Each slab has sunk or risen a little further than the one before it.
const slabFrom=(side,i)=>.1865+i*.0103+(side>0?.003:0),slabHigh=(side,i)=>[-1.4,-4.6,-2.2,-7.4,-3.2][(i+(side>0?2:0))%5];
function cinderreach(s,k,root,road,r){
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const q=slabFrom(side,i),y=slabHigh(side,i),near=side<0?[-72,-22]:[22,68];
  verge(s,road,[q,q+.0089],near,{y,tones:[0x3d3335,0x352c2f],kerb:0x5b4640,earth:0x3a2422,rock:0x251b1e,deep:0x100c10,down:20,step:12,ragged:1.2,seed:i+side*9});
  // The street behind it still glows where it tore.
  for(const e of [0,.0089]){const n=e?1:-1,p=(x,v)=>road.at(q+e+n*.00008,x,y-v);s.face(['#d8481a','#d8481a','#2a0f0d','#2a0f0d'],p(near[0]+3,.3),p(near[1]-1,.3),p(near[1]-2,1.7+r()),p(near[0]+4,1.6+r()))}
  const at=(dq,x,yaw,draw,more)=>put(s,k,root,road.at(q+dq,side*x,y),road.yaw(q)+yaw,draw,more);
  at(.0026,37,0,a=>{const w=17,h=8+6*r();a.block(coal,0,h/2,0,w,h,15);for(let j=0;j<3;j++){const x=(j/3-.5)*w,b=x+w/3;a.hull(rust,[[x,h,-7.5],[b,h,-7.5],[b,h,7.5],[x,h,7.5]],[[b-.2,h+5,-7.5],[b,h+5,-7.5],[b,h+5,7.5],[b-.2,h+5,7.5]],false)}for(let j=0;j<4;j++)for(const z of [-7.7,7.7])a.block(0x0f0c10,(j-1.5)*4,h*.55,z,2.3,h*.5,.3)});
  // Chimneys lean away from the road and towards each other.
  for(const [dq,x,h] of [[.0018,56,44+16*r()],[.0064,40,36+18*r()],[.0073,59,30+14*r()]])at(dq,x,r()*.6,a=>{
   a.block(coal,0,2,0,9,6,9);a.drum(coal,0,0,0,4.1,2.6,h,8);a.drum(rust,0,h*.62,0,3.4,3.3,2.4,8);a.drum(iron,0,h-1.6,0,3.5,3.5,2.6,8);
  },{lean:-side*(.05+.15*r()),tilt:(r()-.5)*.22});
  // A length of wall, and beams that have come down.
  at(.0058,26.5,.05,a=>{for(let j=0;j<4;j++)a.block(iron,0,1+j*.2,(j-1.5)*4.4,1.2,3+3*((j*7)%3)/2,4.2)});
  at(.0008,30,.7,a=>{a.beam(iron,[-6,.4,0],[7,5,2],.9);a.beam(rust,[-4,.5,3],[6,.6,-3],.9)});
 }
}

// ── Verdance ───────────────────────────────────────────────────────────────
// Whatever stands closest is ash already; further off there is a little green left.
function shelf(a,r,x,y,z,wide,tones){
 const n=11,ring=(k,h,seed)=>Array.from({length:n},(_,j)=>{const q=-(j+.5)/n*TAU,u=.86+.14*sin(j*2.7+seed);return [x+wide*k*u*sin(q),y+h,z+wide*k*u*cos(q)]});
 const top=ring(.94,1,y),lip=ring(1,-.3,y),low=ring(.7,-2.4,y);
 lid(a,tones[0],top.slice().reverse());a.hull(tones[1],lip,top,false);a.hull(0x1c2a27,low,lip,false);lid(a,0x17211f,low);
 for(let j=0;j<6;j++){const q=(j+.6*r())/6*TAU,b=wide*(.17+.1*r()),X=x+wide*.6*sin(q),Z=z+wide*.6*cos(q);a.drum(tones[2],X,y+.8,Z,b*.6,b,b*.6,6);a.drum(tones[3],X,y+.8+b*.6,Z,b,.1,b*.72,6)}
 for(let j=0;j<n;j++){const l=wide*(.15+.5*r()),A=lip[j],B=lip[(j+1)%n];a.face(0x2b332e,[mix(A[0],B[0],.5),y-l-1,mix(A[2],B[2],.5)],[mix(A[0],B[0],.72),y-.4,mix(A[2],B[2],.72)],[mix(A[0],B[0],.28),y-.4,mix(A[2],B[2],.28)])}
}
function verdance(s,k,root,road,r){
 const land={y:-1.3,tones:[0x3d4a40,0x36423b],kerb:0x59625a,earth:0x36342f,rock:0x25282a,deep:0x0e1214,down:24,step:12,ragged:4};
 verge(s,road,[.2465,.2755],[-70,-22],{...land,seed:21});verge(s,road,[.319,.352],[-74,-23],{...land,seed:22});verge(s,road,[.3185,.347],[23,66],{...land,seed:23});
 const at=(q,x,yaw,draw,more)=>put(s,k,root,road.at(q,x,-1.3),road.yaw(q)+yaw,draw,more);
 const green=[0x2c4a3a,0x23392f,0x34543f,0x40604a],ash=[0x54574f,0x3f423e,0x62645b,0x6f7067];
 for(const [i,[q,x,h,gone]] of [[.2495,-45,46,0],[.2595,-40,38,0],[.2705,-50,52,0],[.3225,-46,52,0],[.3235,45,44,0],[.332,-41,44,1],[.3335,47,55,1],[.342,-48,56,1],[.3435,41,40,1]].entries())at(q,x,i,a=>{
  a.drum(bark,0,-3,0,5.4,2.2,h+8,7);
  for(let j=0;j<5;j++){const q=j/5*TAU+i;a.beam(bark,[2*sin(q),5,2*cos(q)],[8.5*sin(q),-1.5,8.5*cos(q)],1.9)}
  const m=h>50?4:3;for(let j=0;j<m;j++)shelf(a,r,(j%2?1:-1)*2.4,h*(.36+.6*j/(m-1)),0,(12.5-j*2)*(.9+.2*r()),gone||j===m-1?ash:green);
  if(gone)for(let j=0;j<5;j++){const q=j/5*TAU;a.beam(0x6f7067,[0,h+3,0],[6*sin(q),h+9+4*r(),6*cos(q)],.6)}
 });
 // Stumps and bare saplings by the road.
 for(let i=0;i<16;i++){const [q0,q1,d]=[[.248,.274,-1],[.32,.35,-1],[.32,.346,1]][i%3];at(mix(q0,q1,(i+.5)/16),d*(26+6*r()),r()*6,a=>{const h=3+7*r();a.beam(0x55554f,[0,-.5,0],[.5,h,.2],.7);for(let j=0;j<3;j++)a.beam(0x5f5f58,[.2,h*(.4+.2*j),.1],[1.6*sin(j*2.2),h*(.65+.22*j),1.6*cos(j*2.2)],.28)})}
}

export function ground(kit){
 const {k,layer,course}=kit,root=k.node(layer,0,0,0,'What is left beside the road'),road=beside(course),r=rand(404),parts=[];
 root.userData.dynamic=true;
 for(const [name,build] of [['saltmere',saltmere],['cinderreach',cinderreach],['verdance',verdance]]){
  const node=k.node(root,0,0,0,'Ground of '+name),s=new Section();build(s,k,node,road,r);k.faces(node,s);
  // The road is at its fullest where Verdance ends. Its trees stand in a dim, even light.
  if(name==='verdance')shadeless(node,true);
  parts.push([node,...stretches[name]]);
 }
 // What is not fastened leans towards the nearest world, and then it goes.
 const at=[],form=[];
 for(let i=0;i<330;i++){
  const kind=i%3,[q0,q1]=[[.073,.121],[.187,.237],i%2?[.248,.274]:[.32,.35]][kind],d=kind===2&&i%2?-1:r()<.5?-1:1,[x,y,z]=road.at(mix(q0,q1,r()),d*(23+36*r()),-1);
  at.push(x,y,z,r());form.push(kind,r(),r(),d);
 }
 const loose=airy('Lifted off the ground',`
  attribute vec4 at,form;uniform float time;uniform vec3 pull[3];varying vec2 vAt;varying vec4 vTone;
  void main(){
   float age=fract(at.w+time*(.05+.035*form.y)),turn=0.;vec3 to,c;vec2 size;
   if(form.x<.5){to=pull[0];c=vec3(.55,.7,.8);size=vec2(.13,1.1);}
   else if(form.x<1.5){to=pull[1];c=vec3(1.,.32,.08);size=vec2(.24);}
   else{to=pull[2];c=vec3(.3,.36,.28);size=vec2(.62,.34);}
   if(form.x>.5)turn=form.z*6.3+time*(form.y-.5)*1.6;
   vec3 p=at.xyz+vec3(0.,1.,0.)*age*(26.+22.*form.z)+to*age*age*34.;
   vec4 mv=viewMatrix*vec4(p,1.);float far=-mv.z;
   mv.xy+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(position.xy*max(size*(.7+.8*form.y),vec2(far*.0011)));
   vAt=position.xy;vTone=vec4(c,sin(3.1416*age)*smoothstep(5.,18.,far)*(1.-smoothstep(170.,330.,far)));gl_Position=projectionMatrix*mv;
  }`,`
  varying vec2 vAt;varying vec4 vTone;
  void main(){float a=(1.-smoothstep(.5,1.,dot(vAt,vAt)))*vTone.a;gl_FragColor=vec4(vTone.rgb*a,a);
   #include <colorspace_fragment>
  }`,{pull:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]}});
 const lifted=quiet(new T.Mesh(cards(330,[['at',4,at],['form',4,form]]),loose));lifted.name='Lifted off the ground';lifted.renderOrder=3;root.add(lifted);
 // ── The last to leave ──
 // All of them on the road's own terms, so that they stand on ground that climbs.
 const crew=troupe(root,'leaver',{name:'The last to leave',seed:12,size:2.7,cast:false}),place=new T.Vector3(),body=[0,0,0,0];
 const watcher=(q,x,world,span,y,first=true)=>{crew.when(...span);crew.stand(root,road.at(q,x,y),0,(t,p,act,one)=>{act.at.rotation.y=bodyAt(world,p,body)[0]+PI+(one.phase-.5)*.3;act.do('watch',one.phase+t/6.4)},{first,wear:one7(x)})};
 // Some still hold on to their bag.
 const one7=x=>x%2?[7]:[];
 // Straight on, at a tenth of the rider's pace, from one place beside the road to another.
 const walker=(q,x,span,y)=>{
  const a=new T.Vector3(...road.at(q,x,y)),b=new T.Vector3(...road.at(q+(span[1]-span[0])*.1,x,y)),far=a.distanceTo(b),yaw=Math.atan2(b.x-a.x,b.z-a.z);
  crew.when(...span);crew.stand(root,[0,0,0],0,(t,p,act,one)=>{const u=(p-span[0])/(span[1]-span[0]);act.at.position.copy(place.lerpVectors(a,b,u));act.at.rotation.y=yaw;act.do('walk',paces('walk',u*far,one.tall))},{wear:[7],first:true});
 };
 const {saltmere:a,cinderreach:b,verdance:c}=stretches;
 for(const [q,x] of [[.082,-27],[.0828,-29],[.0935,27],[.1008,-28],[.1112,29],[.1118,31]])watcher(q,x,0,a,-1.2);
 walker(.0885,-25.5,a,-1.2);walker(.1062,26,a,-1.2);
 for(const [side,i,dq,x] of [[-1,0,.0032,26],[-1,0,.0071,32],[1,0,.0041,27],[-1,2,.0027,29],[1,2,.0034,27],[-1,4,.0028,27],[1,4,.0046,31]])watcher(slabFrom(side,i)+dq,side*x,1,b,slabHigh(side,i));
 for(const [q,x] of [[.2518,-27],[.2526,-29],[.2655,-28],[.3215,28],[.3282,-28],[.3292,-31],[.3378,27],[.3471,-27]])watcher(q,x,2,c,-1.3);
 walker(.2598,-25.5,c,-1.3);walker(.3335,-26,[2.3,c[1]],-1.3);
 const hopes=plans(kit,crew);crew.build();
 const amber=new T.Color(0xffc982),lamp=road.at(...lampAt.slice(0,2),lampAt[2]);
 const aim=(out,world,p)=>{const [bearing,high]=bodyAt(world,p,body);return out.set(-sin(bearing)*cos(high),sin(high),-cos(bearing)*cos(high))};
 return {root,update(t,p,haze){
  hopes.update(t,p,haze);root.visible=p>=stretches.saltmere[0]&&p<planSpan[1];if(!root.visible)return;
  // The film looks at the broken shield from 2.284 to 2.319, and nothing blows across it.
  lifted.visible=p<stretches.verdance[1]&&!(p>=2.284&&p<2.3195);
  for(const [node,from,to] of parts)node.visible=p>=from&&p<to;
  for(let i=0;i<3;i++)aim(loose.uniforms.pull.value[i],i,p);
  loose.uniforms.time.value=t;crew.update(t,p);
  // The lighthouse has a little left when we first see it. It is out before we pass.
  if(p<2.13)kit.glow.put(lamp[0],lamp[1],lamp[2],11,amber,1.5*(1-ease((p-2.092)/.018)));
 }};
}
