import * as T from './three.mjs';
import { pilots, makeShip } from './ships.mjs';
import { vehicle, animate, dressing } from './vehicle.mjs';
import { wrap,rand } from './tracks.mjs';
import { backdrop, road, batch, dispose } from './world.mjs';
import { sunbeams } from './myth-sky.mjs';
import { clamp } from './race.mjs';
import { resolution,allowance,Extras } from './power.mjs';
import { water } from './water.mjs';
import { cities, isCity } from './cities.mjs';
import { clock } from './clock.mjs';
import { hitchhiker } from './hitchhiker.mjs';
import { future } from './future.mjs';
import { wild } from './wild.mjs';
import { createFX } from './fx.mjs';
import { arches } from './relay-arches.mjs';
import { buildFestival } from './festival-shows.mjs';
import { landmarkCamera, pilotCamera } from './tour-camera.mjs';
import { thin,burn } from './tune.mjs';
import { Picture } from './post.mjs';
import { light,LAMPS,SUN,SKY,shadeTint,deckSun,deckWet } from './light.mjs';
import { Shade,solid } from './shade.mjs';
import { lookOf,eveningOf,blend,chapter,plain,copy } from './looks.mjs';
import { shine } from './shine.mjs';
import { startLine } from './start-line.mjs';

// Three still recomposes invisible objects during its whole-scene update.
// Cull the transform walk at a story actor's hidden root, just as the
// renderer culls its draws. Showing the same actor again updates the whole
// branch, and explicit queries (getWorldPosition, etc.) are unaffected.
export function skipHiddenStoryTransforms(group){
 group.traverse(o=>{
  if(!o.userData.dynamic||!o.children.length)return;
  const update=o.updateMatrixWorld;
  o.updateMatrixWorld=function(force){
   if(this.visible)return update.call(this,force);
  };
 });
}

// A ready shader still waits for its first draw to build the pipeline and send
// the geometry. Behind the title card, draw every part of the story once into
// a corner that the card's own picture then covers, and put every flag back.
// Where the picture has a buffer of its own, a tiny one like it is that corner.
// The budget is in milliseconds a frame; with none left, draw a single part.
// Returns true while there is more to do.
function rehearsal(renderer,picture,scene,parts){
 let ready=false,next=0;
 function once(part,camera){
  const hidden=[],culled=[],unmeasured=[];
  part.traverse(o=>{
   if(!o.visible){o.visible=true;hidden.push(o)}
   if(o.frustumCulled){o.frustumCulled=false;culled.push(o)}
   for(const shape of [o,o.geometry])if(shape?.boundingSphere===null)unmeasured.push(shape);
  });
  if(picture.on)picture.rehearse(scene,camera);
  else{
   renderer.setScissor(0,0,2,2);renderer.setScissorTest(true);
   renderer.render(scene,camera);
   renderer.setScissorTest(false);
  }
  for(const o of hidden)o.visible=false;
  for(const o of culled)o.frustumCulled=true;
  for(const shape of unmeasured)shape.boundingSphere=null;
 }
 return (camera,budget)=>{
  if(next>=parts.length)return false;
  if(ready||=renderer.info.programs.every(program=>program.isReady())){
   const until=performance.now()+budget;
   do once(parts[next++],camera);while(next<parts.length&&performance.now()<until);
  }
  return true;
 };
}

const ahead=new T.Vector3();

