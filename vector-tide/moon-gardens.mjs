import * as T from './three.mjs';
import {Section,sides,TAU} from './city-geometry.mjs';
import {beats} from './route-moon.mjs';
import {v,silver,iris,slate,ink,ice,gold,amber,lilac,rose} from './moon-forms.mjs';

function lily(kit,g,x,y,z,size){
 const {node,faces,gem}=kit;
 const bud=node(g,x,y,z),s=new Section();
 bud.scale.setScalar(size);
 // Cut pads out of one fan. The water hides the underside.
 for(let j=0;j<8;j++){
  const p=a=>[1.22*Math.cos(a),-.007,.95*Math.sin(a)];
  s.face('#204377',[0,.09,0],p(j*TAU/8),p((j+1)*TAU/8));
 }
 for(let j=0;j<8;j++){
  const a=j*TAU/8;
  const p=(u,h,w)=>[u*Math.cos(a)-w*Math.sin(a),h,u*Math.sin(a)+w*Math.cos(a)];
  const start=p(0,.08,0),tip=p(1,j%2?.86:.56,0),ridge=p(.55,.42,0);
  for(const side of sides){
   const corner=p(.58,.27,side*.28);
   s.face(side<0?silver:iris,start,corner,ridge);
   s.face(side<0?'#fff2fa':'#d9bfea',tip,ridge,corner);
  }
 }
 faces(bud,s);gem(bud,gold,0,.49,0,.34,.51);
}

function guardians(kit,balcony){
 const {node,rail,rod,oval,gem,drum,block,crescent}=kit;
 function cat(side,coat,eye,mark){
  const g=node(balcony,-side*1.85,.25,side*2.25);
  g.rotation.y=.44;g.scale.setScalar(1.52);
  oval(g,coat,0,1.23,-.13,1.04,1.33,1.05);
  oval(g,coat,0,2.52,.16,1.21,1.03,.96);
  drum(g,side<0?rose:amber,0,1.85,0,1.05,.24,.91,14);
  gem(g,gold,0,1.72,.96,.24,.34,.14);
  for(const k of sides){
   gem(g,coat,k*.8,3.21,.18,.46,.84,.55).rotation.z=-k*.28;
   gem(g,'#f698ad',k*.84,3.44,.64,.23,.46,.14).rotation.z=-k*.28;
   oval(g,eye,k*.52,2.54,1,.23,.261,.11);
   oval(g,ink,k*.5,2.55,1.1,.092,.17,.04);
   oval(g,'#fff6ed',k*.5-.055,2.65,1.14,.049,.062,.035);
   oval(g,coat,k*.52,.32,.62,.49,.39,.56);
   for(const h of [-1,1])rod(g,mark,v(k*.6,2.23,.91),v(k*1.42,2.19+.12*h,.9),.026);
  }
  gem(g,rose,0,2.29,1.12,.122,.084,.08);
  const badge=node(g,0,2.98,1.013);badge.rotation.z=-Math.PI*.5;
  crescent(badge,-.075,0,0,.36,1,mark,10);
  const tail=node(g,-side*.69,.6,-.19,side<0?'Dusk tail':'Frost tail');
  tail.userData.dynamic=true;
  const path=[[0,0,0],[.51,-.25,-.19],[1.09,-.13,-.24],[1.48,.22,-.12],[1.58,.82,.06],[1.46,1.13,.19],[1.23,1.34,.25]];
  const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>v(-side*x,y,z)));
  const fur=rail(tail,coat,curve.getPoints(15),.198,v(0,0,1),6);
  fur.geometry.computeVertexNormals();
  return tail;
 }
 drum(balcony,iris,0,0,0,6,.3,5.5,16);
 for(const s of sides){
  for(let j=-1;j<=1;j++)block(balcony,silver,s*5.8,1,j*1.72,.28,2,.28);
  block(balcony,gold,s*5.8,2,0,.34,.24,3.8);
 }
 const frost=new T.MeshLambertMaterial({color:new T.Color(0xfff5fa).multiplyScalar(2.2)});
 const dark=cat(-1,0x3b335c,'#87f5e4',gold),pale=cat(1,frost,amber,slate);
 return t=>{
  dark.rotation.y=.36*Math.sin(t*1.83);
  pale.rotation.y=.32*Math.sin(t*1.42+.6);
 };
}

