import * as T from './three.mjs';
import {texture} from './world.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {beats} from './route-moon.mjs';
import {forms,v,point,silver,iris,slate,ink,ice,gold,lilac,amber} from './moon-forms.mjs';
import {gardens} from './moon-gardens.mjs';
import {court} from './moon-court.mjs';
import {post} from './moon-post.mjs';

function viaduct({group,course},kit){
 const {rod,drum,block,site}=kit;
 for(let s=34;s<course.length;s+=76){
  const f=course.at(s),pier=site(s/course.length,0,0,true);
  const x=f.width*.5-1.2;
  block(pier,slate,0,-3.1,0,x*2+4,2.2,5.6);
  for(const side of sides){
   const head=point(f,x*side*.78,-3.1);
   drum(group,iris,head.x,-16,head.z,2.4,head.y+16,2.4,6,.77,true);
   rod(group,silver,point(f,side*x,-3.3),v(head.x,head.y-8,head.z),1.17);
  }
 }
}

// The causeway hangs from paired crescent pylons. Each strand runs from
// ring to ring, with stays dropping directly to the banked bridge soffit.
function causeway({group,course},kit){
 const {site,drum,block,hoop,rod,gem,rail,crescent,terrace,node}=kit;
 for(const side of sides){
  let prev;
  for(const t of [.237,.272,.307,.346,.384,.422,.46,.498]){
   const f=course.point(t),x=side*23;
   const g=site(t,0,0,true);
   g.name='Bridge pylon';
   const foot=point(f,x,-3.4);
   drum(group,slate,foot.x,-16,foot.z,3.3,foot.y+16,3.3,8,1,true);
   block(g,iris,x*.5,-3.24,0,Math.abs(x)+5,2.5,4.7);
   drum(g,silver,x,-3.5,0,2.55,16.5,2.55,8,.51,true);
   drum(g,slate,x,10.8,0,1.9,1.66);
   drum(g,gold,x,11.58,0,2,.31);
   crescent(g,x,21,0,8.5,side,gold);
   hoop(g,side<0?lilac:ice,x,21,0,8.4,.32);
   rod(g,iris,v(x,12.7),v(x,29.5),.21);
   gem(g,amber,x,21,0,1.45,3.3);
   if(prev){
    const cable=[];
    for(let i=0;i<=12;i++){
     const u=i/12,a=course.point(prev+(t-prev)*u);
     const p=point(a,x,21-13*4*u*(1-u));
     cable.push(p);
     if(i%3===0&&i>0&&i<12){
      const cleat=point(a,side*(a.width/2+2.4),-2.12);
      rod(group,silver,p,cleat,.175);
      // The through-pin extends past the stay. Leaving both open cylinders
      // ending at the same point left a gap at the outboard end of the pin.
      rod(group,iris,point(a,side*(a.width/2+3.05),-2.12),point(a,side*(a.width/2-.65),-2.12),.47);
      gem(group,gold,cleat.x,cleat.y,cleat.z,.69,.77);
     }
    }
    rail(group,side<0?lilac:gold,cable,.36,v(0,1,0));
   }
   prev=t;
  }
 }
 // One visible centre and a fixed axle through two tilted orbital rings.
 for(const [t,x,r] of [[.292,-112,28],[.396,-92,36],[.47,111,24]]){
  const g=terrace(t,x,-5,r*.81);
  const y=r*1.34;
  drum(g,iris,0,0,0,r*.68,r*.44,r*.68,12,.63);
  drum(g,gold,0,r*.39,0,r*.64,1);
  rod(g,silver,v(0,0),v(0,y+r),r*.054);
  hoop(g,silver,0,y,0,r,r*.057,48);
  for(const turn of [-.96,.96]){
   const orbit=node(g,0,y,0);
   // Tilt the ring out of the dial before turning it about the dial axis.
   // Spinning the circle in its own plane first put both ribbons on top
   // of one another, making the two colours flicker on the approach.
   orbit.rotation.set(1.08,0,turn,'ZXY');
   const span=r*(turn<0?.84:.93),tilt=turn<0?.57:-.57;
   const pin=v(span*Math.cos(tilt),span*Math.sin(tilt));
   hoop(orbit,turn<0?gold:ice,0,0,0,span,.56,40).name='Orbit rail';
   rod(orbit,iris,pin.clone().negate(),pin,.36);
   gem(orbit,turn<0?ice:gold,pin.x,pin.y,0,1.9,3.4);
  }
  gem(g,amber,0,y,0,.39*r,.63*r);
  hoop(g,gold,0,y,0,r*.49,.83,28);
  for(const side of sides)crescent(g,side*r*.33,y,0,r*.91,side,lilac);
 }
}

