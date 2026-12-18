// Scenic chronology stays on a single measured spline. Lap 2's distance
// never wraps the pilot or restarts the renderer/audio after the gateway.
import {Color,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {doomMarks as m,ramp} from './route-doom.mjs';

export const lap2Finish=1.329;
export const lap2Chapters=[
 [1,1.023,'Through the gate','The same city. The heist has begun.', 'Lap 2 · New York, 2012'],
 [1.071,1.094,'Borrowed time','Stay low and follow the signals. This time we came for the Stones.', 'The time heist · Stay unseen'],
 [1.154,1.21,'The warning returns','The city rises again, but the route is no longer the mission.', 'A familiar warning · Something is wrong'],
 [1.274,1.304,'The mountain','Tony recognizes the future he is trying to undo. Someone is waiting at the summit.', 'Tony’s vision · Now he knows the cost'],
];

export function lap2Shot(course,p){
 if(p<1.276||p>lap2Finish)return null;
 const f=course.point(m.warning),r=new Vector3(f.right.x,0,f.right.z).normalize();
 const d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=(x,y,z)=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 // Keep both foreground hands and the distant summit in a narrow phone
 // frame: arc across the scene, rather than pushing in toward the mound.
 return {t:ramp(p,1.276,lap2Finish),eye:point(9,14,59),end:point(14,20,58),look:point(47,22,7),
  fov:61,portraitFov:82};
}

export function lap2Views(course){
 return lap2Chapters.map(([begin,preview,title,hint,transition],i)=>{
  const f=course.point(preview),eye=f.p.clone().addScaledVector(f.forward,-29).addScaledVector(f.up,8);
  const end=f.p.clone().addScaledVector(f.forward,-18).addScaledVector(f.up,11);
  const look=course.point(preview+.017,0,8).p;
  const pose=i===3?lap2Shot(course,preview):{t:.5,eye:eye.toArray(),end:end.toArray(),look:look.toArray(),fov:55,portraitFov:72};
  return {...pose,begin,at:preview,preview,title,hint,transition,travel:true,lap:2};
 });
}

export function lap2Scene(k,{sky,scene,group}){
 const sites=[];
 // Three sets of in-world field markers: gone from the dramatic first
 // pass, these direct the quiet heist without a subtitle or arrow wall.
 for(const [at,side,hue] of [[.034,-1,0x6ec8eb],[.075,1,0x9cfff0],[.109,-1,0x8fd6ff],[.143,1,0x9cfff0],[.223,-1,0xb2a8ff],[.263,1,0xffbe87]]){
  for(let i=0;i<3;i++){
   const g=k.site(at+i*.002,side*(20+i*.4),-2,true),s=new Section();
   g.userData.dynamic=true;
   const h=3+i*.8;
   s.block(0x182c44,0,h*.5,0,1.5,h,1.4);
   s.face(hue,[-.72,h-.7,.71],[.72,h-.7,.71],[.72,h+.4,.71],[0,h+.9,.71],[-.72,h+.4,.71]);
   k.faces(g,s);g.visible=false;sites.push(g);
  }
 }
 // The next confrontation is only a silhouette in this cut. Establish
 // his position above the fallen team without replaying the Snap.
 const ridge=group.getObjectByName('Tony’s warning'),summit=k.node(ridge,39,41.1,-5,'Thanos waiting at the summit');
 summit.userData.dynamic=true;summit.visible=false;summit.scale.setScalar(1.45);
 const silhouette=new Section(),night=0x25203a,metal=0x95619e,visor=0xc98bc6;
 silhouette.block(0x534461,0,-.3,0,5.4,.8,4.4);
 silhouette.block(night,-.55,1,0,.76,2,1);
 silhouette.block(night,.55,1,0,.76,2,1);
 silhouette.block(night,0,2.64,0,2.05,1.9,1.23);
 silhouette.block(metal,0,3.39,.12,2.65,.45,1.36);
 silhouette.block(visor,0,4.04,.05,1.14,1.05,.98);
 silhouette.block(night,-1.21,2.32,0,.55,1.62,.8);
 silhouette.block(metal,1.33,2.39,.1,.63,1.61,.9);
 k.faces(summit,silhouette);
 const navy=new Color(0x19294a),teal=new Color(0x5facc2),violet=new Color(0x302344);
 const gold=new Color(0xffaf89),lead=scene?.children.find(o=>o.isDirectionalLight);
 return (t,p)=>{
  const signalled=p>1.014&&p<=lap2Finish;
  summit.visible=p>=1.264&&p<=lap2Finish;
  for(const g of sites)g.visible=signalled;
  if(!sky||p<.983)return;
  const shear=ramp(p,.983,1.019),recognition=ramp(p,1.233,1.305);
  // Previous scene colours are assigned first each frame, so both a
  // linear ride and a direct chapter seek get identical authored grading.
  sky.topColor.value.lerp(navy,shear*.93).lerp(violet,recognition*.54);
  sky.midColor.value.lerp(teal,shear*.68).lerp(gold,recognition*.32);
  sky.haze.value.lerp(navy,shear*.61).lerp(violet,recognition*.44);
  sky.dark.value=Math.max(sky.dark.value,shear*.45);
  if(lead)lead.color.lerp(teal,shear*.38).lerp(gold,recognition*.55);
  if(scene?.fog){scene.fog.color.copy(sky.haze.value);scene.fog.density+=shear*.00026+recognition*.00017;}
 };
}
