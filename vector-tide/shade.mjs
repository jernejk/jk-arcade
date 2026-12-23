// The shadows of the sun, or of the moon. A fine map surrounds the ships and a
// wide one covers the city ahead. Both move in whole texels and never turn with
// the camera, so that an edge on the road stays where it is while the race goes by.
import * as T from './three.mjs';
import {light,SHADE,sunWay,toShade,shadeMaps,texels} from './light.mjs';

// Metres along the light that can throw a shadow into a map.
const range=900;

// Three fills a map while it draws the scene: it knows the transforms, the
// crowds and their moving limbs. It would only do so for lights of the scene,
// and a light with shadows is another shader for every material. These lights
// are not in the scene, so nothing is compiled again when shadows come or go.
// Every scene uses the same five materials. One that is cleared away leaves them.
// Things that need another program do not share one: Three would look for the right
// program again at each change from one to the other, in every frame.
const depth=()=>Object.assign(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,colorWrite:false}),{dispose(){}});
const plain=depth(),pictured=depth(),cut=depth(),many=depth(),dyed=depth();

// Things that race past stay out of the wide map, which is not drawn anew for
// each frame. The eye of that map only sees this layer.
const settled=1,wideEye=new T.Camera();
wideEye.layers.set(settled);

function throws(o){
 const m=o.material;
 return o.isMesh&&!Array.isArray(m)&&!m.transparent&&m.depthWrite&&!m.wireframe&&
  (m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial);
}
// Every solid thing throws a shadow. Whoever brings a depth material of its own
// has decided for itself.
export function solid(root,racing=false){
 root.traverse(o=>{
  if(!racing)o.layers.enable(settled);
  if(o.customDepthMaterial||!throws(o))return;
  o.castShadow=true;
  const {map,alphaTest,alphaToCoverage}=o.material;
  o.customDepthMaterial=o.isInstancedMesh?o.instanceColor?dyed:many:alphaTest||alphaToCoverage?cut:map?pictured:plain;
 });
}

const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),up=new T.Vector3(0,1,0);
const matrix=new T.Matrix4();

class Sheet{
 constructor(index){
  this.map=shadeMaps[index];this.to=toShade[index];this.index=index;
  const sun=this.sun=new T.DirectionalLight();
  sun.shadow.camera.near=1;sun.shadow.camera.far=range;
  this.lights=[sun];this.way=new T.Vector3();this.centre=new T.Vector3();this.age=Infinity;
 }
 fit(size){
  if(this.target?.width===size)return;
  this.free();
  this.map.dispose();
  this.target=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:this.map});
  this.sun.shadow.map=this.target;this.sun.shadow.mapSize.set(size,size);
 }
 // `way` leads to the sun, `centre` is the middle of the ground that matters
 // and `reach` the metres around it.
 aim(way,centre,reach){
  const {sun}=this,{shadow}=sun,box=shadow.camera,texel=reach*2/this.target.width;
  if(box.right!==reach){
   box.left=box.bottom=-reach;box.right=box.top=reach;
   box.updateProjectionMatrix();
  }
  // The axes of the light's own picture, as its camera will find them.
  z.copy(way);x.crossVectors(up,z).normalize();y.crossVectors(z,x);
  const e=sun.target.matrixWorld.elements,l=sun.matrixWorld.elements;
  const u=Math.round(centre.dot(x)/texel)*texel,v=Math.round(centre.dot(y)/texel)*texel,w=centre.dot(z);
  for(let i=0;i<3;i++){
   const at=x.getComponent(i)*u+y.getComponent(i)*v+z.getComponent(i)*w;
   e[12+i]=at;l[12+i]=at+z.getComponent(i)*range/2;
  }
  shadow.updateMatrices(sun);
  this.way.copy(way);this.centre.copy(centre);this.reach=reach;this.age=0;
  texels[this.index]=texel;
 }
 see(camera){matrix.multiplyMatrices(this.sun.shadow.matrix,camera.matrixWorld).toArray(this.to)}
 free(){
  this.age=Infinity;
  if(!this.target)return;
  this.target.dispose();this.target=this.sun.shadow.map=null;
  this.map.image.width=this.map.image.height=1;this.map.needsUpdate=true;
 }
}

export class Shade{
 constructor(gpu){
  this.gpu=gpu;this.near=new Sheet(0);this.far=new Sheet(1);
  // The scene to draw shadows for. The passes that finish the picture also go
  // through Three's render call, and must leave the maps alone.
  this.scene=null;this.way=new T.Vector3();
 }
 // A restored graphics context brings a new shadow renderer. Both maps are empty
 // then, and the wide one must not wait for its turn.
 hook(){
  const map=this.gpu.shadowMap;
  if(map===this.map)return;
  const draw=map.render.bind(map);
  this.map=map;map.enabled=true;this.renew();
  map.render=(lights,scene,camera)=>{
   if(scene!==this.scene)return;
   draw(this.near.lights,scene,camera);
   if(!this.far.age)draw(this.far.lights,scene,wideEye);
  };
 }
 // Point the maps at what this camera sees. Its matrices are up to date.
 aim(camera,sun,close,wide,size){
  const {near,far,way}=this;
  this.hook();near.fit(size);far.fit(size);
  way.copy(sun).normalize();
  near.aim(way,close.centre,close.reach);
  // The wide map holds until the view has left its middle, the sun has turned
  // or a few frames have passed. A cut to another place counts as moving on.
  if(++far.age>7||far.reach!==wide.reach||far.way.dot(way)<.99985||far.centre.distanceToSquared(wide.centre)>400)
   far.aim(way,wide.centre,wide.reach);
  near.see(camera);far.see(camera);
  z.copy(way).transformDirection(camera.matrixWorldInverse).toArray(sunWay);
 }
 // Draw with shadows of this depth, and leave none behind for other pictures.
 with(scene,strength,draw){
  this.scene=scene;light[SHADE]=strength;
  try{draw()}finally{this.scene=null;light[SHADE]=0}
 }
 // The same for a picture that nobody sees. It may use the near map, which is drawn anew for
 // every picture. The wide one lasts for several, so it stays as it is.
 aside(scene,draw){
  this.hook();
  const {far}=this,{age}=far;
  far.age=age||1;
  try{this.with(scene,1,draw)}finally{far.age=age}
 }
 // Whether there are maps at the moment.
 get on(){return !!this.near.target}
 // Another scene, or a picture that stays: whatever the wide map holds is out of
 // date.
 renew(){this.far.age=Infinity}
 free(){this.near.free();this.far.free()}
}
