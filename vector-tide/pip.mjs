import {Vector3,Raycaster} from './three.mjs';
import {sightings} from './hitchhiker.mjs';
import {tracks} from './tracks.mjs';

// One small stamp per world. A failed storage write keeps this session
// playable and concurrent visits to two routes never overwrite each other.
export function passport(load,save,{btn,icon}){
 const found=new Set(tracks.filter(c=>load('pip-'+c.id)===1).map(c=>c.id));
 let index=0,elapsed=0,reveal=0,persisted=true;
 function tally(){return found.size+' / '+tracks.length}
 function stamp(vis,tap){
  const {id}=vis.course;
  if(found.has(id)||!tracks.some(c=>c.id===id))return false;
  const target=project(vis);
  if(!target)return false;
  if(tap&&Math.hypot(tap.clientX-target.x,tap.clientY-target.y)>target.r)return false;
  if(obscured(vis))return false;
  found.add(id);
  if(!save('pip-'+id,1))persisted=false;
  return true;
 }
 function album(){
  return '<p>One robot, '+tracks.length+' disguises. Tap Pip on a city tour or search a scene below. '+(persisted?'Stamps stay on this device.':'Storage unavailable. New stamps last this session.')+'</p>'+
   (found.size===tracks.length?'<h3>All aboard! Pip made it around the world.</h3>':'')+
   tracks.map(({name,id},i)=>{
    const seen=found.has(id),s=sightings[id];
    return btn('find-'+i,'<strong>'+(seen?'★ ':'')+name+'</strong><small>'+(seen?s.name:s.clue)+'</small>','format'+(seen?' on':''));
   }).join('');
 }
 function caption(){
  const {id,name}=tracks[index],s=sightings[id],seen=found.has(id);
  const hint=seen?s.name:s.clue;
  return '<div class="top"><div class="row">'+icon('back','back','Back to stamps')+
   '<strong>'+name+'</strong></div><span class="badge">★ '+tally()+'</span></div>'+
   (seen?'':btn('stamp','','pip-target','Spot Pip'))+
   '<div class="spread"><div><div class="kicker">'+(seen?'★ Pip spotted':'Find Pip')+'</div><p>'+hint+'</p></div>'+
   (seen?btn('another',found.size===tracks.length?'Album':'Next','primary'):btn('skip','Skip'))+'</div>';
 }
 function start(i){
  index=i;elapsed=0;reveal=found.has(tracks[i].id)?1:0;
  return caption();
 }
 function next(){
  for(let n=1;n<=tracks.length;n++){
   const i=(index+n)%tracks.length;
   if(!found.has(tracks[i].id))return i;
  }
  return -1;
 }
 function shot(dt,motion){
  elapsed+=dt;
  const {id}=tracks[index],stop=sightings[id];
  if(found.has(id))reveal=motion?Math.min(1,reveal+dt*1.7):1;
  const k=reveal*reveal*(3-2*reveal);
  return {stop,t:motion?.5-.5*Math.cos(elapsed*.46):.5,
   zoom:k,offset:(index%2?1:-1)*(1-k)*(.13+index%3*.045)};
 }

 // The same screen-space bounds serve the camera hunt and ordinary tours.
 // Project in CSS pixels so retina screens, folds and camera cuts agree.
 const p=new Vector3();
 function project(vis){
  const {center,radius}=vis.pip;
  p.copy(center).applyMatrix4(vis.cam.matrixWorldInverse);
  const r=radius*vis.h*vis.cam.projectionMatrix.elements[5]/(-2*p.z);
  p.applyMatrix4(vis.cam.projectionMatrix);
  if(r<4||Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1)return null;
  return {x:(p.x+1)*vis.w*.5,y:(1-p.y)*vis.h*.5,r:Math.max(24,r)};
 }
 function focus(vis,button){
  if(!button)return;
  const target=project(vis);
  button.hidden=!target;
  if(!target)return;
  const {x,y,r}=target;
  button.style.cssText='left:'+x+'px;top:'+y+'px;width:'+2*r+'px;height:'+2*r+'px';
 }
 // A tap may be aimed through a skyline at a hidden robot. Only test
 // the sightline on a candidate tap, never in the animation loop.
 function obscured({cam,scene,pip}){
  const direction=p.subVectors(pip.center,cam.position);
  const far=direction.length()-pip.radius;
  if(far<=cam.near)return false;
  const ray=new Raycaster(cam.position,direction.normalize(),cam.near,far);
  const hits=[];
  scene.traverseVisible(object=>{
   if(hits.length||!object.isMesh||object.userData.water||object.material.transparent||!object.material.visible)return;
   ray.intersectObject(object,false,hits);
  });
  return hits.length>0;
 }
 function onTour(vis,e){
  if(stamp(vis,e))return '★ '+sightings[vis.course.id].name+' · '+tally();
 }
 return {album,caption,stamp,tally,start,next,shot,focus,onTour};
}