// A small robed florist with a split ivory mask and a single many-folded rose.
function florist(kit,g){
 const {oval,drum,gem,rod,faces,actor}=kit;
 g.rotation.y-=.57;
 const robe=0x231b41;
 drum(g,robe,0,0,0,2.6,5.7,1.8,9,.48);
 drum(g,0xba506f,0,.16,0,2.56,.32,1.8,9,.98);
 oval(g,robe,0,5.5,0,2.05,1.24,1.19);
 oval(g,robe,0,7.35,0,1.57,1.84,1.4);
 const mask=new Section();
 for(const side of sides){
  const p=(x,y,z)=>[side*x,7.45+y,z];
  const a=p(0,.32,1.42),b=p(1.81,.89,.92),c=p(1.29,-.31,1.16),d=p(0,-.57,1.48);
  const e=p(.23,0,1.49),f=p(1.22,.32,1.3),h=p(.78,-.19,1.45);
  const ivory='#fff6eb';
  mask.face(ivory,a,b,f,e);mask.face(ivory,b,c,h,f);
  mask.face(ivory,c,d,e,h);mask.face(ivory,d,a,e);
  mask.face(ink,e,f,h);
  const strap=p(1.48,.12,-.4);
  mask.face(0xb95372,b,c,strap);
  mask.face(gold,b,strap,p(1.37,.26,-.4));
  rod(g,robe,v(side*1.54,5.61),v(side*1.98,4.76,1.24),.52);
 }
 faces(g,mask);gem(g,gold,0,5.73,1.2,.38,.58);
 // The florist turns a fresh rose outward at the wrist. The spiral petals
 // share the stem tip and curl around a second, darker whorl.
 oval(g,robe,-1.98,4.76,1.24,.59,.56,.61);
 const flower=new Section();
 flower.beam(0x508781,[.18,-1.22,0],[-.47,2.92,.12],.24);
 flower.face('#56bca6',[-.22,1.42,.07],[-1.36,2.04,.1],[-.84,1.15,.1]);
 flower.face(0x448d87,[-.12,.84,0],[.77,1.85,0],[.62,.95,.13]);
 for(let i=0;i<13;i++){
  const a=i*2.4,r=1.63-i*.106;
  const p=(u,w,z)=>[-.47+r*(u*Math.cos(a)-w*Math.sin(a)),2.92+r*(u*Math.sin(a)+w*Math.cos(a)),.12+z];
  const root=p(0,0,0),left=p(.64,-.64,.16+i*.08),rim=p(1,.05,.49+i*.08),right=p(.43,.71,.73+i*.08);
  flower.face(i%2?0xd2245d:0xe74c72,root,left,rim);
  flower.face(i%2?rose:'#ffc1a4',root,rim,right);
 }
 const turn=actor(g,'Rose offering',-1.98,4.76,1.24,flower);
 return t=>{turn.rotation.z=.31+.44*Math.sin(t*1.64)};
}

// Low, wind-shaped flowering trees lean out over the pool rims.
function blossom(kit,g,size,turn){
 const {node,rail,oval,lantern}=kit;
 const tree=node(g,0,0,0);
 tree.scale.setScalar(size);tree.rotation.y=turn;
 const trunk=[v(0,-.4),v(-1,5),v(.8,10),v(.3,14)];
 rail(tree,slate,trunk,1.1);
 for(let j=0;j<5;j++){
  const x=[-8,6,2,-3,8][j],z=[2,-4,4,-3,3][j],y=[12,11,17,15,14][j];
  rail(tree,slate,[trunk[j<2?1:2],v(x*.72,y-3,z*.76),v(x,y,z)],.54);
  oval(tree,j%2?0xb572b8:0xd78cc1,x,y,z,5.1,2.65,4.5);
  oval(tree,j%2?0xffbcd1:0xffcce7,x+.7,y+1.6,z+.3,4.6,2.2,3.8);
  if(!(j%2))lantern(tree,x,y,z,4,.65);
 }
}

