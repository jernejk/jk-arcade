// Three Earths over Saltmere. They drift together from 2.098, the first one
// gives way at 2.1430 (second 341.4) and what is left collides at 2.1640
// (second 344.1). With spoilers a siege cannon of the branch, Tollmaw, charges
// from 2.112 and its beam reaches the left Earth at 2.1430: that one bursts
// from inside, and only two of them meet.
//
// The first Earth is the old one, `fracture.g`: the copper fork and the teal
// ridge ride on its transform, so that transform is left exactly as it was.
// The other two hang on a still stage at the same mark and copy its size.
import {AdditiveBlending,BufferGeometry,Color,CylinderGeometry,DataTexture,Euler,Float32BufferAttribute,LinearFilter,
 LinearMipmapLinearFilter,Matrix4,Mesh,MeshBasicMaterial,Quaternion,RepeatWrapping,ShaderMaterial,SRGBColorSpace,
 Vector3,Vector4} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {puppets,shadeless} from './realm-kit.mjs';

const gold='#ffd0a0',hot='#fa9a8b';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const ramp=(p,a,b)=>smooth((p-a)/(b-a));
const burst=x=>{const t=clamp(x);return 1-(1-t)**3};

export const lap3Charge=2.112,lap3Crack=2.143,lap3Clash=2.164;
const T1=lap3Crack,T2=lap3Clash;
// One take from off the road, from 2.098 (second 335.6) until the ride
// rejoins at 2.184. Far enough back for all three on an upright phone; it
// closes in slowly while they do. The lens is wide enough for all three on the
// narrowest phone, and on a wide screen it starts 36 m higher, where the two
// incoming Earths fly in, and comes down with them. After T2 the upright lens
// closes to the last number, so the cut back to the road keeps the ridge in place.
// [from,to,at,eye,end,look,fov,portraitFov,rise,portraitFovEnd] in the road frame at 2.167.
export const worldsTake=[2.098,2.184,2.167,[56,70,248],[31,62,192],[-88,102,0],56,87,36,79];
const mark=[-86,66,0]; // the old Earth's site in that same frame
const rad=39;

// The old Earth's place over the harbour, unchanged: it flies in from above
// the framed horizon, then sinks out of the next sightline.
const drop=p=>137*(1-ramp(p,2.082,2.148))-156*ramp(p,2.194,2.25);
// It starts as one more star over the harbour and grows on approach.
const size=p=>.02+.98*ramp(p,2.064,2.116);
// Faster and faster, until the moment of contact.
const approach=p=>clamp((p-2.064)/(T2-2.064))**1.7;

// The continents, painted once off the draw path. The Atlantic split
// follows -30°. The map is fixed to each plate, including when the
// hemispheres start tumbling in opposite directions.
function surfaceMap(w,h,paint){
 const data=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)paint(data,(y*w+x)*4,x,y);
 const map=new DataTexture(new Uint8Array(data.buffer),w,h);
 map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;
 map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
function earthMap(){
 const w=480,h=240,land=new Uint8Array(w*h);
 for(const coast of [
  [[-169,66],[-149,71],[-120,70],[-93,74],[-73,70],[-83,62],[-94,60],[-82,52],[-77,62],[-57,51],[-67,47],[-57,47],[-75,38],[-81,30],[-81,25],[-87,30],[-96,28],[-97,19],[-91,18],[-87,22],[-85,12],[-78,8],[-87,11],[-105,21],[-114,29],[-124,40],[-124,50],[-141,61],[-165,56]],
  [[-79,9],[-72,12],[-61,10],[-50,1],[-35,-6],[-40,-18],[-50,-27],[-57,-38],[-64,-42],[-65,-55],[-74,-51],[-71,-32],[-70,-19],[-81,-5]],
  [[-17,14],[-14,25],[-6,36],[11,37],[12,33],[31,31],[43,12],[51,12],[42,-1],[40,-12],[34,-17],[33,-27],[27,-34],[17,-34],[11,-17],[13,-7],[9,4],[-2,5],[-12,8]],
  [[-9,36],[-9,43],[-1,44],[-5,49],[9,54],[14,55],[22,59],[21,65],[10,56],[5,61],[23,71],[43,68],[73,73],[115,72],[173,63],[141,43],[122,36],[119,22],[107,17],[104,3],[97,19],[88,22],[78,7],[69,23],[57,25],[50,16],[43,14],[35,30],[27,39],[18,44],[16,38],[8,44],[3,42]],
  [[-72,78],[-50,83],[-20,80],[-21,69],[-44,59],[-53,66],[-53,75]],
  [[48,-12],[51,-16],[46,-26],[43,-22]], [[-7,50],[-4,58],[1,52]],
  [[-85,22],[-82,23],[-74,20]],[[112,-23],[130,-12],[141,-17],[150,-12],[154,-28],[145,-39],[126,-32],[114,-35]]
 ]){
  for(let y=0;y<h;y++){
   const lat=(y+.5)*180/h-90,cuts=[];
   let [u,v]=coast.at(-1);
   for(const [x,z] of coast){
    if((z>lat)!==(v>lat))cuts.push(Math.round((u+(x-u)*(lat-v)/(z-v)+180)*w/360));
    u=x;v=z;
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j+=2)land.fill(1,y*w+cuts[j-1],y*w+cuts[j]);
  }
 }
 return surfaceMap(w,h,(data,i,x,y)=>{
  const lat=y*180/h-90,lon=x*360/w-180,j=y*w+x;
  const r=Math.sin(.27*x+.8*Math.cos(.37*y))+Math.sin(.52*y+.19*x)+.5*Math.sin(x*1.2+y*2);
  const shelf=land[j-2]||land[j+2]||land[j-2*w]||land[j+2*w];
  const sand=lat>13+2*r&&lat<34+2*r&&lon>-20&&lon<57;
  const color=Math.abs(lat)>73+r||lat>61&&lon>-55&&lon<-15?0xe3faff:
   land[j]?sand?0xe6ba79:lat>35||lat<-24?0x9bb775:0x50aa76:shelf?0x35b1ce:0x1861a5;
  const cloud=clamp((Math.sin(y*.14+2*Math.sin(.048*x+.04*y)+.4*r)+.36*r-.86)*1.2)*.71;
  for(let c=0;c<3;c++)data[i+c]=(((color>>(16-c*8))&255)+7*r)*(1-cloud)+244*cloud;
  data[i+3]=255;
 });
}

