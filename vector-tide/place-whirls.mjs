// The only thing moving in the empty street is yesterday's paper. Each gust folds it
// over, carries it a few metres along the kerb and sets it down again.
import * as T from './three.mjs';
import {rand} from './tracks.mjs';
import {place,ramp,seat} from './place-kit.mjs';

export function loosePages(context){
 const town=place(context,'Loose pages',{from:.758,to:.889,seed:37}),r=rand(71);
 const sheets=Array.from({length:38},(_,i)=>{
  const p=[.779,.795,.807,.826,.837,.85,.857,.874][i%8]+.003*r();
  return {frame:seat(town.course,p,(i%3?1:-1)*(20+1.85*r()),-.45),phase:r(),rate:.044+.035*r(),size:.65+.6*r(),spin:i%2?1:-1};
 });
 const paper=town.fleet('Windblown notices',s=>{
  s.face(0xc7c5ba,[-.42,0,-.4],[.42,0,-.4],[.42,.12,.06],[-.42,.12,.06]);
  s.face(0xa6a499,[-.42,.12,.06],[.42,.12,.06],[.42,0,.56],[-.42,0,.56]);
 },sheets.length);
 town.close();
 // A sheet of paper is too thin to be worth a draw in every map of the shadows.
 for(const part of town.root.children)part.castShadow=false;
 const local=new T.Object3D(),world=new T.Matrix4();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  for(let i=0;i<sheets.length;i++){
   const {frame,phase,rate,size,spin}=sheets[i],u=(phase+t*rate)%1,arc=Math.sin(Math.PI*u),lift=arc*arc;
   local.position.set(Math.sin(12*u)*lift,.17+lift*(1.84+.66*Math.cos(16*u+i)),14*u-7);
   local.rotation.set(9*lift,spin*12*u,spin*lift*5);
   local.scale.setScalar(size*ramp(u,0,.12)*(1-ramp(u,.84,1)));
   local.updateMatrix();paper.set(i,world.multiplyMatrices(frame,local.matrix));
  }
  return true;
 };
}
