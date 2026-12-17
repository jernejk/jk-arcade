import * as T from './three.mjs';
import {Section,sides} from './city-geometry.mjs';
import {beats} from './route-moon.mjs';
import {v,point,silver,iris,slate,ink,gold,amber,ice,lilac} from './moon-forms.mjs';

// Architectural glass, cut into four different facets around a central lozenge.
// All four outside edges are straight chords on the actual frame.
function glazing(parent,rows){
 const xyz=[],color=[];
 const jewels=[0xe478aa,0x994cce,0x536fe3,0x54cde2,0x95ecfa,0x7565ec,0xc66dcd,0xffbba3].map(c=>new T.Color(c));
 function face(tint,gain,...points){
  for(const p of points){xyz.push(p.x,p.y,p.z);color.push(tint.r*gain,tint.g*gain,tint.b*gain)}
 }
 for(let j=1;j<rows.length;j++)for(let i=0;i<16;i++){
  const a=rows[j-1][i],b=rows[j-1][i+1],c=rows[j][i+1],d=rows[j][i];
  const mid=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
  const cell=[a,b,c,d],inner=cell.map(p=>p.clone().lerp(mid,.29));
  const band=Math.min(i,15-i),tint=j%4===0?jewels[7-band]:jewels[band];
  for(let k=0;k<4;k++){
   const l=(k+1)%4;
   face(tint,[.62,1.12,.81,.46][k],cell[k],cell[l],inner[l],cell[k],inner[l],inner[k]);
  }
  face(tint,1.38,...inner.slice(0,3),inner[0],inner[2],inner[3]);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide});
 glass.forceSinglePass=true;
 const panes=new T.Mesh(geo,glass);panes.name='Court glass';parent.add(panes);
}