function earthrise({course,group},kit){
 const {site,block,drum,rail,lantern,terrace,gem,crescent,hoop,rod}=kit;
 // Three open gates finish before the establishing shot. Its entire dolly
 // path stays clear, leaving the disc between the two horns uninterrupted.
 for(let i=0;i<3;i++){
  const t=beats.earthrise-.062+i*.007,f=course.point(t),g=site(t,0,0,true);
  g.name='Descent gate';
  const x=21.5;
  for(const k of sides){
   const foot=point(f,k*x,-2);
   drum(group,slate,foot.x,-16,foot.z,2.44,foot.y+16,2.44,8,1,true);
   block(g,iris,k*x,-1.2,0,5,2.5,5);
   drum(g,silver,k*x,-1.5,0,1.64,18.5,1.64,8,.74,true);
   drum(g,gold,k*x,15.2,0,1.65,.6);
   block(g,silver,k*x,17,0,4.1,1.65,3.7);
   lantern(g,k*x,16.9,1.56,1.8);
  }
  rail(g,silver,Array.from({length:21},(_,j)=>v(x*Math.cos(j*Math.PI/20),17+10*Math.sin(j*Math.PI/20))),.9);
 }
 for(const side of sides){
  const g=terrace(beats.earthrise,side*26,1,8.2);
  drum(g,ink,0,0,0,8,1.83);
  drum(g,gold,0,1.7,0,8.12,.45);
  drum(g,silver,0,2,0,7.8,3,7.8,10,.62);
  crescent(g,0,39,0,35,side,lilac,32);
  // Fins emerge directly out of the socket, framing both approaches.
  for(const k of sides){
   gem(g,iris,side*1.85,9,4.3*k,2.22,7.4);
   gem(g,ice,side*1.85,14,4.3*k,.65,3);
  }
 }
 for(const t of [.749,.816,.88,.94]){
  const side=t===.749||t===.88?1:-1;
  const g=terrace(t,side*47,0,12);
  drum(g,slate,0,0,0,9,16,9,10,.64);
  drum(g,iris,0,13,0,8,3.5);
  drum(g,gold,0,15,0,8.2,.63);
  hoop(g,silver,0,30,0,14.4,.83);
  rod(g,lilac,v(0,16),v(0,44.4),.33);
  crescent(g,0,30,0,14,side,gold);
  gem(g,ice,0,30,0,2.45,5.85);
 }
 return site(beats.earthrise);
}

function globe(portal,{mesh,node},atlas,camera){
 const centre=v(-14,73,-520),eye=v(0,0);
 const pair=node(portal,...centre.toArray(),'Earth and atmosphere');
 const earthMat=new T.MeshLambertMaterial({map:atlas??null,fog:false,color:0xffffff,emissive:0x206298,emissiveIntensity:.29});
 const earth=mesh(pair,new T.SphereGeometry(1,40,30),earthMat,0,0,0,109,109,109);
 earth.rotation.x=.22;earth.rotation.y=.225;
 const atmosphere=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
   vertexShader:'varying vec3 n; varying vec3 e; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-p.xyz);gl_Position=projectionMatrix*p; }',
   fragmentShader:'varying vec3 n; varying vec3 e; void main(){ float a=pow(1.-clamp(abs(dot(normalize(n),normalize(e))),0.,1.),3.); gl_FragColor=vec4(.22,.62,1.,.97*a); }'});
 mesh(pair,new T.SphereGeometry(1,40,30),atmosphere,0,0,0,112.5,112.5,112.5);
 // The shared opaque sky is at 900 m. Beyond it only the additive limb
 // used to survive. Project both spheres along the same sightline, scaling
 // their radii by the identical ratio so even the far limb fits inside.
 return ()=>{
  if(!camera)return;
  portal.worldToLocal(eye.copy(camera.position));
  const scale=Math.min(1,780/eye.distanceTo(centre));
  pair.position.lerpVectors(eye,centre,scale);
  pair.scale.setScalar(scale);
 };
}