// Who paints: a finger-sized device, or a processor without a graphics card.
function deviceOf(gpu){
 const gl=gpu.getContext(),card=gl.getExtension('WEBGL_debug_renderer_info');
 const name=String(gl.getParameter(card?card.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 return {touch:matchMedia('(pointer: coarse)').matches,software:/swiftshader|llvmpipe|software|basic render/i.test(name)};
}

export class Visuals {
 constructor(canvas){
  const gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:true,stencil:false});
  this.renderer=gpu;this.cam=new T.PerspectiveCamera(60,1,1,1100);
  // Photo mode and the river draw with a plain render call too. Whoever draws
  // this scene to the canvas gets the finished picture.
  const paint=gpu.render.bind(gpu);
  this.picture=new Picture(gpu,paint);this.shade=new Shade(gpu);
  this.develop=()=>this.picture.draw(this.scene,this.through,this.sky.uniforms.sun.value);
  gpu.render=(scene,camera)=>{
   if(this.picture.on&&scene===this.scene&&!gpu.getRenderTarget())this.finish(camera);
   else paint(scene,camera);
  };
  this.close={centre:new T.Vector3(),reach:40};this.wide={centre:new T.Vector3(),reach:200};
  // Metres to the subject of a portrait, and how soft the world behind it is.
  this.portrait={focus:0,soft:0};this.backdrop=0;
  this.canvas=canvas;this.pixel=1;this.quality='auto';this.slow=0;
  this.device=deviceOf(gpu);this.extras=new Extras(allowance('auto',this.device));
  // The look of this moment while the glow and the grade fade out.
  this.faded=copy(plain);
  // Whether the next picture shows the same moment as the last one.
  this.still=false;
  canvas.addEventListener('webglcontextlost',()=>this.picture.lose());
  canvas.addEventListener('webglcontextrestored',()=>this.picture.restore());
  this.clock=0;this.resize();this.equip();
 }
 equip(){
  const {depth,shade,glow}=this.extras;
  this.picture.equip(glow>0,depth>0);
  if(!glow||!shade)this.shade.free();
 }
 resize(quality=this.quality){
  const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight,c=this.cam;
  const seam=getComputedStyle(this.canvas).getPropertyValue('--seam').trim();
  const scale=resolution(w,h,devicePixelRatio,quality,this.pixel);
  const resize=w!==this.w||h!==this.h||this.scale!==scale;
  if(!resize&&this.seam===seam&&this.quality===quality)return false;
  if(this.quality!==quality){
   this.extras.set(allowance(quality,this.device));this.equip();
   this.surfaces?.brief(!this.extras.count);
  }
  this.seam=seam;this.quality=quality;this.scale=scale;thin(quality);
  this.w=w;this.h=h;c.aspect=w/h;
  // Window and visualViewport often report the same fold. Assigning the
  // canvas dimensions again clears the image, even if the size is unchanged.
  if(resize)this.renderer.setDrawingBufferSize(w,h,scale);
  c.clearViewOffset();c.updateProjectionMatrix();
  return true;
 }
 resetBudget(){
  this.slow=0;
  if(this.quality==='auto'){
   // The next circuit may be lighter. Try one effect more than the last one
   // could carry, not all of them again.
   this.extras.set(Math.min(allowance('auto',this.device),this.extras.count+1));this.equip();
   this.surfaces?.brief(!this.extras.count);
  }
  if(this.pixel!==1){this.pixel=1;this.resize()}
 }
 load(course){
  if(this.course===course)return;
  this.water?.dispose();this.surfaces?.dispose();this.surfaces=null;
  this.resetBudget();
  if(this.scene)dispose(this.scene);
  this.course=course;this.forget();
  this.look=lookOf(course);this.evening=eveningOf(course);this.night=lookOf(course);
  // Scenery bakes its colours while it is built. Bake plain paint: the last
  // circuit's glow would stay in this one's walls.
  burn(1);
  const scene=this.scene=new T.Scene(),group=new T.Group();
  this.sky=backdrop(scene,course);
  this.crew=new T.Group();scene.add(this.crew);
  this.roadSurface=road(scene,course);
  const context={course:course.base||course,group,scene,camera:this.cam,sky:this.sky.uniforms,random:rand(course.seed)};
  const build=course.scenery??(course.id==='clock'?clock:isCity(course.id)?cities:['frost','forge','canyon','lagoon'].includes(course.id)?wild:future);
  this.scenery=build(context);
  this.line=course.storyFinish?null:startLine(scene,group,course);
  batch(group);scene.add(group);
  if(course.storyFinish)skipHiddenStoryTransforms(group);
  if(course.id==='atlantis')sunbeams(scene,this.sky);
  this.water=water(scene,group,context.course,this.sky,this.renderer);
  this.festival=course.festival?buildFestival(scene,context.course):null;
  this.pip=course.noPassport?null:hitchhiker(scene,context.course);
  this.lightBridge=group.userData.lightBridge;
  this.sun=scene.children.find(o=>o.isDirectionalLight);
  this.sunPlain=this.sun.position.clone();
  // Everything is in place: turn plain faces into neon, glass and metal. A device
  // that has nothing to spare for light gets the brief version of all three.
  this.surfaces=shine(scene,course,this.sky.uniforms,!this.extras.count);
  solid(scene);this.shade.renew();
  // A story meets most of its materials mid-ride, and a first draw waits for
  // its shader. Prepare them all now, while the title card is up.
  this.storyRehearsal=null;
  if(course.storyFinish){
   this.renderer.compile(scene,this.cam);
   this.storyRehearsal=rehearsal(this.renderer,this.picture,scene,[...scene.children,...group.children].filter(o=>o!==group&&!o.isLight));
  }
 }
 clear(){dispose(this.crew);this.crew.clear();this.forget()}
 // Let go of everybody in the crew. One ship that is still held here would keep
 // its parents in memory as well, and those are the whole scene.
 forget(){
  this.showID=-1;this.objects=[];
  this.race=this.fx=this.hero=this.ghost=this.pickups=this.shipRehearsal=null;
 }
 showroom(id){
  if(this.showID===id)return;
  this.clear();this.showID=id;
  this.hero=vehicle(pilots[id].color,id,this.roadSurface);this.crew.add(this.hero.group);
  this.surfaces.dress(this.crew);solid(this.crew,true);
 }
 grid(race,ghost,ghostPilot=race.me.id){
  this.clear();this.race=race;this.cameraX=race.me.x;
  this.objects=race.racers.map(a=>{
   const o=vehicle(pilots[a.id].color,a.id,this.roadSurface);
   this.crew.add(o.group);return o;
  });
  this.ghost=null;
  if(ghost?.length>1){
   const mesh=makeShip(ghostPilot);
   mesh.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.28;o.material.depthWrite=false}});
   this.ghost={mesh,ghost};this.crew.add(mesh);
  }
  this.pickups=race.relay?arches(this.crew,race):dressing(this.crew,race);
  this.fx=createFX(this.crew,race);
  this.surfaces.dress(this.crew);solid(this.crew,true);
  if(this.course.storyFinish){
   // The ship first appears a few seconds in.
   this.renderer.compile(this.crew,this.cam,this.scene);
   this.shipRehearsal=rehearsal(this.renderer,this.picture,this.scene,this.crew.children.flatMap(o=>o.children.length?[...o.children]:o));
  }
 }
 adapt(dt){
  if(this.quality!=='auto'||dt>.18||dt<.001||this.rehearsing)return;
  // An effect that fades out costs as much as before. Judge again once it is gone.
  if(this.extras.fading){this.slow=0;return}
  // A steady 45–48 fps still has headroom to gain from a smaller buffer.
  this.slow=clamp(this.slow+(dt>.0205?1:-.55),0,31);
  if(this.slow<=28)return;
  // First give up effects, one at a time. Only then make the picture smaller.
  if(this.extras.shed()){this.slow=0;return}
  if(this.pixel>.6){this.pixel=Math.max(.58,this.pixel*.84);this.resize();this.slow=0}
 }
 // Without any of the effects the brief materials do as well, for far less. From the
 // first effect that Auto gives up they are prepared, a few a frame, and with the last
 // one gone they take over. Nobody has to wait for a program in the middle of a race.
 simplify(){
  const {extras,surfaces,renderer}=this;
  if(this.quality!=='auto'||this.picture.lost||extras.count===allowance('auto',this.device))return;
  if(surfaces.prepare(o=>renderer.compile(o,this.cam,this.scene)))return;
  if(!extras.count&&!extras.fading&&renderer.info.programs.every(program=>program.isReady()))surfaces.brief(true,false);
 }
 // Hand the look of this moment to everything that shades with it. The story
 // changes its light along the road, and so does a circuit that drives into the
 // night.
 shine(along){
  const {look,evening,course,extras:{depth,shade,glow,full}}=this;
  this.along=along;
  if(course.storyFinish)chapter(look,along/course.length);
  else if(evening)blend(look,evening,this.night,this.sky.uniforms.dark.value);
  const seen=this.seen=glow<1?blend(this.faded,plain,look,glow):look;
  const heat=this.picture.deep?seen.heat:1;
  light[LAMPS]=heat;burn(heat,seen.exposure);
  this.sky.uniforms.heat.value=this.picture.deep?seen.disc:1;this.sky.uniforms.below.value=glow;
  light[SUN]=seen.sun;light[SKY]=seen.sky;
  // Paint that nothing shades keeps its colour.
  for(let i=0;i<3;i++){shadeTint[i]=1+(seen.tint[i]-1)*shade;deckSun[i]=1+(seen.road[i]-1)*shade}
  // A road that never had a mirror gets a sheen of sky from shine.mjs, which looks
  // for a plain 0 here. One whose mirror Auto has faded out stays dry instead, or
  // that sheen would come on from one frame to the next.
  deckWet[0]=full&&this.picture.deep?Math.max(1e-6,seen.wet*depth):0;deckWet[1]=seen.pools;
  this.picture.spill=seen.spill;
 }
 // Shadows fall away from the sun one sees, though that sun stands lower: it
 // would leave whole streets dark. The story moves its own.
 raise(){
  const {sun,look,extras:{glow}}=this;
  if(this.course.storyFinish)return;
  sun.position.copy(this.sunPlain);
  if(!glow)return;
  const {x,z}=this.sky.uniforms.sun.value,turn=look.turn*Math.PI/180,c=Math.cos(turn),s=Math.sin(turn);
  ahead.set(x*c-z*s,Math.hypot(x,z)*Math.tan(look.high*Math.PI/180),x*s+z*c);
  if(glow<1)sun.position.normalize().lerp(ahead.normalize(),glow);else sun.position.copy(ahead);
 }
 // What the two shadow maps cover: the road ahead of the camera, or the subject
 // of a composed shot, which stands still while the camera moves around it.
 cover(view,shot){
  const {close,wide,cam}=this,stop=shot?.stop;
  if(stop?.look&&(view==='festival'||view==='lookout'||view==='atlas'||shot.kind==='landmark')){
   close.centre.fromArray(stop.look);wide.centre.copy(close.centre);
   const away=close.centre.distanceTo(ahead.fromArray(stop.eye));
   close.reach=clamp(Math.round(away*.45),30,150);wide.reach=clamp(Math.round(away*1.6),160,420);
   return;
  }
  const posing=view==='home'||view==='pilot';
  cam.getWorldDirection(ahead).setY(0).normalize();
  close.reach=posing?12:40;close.centre.copy(cam.position).addScaledVector(ahead,posing?8:28);
  wide.reach=200;wide.centre.copy(cam.position).addScaledVector(ahead,150);
 }
 // What the racer effects ask of the lens: a smear of speed, a shock wave. It is
 // meant for the camera of the race, not for a photo of the same moment. A
 // portrait has a subject and something softer behind it.
 glass(camera){
  const {lens}=this.picture,{portrait}=this,ask=camera===this.cam?this.screen:null;
  lens.focus=portrait.soft>0?portrait.focus:0;lens.soft=portrait.soft;
  lens.rush=clamp(ask?.rush||0);lens.shock=clamp(ask?.shock||0);lens.x=ask?.x||0;lens.y=ask?.y||0;
  if(!lens.rush)return;
  lens.forget();
  const p=camera.projectionMatrix.elements;
  for(const {group} of this.objects){
   if(!group.visible)continue;
   ahead.copy(group.up).applyQuaternion(group.quaternion).multiplyScalar(1.3).add(group.position).applyMatrix4(camera.matrixWorldInverse);
   const z=-ahead.z;
   // One further away is small and stands where the picture is clear anyway.
   if(z>1&&z<45)lens.keep(.5+.5*(ahead.x*p[0]/z-p[8]),.5+.5*(ahead.y*p[5]/z-p[9]),1.6*p[5]/z);
  }
 }
 finish(camera){
  if(this.picture.lost)return;
  if(!this.picture.fit()){
   // This card has no such buffer to draw into. Better a plain picture than a black
   // one: go on without any of the effects, as on Low.
   this.device.flat=true;this.extras.set(0);this.equip();this.surfaces.brief(true,false);
   this.shine(this.along);this.raise();this.surfaces.update(this.idle,0,camera);
   this.renderer.render(this.scene,camera);
   return;
  }
  const {seen,scene,picture,extras:{depth,shade}}=this;
  picture.contact=seen.contact*depth;picture.shafts=seen.shafts*depth;picture.gloss=seen.wet>0?depth:0;
  picture.breathe(scene.fog.color,seen.haze/1000,this.sky.uniforms.sunColor.value,seen.glare);
  picture.grade(seen);
  this.through=camera;
  camera.updateMatrixWorld();
  this.glass(camera);
  if(!shade){this.develop();return}
  // The wide shadows are a few frames old while the race runs. Another picture of
  // the same moment, a photo or a pause, stays on screen: give it fresh ones.
  if(this.still)this.shade.renew();
  this.still=true;
  this.shade.aim(camera,this.sun.position,this.close,this.wide,this.device.touch?1024:2048);
  this.shade.with(scene,seen.shade*shade,this.develop);
 }
 draw(dt,view='home',motion=true,shot=null){
  this.clock+=dt;this.still=!dt;
  if(this.extras.fade(dt))this.equip();
  this.simplify();
  const t=this.clock,cam=this.cam,c=this.course;
  const wide=this.w/this.h>1.18;
  const idle=this.idle=motion?t:0;
  // A handspan near plane consumed almost all available precision in
  // the first few metres. Keep the depth range tight on long city shots.
  cam.near=view==='atlas'||view==='lookout'||shot?.kind==='landmark'?1.5:1;
  cam.clearViewOffset();
  this.portrait.soft=0;
  let trigger=cam,along=0;
  if(view==='festival'){
   landmarkCamera(cam,shot.stop,shot.t);
   const x=this.seam==='vertical'?.25:shot.preview&&wide?-.19:0;
   const y=this.seam==='horizontal'?.25:shot.preview&&!wide?.17:0;
   if(x||y)cam.setViewOffset(this.w,this.h,this.w*x,this.h*y,this.w,this.h);
   trigger=undefined;
  }else if(view==='lookout'){
   landmarkCamera(cam,shot.stop,shot.t);
   cam.fov+=(1-shot.zoom)*19-(wide?12:0)*shot.zoom;
   const x=this.seam==='vertical'?.25:shot.offset;
   cam.setViewOffset(this.w,this.h,this.w*x,this.h*(this.seam==='horizontal'?.21:.015),this.w,this.h);
   trigger=undefined;
  }else if(view==='atlas'){
   landmarkCamera(cam,shot.stop,shot.t);
   cam.setViewOffset(this.w,this.h,this.seam==='vertical'?this.w*.25:0,this.h*(this.seam==='horizontal'?.24:.10),this.w,this.h);
   along=(shot.stop.preview??shot.stop.at)*c.length;
   trigger=c.storyFinish?{s:along}:undefined;
  }else if(view==='home'||view==='pilot'){
   const f=c.at(13),hero=this.hero;
   hero.group.position.copy(f.p);
   hero.group.quaternion.copy(f.q);hero.ground(13);
   hero.body.rotation.y=2.27+.17*Math.cos(idle*.41);
   hero.body.rotation.z=Math.sin(idle*1.2)*.043;
   animate(hero,idle,0,0,0,1.55+.16*Math.sin(idle*1.85));
   const focus=f.p.clone().addScaledVector(f.up,1.43);
   const dist=wide?Math.max(6.9,10.6/cam.aspect):Math.max(7.9,5.6/cam.aspect);
   // On the first screen the circuit is a star as well. Where one picks a pilot it
   // steps back.
   const soft=view==='pilot'?.6:0;
   this.backdrop=motion?this.backdrop+(soft-this.backdrop)*(1-Math.exp(-dt*7)):soft;
   this.portrait.focus=dist;this.portrait.soft=this.backdrop<.02?0:this.backdrop;
   cam.position.copy(focus).addScaledVector(f.forward,-dist).addScaledVector(f.up,wide?1.73:1.94);
   cam.up.set(0,1,0);cam.lookAt(focus);
   cam.fov=wide?42:51;
   cam.setViewOffset(this.w,this.h,wide?-this.w*.218:this.seam==='vertical'?-this.w*.24:0,this.h*(wide?-.062:view==='home'?.093:.152),this.w,this.h);
  }else if(view==='track'){
   const f=c.at(10),target=c.at(140);
   cam.position.copy(f.p).addScaledVector(f.up,8.7).addScaledVector(f.right,3.7*Math.sin(idle*.19));
   cam.up.set(0,1,0);cam.lookAt(target.p);cam.fov=59;
   // Leave the vanishing point in the open part of the circuit picker.
   const split=this.w>=760||this.w>=540&&this.w>this.h;
   const offset=this.h<=500&&this.w>=540?.26:.23;
   cam.setViewOffset(this.w,this.h,split?-this.w*offset:0,this.h*(split?.109:.32),this.w,this.h);
  }else{
   const r=this.race,review=view==='review'?shot:null,a=review?review.pilot:r.me;
   const angle=shot?shot.kind:this.angle;
   along=a.s;
   this.pickups(idle,a.s,motion,review);
   for(let i=0;i<r.racers.length;i++){
    const b=review?a:r.racers[i],o=this.objects[i],isMe=b===a;
    const d=wrap(b.s-a.s+18,c.length)-18;
    const portraitLap=r.done&&(view==='finish'||view==='results');
    o.group.visible=isMe?(portraitLap||angle!=='nose'):(!shot&&!portraitLap&&d<330&&(d>-3||Math.abs(a.x-b.x)>4));
    if(!o.group.visible)continue;
    const f=c.at(b.s,b.x);
    o.group.position.copy(f.p);o.group.quaternion.copy(f.q);o.ground(b.s);
    o.body.rotation.y=-b.vx*.011-b.steer*(b.drifting?.28:.055);
    o.body.rotation.z=-b.steer*(b.drifting?.43:.29)*clamp(b.speed/38)+(motion?Math.sin(t*3+i)*.018:0);
    o.body.rotation.x=(b.boost>0?.042:.012)*clamp(b.speed/32);
    animate(o,t,clamp(b.speed/101),clamp(b.boost*4),b.steer,1.29+(motion?.077*Math.sin(t*3.4+i):0));
    o.ring.visible=b.pulse>0;o.ring.scale.setScalar(2+(.56-b.pulse)*75);o.ring.material.opacity=b.pulse*1.6;
    o.veil.visible=b.guard>0;o.veil.rotation.y=t*.57;
   }
   if(this.ghost){
    const {ghost,mesh}=this.ghost;
    const ix=Math.floor(r.time*10),u=ghost[ix],v=ghost[ix+1];
    mesh.visible=!r.done&&!!v&&Math.abs(a.s-u[0])<300&&Math.abs(a.s-u[0])+Math.abs(a.x-u[1])>2;
    if(mesh.visible){
     const z=r.time*10-ix,f=c.at(u[0]+(v[0]-u[0])*z,u[1]+(v[1]-u[1])*z,1.32);
     mesh.position.copy(f.p);mesh.quaternion.copy(f.q);
    }
   }
   const intensity=motion?clamp(a.speed/104):.4;
   const f=c.at(a.s),tracking=c.at(a.s+3.4);
   if(!review)this.cameraX+=(a.x-this.cameraX)*(1-Math.exp(-11*dt));
   const portrait=cam.aspect<.9;
   const high=angle==='high',nose=angle==='nose';
   const pull=nose?-1.9:(portrait?11.7:9.1)+.66*intensity+(high?4:0);
   // Keep high chase steady below the 8.5 m timing gantry in both orientations.
   const chaseHeight=high?7.2:portrait?5.06:4.24;
   cam.position.copy(f.p).addScaledVector(f.right,this.cameraX*.86).addScaledVector(f.forward,-pull).addScaledVector(f.up,chaseHeight);
   const target=tracking.p.clone().addScaledVector(tracking.forward,11.4).addScaledVector(tracking.right,a.x*.81).addScaledVector(tracking.up,1.63);
   if(nose){
    cam.position.copy(f.p).addScaledVector(f.right,a.x).addScaledVector(f.forward,1.95).addScaledVector(f.up,1.89);
    target.copy(tracking.p).addScaledVector(tracking.forward,24).addScaledVector(tracking.right,a.x+a.vx*.25).addScaledVector(tracking.up,1.59);
   }
   cam.up.set(0,1,0).lerp(f.up,motion?.64:.33).normalize();
   if(motion&&a.wall>.24)cam.position.y+=Math.sin(t*175)*.076;
   cam.lookAt(target);
   const demand=(nose?78:portrait?70+clamp((.78-cam.aspect)*30,0,5):60)+intensity*7+(motion?clamp(a.boost*5)*8:0);
   cam.fov=view==='grid'?demand:cam.fov+(demand-cam.fov)*(1-Math.exp(-dt*6));
   if(review){
    // Hover above the lane, then widen to show the gate and the cockpit
    // together. Ignore the normal chase filter while looking at past poses.
    const d=Math.abs(a.s-review.gate.s);
    const blend=clamp(1-d/38);
    const x=a.x+(review.gate.x-a.x)*.5*blend;
    const h=6.3+3*blend;
    const extent=(review.gate.radius+Math.abs(a.x-x)+1.4);
    const pull=clamp(extent/Math.min(1,cam.aspect)*1.37,11.5,30);
    cam.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.forward,-pull).addScaledVector(f.up,h);
    target.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.up,2.1).addScaledVector(f.forward,(1-blend)*8);
    cam.up.copy(f.up);cam.lookAt(target);cam.fov=portrait?74:57;
   }else if(shot){
    // Keep the airport approach tied to the pilot, even on a skyline cut.
    trigger={touring:true,s:a.s,ride:a.ride,position:f.p.clone().addScaledVector(f.forward,-9.65).addScaledVector(f.up,4.24)};
    if(angle==='landmark')landmarkCamera(cam,shot.stop,shot.t);
    else if(shot.t!=null)pilotCamera(cam,c,a,shot);
    else cam.fov=demand;
   }else if(r.done&&(view==='finish'||view==='results')){
    // Swing from the chase position to a low three-quarter tracking shot.
    // The camera circles in the road's moving frame, even on steep banks.
    const k=motion?clamp((r.victoryTime-.38)/2.1):0;
    const arc=2.53*k*k*(3-2*k);
    const radius=(portrait?10.6:8.6)-1.6*k;
    const x=clamp(a.x+Math.sin(arc)*radius,-11,11);
    cam.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.forward,-Math.cos(arc)*radius).addScaledVector(f.up,4.25-k*1.2);
    cam.lookAt(f.p.clone().addScaledVector(f.right,a.x).addScaledVector(f.up,1.62).addScaledVector(f.forward,3.4*(1-k)));
    cam.fov=(portrait?70:61)-k*14;
    if(view==='results'&&wide)cam.setViewOffset(this.w,this.h,-this.w*.22,0,this.w,this.h);
    else if(view==='results')cam.setViewOffset(this.w,this.h,0,this.h*.27,this.w,this.h);
   }
   if(this.seam==='vertical')cam.setViewOffset(this.w,this.h,this.w*.168,0,this.w,this.h);
   else if(this.seam==='horizontal')cam.setViewOffset(this.w,this.h,0,this.h*.234,this.w,this.h);
   else if(portrait&&view!=='results'&&!shot)cam.setViewOffset(this.w,this.h,0,this.h*.05,this.w,this.h);
  }
  cam.updateProjectionMatrix();
  const effects=this.fx&&view!=='track'&&view!=='atlas';
  if(effects)this.fx(t,dt,cam,this.objects,motion);
  this.screen=effects&&motion?this.fx.screen:null;
  this.sky(cam,idle,this.quality);
  this.scenery?.(idle,motion?dt:0,trigger);
  if(this.festival){
   const show=view==='festival';
   this.festival(show?shot.time:idle,{
    motion,saver:this.quality==='low'||this.quality==='saver',show,
    charge:show?1:(this.race?.relay?.hits??0)/15
   });
  }
  this.pip?.animate(idle,cam);
  this.line?.update(t,motion,view,this.race);
  this.shine(along);this.raise();this.cover(view,shot);
  this.surfaces.update(idle,this.extras.glow,cam);
  this.water?.update(cam,this.quality,this.pixel,view,shot);
  // Whoever starts early finishes the rehearsal in the opening shot, one part
  // a frame. Those frames say nothing about the device, so adapt() skips them.
  const budget=view==='atlas'?10:0;
  this.rehearsing=!!(this.shipRehearsal?.(cam,budget)||this.storyRehearsal?.(cam,budget));
  this.renderer.render(this.scene,cam);
 }
}
