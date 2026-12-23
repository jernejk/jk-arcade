// The Silt Union and the undertow machines on the second lap.
// Hand it a distance and it draws that second of the battle.
import {PerspectiveCamera,Vector3} from './three.mjs';
import {Stage,act,draw,look,measure,pose,troupe} from './war-field.mjs';
import {fieldCrew} from './field-crew.mjs';
import {scenes,stills} from './war-scenes.mjs';
import {effects,enlight} from './war-effects.mjs';
import {horizon} from './war-horizon.mjs';
import {escarpment} from './war-ground.mjs';
import {litter} from './war-litter.mjs';
import {trample} from './finale-ground.mjs';
import {plant} from './finale-wind.mjs';
import {noticed,passes} from './finale-flight.mjs';
import {spoil} from './finale-way.mjs';
import {ramp} from './route-doom.mjs';
import {punch} from './field-diver.mjs';
import {rescue} from './field-flyer.mjs';
import {shelter} from './field-roof.mjs';
import {haul} from './field-catch.mjs';

// Without options this is the war of lap two. A fight on another stretch brings its
// own list of scenes, its own clock and its own stills (see war-field.mjs), and says
// in `war` whether night falls on it and what stands on its horizon. Nobody flies over it,
// unless it says so with `passing`.
export function raise(ground,length,{list=scenes,clock,stills:rest=stills,passing=list===scenes?{over:passes,noticed}:null}={}){
 const stage=new Stage(ground,length,{clock,stills:rest,passing,costumes:list===scenes?fieldCrew:null});
 for(const [name,when,build] of list)stage.play(name,when,build);
 for(const scene of stage.scenes)for(const part of scene.parts)measure(part);
 return stage;
}
// The second that the field stands at when the rider is at `p`.
export function secondAt(stage,t,p){
 if(t)return stage.clock.at(p);
 const rest=stage.stills??stills;
 let i=rest.length-1;while(i>0&&p<rest[i][0])i--;
 return rest[i][1];
}
// How dark it is for the lamps and the fires.
const dusk=p=>ramp(p,1.545,1.56)*(1-ramp(p,1.64,1.68));
// The field, what lies on it, and everybody who fights there.
export function battlefield(k,course,group,context={}){
 let stage;
 const {bank,ground,light}=escarpment(k,course,group,(store,ground)=>{stage=raise(ground,course.length);litter(store,stage);trample(store,stage,course);plant(store,stage,course);spoil(store,stage)});
 const armies=war({parent:bank,ground,light,course,stage,...context}),moments=[rescue(bank,stage),punch(bank,stage),shelter(bank,stage),haul(bank,stage)];
 return {bank,ground,light,stage,armies(t,p){
  armies(t,p);
  const S=secondAt(stage,t,p);
  for(let i=0;i<moments.length;i++)moments[i](S,t,p);
 }};
}
export function war({parent,ground,light,course,scene,camera,sky,stage=raise(ground,course.length),night=dusk,far=horizon}){
 const practical=scene?.children.find(o=>o.isPointLight),sun=scene?.children.find(o=>o.isDirectionalLight);
 const pools=troupe(parent,stage),crowds=Object.values(pools),fx=effects(parent,stage,light,practical),great=far?.(parent,stage,fx.air);
 for(const {mesh} of crowds)enlight(mesh.material,light);
 const flyers=stage.scenes.flatMap(one=>one.parts.filter(part=>part.shadow).map(part=>[one,part])),under=new Vector3(),level=new Vector3(0,1,0);
 // Without a lens (tests, previews) look from where the rider would.
 const spare=new PerspectiveCamera(74,16/9,1,1100),from=new Vector3(),to=new Vector3();
 let awake=true;
 return (t,p)=>{
  const upright=camera?.aspect<.75;let any=false;
  for(const one of stage.scenes){one.live=p>=one.from&&p<one.to&&(upright||!one.tall);any||=one.live}
  great?.(t,p);
  if(!any){
   if(awake){for(const crowd of crowds)crowd.hide();fx.hide(stage.scenes);awake=false}
   return;
  }
  awake=true;
  let lens=camera;
  if(!lens){
   from.copy(course.at(p*course.length-20,0,6).p);to.copy(course.at(p*course.length+20,0,4).p);
   lens=spare;lens.position.copy(from);lens.lookAt(to);
  }
  const S=secondAt(stage,t,p),zoom=look(lens,sun);
  for(const crowd of crowds)crowd.begin();
  fx.begin(S,t,scene?.fog?.color??sky?.haze?.value,night(p));
  for(const one of stage.scenes)if(one.live){draw(one,pools,S,t,lens,zoom,fx.halo,fx.shade);one.loose?.(S,t,fx)}
  // What flies low over the road throws its shadow on it.
  for(const [one,part] of flyers)if(one.live&&act(part,S,t)){
   const {q,x}=part.over(S),deck=stage.flat(q,x,under).y;
   let n=level;
   if(Math.abs(x)>ground.edge(q))n=ground.place(q,x,under);else under.y=deck+.06;
   const high=pose.position.y-under.y;
   fx.cast(under.x,under.y,under.z,part.scale*(1.5+high*.012),n,.62*Math.max(0,1-high/60));
  }
  for(const crowd of crowds)crowd.end();
  fx.end(stage.scenes,S,t,lens.position);
 };
}