function paintEarth(){
 // Painterly Earth: hand-filled oceans, original coordinate shapes and seeded cloud strokes.
 return texture(512,256,(c,w,h)=>{
  const sea=c.createLinearGradient(0,0,0,h);sea.addColorStop(0,'#263c8e');sea.addColorStop(.5,'#1978c4');sea.addColorStop(1,'#162257');
  c.fillStyle=sea;c.fillRect(0,0,w,h);c.fillStyle='#73bb97';
  for(const shore of [
   [[19,57],[38,48],[51,50],[59,55],[75,53],[92,48],[104,52],[96,61],[104,66],[110,62],[115,55],[120,62],[130,70],[118,72],[124,76],[114,76],[106,81],[102,89],[105,95],[102,97],[99,91],[93,91],[90,98],[94,102],[99,99],[97,105],[104,111],[111,114],[105,115],[94,107],[86,104],[79,94],[74,85],[69,75],[65,61],[46,60],[44,57],[36,62],[20,65],[24,60]],
   [[111,113],[121,111],[133,117],[139,121],[141,126],[153,131],[148,142],[144,148],[141,159],[135,166],[131,167],[127,177],[125,188],[118,199],[114,198],[116,184],[116,167],[114,154],[109,151],[105,143],[99,135],[103,126],[105,117]],
   [[122,41],[157,32],[174,38],[162,48],[153,54],[144,65],[137,56],[136,49]],
   [[104,100],[116,102],[121,106],[112,104]],[[100,42],[116,39],[126,53],[113,50]],
   [[217,63],[252,59],[256,46],[292,50],[310,67],[354,52],[393,69],[422,85],[414,108],[385,114],[359,104],[330,116],[303,112],[281,92],[248,89]],
   [[226,95],[252,101],[272,129],[261,158],[241,181],[224,166],[212,128]],
   [[381,151],[411,157],[432,179],[405,199],[373,189],[365,169]]
  ]){
   c.beginPath();shore.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
  }
  const globe=c.getImageData(0,0,w,h),pix=globe.data,w0=w/(2*Math.PI);
  const q=(u,v,n)=>.5+(.28*Math.sin(u*n+Math.sin(v*n*1.77))+
    .13*Math.sin(u*n*1.67-v*n*3)+.072*Math.cos(u*n*3.43+v*n*4.76));
  const land=new Uint8ClampedArray(pix);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(x+y*w)*4,u=x/w0,v=y/h*Math.PI;
   // Break the silhouette with coast-scale noise. Longer swirls and thin
   // equatorial bands are separate from the low-frequency relief on land.
   const dx=Math.round(4*(q(u,v,56)-.5)),dy=Math.round(3*(q(v,u,83)-.5));
   const j=Math.min(land.length-4,Math.max(0,i+4*(dx+dy*w)));
   const lat=v+.047*Math.sin(6*u+Math.sin(v*11))+.02*Math.cos(24*u+9*v);
   const clouds=Math.max(0,q(u*.69,lat,11)*.49+q(u*.7,lat,23)*.31+q(u,lat,57)*.17-.495)*3.7;
   const relief=(q(u,v,14)-.5)*50+(q(u,v,55)-.5)*36;
   const ice=Math.max(0,Math.abs(Math.cos(v))-.89)*6;
   const glaze=Math.min(.9,clouds+ice);
   for(let k=0;k<3;k++){
    const base=land[j+k]+relief*(land[j]>84?1:.35);
    pix[i+k]=base*(1-glaze)+(k===2?255:242)*glaze;
   }
  }
  c.putImageData(globe,0,0);
 });
}

function innerRim(group,kit){
 const rim=kit.node(group,425,-9,-50,'Central caldera'),rock=new Section();
 const profile=Array.from({length:52},(_,j)=>{
  const a=j*TAU/52;
  const h=132+22*Math.cos(7*a)+14*Math.sin(13*a)+18*Math.cos(19*a);
  const p=(r,y,turn=0)=>[208*r*Math.cos(a+turn),y,314*r*Math.sin(a+turn)];
  return [p(1.31,0),p(1.15,h*(.48+.17*Math.sin(9*a)),.035),
   p(1+.06*Math.cos(11*a),h),p(.81,h*.71,-.018),p(.62,0)];
 });
 for(const [j,a] of profile.entries()){
  const b=profile[(j+1)%profile.length];
  for(let k=0;k<4;k++){
   rock.face([0x564e7b,0x716595,0x978bb7,slate][k],a[k],a[k+1],b[k]);
   rock.face([0x675c8c,j%7?0x8878a6:0xa699c5,0x736797,slate][k],b[k],a[k+1],b[k+1]);
  }
 }
 kit.faces(rim,rock);
}

