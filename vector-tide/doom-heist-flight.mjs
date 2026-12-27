// A single flight through six points in time. The two New York pickups
// leave the blue socket empty until the vault at Camp Lehigh.
import {Vector3,CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from './three.mjs';
import {Section as Plain,coats} from './city-geometry.mjs';
// Copper round a steel case (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({bronze:[0xb0744e],iron:[0x21324a]}));
import {stoneStop} from './doom-stone-stops.mjs';
import {ramp} from './route-doom.mjs';

const stops=[
 {location:'Stark Tower',year:2012,name:'Mind',color:'#ffe561',at:1.135,x:48,lift:1.116,column:1},
 {location:'Sanctum',year:2012,name:'Time',color:'#4eff9f',at:1.146,x:-37,lift:1.131,column:-1},
 {location:'Asgard',year:2013,name:'Reality',color:'#ff464e',at:1.174,x:37,lift:1.152,column:0},
 {location:'Morag',year:2014,name:'Power',color:'#c473ff',at:1.183,x:-37,lift:1.166,column:-1},
 // The bend brings Lehigh into view and takes Vormir away to the right.
 {location:'Vormir',year:2014,name:'Soul',color:'#ff9838',at:1.198,x:37,lift:1.180,column:1,lead:1.4},
 {location:'Camp Lehigh',year:1970,name:'Space',color:'#42afff',at:1.222,x:-37,lift:1.198,column:0,lead:.65},
];
const duration=.01;
export const specimens=stops.map(stop=>stop.color);
export const portColors=[];
for(const [i,{column,color}] of stops.entries())portColors[column+1+(i<3?0:3)]=color;

// Ease the sightline towards the next extraction before the core lifts.
export function heistPan(p){
 let pan=0;
 for(const {x,lift,lead=1} of stops){
  pan+=Math.sign(x)*lead*ramp(p,lift-.012,lift-.001)*(1-ramp(p,lift+.001,lift+duration+.001));
 }
 return pan;
}

function jewel(color){
 const s=new Section(),top=[0,1,0],base=[0,-1,0];
 const row=[[-.92,0,0],[-.4,.1,.63],[.4,.1,.63],[.92,0,0],[0,0,-.66]];
 for(let i=0;i<row.length;i++){
  const a=row[i],b=row[(i+1)%row.length];
  s.face([color,i===1?'#fffbe6':color,color],a,b,top);
  s.face([color,i===2?'#fffbe6':color,color],a,b,base);
 }
 return s;
}

// An enamel strip on each foundation carries the place and year. All
// six are cut from the same atlas and viewed in perspective on the road.
function dateStrips(){
 if(typeof document==='undefined')return;
 const sheet=document.createElement('canvas');
 sheet.width=512;sheet.height=64*stops.length;
 const c=sheet.getContext('2d');
 c.fillStyle='#0c192a';c.fillRect(0,0,sheet.width,sheet.height);
 c.font='bold 47px sans-serif';c.textBaseline='middle';
 for(const [i,{location,color,year}] of stops.entries()){
  const y=i*64+34;
  c.textAlign='left';c.fillStyle='#fff7dc';
  // The near pier covers the left edge of the vault on the approach.
  const inset=i===5?83:12;
  c.fillText(i<2?'NEW YORK':location.toUpperCase(),inset,y,352-inset);
  c.fillStyle=color;c.fillRect(363,y-21,5,42);
  c.textAlign='right';c.fillText(year,499,y);
 }
 const map=new CanvasTexture(sheet);
 map.colorSpace=SRGBColorSpace;map.anisotropy=4;
 return map;
}

function landing(k,g,labels,index){
 // Small slices of the bank under each scene, down past the waterline.
 const base=new Section(),rim=(y,w,d)=>[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]];
 const lower=rim(-g.position.y-18,15,8),top=rim(0,17,8);
 base.hull(['#172032','#344256','#243044','#172032'],lower,top,false);
 base.face('#414f61',...top);
 // The same copper rails as the dock cradle run below the enamel.
 const hue=stops[index].color,edge='#465775';
 base.face([edge,edge,'#1b2939','#1b2939'],[-17,-6,8],[17,-6,8],[16,-7,8.7],[-16,-7,8.7]);
 for(const side of [-1,1]){
  const a=[16*side,-7,8.7],b=[8*side,-7,8.7],c=[10*side,-19,8.7];
  base.face([edge,'#314059','#132135'],a,b,c);
  base.face(['#233652','#151e30','#142237'],a,c,[16*side,-19,8]);
  base.face([hue,hue,'#1c2b43','#1c2b43'],[16*side,-5.96,8.05],[side,-5.96,8.05],
   [side,-6.62,8.55],[16*side,-6.62,8.55]);
 }
 k.faces(g,base);
 if(labels){
  const geo=new PlaneGeometry(33.6,5.6),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-(index+1-uv.getY(i))/stops.length);
  const plate=new Mesh(geo,new MeshBasicMaterial({map:labels,transparent:true,depthWrite:false}));
  plate.position.set(0,-2.87,8.04);
  g.add(plate);
  return plate;
 }
}

