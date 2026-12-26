import * as T from './three.mjs';
import {rand} from './tracks.mjs';
import {asgardSky,atlantisSky,oceanFunctions,bubbles} from './myth-sky.mjs';
import {lookOf} from './looks.mjs';
import {gate} from './start-line.mjs';
import {coatRgb,keepCoat} from './city-geometry.mjs';
const {Vector3:V,Color:C}=T;
const white=new C('#ffffff'),was=[0,0,0];

export function backdrop(scene,course){
 const [top,horizon,sun]=course.sky;
 const high=course.id==='asgard',deep=course.id==='atlantis';
 const sunlight=new T.DirectionalLight(course.night?0xe3d4ff:0xffeddb,course.night?1.68:2.35);
 if(deep){sunlight.color.set(0xabfffa);sunlight.intensity=2.12}
 if(high){sunlight.color.set(0xffdfa5);sunlight.intensity=2.33}
 sunlight.position.set(-.5,.75,-.45);
 scene.add(sunlight,new T.HemisphereLight(course.night?0xc9cbff:0xfffafa,course.night?0x606cba:0x869ad1,course.night?1.72:1.95));
 const density={valley:.00193,chongqing:.002,melbourne:.002,sydney:.00155,asgard:.0016,atlantis:.00205,wakanda:.00166,
  brisbane:.00185,dream:.00185,celje:.00185,maribor:.00185,chermside:.00185,sf:.00185};
 scene.fog=new T.FogExp2(course.fog,course.festival?.00205:course.fogDensity??density[course.id]??(course.night?.00285:.00248));
 scene.background=new C(course.fog);
 const uniforms={};
 for(const [k,v] of Object.entries({topColor:top,midColor:horizon,sunColor:sun,seaColor:course.sea,haze:course.fog})) uniforms[k]={value:new C(v)};
 uniforms.time={value:0};uniforms.dark={value:Number(course.night)};
 // The disc in the sky is the brightest lamp of all. The hotter, the whiter. And how
 // much of its halo lies on the haze below the horizon: without it the sky ends in
 // a faint straight line, with it Low would not look as it always has.
 uniforms.heat={value:1};uniforms.below={value:0};
 if(course.festival)uniforms.sunColor.value.multiplyScalar(.38);
 const sunPath={brisbane:[-.96,.2,-1],dream:[-.96,.2,-1],chermside:[-1,.17,.28],sf:[.62,.174,-1],
  melbourne:[-1,.245,.02],sydney:[.9,.32,-.74],asgard:[-.34,.41,-1],atlantis:[.32,.96,-.51],wakanda:[-.36,.36,-1]};
 uniforms.sun={value:new V(...(sunPath[course.id]||[-.35,course.night?.34:.43,-1])).normalize()};
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 look;
 void main(){look=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 look;
 uniform vec3 topColor,midColor,haze,sun,sunColor,seaColor;
 uniform float time,dark,heat,below;
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}
 ${deep?oceanFunctions:''}
 void main(){
 vec3 d=normalize(look); float h=max(0.,d.y); float dist=length(d-sun);
 ${high?asgardSky:deep?atlantisSky:`
 vec3 col=mix(midColor,topColor,pow(smoothstep(.01,.68,h),.37)),shine=sunColor*(.38*exp(-dist*6.)+.27*exp(-dist*18.));
 col=mix(haze,col,smoothstep(.0,.12,h));
 if(d.y<0.){
  float depth=-cameraPosition.y/min(-.0001,d.y);
  vec2 world=cameraPosition.xz+d.xz*depth;
  float ripple=noise(world*vec2(.17,1.9)+vec2(time*.2,time*.9));
  float glint=pow(max(0.,dot(d,reflect(sun,vec3(0,1,0)))),56.);
  vec3 base=seaColor*(.67+ .4*ripple)+sunColor*glint*(.18+smoothstep(.54,.76,ripple)*.98);
  col=mix(base,haze+shine*below,smoothstep(180.,800.,depth));
 }else{
  vec2 uv=d.xz/(.025+h);
  float mist=noise(uv*vec2(2.,5.)+time*.011)+.33*noise(uv*vec2(6.,13.)-time*.014);
  col=mix(col,sunColor,smoothstep(.76,1.23,mist)*.28*(1.-dark)*smoothstep(.015,.12,h));
  // Map the upper hemisphere onto a diamond. Projecting on XY alone
  // stretches stars into strips when looking along the X axis.
  if(dark>.5){
   vec2 grid=326.*d.xz/(abs(d.x)+h+abs(d.z));
   float stars=hash(floor(grid));
   float radius=length(fract(grid)-.5);
   float halo=1.-smoothstep(.04,.34,radius);
   col+=vec3(.72,.88,1.)*smoothstep(.988,1.,stars)*halo*smoothstep(.025,.24,h);
  }
  col+=shine;
  float disc=(1.-smoothstep(.09,.092,dist))*smoothstep(-.003,.01,h);
  if(d.y<sun.y)disc*=smoothstep(.0,.09,fract(d.y*65.))+.1;
  col=mix(col,(sunColor+.12*(heat-1.))*1.35*heat,min(1.,disc));
 }
 `}
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(new T.SphereGeometry(900,28,16),mat);
 mesh.frustumCulled=false;mesh.renderOrder=100;scene.add(mesh);
 const spray=deep&&bubbles(scene,uniforms,course.seed);
 return Object.assign((cam,t,quality)=>{
  mesh.position.copy(cam.position);uniforms.time.value=t;
  if(spray&&quality)spray.visible=quality!=='saver'&&quality!=='low';
 },{uniforms});
}

// City facades contain tens of thousands of already-coloured vertices.
// Copy their packed triples directly when no conversion or tint is needed.
const identity=new T.Matrix4();
function packed3(attr,count){
 return attr?.itemSize===3&&!attr.normalized&&!attr.isInterleavedBufferAttribute&&
  attr.array instanceof Float32Array&&attr.count===count&&attr.array.length===count*3;
}
function writePacked(mesh,attrs,color,nm,a,c,n,off){
 const {position,normal}=attrs,count=position.count;
 const tint=mesh.material.color,matrix=mesh.matrixWorld,e=matrix.elements;
 if(tint.r!==1||tint.g!==1||tint.b!==1||e[3]!==0||e[7]!==0||e[11]!==0||e[15]!==1||
    !packed3(position,count)||!packed3(color,count)||(n&&!packed3(normal,count)))return false;
 c.set(color.array,off);
 const pos=position.array;
 if(matrix.equals(identity))a.set(pos,off);
 else for(let j=0;j<pos.length;j+=3){
  const x=pos[j],y=pos[j+1],z=pos[j+2];
  a[off+j]=e[0]*x+e[4]*y+e[8]*z+e[12];
  a[off+j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];
  a[off+j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
 }
 if(n){
  const norm=normal.array,m=nm.elements;
  for(let j=0;j<norm.length;j+=3){
   const x=norm[j],y=norm[j+1],z=norm[j+2];
   const dx=m[0]*x+m[3]*y+m[6]*z,dy=m[1]*x+m[4]*y+m[7]*z,dz=m[2]*x+m[5]*y+m[8]*z;
   const inv=1/(Math.sqrt(dx*dx+dy*dy+dz*dz)||1);
   n[off+j]=dx*inv;n[off+j+1]=dy*inv;n[off+j+2]=dz*inv;
  }
 }
 return true;
}

// Combine simple static objects into a small number of vertex-coloured spatial batches.
export function batch(group,cell=370){
 const buckets=new Map(),gone=[],geos=new Set(),mats=new Set();
 group.updateMatrixWorld(true);
 function visit(o){
  if(o.userData.dynamic||!o.visible)return;
  for(const child of o.children)visit(child);
  if(!o.isMesh||o.isInstancedMesh)return;
  const m=o.material,g=o.geometry;
  if(!g?.attributes.position||m.transparent||m.map||m.wireframe||!(m.isMeshBasicMaterial||m.isMeshLambertMaterial))return;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const center=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
  const lit=m.isMeshLambertMaterial;
  const key=[lit?1:0,Math.floor(center.x/cell),Math.floor(center.z/cell)].join('/');
  if(!buckets.has(key))buckets.set(key,{lit,parts:[],n:0,k:0});
  const b=buckets.get(key);
  b.parts.push(o);b.n+=g.attributes.position.count;b.k+=g.index?g.index.count:g.attributes.position.count;
  gone.push(o);geos.add(g);mats.add(m);
 }
 visit(group);
 const v=new V(),nm=new T.Matrix3();
 for(const b of buckets.values()){
  const a=new Float32Array(b.n*3),c=new Float32Array(b.n*3),n=b.lit?new Float32Array(b.n*3):null;
  const ids=b.n>65534?new Uint32Array(b.k):new Uint16Array(b.k);
  let p=0,k=0;
  for(const o of b.parts){
   const g=o.geometry,m=o.material;
   if(n&&!g.attributes.normal)g.computeVertexNormals();
   const attrs=g.attributes,color=m.vertexColors&&attrs.color;
   nm.getNormalMatrix(o.matrixWorld);
   const count=attrs.position.count, length=g.index?.count??count;
   for(let i=0;i<length;i++)ids[k++]=p+(g.index?g.index.getX(i):i);
   // What the paint is made of (see coats() in city-geometry.mjs) goes with it: the
   // coat of a plain material, or the one a corner already had under a tint. A material
   // with a coat of its own has to mark every corner, so it never takes the straight copy.
   const coat=b.lit&&m.userData.coat;
   if(!coat&&writePacked(o,attrs,color,nm,a,c,n,p*3)){
    p+=count;
    continue;
   }
   for(let i=0;i<count;i++,p++){
    v.fromBufferAttribute(attrs.position,i).applyMatrix4(o.matrixWorld).toArray(a,p*3);
    if(n)v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(nm).toArray(n,p*3);
    c[p*3]=m.color.r*(color?color.getX(i):1);
    c[p*3+1]=m.color.g*(color?color.getY(i):1);
    c[p*3+2]=m.color.b*(color?color.getZ(i):1);
    if(coat)c.set(coatRgb([c[p*3],c[p*3+1],c[p*3+2]],coat),p*3);
    else if(color){was[0]=color.getX(i);was[1]=color.getY(i);was[2]=color.getZ(i);keepCoat(c,p*3,was)}
   }
  }
  const geo=new T.BufferGeometry().setIndex(new T.BufferAttribute(ids,1));
  geo.setAttribute('position',new T.BufferAttribute(a,3));geo.setAttribute('color',new T.BufferAttribute(c,3));
  if(n)geo.setAttribute('normal',new T.BufferAttribute(n,3));
  const Mat=b.lit?T.MeshLambertMaterial:T.MeshBasicMaterial;
  group.add(new T.Mesh(geo,new Mat({vertexColors:true,side:T.DoubleSide})));
 }
 for(const o of gone)o.removeFromParent();
 geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
}

export function texture(width,height,draw){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const pen=canvas.getContext('2d');draw(pen,width,height);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

function asphalt(course){
 const r=rand(704), neon=course.accent;
 const map=texture(1024,1024,(p,w,h)=>{
  const base=p.createLinearGradient(0,0,w,0);
  const dark=course.night?'#0b122a':'#242841';
  base.addColorStop(0,neon+'bb');base.addColorStop(.045,dark);
  if(course.id!=='asgard')base.addColorStop(.45,course.night?'#25284a':'#424458');
  base.addColorStop(.955,dark);base.addColorStop(1,neon+'bb');
  if(course.id==='asgard'){
   // The seven long inlays follow the deck as it banks, including the
   // return under the tree. Etch thin bright channels into the glass.
   const spectrum=['#be2549','#b55022','#b88925','#10856a','#1473a6','#3f48b2','#893bb3'];
   for(const [i,ink] of spectrum.entries()){
    const start=.048+i*.904/7,end=start+.904/7;
    base.addColorStop(start,ink);base.addColorStop(start+.007,'#c1c9ed');
    base.addColorStop(start+.013,ink);base.addColorStop(end-.018,ink);
   }
  }
  if(course.id==='atlantis'){
   base.addColorStop(.115,'#19545c');base.addColorStop(.184,'#0a293d');
   base.addColorStop(.82,'#0a293d');base.addColorStop(.885,'#19545c');
  }
  p.fillStyle=base;p.fillRect(0,0,w,h);
  if(course.id==='wakanda'){
   // Copper borders folded around a double row of cut violet stones.
   for(const x of [0,w]){
    p.save();p.translate(x,0);if(x)p.scale(-1,1);
    p.fillStyle='#ffad5f';p.fillRect(88,0,6,h);
    p.fillStyle='#4b2a6b';p.fillRect(57,0,31,h);
    for(let j=0;j<16;j++){
     const y=j*64;
     p.fillStyle=j%2?'#b187ff':'#ffbc58';
     p.beginPath();p.moveTo(58,y+32);p.lineTo(72,y+4);p.lineTo(87,y+32);p.lineTo(72,y+60);p.fill();
    }
    p.restore();
   }
  }
  if(course.id==='asgard'){
   for(let i=1;i<7;i++){
    const x=w*(.048+i*.904/7);
    p.fillStyle='#f7eaff69';p.fillRect(x-3,0,3,h);
    p.fillStyle='#13072985';p.fillRect(x,0,6,h);
   }
  }
  if(course.id==='atlantis'){
   p.strokeStyle='#bcf4d545';p.lineWidth=5;
   for(const x of [75,949])for(let j=0;j<8;j++){
    const y=j*128;
    p.beginPath();p.moveTo(x,y);p.lineTo(x+25,y+64);p.lineTo(x,y+128);p.lineTo(x-25,y+64);p.closePath();p.stroke();
   }
  }
  course.deckDetail?.(p,w,h);
  // Carry grain across the texture repeat instead of cutting it at the seam.
  for(let i=0;i<3900;i++){
   const x=20+r()*984,y=r()*h,width=1+r()*2,length=r()*110;
   p.fillStyle=i%2?'#ffffff08':'#02072712';
   p.fillRect(x,y,width,length);
   if(y+length>h)p.fillRect(x,y-h,width,length);
  }
  for(const x of [50,336,686,973]){
   p.fillStyle='#050a2155';p.fillRect(x,0,5,h);
   p.fillStyle='#fafaff25';p.fillRect(x+5,0,2,h);
  }
  for(const x of [0,w]){
   p.save();p.translate(x,0);if(x)p.scale(-1,1);
   p.fillStyle=neon;p.fillRect(0,0,15,h);p.fillRect(46,0,2,h);
   p.fillStyle='#ffffff';p.fillRect(14,0,5,h);
   for(let i=-1;i<8;i++){
    let y=i*128;p.fillStyle='#f8f8fe9c';
    p.beginPath();p.moveTo(24,y);p.lineTo(40,y+14);p.lineTo(40,y+70);p.lineTo(24,y+56);p.fill();
   }
   p.fillStyle='#dce9ff9f';p.fillRect(341,94,5,145);p.fillRect(341,606,5,145);
   p.fillStyle='#dce9ff77';p.fillRect(80,25,48,4);p.fillRect(80,31,21,3);
   p.restore();
  }
 });
 map.wrapT=T.RepeatWrapping;return map;
}

// Where the banking changes, a piece of road is twisted. Its two flat triangles fold it
// by up to 16 centimetres, and every painted line bends with the fold. From the middle
// of the road and half of its width at both ends of the piece, light.mjs works out for a
// pixel where it looks at the road as it was meant. The way each edge runs, smoothed over
// two pieces, tells it how the road lies in the light. `points` holds a left and a right
// point for each of the count+1 cuts across the lap.
export function laneData(points,count){
 const laneMid=new Float32Array(points.length),laneHalf=new Float32Array(points.length),laneWay=new Float32Array(points.length);
 for(let i=0;i<=count;i++)for(let k=0;k<6;k++){
  const own=i*6+k,left=i*6+k%3,next=(i<count?i+1:1)*6+k,last=(i?i-1:count-1)*6+k;
  laneMid[own]=(points[left]+points[left+3])/2;
  laneHalf[own]=(points[left+3]-points[left])/2;
  laneWay[own]=(points[next]-points[last])/2;
 }
 return {laneMid,laneHalf,laneWay};
}

export function road(scene,c){
 const {length:L}=c, count=Math.ceil(L/3.1), repeat=Math.round(L/26);
 const frames=Array.from({length:count+1},(_,i)=>c.at(i*L/count));
 const group=new T.Group();scene.add(group);
 const accent=new C(c.accent),night=c.night;
 // In one piece, the rails of a whole lap would be part of every picture. In lengths like
 // these, only the ones ahead are.
 const lengths=Math.max(1,Math.round(L/400));
 function stripe(x1,y1,x2,y2,color,surface=false){
  const pieces=surface?1:lengths;let position;
  for(let piece=0;piece<pieces;piece++){
   const from=Math.round(piece*count/pieces),to=Math.round((piece+1)*count/pieces),pts=[],idx=[],uv=[],colors=[];
   for(let i=from;i<=to;i++){
    const f=frames[i];
    for(const [x,y] of [[x1,y1],[x2,y2]]){
     const w=f.width*.5;
     const pt=f.p.clone().addScaledVector(f.right,x*w/13).addScaledVector(f.up,y);
     pts.push(pt.x,pt.y,pt.z);
     const shade=typeof color==='function'?color(i,x):color;
     colors.push(shade.r,shade.g,shade.b);
     uv.push(x===x1?0:1,i/count*repeat);
    }
    if(i>from){const n=(i-from)*2;idx.push(n-2,n-1,n,n,n-1,n+1)}
   }
   const geo=new T.BufferGeometry().setIndex(idx);
   geo.setAttribute('position',position=new T.Float32BufferAttribute(pts,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   if(surface){
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const lanes=laneData(pts,count);
    for(const name in lanes)geo.setAttribute(name,new T.BufferAttribute(lanes[name],3));
   }
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:surface?asphalt(c):null}));
   // The shared shaders in light.mjs treat the deck as a road, not as a sign. A piece of
   // it covers this much of the picture, and so does a metre. One lap is this many pictures.
   if(surface){mesh.name='Race deck';mesh.material.defines={RACE_DECK:lookOf(c).deck.toFixed(2),LANE_PIECE:(repeat/count).toFixed(7),LANE_METRE:(repeat/L).toFixed(7),LANE_LAP:repeat.toFixed(1)}}
   group.add(mesh);
  }
  return position;
 }
 const spectral=(i,x)=>new C().setHSL((i/count*6+x*.018+1)%1,.86,.56);
 // Lift the seven colours on the long straight up to the gates. Use the
 // physical frame so the glow stays on that bridge in reverse and at night.
 const bifrost=i=>{
  const p=frames[i].p;
  const gain=Math.max(0,Math.min(1,(90-Math.abs(p.x))/65,(100-p.z)/100,(570+p.z)/105));
  // Much more than this and the glass bleaches under the lamps of the ships.
  return new C().setScalar(1+gain*.4);
 };
 const deck=stripe(-13,0,13,0,c.id==='prism'?spectral:c.id==='asgard'?bifrost:white,true);
 // White would burn like a lamp. The feet of the markers only catch some light.
 const beam=new C('#121a37'),edge=new C('#3b4768'),warn=new C('#ff8c45'),foot=new C('#6b7ba6');
 for(const dir of [1,-1]){
  const side=dir*13;
  stripe(side,-2.25,side,.77,i=>Math.floor(i/4)%2===0?edge:beam);
  stripe(side-dir*.045,.16,side-dir*.045,.29,accent);
  stripe(side,.77,side+dir*.53,1.12,edge);
  // Split the outside face at the neon band. An overlaid stripe
  // just 1 cm away used to flicker on long approaches.
  stripe(side+dir*.53,1.12,side+dir*.53,-1.14,beam);
  stripe(side+dir*.53,-1.54,side+dir*.53,-2.25,beam);
  stripe(side+dir*.53,1.12,side-dir*.04,1.12,c.id==='prism'?spectral:
   i=>Math.abs(frames[i].curve)>.0105&&frames[i].curve*dir<0?i%5<3?warn:white:accent);
  stripe(side+dir*.53,-1.54,side+dir*.53,-1.14,accent);
 }
 stripe(-13.52,-2.25,13.52,-2.25,beam);
 const geo=new T.BoxGeometry();
 function beamAt(f,x,y,z,w,h,d,color,a=0){
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({color}));
  o.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.up,y).addScaledVector(f.forward,z);
  o.quaternion.copy(f.q);o.rotateZ(a);o.scale.set(w,h,d);posts.add(o);
 }
 const posts=new T.Group();scene.add(posts);
 for(let i=0;i<count;i+=3){
  const f=frames[i];
  for(const side of [-1,1]){
   const x=side*(f.width/2+.28);
   if(i%12===0){
    beamAt(f,x,1.16,0,.72,.16,2.55,foot);
    beamAt(f,x,1.86,0,.24,1.45,.28,edge);
    beamAt(f,x,2.59,0,.29,.28,.32,accent);
   }
   if(Math.abs(f.curve)>.006&&side*f.curve<0){
    const shift=side*(f.width/2+1.45);
    beamAt(f,shift,2.9,0,3.3,3.4,.23,beam);
    for(const k of [-1,1])beamAt(f,shift,2.9+k*.63,-.20,1.93,.46,.17,warn,k*side*.82);
   }
  }
 }
 if(c.storyFinish){
  posts.name='Road markers';
  batch(posts,450);batch(group,400);
  return {deck,count,step:L/count};
 }
 gate(posts,c);
 batch(posts,450);
 batch(group,400);
 return {deck,count,step:L/count};
}

export function dispose(root){
 const seen=new Set();
 function release(v){if(v&&!seen.has(v)){v.dispose?.();seen.add(v)}}
 root.traverse(o=>{
  release(o.geometry);release(o.isInstancedMesh?o:null);release(o.skeleton);
  // A picture goes with the material that has it as a field of its own. One that is only
  // named in a list of uniforms may belong to somebody else and stays. What several
  // scenes share, such as the plain depth materials, has a dispose() that does nothing.
  for(const m of [o.material,o.customDepthMaterial].flat())if(m){
   for(const key of Object.keys(m))if(m[key]?.isTexture)release(m[key]);
   release(m);
  }
 });
}