// A solid lunar surface occludes the shared sky's sea below the horizon.
// Polygon collars sink into the plain, with bright ejecta on one lip.
function lunarPlain({course,group,random},kit){
 const {site,faces,oval,mesh}=kit;
 const ground=mesh(group,new T.PlaneGeometry(3300,3400),0x413861,425,-7,-50);
 ground.rotation.x=-Math.PI/2;
 // From the low gardens, the far end of the mail cable used to run off
 // the edge of the sky dome. A continuous inner crater rim separates the
 // two sides of the valley while leaving the outward Earthrise view open.
 innerRim(group,kit);
 for(let i=0;i<32;i++){
  const sign=i%3?1:-1,x=sign*(64+random()*95),r=Math.abs(x)*(.28+random()*.26);
  const crater=site((i*.3819)%1,x);crater.position.y=-7;
  const section=new Section(),n=14;
  function rim(j){
   const a=j*TAU/n;
   const p=(u,h)=>[r*u*Math.cos(a),r*h,r*u*Math.sin(a)];
   return [p(1.42,-.035),p(.91,.11+random()*.06),p(.78,.116),p(.51,.01)];
  }
  const first=rim(0);let a=first;
  for(let j=1;j<=n;j++){
   const b=j===n?first:rim(j);
   for(let k=0;k<3;k++)section.face([0x706394,j<7?0xaa9ac4:0x756a9c,0x393255][k],a[k],a[k+1],b[k+1],b[k]);
   a=b;
  }
  faces(crater,section);
 }
 for(let i=0;i<48;i++){
  const g=site(i/48,-226-random()*145);
  g.position.y=-10;
  const massif=new Section();
  for(let j=0;j<3;j++){
   const h=(j?22:46)+random()*(j?66:103),x=j*41,z=j*33;
   const crest=[x+random()*46-18,h,z+random()*31];
   const rim=Array.from({length:7},(_,k)=>{
    const a=k*TAU/7,r=72+random()*54;
    return [[x+r*Math.cos(a),0,z+r*Math.sin(a)],
     [x+r*.43*Math.cos(a),h*(.35+random()*.44),z+r*.49*Math.sin(a)]];
   });
   for(let k=0;k<rim.length;k++){
    const [a,b]=rim[k],[c,d]=rim[(k+1)%rim.length];
    massif.face(0x625788,a,b,c);
    massif.face(0x716797,b,d,c);
    massif.face([0x9483af,0x786fa0,0x998db5][j],b,crest,d);
   }
  }
  faces(g,massif);
 }
 // Split crystal seams fan out of dark slabs on the descent.
 for(let i=0;i<26;i++){
  const side=i%2?1:-1,t=.719+.01*i;
  // Open recesses for the houses. The longer seams rise behind the roofs,
  // the smaller ones stop short of the beacon and mill foundations.
  const homes=side<0?t<.75||t>.83&&t<.9:t>.76&&t<.83||t>.90;
  const g=site(t,side*((homes?158:87)+random()*31)),height=g.position.y;g.position.y=-7;
  g.name='Ice seam';
  oval(g,slate,0,0,0,33,24+random()*17,39);
  const vein=new Section();
  for(let j=0;j<5;j++){
   const x=15*random()-7,z=(j-2)*9,h=height*(.41+random()*.59)+20;
   const sweep=side*(random()*25-7),lean=(j-2)*9;
   const tip=[x+sweep,h,z+lean];
   const rim=Array.from({length:5},(_,k)=>{
    const a=k*TAU/5,w=5+random()*4;
    return [[x+1.5*w*Math.cos(a),0,z+1.5*w*Math.sin(a)],
     [x+sweep*.77+w*Math.cos(a),h*(.62+random()*.23),z+lean*.77+w*Math.sin(a)]];
   });
   for(let k=0;k<rim.length;k++){
    const [a,b]=rim[k],[c,d]=rim[(k+1)%rim.length];
    vein.face([0x736c9e,0x9185bd,0x645e93,0x8178a9,0x5a5184][k],a,b,d,c);
    vein.face(k===2&&j===2?amber:k%2?iris:silver,b,tip,d);
   }
  }
  faces(g,vein);
 }
}

// Keep the atlas painting separate so node can exercise every physical mesh.
export function moonScenery(context,atlas){
 const kit=forms(context);
 lunarPlain(context,kit);
 viaduct(context,kit);
 const watch=gardens(context,kit);
 causeway(context,kit);
 court(context,kit);
 const portal=earthrise(context,kit);
 const project=globe(portal,kit,atlas,context.camera);
 const deliver=post(kit);
 return (time,dt,trigger)=>{watch(time);deliver(time,trigger?.position);project()};
}

export function moon(context){
 return moonScenery(context,paintEarth());
}