export function court({course,group},kit){
 const {node,drum,block,faces,rail,rod,hoop,gem,crescent,terrace,lantern}=kit;
 const vault=node(group,0,0,0,'Lantern Court'),rows=[];
 const centre=beats.court*course.length,bays=10,half=22,spring=14;
 for(let j=0;j<=bays;j++){
  const f=course.at(centre-14+j*11);
  const station=node(vault,...f.p.toArray(),'Court station');
  station.quaternion.copy(f.q);
  const gate=j===0||j===bays;
  const rib=Array.from({length:17},(_,i)=>{
   const a=Math.PI*i/16;
   return v(-half*Math.cos(a),spring+16*Math.sin(a));
  });
  // A single banked frame owns this rib, both columns and their capitals.
  const row=rib.map(p=>point(f,p.x,p.y));rows.push(row);
  rail(station,silver,rib,gate?1.05:.56).name='Court rib';
  for(const side of sides){
   const joint=rib[side<0?0:16],x=joint.x,r=gate?1.65:1.18;
   const foot=point(f,x,-2);
   drum(vault,slate,foot.x,-16,foot.z,r*2,foot.y+16,r*2,8,1,true);
   block(station,iris,x,-1.6,0,5.2,2.7,5.2);
   drum(station,silver,x,-1,0,r,spring+1,r,10,.84,true).name='Court post';
   for(const h of [.2,spring-1.4]){
    drum(station,slate,x,h,0,r*1.24,1.02);
    drum(station,gold,x,h+.43,0,r*1.28,.23);
   }
   block(station,silver,x,spring,0,r*3,1.15,r*3);
   gem(station,gold,x,spring,0,.94,1.47,r*1.84);
   if(gate){
    block(station,ink,x-side*r*.89,6.4,0,.45,10.7,1.3);
    block(station,lilac,x-side*r*1.04,6.4,0,.12,9.6,.36);
   }
   // The arch springs out of the same post as the main vault. Clamp its
   // hanging lamp to the apex, with the cord parallel to the local normal.
   if(j){
    const a=rows[j-1][side<0?0:16],b=row[side<0?0:16];
    const arcade=Array.from({length:11},(_,i)=>{
     const u=i*Math.PI/10;
     return a.clone().lerp(b,.5-.5*Math.cos(u)).addScaledVector(f.up,-5.9+5.55*Math.sin(u));
    });
    rail(vault,iris,arcade,.49,f.right,4);
    const lamp=node(vault,...arcade[5].toArray());lamp.quaternion.copy(f.q);
    lantern(lamp,0,0,0,1.8,1.12);
   }
  }
  if(gate){
   rail(station,gold,rib.map(p=>v(p.x,p.y,j?-.98:.98)),.19);
   for(const sign of sides)rod(station,silver,rib[8+sign*2],v(sign*2.9,25),.24);
   hoop(station,gold,0,25,0,3,.29);
   rod(station,gold,rib[8],v(0,28),.38);
   const seal=node(station,0,25,0);
   seal.rotation.z=-Math.PI/2;
   crescent(seal,.05,0,0,2.9,1,gold);
   gem(station,ice,0,26.25,0,.76,1.85,.6);
  }else if(j%2===0){
   lantern(station,0,30,0,2.5,1.34);
  }
 }
 for(let i=0;i<=16;i++){
  const edge=i===0||i===16,path=rows.map(row=>row[i]);
  const strip=rail(vault,edge?silver:ink,path,edge?.88:.118,v(0,1,0),4);
  if(edge)strip.name='Court eave';
 }
 glazing(vault,rows);

 // A stepped pair of observatories stands beyond the lantern arcade.
 for(const side of sides){
  for(const [s,x,r,h] of [[-57,58,13,32],[12,92,29,74],[76,60,16,40],[112,106,23,54]]){
   const g=terrace(beats.court+s/course.length,side*x,-3,r*1.36);
   drum(g,iris,0,0,0,r,h*.7,r,12,.83);
   // Each fluted face has a recessed lancet edged in pearl.
   const arcade=new Section();
   for(let j=0;j<12;j++){
    const a=Math.PI*(j+.5)/6;
    const at=(u,y,lift=0)=>{
     const d=r*(Math.cos(Math.PI/12)*(1-.17*y/.7)+lift);
     return [d*Math.sin(a)+u*r*Math.cos(a),h*y,d*Math.cos(a)-u*r*Math.sin(a)];
    };
    for(const k of sides){
     // One folded relief runs from inside the wall to the glass.
     const rim=[at(0,.565,-.006),at(.16*k,.418,-.006),at(.16*k,.08,-.006),at(0,.055,-.006)];
     const frame=[at(0,.525,.018),at(.125*k,.4,.018),at(.125*k,.09,.018),at(0,.062,.018)];
     for(let l=0;l<3;l++)arcade.face(silver,rim[l],rim[l+1],frame[l+1],frame[l]);
     const peak=at(0,.49,.013),corner=at(.053*k,.35,.02),base=at(0,.185,.013);
     arcade.face(slate,frame[0],frame[1],corner,peak);
     arcade.face(slate,frame[1],frame[2],base,corner);
     arcade.face(slate,frame[2],frame[3],base);
     arcade.face(j%2?lilac:gold,peak,corner,base);
    }
   }
   faces(g,arcade);
   drum(g,slate,0,h*.62,0,r*.93,h*.08,r*.93,12);
   drum(g,gold,0,h*.66,0,r*.95,.45,r*.95,12);
   drum(g,silver,0,h*.7,0,r,h*.13,r,12,.73);
   drum(g,ink,0,h*.83,0,r*.78,h*.09,r*.78,12);
   for(let j=0;j<12;j++){
    const a=Math.PI*(j+.5)/6;
    block(g,j%2?lilac:amber,.73*r*Math.sin(a),h*.875,.73*r*Math.cos(a),r*.21,h*.068,r*.1).rotation.y=a;
   }
   drum(g,iris,0,h*.92,0,r*.87,h*.14,r*.87,12,.51);
   drum(g,silver,0,h*1.06,0,r*.45,h*.12,r*.45,12,.06);
   gem(g,ice,0,h*1.16,0,1.6,h*.11);
  }
 }
}
