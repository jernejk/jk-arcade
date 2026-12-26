import * as T from './three.mjs';
import {Section,TAU,coats} from './city-geometry.mjs';

export const v=(x,y,z=0)=>new T.Vector3(x,y,z);
export const point=(f,x,h,z=0)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,h).addScaledVector(f.forward,-z);
export const silver=0xeeeaff,iris=0xa898de,slate=0x504678,ink=0x272045;
export const ice='#a9f1ff',lilac='#dfaaff',gold='#ffcf79',amber='#ff8951',rose='#ff759f';

// The shared world batch distinguishes plain diffuse stone from self-lit inlays.
export function forms({group,course}){
 const box=new T.BoxGeometry(),diamond=new T.OctahedronGeometry(1),orb=new T.IcosahedronGeometry(1,1);
 const rough=new T.OctahedronGeometry(1,1);
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const colors=new Map(),drums=new Map();
 function material(color){
  if(typeof color==='object')return color;
  if(!colors.has(color))colors.set(color,typeof color==='string'?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
  return colors.get(color);
 }
 // Say what the plain paints of this kit are made of: coat({bronze:[copper],…}) with the
 // names of coats() in city-geometry.mjs. Only a circuit whose shine knows coats shows it.
 function coat(spec){for(const [color,id] of coats(spec))if(typeof color!=='string')material(color).userData.coat=id}
 function mesh(g,shape,color,x=0,y=0,z=0,w=1,h=1,d=1){
  const m=new T.Mesh(shape,material(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 }
 function node(parent,x,y,z,name=''){
  const g=new T.Group();g.position.set(x,y,z);g.name=name;parent.add(g);return g;
 }
 function site(t,x=0,h=0,bank=false){
  const f=course.point(t,x,h),g=node(group,...f.p.toArray());
  if(bank)g.quaternion.copy(f.q);
  else g.rotation.y=Math.atan2(-f.forward.x,-f.forward.z);
  return g;
 }
 // Omit caps where both ends are buried in adjacent pieces.
 function drum(g,c,x,y,z,r,h,d=r,n=8,taper=1,open=false){
  const key=n+'/'+taper+'/'+open;
  if(!drums.has(key))drums.set(key,new T.CylinderGeometry(taper,1,1,n,1,open));
  return mesh(g,drums.get(key),c,x,y+h/2,z,r,h,d);
 }
 function block(g,c,...dims){return mesh(g,box,c,...dims)}
 function gem(g,c,x,y,z,w,h,d=w){return mesh(g,diamond,c,x,y,z,w,h,d)}
 function oval(g,c,x,y,z,w,h,d=w){return mesh(g,w>=3||w<.6?rough:orb,c,x,y,z,w,h,d)}
 function faces(g,s){s.lit.mesh(g,stone);s.lights.mesh(g,light)}
 // Pivot a complete local sculpture. Its two colour batches stay together
 // when the shared world pass combines the surrounding stationary stone.
 function actor(g,name,x,y,z,s){
  const hinge=node(g,x,y,z,name);
  hinge.userData.dynamic=true;
  faces(hinge,s);
  return hinge;
 }
 // Sweep the actual polygon, including its two end sections. No spline resampling
 // between sockets. Every ring shares a centre with the corresponding pane edge.
 function rail(g,c,points,r,normal=v(0,0,1),n=typeof c==='string'?3:5){
  const xyz=[],indices=[],end=points.length-1;
  const closed=points[0].distanceToSquared(points[end])<1e-12;
  for(let i=0;i<=end;i++){
   const prev=points[i?i-1:closed?end-1:0],next=points[i<end?i+1:closed?1:end];
   const tangent=next.clone().sub(prev).normalize();
   const a=tangent.clone().cross(normal).normalize(),b=tangent.clone().cross(a);
   for(let j=0;j<n;j++){
    const angle=j*TAU/n;
    xyz.push(...points[i].clone().addScaledVector(a,r*Math.cos(angle)).addScaledVector(b,r*Math.sin(angle)).toArray());
    const k=i*n+j,l=i*n+(j+1)%n;
    if(i)indices.push(k-n,l-n,k,k,l-n,l);
   }
  }
  if(!closed)for(let j=2;j<n;j++){
   indices.push(0,j,j-1,end*n,end*n+j-1,end*n+j);
  }
  const geo=new T.BufferGeometry().setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  return mesh(g,geo,c);
 }
 function rod(g,c,a,b,r){
  const axis=b.clone().sub(a),m=drum(g,c,0,0,0,r,axis.length(),r,r<.5?4:6,1,true);
  m.position.lerpVectors(a,b,.5);
  m.quaternion.setFromUnitVectors(v(0,1,0),axis.normalize());return m;
 }
 function hoop(g,c,x,y,z,r,wire,n=24){
  return rail(g,c,Array.from({length:n+1},(_,i)=>v(x+r*Math.cos(TAU*i/n),y+r*Math.sin(TAU*i/n),z)),wire);
 }
 // Stone terraces sit on flared shafts that disappear into the regolith.
 function terrace(t,x,y,w,d=w){
  const g=site(t,x,y),depth=g.position.y+16;
  g.name='Terrace';
  const n=w<9?8:14;
  drum(g,slate,0,-depth,0,w*.45,depth-4,d*.45,n,1,true);
  // Start inside the shaft and finish inside the coping.
  drum(g,iris,0,-5,0,w*.41,3.5,d*.41,n,2.3,true);
  drum(g,slate,0,-1.7,0,w,1.45,d,n);
  drum(g,silver,0,-.55,0,w+.18,.55,d+.18,n);
  return g;
 }
 // Carved sickles. The two bevels meet at a silver arris on each face.
 // Tips, edges, and inlay all use the same samples, even when mirrored.
 function crescent(g,x,y,z,r,side=1,trim=lilac,n=12){
  const s=new Section(),profiles=[];
  for(let i=0;i<=n;i++){
   const t=i/n,k=Math.sin(t*Math.PI),u=x+side*r*(.06*t+.68*k),h=y+r*(2*t-1);
   const p=(w,d)=>[u+side*w*r*k,h,z+d*r*k];
   const row=[p(-.32,0),p(-.17,.135),p(.09,0),p(-.17,-.135)];
   if(i){
    const prev=profiles[i-1];
    for(let j=0;j<4;j++){
     const b=(j+1)%4;
     s.face([silver,iris,iris,silver][j],prev[j],prev[b],row[b],row[j]);
    }
   }
   profiles.push(row);
  }
  faces(g,s);
  rail(g,trim,profiles.map(row=>v(...row[0])),r*.018);
 }
 // A pendant has a metal cap touching the cord and a tapered glass body.
 function lantern(g,x,y,z,drop,scale=1){
  const top=y-drop;
  rod(g,gold,v(x,y,z),v(x,top,z),.105*scale);
  drum(g,slate,x,top-.43*scale,z,.8*scale,.55*scale,.8*scale,6);
  gem(g,amber,x,top-1.55*scale,z,.92*scale,1.67*scale);
  drum(g,gold,x,top-2.07*scale,z,.92*scale,1.08*scale,.92*scale,6);
  gem(g,gold,x,top-3.15*scale,z,.26*scale,.59*scale);
 }
 return {site,node,mesh,block,drum,gem,oval,faces,actor,rail,rod,hoop,terrace,crescent,lantern,coat};
}