export function gardens({course},kit){
 const {terrace,drum,hoop,gem,crescent,rod,mesh}=kit;
 // One vertex-coloured pool surface goes through the normal world batch.
 const water=new T.CircleGeometry(1,24),colors=[];
 for(let i=0;i<water.attributes.position.count;i++){
  const tint=i===0?'#236098':i%2?'#60cbd9':'#52afce';
  colors.push(...new T.Color(tint).toArray());
 }
 water.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const surface=new T.MeshBasicMaterial({vertexColors:true});
 for(const side of sides){
  for(const offset of [-57,15,87]){
   const pool=terrace(beats.gardens+offset/course.length,side<0?-56:50,-1,22,34);
   pool.name='Lily pool';
   // Meet the water with a bevel. Keep clear of the freestanding balcony
   // and Moon Post instead of driving their shafts through the lily pads.
   mesh(pool,water,surface,0,.082,0,20.9,32.6,1).rotation.x=-Math.PI/2;
   const bowl=new Section();
   const edge=(j,h)=>[Math.cos(j*TAU/24)*(h?20.9:21.9),h?.082:-.2,Math.sin(j*TAU/24)*(h?32.6:33.6)];
   for(let j=0;j<24;j++)bowl.face(iris,edge(j,0),edge(j,1),edge(j+1,1),edge(j+1,0));
   kit.faces(pool,bowl);
   for(let j=0;j<12;j++){
    const a=j*TAU/12;
    lily(kit,pool,Math.cos(a)*17,.082,Math.sin(a)*27,j%3===0?3.1:1.88);
   }
   lily(kit,pool,0,.082,0,7);
  }
  for(const [i,t] of [.018,.04,.069,.095,.125,.159,.201].entries()){
   const x=[34,93,94,91,37,50,41][i];
   const planter=terrace(t,side*x,0,11);
   planter.name='Flowering tree';
   drum(planter,slate,0,0,0,10,1.5);
   drum(planter,gold,0,1.45,0,10,.22);
   blossom(kit,planter,i%2?1.64:1.23,side*.54+i*.77);
  }
  for(const t of [.028,.049,.083,.113,.141,.18,.22]){
   const g=terrace(t,side*21,0,3.7);
   g.name='Lily column';
   drum(g,iris,0,0,0,1.58,3.2,1.58,8,.76);
   drum(g,silver,0,3,0,1.94,.69);
   lily(kit,g,0,3.67,0,2.45);
  }
 }
 // Moon Post lies over the last reflecting pool. Give the hover boots a dais.
 const post=terrace(.087,-26,0,3.6);
 post.name='Moon Post';
 post.position.set(-12,29,-287);
 drum(post,gold,0,0,0,2.95,.13);
 const dial=terrace(.135,-114,-5,28);
 drum(dial,iris,0,0,0,20,26,20,12,.64);
 drum(dial,silver,0,25,0,16,2);
 hoop(dial,lilac,0,58,0,32,1.05,48);
 for(const k of sides)crescent(dial,0,58,0,32,k,k<0?gold:ice);
 rod(dial,gold,v(0,26),v(0,90),.56);
 gem(dial,gold,0,58,0,5,11);
 const offer=florist(kit,terrace(.102,23,1,6));
 const cats=guardians(kit,terrace(beats.gardens+15/course.length,-24.4,1.54,7.4,7.75));
 return t=>{offer(t);cats(t)};
}