export function collector(k,cargo){
 const panel=new Section(),labels=dateStrips();
 panel.block(0xb0744e,0,3.2,3.04,7.54,5.28,.84);
 panel.block(0x21324a,0,3.2,3.39,7.18,4.9,.4);
 const transfers=stops.map(({location,name,color,x:offset,at,lift,column},i)=>{
  const site=k.site(at,offset,i===5?7:5,true);
  site.userData.dynamic=true;
  site.name='Time Heist · '+location;
  site.rotateY(-Math.sign(offset)*.37);
  const plate=landing(k,site,labels,i);
  const source=new Vector3(...stoneStop(k,site,i));
  const x=column*2.3,y=i<3?4.37:2.03;
  const ring=(r,z)=>[[x-r,y,z],[x,y+r,z],[x+r,y,z],[x,y-r,z]];
  const rim=ring(1.13,3.61),well=ring(.99,3.66);
  panel.hull(['#617387','#b1c8d3','#657789','#455565'],rim,well,false);
  panel.face('#070f19',...well);
  const wake=new Section(),flare=['#fffeed',color,color];
  wake.face(flare,[0,0,0],[0,.86,0],[0,0,1]);
  wake.face(flare,[0,0,0],[0,-.86,0],[0,0,1]);
  wake.face(flare,[0,0,0],[.86,0,0],[0,0,1]);
  wake.face(flare,[0,0,0],[-.86,0,0],[0,0,1]);
  const tail=k.actor(site,name+' trail',...source.toArray(),wake);
  const stone=jewel(color);
  const gem=k.actor(site,name+' stone',...source.toArray(),stone);
  const lamp=k.gem(cargo,color,x,y,3.69,1,1,.7);
  lamp.name=name+' socket';
  return {site,plate,source,gem,tail,lamp,at,lift,seat:lift+duration};
 });
 k.faces(cargo,panel);
 const target=new Vector3(),behind=new Vector3(),axis=new Vector3(0,0,1);
 // The stone clears the skids first, then turns into the rear of
 // the moving case. In sled space +Z points back at the pilot.
 function arc(out,end,u){
  const lift=Math.sin(Math.PI*u);
  out.lerpVectors(target,end,u);
  out.y+=(2+3*ramp(u,.5,.85))*lift;
  out.z=target.z+(end.z-target.z)*ramp(u,0,.76)+(8+4*ramp(u,.44,.69))*lift;
  return out;
 }
 return p=>{
  for(const {site,plate,source,gem,tail,lamp,at,lift,seat} of transfers){
   site.visible=p>=1&&p<at+.02;
   lamp.visible=p>=seat;
   gem.visible=!lamp.visible;
   tail.visible=p>lift&&p<seat;
   if(plate){
    const on=ramp(p,lift-.011,lift-.005)*(1-ramp(p,seat-.002,seat+.003));
    plate.visible=on>0;
    plate.material.opacity=on;
   }
   if(lamp.visible){
    // A brief pulse marks contact. Each window then stays lit.
    lamp.scale.setScalar(1+.28*(1-ramp(p,seat,seat+.0026)));
   }else if(site.visible){
    const u=ramp(p,lift,seat);
    gem.position.copy(source);
    if(u){
     cargo.worldToLocal(site.localToWorld(target.copy(source)));
     site.worldToLocal(cargo.localToWorld(arc(gem.position,lamp.position,u)));
     // Sample the same path twice, including when seeking backwards.
     site.worldToLocal(cargo.localToWorld(arc(behind,lamp.position,Math.max(0,u-.225))));
     behind.sub(gem.position);
     tail.position.copy(gem.position);
     tail.scale.z=behind.length()*(1-ramp(u,.7,1));
     tail.quaternion.setFromUnitVectors(axis,behind.normalize());
    }
    gem.scale.setScalar(2.24-1.24*u+1.7*Math.sin(Math.PI*u)*(1-ramp(u,.47,.84)));
   }
  }
 };
}