// The day side, the night side with a few lit coasts, a sea that catches the
// sun and a thin blue edge of air. A sphere's own normal, not the facets.
function skyOfEarth(stone,atlas,sun){
 const m=stone.clone();m.map=atlas;
 const uniforms={earthSun:{value:sun},earthNight:{value:new Color(.07,.09,.17)},earthGlint:{value:1.15},earthAir:{value:new Color(.22,.48,.95)}};
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(position);');
  shader.fragmentShader='uniform vec3 earthSun;uniform vec3 earthNight;uniform float earthGlint;uniform vec3 earthAir;\n'+
   shader.fragmentShader.replace('#include <opaque_fragment>',`{
    vec3 sunV=normalize((viewMatrix*vec4(earthSun,0.)).xyz),eye=normalize(vViewPosition);
    float facing=dot(normal,sunV),day=smoothstep(-.12,.32,facing);
    vec3 base=diffuseColor.rgb;
    float sea=smoothstep(.06,.2,base.b-max(base.r,base.g));
    outgoingLight=outgoingLight*mix(earthNight,vec3(1.),day)+base*vec3(1.,.95,.86)*max(facing,0.)*.62;
    outgoingLight+=vec3(1.,.92,.76)*pow(max(dot(normal,normalize(sunV+eye)),0.),46.)*sea*day*earthGlint;
    outgoingLight+=earthAir*pow(1.-clamp(dot(normal,eye),0.,1.),2.6)*(.22+.78*day);
    #ifdef USE_MAP
    vec2 cell=floor(vMapUv*vec2(240.,120.));
    float town=step(.94,fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453))*(1.-sea)*(1.-day)*step(min(base.r,min(base.g,base.b)),.55);
    outgoingLight+=vec3(1.,.7,.36)*town*.6;
    #endif
   }
   #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'doom-earth-sky';
 return m;
}

// Soft lights that face the lens: the air round each Earth, the molten
// rings where they meet, the cannon's charge. One draw for all of them.
function glowSheet(n){
 const xyz=[],index=[];
 for(let i=0;i<n;i++){
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])xyz.push(x,y,i);
  index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setIndex(index);
 const spot=Array.from({length:n},()=>new Vector4()),tone=Array.from({length:n},()=>new Vector4()),form=Array.from({length:n},()=>new Vector4(-1,0,0,0));
 const mesh=new Mesh(geometry,new ShaderMaterial({
  uniforms:{spot:{value:spot},tone:{value:tone},form:{value:form}},
  transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`uniform vec4 spot[${n}];uniform vec4 tone[${n}];uniform vec4 form[${n}];
   varying vec2 at;varying vec4 hue;varying vec2 shape;
   void main(){
    int i=int(position.z+.5);
    vec4 s=spot[i],f=form[i];hue=tone[i];shape=f.xy;at=position.xy;
    vec4 mv=modelViewMatrix*vec4(s.xyz,1.);
    mv.xyz+=normalize(-mv.xyz)*f.w;
    mv.xy+=position.xy*s.w*step(.002,hue.a);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 at;varying vec4 hue;varying vec2 shape;
   void main(){
    float d=length(at);
    if(d>1.)discard;
    float rise=shape.x<0.?1.:smoothstep(shape.x,shape.y,d),fall=1.-smoothstep(shape.y,1.,d);
    float core=shape.x<0.?exp(-d*d*14.):0.;
    gl_FragColor=vec4(mix(hue.rgb,vec3(1.),core*.55)*hue.a*rise*fall*fall,1.);
    #include <colorspace_fragment>
   }`
 }));
 mesh.name='Three Earths · air and fire';mesh.frustumCulled=false;mesh.renderOrder=2;
 mesh.userData.opticalOnly=true;mesh.raycast=()=>{};
 const colors=new Map();
 return {mesh,
  // At `at`, `r` across, shaped by [rise from, peak], pulled `near` toward the lens.
  set(i,at,r,color,level,from=-1,peak=0,near=0){
   let c=colors.get(color);if(!c)colors.set(color,c=new Color(color));
   spot[i].set(at.x,at.y,at.z,r);tone[i].set(c.r,c.g,c.b,level>.002?level:0);form[i].set(from,peak,0,near);
  },
  off(i){tone[i].w=0},
  shown(){mesh.visible=tone.some(t=>t.w>0)}};
}

// Tollmaw: a gun the size of a mountain, cut from the dark rock it stands
// on. Copper bands hold the barrel; green fire fills them one by one.
function tollmaw(k,stage,base,target){
 // The mountain is cut larger than the gun it carries.
 const s=new Section(),up=new Vector3(0,1,0),S=1.4,G=1.1;
 const pivot=base.clone().add(new Vector3(0,82*S,0)),aim=target.clone().sub(pivot).normalize();
 const side=new Vector3().crossVectors(aim,up).normalize(),lift=new Vector3().crossVectors(side,aim);
 const at=(t,r,a)=>pivot.clone().addScaledVector(aim,t*G).addScaledVector(side,r*G*Math.cos(a)).addScaledVector(lift,r*G*Math.sin(a)).toArray();
 const xyz=(x,y,z)=>[base.x+x*S,base.y+y*S,base.z+z*S];
 // The mountain: three broken octagonal tiers, crags round the foot.
 const tiers=[[64,46,0,30],[44,30,30,56],[29,19,56,80]];
 for(const [n,[r0,r1,y0,y1]] of tiers.entries())for(let i=0;i<8;i++){
  const a=i*TAU/8+.2*n,b=(i+1)*TAU/8+.2*n,j=1+.08*Math.sin(i*3.1+n),l=1+.08*Math.sin((i+1)*3.1+n);
  const c=[0x2b2833,0x37323f,0x25222c,0x312d39][(i+n)%4];
  s.face(c,xyz(r0*j*Math.cos(a),y0,r0*j*Math.sin(a)),xyz(r1*j*Math.cos(a),y1,r1*j*Math.sin(a)),xyz(r1*l*Math.cos(b),y1,r1*l*Math.sin(b)),xyz(r0*l*Math.cos(b),y0,r0*l*Math.sin(b)));
  s.face(0x1f1d25,xyz(r1*j*Math.cos(a),y1,r1*j*Math.sin(a)),xyz(r1*l*Math.cos(b),y1,r1*l*Math.sin(b)),xyz(0,y1,0));
  // A slit of green on every other face of the upper tiers.
  if(n&&i%2===0){
   const m=(a+b)/2,r=(r0+r1)/2+.4,w=.05;
   s.face(n===2?'#4dffb0':'#2a9e70',xyz(r*Math.cos(m-w),y0+4,r*Math.sin(m-w)),xyz(r*Math.cos(m-w)*.97,y1-4,r*Math.sin(m-w)*.97),
    xyz(r*Math.cos(m+w)*.97,y1-4,r*Math.sin(m+w)*.97),xyz(r*Math.cos(m+w),y0+4,r*Math.sin(m+w)));
  }
 }
 for(let i=0;i<7;i++){
  const a=i*TAU/7+.4,r=60+6*Math.sin(i*2.3),h=26+14*Math.sin(i*1.7+1);
  s.face(i%2?0x24212b:0x34303d,xyz(r*Math.cos(a-.2),0,r*Math.sin(a-.2)),xyz((r-9)*Math.cos(a),h,(r-9)*Math.sin(a)),xyz(r*Math.cos(a+.2),0,r*Math.sin(a+.2)));
 }
 // The yoke: two copper cheeks either side of the trunnion.
 for(const k of [-1,1]){
  const c=pivot.clone().addScaledVector(side,k*12.5*G);
  s.block(0x9a5a32,c.x,c.y-8*G,c.z,5*G,24*G,15*G);
 }
 // The barrel, breech to bell, with five copper bands.
 const rings=[6,24,42,60,78],r=t=>9-2.4*(t+18)/110;
 const cuts=[-18,...rings.flatMap(t=>[t-2.6,t+2.6]),92];
 for(let n=0;n+1<cuts.length;n++){
  const t0=cuts[n],t1=cuts[n+1],band=n%2===1,extra=band?1.5:0;
  for(let i=0;i<8;i++){
   const a=i*TAU/8,b=(i+1)*TAU/8;
   s.face(band?(i%2?'#9a5a30':'#c98048'):(i%2?0x2c2d36:0x3b3b48),at(t0,r(t0)+extra,a),at(t1,r(t1)+extra,a),at(t1,r(t1)+extra,b),at(t0,r(t0)+extra,b));
  }
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8,b=(i+1)*TAU/8;
  s.face(i%2?0x7a4a2c:0x8d5733,at(-18,0,0),at(-18,r(-18)+.3,a),at(-18,r(-18)+.3,b));
  // The bell flares out, copper outside and scorched within.
  s.face(i%2?'#a8673a':'#d08c52',at(92,r(92),a),at(104,12.5,a),at(104,12.5,b),at(92,r(92),b));
  s.face(0x3a1d14,at(92,r(92)-.6,a),at(103,11.6,a),at(103,11.6,b),at(92,r(92)-.6,b));
 }
 // Three teeth past the bell: it reads as a weapon against the sky.
 for(const a of [Math.PI/2,Math.PI/2+TAU/3,Math.PI/2+2*TAU/3]){
  s.face('#b8703e',at(102,12,a-.2),at(118,9,a),at(102,12,a+.2));
  s.face(0x8a4e2a,at(102,10.5,a-.2),at(118,9,a),at(102,10.5,a+.2));
 }
 // A spine of green light along the top of the barrel.
 s.face('#3bd994',at(-14,r(-14)+.15,Math.PI/2-.06),at(88,r(88)+.15,Math.PI/2-.06),at(88,r(88)+.15,Math.PI/2+.06),at(-14,r(-14)+.15,Math.PI/2+.06));
 const gun=k.actor(stage,'Tollmaw · siege cannon of the branch',0,0,0,s);
 const band=rings.map(t=>new Vector3(...at(t,0,0))),muzzle=new Vector3(...at(108,0,0));
 Object.assign(gun.userData,{pivot,muzzle});
 return {gun,band,muzzle,aim};
}

export function threeEarths(k,{spoilers=false}={}){
 const g=k.site(.167,mark[0],mark[1]);g.name='Earth split into drifting pieces';g.userData.dynamic=true;
 const stage=k.site(.167,mark[0],mark[1]);stage.name='Three Earths · the stage';stage.userData.dynamic=true;
 const chunks=[],home=g.position.y,yaw=g.rotation.y;
 // The lens of the take, and the sideways and upward of its picture, in the stage's frame.
 const eye=new Vector3(worldsTake[4][0]-mark[0],worldsTake[4][1]-mark[1],worldsTake[4][2]-mark[2]);
 const D=new Vector3(0,45,0).sub(eye).normalize(),R=new Vector3(-D.z,0,D.x).normalize(),U=new Vector3().crossVectors(R,D);
 const toward=(r,u,d,out=new Vector3())=>out.set(0,0,0).addScaledVector(R,r).addScaledVector(U,u).addScaledVector(D,d);
 // Where the other two touch the first one, and where they set out from.
 const meet=[toward(-rad,rad*Math.sqrt(3),0),toward(rad,rad*Math.sqrt(3),0)];
 const start=[toward(-92,96,36),toward(98,102,54)];
 const sun=toward(.78,.46,-.36).normalize().applyAxisAngle(new Vector3(0,1,0),stage.rotation.y);
 const n=8,b=11,atlas=earthMap();
 const point=(i,k)=>{
  const lat=Math.PI*(i/b-.5)+(i&&i<b?.054*Math.sin((k%24)*2.1+i):0),
   lon=k*TAU/24+.079*Math.sin(i*2.24+k*TAU/8);
  return [rad*Math.cos(lat)*Math.cos(lon),rad*Math.sin(lat),rad*Math.cos(lat)*Math.sin(lon)];
 };
 let earth=null;
 for(let j=0;j<3;j++){
  const s=new Section(),uv=[];
  // Every corner is private to one face. Unwrap the meridians before
  // filtering, including at the poles and the back of the sphere.
  for(let i=0;i<b;i++)for(let k=j*n;k<(j+1)*n;k++){
   const cell=[[i,k],[i+1,k],[i+1,k+1],[i,k+1]];
   if(!i)cell.pop();
   if(i===b-1)cell.splice(2,1);
   const corners=cell.map(([a,l])=>{
    const p=point(a,l),u=a===0||a===b?(k+.5)/24:l/24+.079*Math.sin(a*2.24+l*TAU/8)/TAU;
    uv.push(.75-u,Math.asin(p[1]/rad)/Math.PI+.5);
    return p;
   });
   s.face(0xffffff,...corners);
  }
  // The wedges close all the way to their axes. Cut the hot rim
  // directly into each fault face, including around the poles.
  for(const side of [j*n,j*n+n])for(let i=0;i<b;i++){
   const a=point(i,side),d=point(i+1,side),inset=([x,y,z],t)=>[x*t,y,z*t];
   const u=inset(a,.94),w=inset(d,.94);
   const l=inset(a,0),h=inset(d,0);
   if(i===0){
    s.face(gold,a,d,w);s.face('#963c46',a,w,h);
   }else if(i===b-1){
    s.face(hot,a,d,u);s.face('#983441',u,d,l);
   }else{
    s.face([hot,gold,'#db5a45','#ff8754'],a,d,w,u);
    // A second broken lip of incandescent mantle behind the scorched crust.
    const e=inset(a,.67+.1*Math.sin(i*4)),f=inset(d,.67+.1*Math.sin((i+1)*4));
    s.face(['#832239','#832239','#ff9d51','#ff9d51'],u,w,f,e);
    s.face(['#ef5d3c','#ef5d3c','#81213e','#81213e'],e,f,h,l);
   }
  }
  const chunk=k.actor(g,'Earth fragment '+j,0,0,0,s),skin=chunk.children[0];
  skin.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  skin.material=earth??=skyOfEarth(skin.material,atlas,sun);
  chunks.push(chunk);
 }
 // The two others are the same Earth, other branches of it: the same plates,
 // turned to show other coasts.
 const worlds=[0,1].map(i=>{
  const body=k.node(stage,0,0,0,'Incursion Earth '+(i+2));body.userData.dynamic=true;
  const wedges=chunks.map((chunk,j)=>{
   const w=k.node(body,0,0,0,'Incursion shard '+(i+2)+'.'+(j+1));w.userData.dynamic=true;
   for(const mesh of chunk.children){
    const copy=new Mesh(mesh.geometry,mesh.material);
    copy.name=mesh.name;w.add(copy);
   }
   return w;
  });
  return {body,wedges,turn:i?2.2:-.9,tilt:i?[.24,-.12]:[-.16,.1]};
 });
 // With spoilers the old Earth is the one that bursts. Its fire has a
 // material of its own, so it can go out; the plate that faces the lens
 // when the beam lands is the one blown off.
 const ember=spoilers?chunks[0].children[1].material.clone():null;
 if(ember)for(const chunk of chunks)chunk.children[1].material=ember;
 const turned=new Quaternion().setFromEuler(new Euler(.18,yaw+1.04+(T1-2.16)*2.3,-.18)).premultiply(stage.quaternion.clone().invert());
 const front=[0,1,2].reduce((best,j)=>{
  const a=(j+.5)*TAU/3,look=new Vector3(Math.cos(a),0,Math.sin(a)).applyQuaternion(turned).dot(D);
  return look<best[1]?[j,look]:best;
 },[0,1])[0];
 // Tollmaw stands on the sea bed to the left and aims where the old Earth
 // will be when its beam arrives.
 const level=new Vector3(D.x,0,D.z).normalize();
 const base=new Vector3().addScaledVector(R,-168).addScaledVector(level,265).setY(-mark[1]-14);
 const cannon=spoilers?tollmaw(k,stage,base,new Vector3(0,drop(T1),0)):null;
 let beam=null;
 if(cannon){
  const shape=new CylinderGeometry(1,1,1,8,1,true);shape.translate(0,.5,0);
  beam=new Mesh(shape,new MeshBasicMaterial({color:'#9dffcb',transparent:true,opacity:.9,blending:AdditiveBlending,depthWrite:false}));
  beam.name='Tollmaw · beam';beam.userData.opticalOnly=true;beam.raycast=()=>{};beam.renderOrder=2;
  beam.position.copy(cannon.muzzle);beam.quaternion.setFromUnitVectors(new Vector3(0,1,0),cannon.aim);
  stage.add(beam);
 }
 const glow=glowSheet(16);stage.add(glow.mesh);
 // Crust that buckles up where they touch, shells of the burst Earth and
 // rocks thrown at the lens: all of them in two draws.
 const bits=puppets(k,stage,'Earth crust, shells and rocks');
 const plates=bits.add((s,i)=>{
  const c=[0x2f6fae,0x478f5c,0x24589a,0xcbbf98][i%4],w=5+1.5*(i%3),d=3.2+(i%2);
  s.face(c,[-w,0,-d],[w,0,-d],[w*.8,0,d],[-w*.9,0,d]);
  s.face(0x4a3038,[-w,0,-d],[w,0,-d],[w*.8,-2.2,-d*.8],[-w*.9,-2.2,-d*.8]);
  s.face(['#ff9a52','#ffcf8a','#ff6a3a','#ff9a52'],[-w*.9,-2.2,-d*.8],[w*.8,-2.2,-d*.8],[w*.8,-2.2,d*.8],[-w*.9,-2.2,d*.8]);
 },21);
 const rocks=bits.add((s,i)=>{
  const a=[0,2.2,0],b=[-1.8,-.9,1.1],c=[1.9,-1,1],d=[0,-.8,-2.1];
  s.face(i%2?0x4c3c44:0x5b4650,a,b,c);s.face(['#ff7a3a','#ffb860','#c2402a'],a,c,d);s.face(0x433640,a,d,b);
  s.face(['#ff8a45','#ffc070','#ff5a30'],b,d,c);
 },18);
 bits.build();
 shadeless(stage);
 // Ready-made vectors: nothing is made while the ride runs.
 const A=new Vector3(),B=new Vector3(),C=new Vector3(),centre=new Vector3(),mid=new Vector3(),normal=new Vector3();
 const e1=new Vector3(),e2=new Vector3(),radial=new Vector3(),tangent=new Vector3(),yAxis=new Vector3(),xAxis=new Vector3();
 const away=new Vector3(),tmp=new Vector3(),target=new Vector3(),basis=new Matrix4(),undo=new Quaternion(),worldUp=new Vector3(0,1,0);
 const centres=[A,B,C];
 const pairs=spoilers?[[1,2]]:[[0,1],[0,2],[1,2]];
 const toG=new Quaternion();
 const rockAim=[[-13,8],[15,-7],[-22,-12],[9,18],[26,5],[-7,-21],[19,15],[-27,6],[11,-14]];
 const placeOffset=(body,offset,out)=>{undo.copy(body.quaternion).invert();return out.copy(offset).applyQuaternion(undo)};
 return {g,update(p,t=1,light=null){
  const motion=t!==0;
  // Reduced motion: three settled pictures in the take, with a cut at each event. Each
  // holds the Earths where the ride has them at one place: all three whole before T1,
  // one broken and the two others close after it, the two touching at T2.
  const held=!motion&&p>=worldsTake[0]&&p<worldsTake[1],q=held?p<T1?2.132:p<T2?2.152:T2:p;
  const scale=size(q),dy=drop(q);
  const amountCrack=spoilers?0:p>=T1&&p<T2?.11*(motion?1-Math.exp(-(p-T1)/.0007):1):0;
  const tear=p<T2?0:motion?.17*ramp(p,T2,T2+.004)+.83*ramp(p,T2+.002,2.181):1;
  const amount=Math.max(amountCrack,tear);
  g.position.y=home+dy;
  g.scale.setScalar(scale);
  g.rotation.set(.18,yaw+1.04+(q-2.16)*2.3,-.18);
  const hit=p<T1?0:motion?burst((p-T1)/.012):1;
  if(spoilers&&p>=T1){
   // The plate that faced the beam is blown off towards the lens; the
   // other two hang open round the hole, and the fire inside goes out.
   toG.copy(g.quaternion).invert().multiply(stage.quaternion);
   for(let j=0;j<3;j++){
    const a=(j+.5)*TAU/3,part=chunks[j];
    if(j===front){
     tmp.copy(D).multiplyScalar(-150*hit).addScaledVector(U,26*hit).addScaledVector(R,20*hit).applyQuaternion(toG).divideScalar(scale);
     part.position.copy(tmp);part.rotation.set(2.4*hit,1.2*hit,-1.6*hit);
     part.visible=motion&&hit<.97;
    }else{
     part.position.set(11*Math.cos(a)*hit,(j%2?4:-5)*hit,11*Math.sin(a)*hit);
     part.rotation.set((j%2?.14:-.12)*hit,0,(j%2?-.1:.12)*hit);
     part.visible=true;
    }
   }
   ember.color.setScalar(1-.86*(motion?ramp(p,T1+.001,T1+.014):1));
  }else{
   for(let j=0;j<3;j++){
    const a=(j+.5)*TAU/3,part=chunks[j];
    part.position.set(15*amount*Math.cos(a),-j*7*amount,15*amount*Math.sin(a));
    part.rotation.set((1-j)*.15*amount,0,(j-1)*.12*amount);
    part.visible=true;
   }
   if(ember)ember.color.setScalar(1);
  }
  g.visible=p>=2.064&&p<2.25;
  stage.visible=p>=2.064&&p<2.21;
  for(let i=0;i<16;i++)glow.off(i);
  if(!stage.visible){glow.shown();return}
  const drift=motion?approach(p):held?approach(q):approach(p<T1?2.132:2.152);
  // Held at T2 they stay touching, and only their crust breaks open.
  const clash=p<T2?0:motion?ramp(p,T2+.001,T2+.03):held?0:.72,open=held&&p>=T2?.2:clash;
  const squeeze=p<T2?0:motion?Math.min(1,(p-T2)/.0012)*(1-ramp(p,T2+.0015,T2+.006)):0;
  A.set(0,dy,0);
  for(const [i,{body,turn,tilt}] of worlds.entries()){
   body.position.copy(start[i]).lerp(meet[i],drift).multiplyScalar(scale).add(A);
   body.scale.setScalar(scale);
   body.rotation.set(tilt[0],turn+(q-2.16)*(i?1.9:1.4),tilt[1]);
   (i?C:B).copy(body.position);
  }
  centre.copy(A).add(B).add(C).divideScalar(3);
  if(spoilers)centre.copy(B).add(C).multiplyScalar(.5);
  // Contact, a small give, then the crust tears and the pieces fall apart.
  for(const {body,wedges} of worlds){
   if(p>=T2){
    away.copy(body.position).sub(centre).normalize();
    body.position.addScaledVector(away,-5*squeeze+26*clash*scale);
    placeOffset(body,away,tmp);
    wedges.forEach((w,j)=>{
     const a=(j+.5)*TAU/3;
     w.position.set(22*Math.cos(a)*open+tmp.x*24*open,(10-j*9)*open+tmp.y*24*open,22*Math.sin(a)*open+tmp.z*24*open);
     w.rotation.set((j-1)*.34*open,.2*open,(j-1.2)*.28*open);
     w.visible=true;
    });
   }else for(const w of wedges){w.position.set(0,0,0);w.rotation.set(0,0,0)}
  }
  // The air round each whole Earth.
  const air=.26*ramp(p,2.09,2.11),whole=p<T2?1:motion?1-ramp(p,T2,T2+.006):0;
  glow.set(0,A,rad*scale*1.16,'#6fb8ff',air*(spoilers?p<T1?1:0:whole),.84,.865);
  glow.set(1,B,rad*scale*1.16,'#6fb8ff',air*whole,.84,.865);
  glow.set(2,C,rad*scale*1.16,'#6fb8ff',air*whole,.84,.865);
  // T1. Without spoilers the first Earth splits and light breaks out of it.
  if(!spoilers&&p>=T1&&p<T2+.01){
   const flare=motion?Math.exp(-(p-T1)/.0016):0,simmer=.55+.12*Math.sin((p-T1)*900);
   tmp.copy(A).addScaledVector(D,-rad*.2);
   glow.set(6,tmp,rad*scale*(1.6+.5*flare),'#ff9a4a',(motion?.9*flare+simmer*(1-ramp(p,T2,T2+.01)):.6));
   if(light){
    light.position.copy(A).addScaledVector(D,-rad*1.6);stage.localToWorld(light.position);
    light.color.set(0xff8a3a);light.intensity=(motion?900*flare+260:260)*(1-ramp(p,T2,T2+.01));
   }
  }
  // Spoilers: Tollmaw charges in five steps, fires, and its beam lands at T1.
  if(cannon){
   cannon.gun.visible=p>=2.07&&p<2.21;
   cannon.gun.position.y=-150*(1-ramp(p,2.07,2.096))-150*ramp(p,2.19,2.21);
   tmp.set(0,cannon.gun.position.y,0);
   const spent=p<T1?0:motion?ramp(p,T1+.001,T1+.009):1;
   cannon.band.forEach((at,j)=>{
    const lit=ramp(p,lap3Charge+j*.0058,lap3Charge+j*.0058+.0007),kick=motion?Math.exp(-Math.max(0,p-lap3Charge-j*.0058)/.0012)*lit:0;
    mid.copy(at).add(tmp);
    glow.set(10+j,mid,21+7*kick,'#5dffb0',(.75+1.1*kick)*lit*(1-spent),-1,0,14);
   });
   const orb=motion?ramp(p,2.137,T1-.0004)*(1-ramp(p,T1,T1+.002)):0;
   mid.copy(cannon.muzzle).add(tmp);
   glow.set(9,mid,10+26*orb,'#a8ffd2',1.6*orb,-1,0,8);
   const fire=motion?clamp((p-(T1-.0004))/.0004):0,fade=motion?1-ramp(p,T1+.0016,T1+.005):0;
   beam.visible=fire>0&&fade>0;
   if(beam.visible){
    const reach=cannon.muzzle.distanceTo(A)-rad*.9;
    beam.position.copy(cannon.muzzle).add(tmp);
    beam.scale.set(2.6*fade+.6,reach*fire,2.6*fade+.6);
    beam.material.opacity=.9*fade;
   }
   if(p>=T1){
    const flash=motion?Math.exp(-(p-T1)/.0014):0,core=motion?Math.exp(-(p-T1)/.004)*(1-ramp(p,T1+.008,T1+.016)):0;
    glow.set(8,A,rad*scale*2.1,'#c8ffe6',1.4*flash);
    tmp.copy(A).addScaledVector(D,-rad*.25);
    glow.set(7,tmp,rad*scale*(.9+.6*core),'#ff9a3c',1.5*core,-1,0,rad*.2);
    if(light&&p<T1+.016){
     light.position.copy(A).addScaledVector(D,-rad*1.4);stage.localToWorld(light.position);
     light.color.set(0x9dffc8).lerp(tmpColor.set(0xff7a30),clamp((p-T1)/.004));
     light.intensity=motion?1100*flash+420*core:0;
    }
   }
  }
  // T2. Where they touch: a ring of molten light and the crust buckling up.
  for(let i=0;i<21;i++)bits.hide(plates+i);
  for(let i=0;i<18;i++)bits.hide(rocks+i);
  if(p>=T2&&motion){
   const ring=ramp(p,T2,T2+.007),fade=1-ramp(p,T2+.004,T2+.014);
   for(const [c,[x,y]] of pairs.entries()){
    const a=centres[x],bb=centres[y];
    mid.copy(a).add(bb).multiplyScalar(.5);
    glow.set(3+c,mid,rad*scale*(.45+.95*ring),'#ffb35a',1.5*fade,.5+.2*ring,.68+.12*ring,rad*.75);
    normal.copy(bb).sub(a).normalize();
    e1.copy(Math.abs(normal.y)<.9?worldUp:R).cross(normal).normalize();e2.crossVectors(normal,e1);
    const buckle=ramp(p,T2,T2+.0035),fly=ramp(p,T2+.002,T2+.02);
    if(fly<1)for(let k=0;k<7;k++){
     const phi=k*TAU/7+c*.7;
     radial.copy(e1).multiplyScalar(Math.cos(phi)).addScaledVector(e2,Math.sin(phi));
     tangent.crossVectors(normal,radial);
     yAxis.copy(normal).lerp(radial,.25+.6*buckle).normalize();xAxis.crossVectors(yAxis,tangent);
     basis.makeBasis(xAxis,yAxis,tangent);
     bits.at.quaternion.setFromRotationMatrix(basis);
     bits.at.rotateX(4*fly*(k%2?1:-1));
     bits.at.position.copy(mid).addScaledVector(radial,rad*scale*(.42+.2*buckle+1.4*fly)).addScaledVector(normal,(k%2?6:-6)*fly);
     bits.at.scale.setScalar(scale*(1-.5*fly));
     bits.put(plates+c*7+k);
    }
   }
   const flash=Math.exp(-(p-T2)/.0012);
   glow.set(15,centre,rad*scale*1.3,'#ffe2b0',.75*flash,-1,0,rad*.9);
   if(light&&p<T2+.012){
    light.position.copy(centre).addScaledVector(D,-rad*1.8);stage.localToWorld(light.position);
    light.color.set(0xffa050);light.intensity=1200*flash+380*fade;
   }
  }
  // Rocks thrown at the lens: from the burst Earth at T1, from the meeting at T2.
  if(motion)for(let r=0;r<18;r++){
   const first=spoilers&&r<9,t0=(first?T1:T2)+.00035*(r%9),dur=.0058+.0009*(r%5),f=(p-t0)/dur;
   if(f<=0||f>=1)continue;
   if(first)mid.copy(A);
   else{const [x,y]=pairs[r%pairs.length];mid.copy(centres[x]).add(centres[y]).multiplyScalar(.5)}
   const [ox,oy]=rockAim[r%9];
   target.copy(eye).addScaledVector(R,ox*(1+(r>8?.4:0))).addScaledVector(U,oy).addScaledVector(D,-40);
   bits.at.position.copy(mid).lerp(target,f);
   bits.at.rotation.set(f*7+r,f*5-r,f*3);
   bits.at.scale.setScalar(1.3+.45*(r%4));
   bits.put(rocks+r);
  }
  // Shells of the burst Earth, flung every way.
  if(spoilers&&motion&&p>=T1&&hit<1)for(let k=0;k<10;k++){
   const phi=k*2.39996,z=1-2*(k+.5)/10,ring=Math.sqrt(1-z*z);
   radial.set(Math.cos(phi)*ring,z,Math.sin(phi)*ring).addScaledVector(D,-.6).normalize();
   bits.at.position.copy(A).addScaledVector(radial,rad*scale*(.9+2.6*hit));
   bits.at.rotation.set(phi+5*hit,k+3*hit,z*4*hit);
   bits.at.scale.setScalar(scale*(1.3-.5*hit));
   bits.put(plates+7+k);
  }
  bits.done();
  glow.shown();
 }};
}
const tmpColor=new Color();
