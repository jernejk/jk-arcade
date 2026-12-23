// A detached turbine rolls down the slope. Keep the three original mesh
// names for the clearance probes which follow the shell and the loose axle.
import {DoubleSide,Matrix4,MeshBasicMaterial,MeshLambertMaterial,Quaternion,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {act,bone,pose,soft} from './war-field.mjs';
const knell={lip:2.25,long:3.75,shoulder:2.05,neck:.75};
import {round} from './war-cast.mjs';

const {atan,cos,exp,max,min,sin}=Math,Y=new Vector3(0,1,0);
// On its side it rests on its lip and its shoulder, so the crown lies lower than the mouth.
const lean=atan((knell.lip-knell.shoulder)/(knell.long-knell.neck));
// Where it stops (lap, metres outside the edge of the road), where it comes from (metres from
// the centre line), and which way it rolls: 0 is straight to the road, PI/2 along with the ride.
export const rest={q:1.629,out:6.4};
const from=-43,first=-.22,last=1.27;
// Seconds after it broke loose: how long it rolls, and where it leaves the ground and lands.
const span=1.62,hops=[[.24,.62,1.7],[.62,.88,.6],[.88,1.02,.16]];

const foot=new Vector3(),at=new Vector3(),n=new Vector3(),on=new Vector3(),a=new Vector3(),x=new Vector3(),z=new Vector3(),basis=new Matrix4(),root=new Matrix4(),joint=new Matrix4(),size=new Vector3(),q=new Quaternion(),spin=new Quaternion(),was=new Vector3(),turned=new Quaternion(),light=new Vector3();

// `part` is a belfry without a bell of its own, `hit` the second at which it is on the ground.
// Called while a scene is being written: the dust and the sparks go into that scene.
export function breaksAway(stage,part,hit){
 const {ground,length}=stage,much=part.scale,R=knell.lip*much,free=hit+.12;
 const stop=-(ground.edge(rest.q)+rest.out),wide=(stop-from)/(sin(last)-sin(first)),way=wide*(last-first),start=rest.q-wide*(cos(first)-cos(last))/length;
 // How many metres it has rolled. At the end it rocks to and fro for a while.
 const along=s=>{const late=max(0,s-span);return way*(1-(1-min(1,max(0,s)/span))**1.8)+.42*exp(-1.9*late)*sin(5.2*late)*min(1,late*6)};
 // Lap, metres from the centre line and heading after so many metres.
 const track=[0,0,0],spot=m=>{const h=first+(last-first)*m/way;track[0]=start+wide*(cos(first)-cos(h))/length;track[1]=from+wide*(sin(h)-sin(first));track[2]=h;return track};
 const hop=s=>{for(let i=0;i<hops.length;i++){const b=hops[i][0],c=hops[i][1],high=hops[i][2];if(s>b&&s<c){const w=(s-b)/(c-b);return 4*high*w*(1-w)}}return 0};
 // The joint that carries it, while it hangs. 2 is the bell, 3 its tongue.
 const hanging=(S,t,j,place,turn)=>{
  act(part,S,t);joint.fromArray(bone(part,j));
  root.compose(pose.position,pose.quaternion,size.setScalar(much)).multiply(joint).decompose(place,turn,size);
 };
 // Its frame while it rolls: `at` is the middle of the mouth, `a` points from there to the
 // crown, `z` up and away from the ground.
 const lying=s=>{
  const m=along(s),[p,out,h]=spot(m),road=stage.heading(p),fx=sin(road),fz=cos(road);
  n.copy(ground.place(p,-out,foot));
  on.set(-sin(h)*fz+cos(h)*fx,0,cos(h)*fz+sin(h)*fx).projectOnPlane(n).normalize();
  a.copy(on).multiplyScalar(cos(lean)).addScaledVector(n,-sin(lean));
  z.copy(n).addScaledVector(a,-n.dot(a)).normalize();x.crossVectors(a,z);
  at.copy(foot).addScaledVector(n,R*cos(lean)+hop(s));
  return m;
 };
 // It lets go of the joint while it is still inside the tower and the dust.
 const blend=(k,place,turn)=>{if(k<1){place.lerp(was,k);turn.slerp(turned,k)}else{place.copy(was);turn.copy(turned)}};
 const thing={
  stage,part,free,still:free+span,scene:stage.scene,
  // Place and turn of the bell, then of its tongue.
  body(S,t,place,turn){
   const s=S-free,k=s<=0?0:soft(s/.4);
   if(k<1)hanging(S,t,2,place,turn);
   if(!k)return;
   const m=lying(s);
   was.copy(at).addScaledVector(a,knell.long*much);
   turned.setFromRotationMatrix(basis.makeBasis(x,a,z)).multiply(spin.setFromAxisAngle(Y,m/R));
   blend(k,place,turn);
  },
  // It lies on the lower lip, whichever way the bell turns, and beats against it.
  tongue(S,t,place,turn){
   const s=S-free,k=s<=0?0:soft(s/.4);
   if(k<1)hanging(S,t,3,place,turn);
   if(!k)return;
   lying(s);
   const low=.47+.2*sin(8.5*s)*exp(-1.1*max(0,s-.6));
   was.copy(at).addScaledVector(a,(knell.long-.9)*much);
   a.multiplyScalar(cos(low)).addScaledVector(z,sin(low));z.crossVectors(x,a);
   turned.setFromRotationMatrix(basis.makeBasis(x,a,z));
   blend(k,place,turn);
  },
  // Just inside the mouth, where its light is.
  mouth(S,t,out){thing.body(S,t,out,q);return out.addScaledVector(on.copy(Y).applyQuaternion(q),-(knell.long-.5)*much)},
  // It flares up whenever it hits the ground, and then it goes out.
  glow(S){
   const s=S-free;if(s<0)return 1;
   let k=1-.88*soft((s-span+.35)/1.3);
   for(const [,b,high] of hops)if(s>b)k+=.34*high*exp(-5*(s-b));
   return k;
  }
 };
 const there=s=>{const [p,w]=spot(along(s));return [p,-w]};
 for(const [,b,high] of hops)stage.event('thud',free+b,...there(b),{n:8,size:.9+.4*high,clods:high>.5?4:1});
 stage.event('roll',free+.5,...there(.5),{to:there(span),until:free+span,wide:3.6,n:20,scale:1.15,dense:.5});
 stage.event('clang',free+hops[1][1],...there(hops[1][1]),{h:2.4,size:.62,n:18,chips:6,power:1.5});
 stage.event('glow',free+.7,...there(span),{until:free+span+2.2,rgb:[1,.42,.12],power:1.2,size:.6});
 // Every lamp on the field belongs to somebody and is lit with them. This one doesn't.
 stage.scene.loose=(S,t,fx)=>{
  const k=thing.glow(S);
  thing.mouth(S,t,light);fx.halo(light.x,light.y,light.z,7*much*min(1,.4+.6*k),[1,.34,.07],.3,min(1.3,k));
  if(S>free){lying(S-free);fx.cast(foot.x,foot.y,foot.z,1.25*R,n,.6)}
 };
 return stage.bell=thing;
}

// One comes close enough to this one to look into it. So the lip is as thick as a hand, and
// behind it the metal gets hotter the deeper it goes.
const deep=[[2.0,-3.72,'#1f0c0b'],[1.66,-2.95,'#5a1c10'],[1.36,-2.1,'#b8461a'],[1.02,-1.4,'#ff9436']];
function lipped(s){
 s.drum(0x6d8397,0,-3.36,0,2.08,2.05,2.61,12);
 for(const y of [-3.75,-3.16,-1.37])s.drum(0x273248,0,y,0,2.25,2.25,.19,12);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=2.03*cos(a),z=2.03*sin(a);
  s.beam(0x719193,[x,-3,z],[x,-1.26,z],.28);
 }
 const out=round(12,knell.lip,-knell.long),into=round(12,deep[0][0],deep[0][1]);
 for(let i=0;i<12;i++){const j=(i+1)%12;s.face([0xfff4e6,0xfff4e6,0x8a7a74,0x8a7a74],out[j],out[i],into[i],into[j])}
}
function burning(s){
 for(let k=1;k<deep.length;k++){
  const [r0,y0,c0]=deep[k-1],[r1,y1,c1]=deep[k],a=round(12,r0,y0),b=round(12,r1,y1);
  for(let i=0;i<12;i++){const j=(i+1)%12;s.face([c0,c0,c1,c1],a[i],a[j],b[j],b[i])}
 }
 const [r,y,c]=deep.at(-1),ring=round(12,r,y);for(let i=0;i<12;i++)s.face(['#ffdca6',c,c],[0,y+.35,0],ring[i],ring[(i+1)%12]);
 // The crack goes right through it.
 for(const d of [-1,1]){
  const p=[[.12,-3.77,2.22,.13],[-.22,-3,1.97,.1],[.2,-2.4,1.62,.08],[-.1,-1.75,1.49,.05],[.06,-1.2,1.36,.01]];
  for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],q=[[a[0]-a[3],a[1],a[2]*d],[a[0]+a[3],a[1],a[2]*d],[b[0]+b[3],b[1],b[2]*d],[b[0]-b[3],b[1],b[2]*d]];s.face(['#ffb050','#ffb050','#d8551c','#d8551c'],...(d>0?q:q.reverse()))}
 }
}

// The body. On a stage where no belfry loses its bell there is none.
export function theBell(parent,stage){
 const {bell}=stage;
 if(!bell)return ()=>{};
 const make=(draw,material,name)=>{
  const s=new Section(),holder={add(mesh){this.mesh=mesh}};draw(s);
  (material.isMeshLambertMaterial?s.lit:s.lights).mesh(holder,material);
  const {mesh}=holder;mesh.name=name;mesh.matrixAutoUpdate=false;mesh.userData.dynamic=true;parent.add(mesh);
  return mesh;
 };
 const metal=color=>new MeshLambertMaterial({vertexColors:true,color,side:DoubleSide}),fire=new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
 // A shade darker than the bells that still hang, or it can't be told from what glows in it.
 const body=make(lipped,metal(0xffffff),'The bell that gets away'),mouth=make(burning,fire,'What glows in it'),tongue=make(s=>s.drum(0x373e4f,0,-2.51,0,.45,.6,2.4,8),metal(0xffffff),'Its tongue'),all=[body,mouth,tongue];
 const place=new Vector3(),turn=new Quaternion(),scale=new Vector3().setScalar(bell.part.scale);
 const put=(S,t)=>{
  bell.body(S,t,place,turn);body.matrix.compose(place,turn,scale);mouth.matrix.copy(body.matrix);
  bell.tongue(S,t,place,turn);tongue.matrix.compose(place,turn,scale);
  for(const mesh of all)mesh.matrixWorldNeedsUpdate=true;
  fire.color.setScalar(min(1.25,bell.glow(S)));
 };
 // Until somebody asks it lies where it will end up.
 put(bell.still+4,0);
 return (S,t,p)=>{
  const live=p>=bell.scene.from&&p<bell.scene.to;
  for(const mesh of all)mesh.visible=live;
  if(live)put(S,t);
 };
}
