// The flooded terraces.
//
// Between the airfield and the woven shield the road flies down through a bowl of fields
// and up again on the other side. Every field lies dead level, a wall under each holds the
// water of the one above, and between the seedlings stands the whole sky.
//
// Places are (lap, metres from the centre line), left is negative, as in war-field.mjs.
// `place` answers from the numbers the faces are made of, so whoever stands in a field
// stands in it up to the ankles and whoever stands on a bund stands on it.
import * as T from './three.mjs';
import {quarry} from './war-ground.mjs';
import {deckWet} from './light.mjs';
import {ramp} from './route-doom.mjs';
import {glow} from './tune.mjs';

const {abs,floor,hypot,max,min,sin}=Math;
const mix=(a,b,w)=>a+(b-a)*w,clamp=x=>x<0?0:x>1?1:x,soft=x=>{x=clamp(x);return x*x*(3-2*x)};
const hash=(a,b,c=0)=>{const v=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return v-floor(v)};
export const flooded=[.4416,.5565];

// --- the lie of the land ----------------------------------------------------------------

// Twenty rows along the road, and how far out each column begins. The lines sway like the
// contour of a slope. From the sixth column on a field is two rows long.
const rows=20,step=(flooded[1]-flooded[0])/rows,columns=[0,27,42,58,76,96,120,148,182,222],sway=[0,.5,1.8,2.6,3.2,4.2,5,6,6.5,4],wide=5,last=columns.length-1;
// How high the water stands against the deck. The first four columns lie below the eye of
// the rider: those are the mirrors. The others climb.
const rise=[0,-2.7,-1.9,-.8,1.1,4.1,7.8,12.8,19.5];
// The bund round a field: how broad, and how far it stands out of the water or the ground.
const broad=1.45,bund=.5,edging=.35;
// The old falls stand on the left. Their water lands in one large pool in front of them.
const falls={at:.514,x:-68,from:10,to:13,a:2,b:5};
// What grows: open water, seedlings in rows, young rice, ripe grain, stubble. And the pool.
export const OPEN=0,ROWS=1,YOUNG=2,GRAIN=3,STUBBLE=4,POOL=5;
const heights=[0,0,1,1.45,.16,0];
// The two columns beside the road are sown by hand, row by row, because that is where the
// rider sees who works in them: left, then right. The rest grows as it likes, but a house
// stands on dry ground: [side, row, column].
const sown=[['ROGSOROYOOOOOROGOROY','OYGOGOROGROOOOYOROGO'],['OROYOGROOOROYOGOROYG','YOGOROYGOROGOROYOGOR']],letters='ORYGS';
export const homes=[[0,0,5],[1,2,5],[0,6,5],[1,10,5],[0,8,6]];

// `line` is the road as the people of the fields know it: rows with a place and a side.
export function terraces(course,line){
 const long=course.length,frames=new Map();
 // Exact, for whoever draws. `on` is the same for somebody who asks sixty times a second.
 const frame=q=>{let f=frames.get(q);if(!f){const {p,forward:w,right,width}=course.point(q),l=hypot(w.x,w.z);frames.set(q,f={x:p.x,y:p.y,z:p.z,rx:-w.z/l,rz:w.x/l,tilt:right.y,edge:width/2+1.9})}return f};
 const world=(q,x,y)=>{const f=frame(q);return [f.x+f.rx*x,y,f.z+f.rz*x]};
 const here={x:0,y:0,z:0,rx:0,rz:0,tilt:0,edge:0};
 function on(q){
  const f=max(0,min(line.rows.length-1.0001,(q-line.rows[0].q)/line.step)),i=floor(f),a=line.rows[i],b=line.rows[i+1],w=f-i;
  here.x=mix(a.x,b.x,w);here.y=mix(a.y,b.y,w);here.z=mix(a.z,b.z,w);here.rx=mix(a.rx,b.rx,w);here.rz=mix(a.rz,b.rz,w);here.tilt=mix(a.tilt,b.tilt,w);here.edge=mix(a.edge,b.edge,w);
  return here;
 }
 const pool=course.point(falls.at,falls.x,-3).p.y-4.2;
 // The corners of one side, row by row: [lap, metres out]. No dyke runs quite square.
 const grid=[0,1].map(s=>{
  const at=Array.from({length:rows+1},(_,i)=>columns.map((c,k)=>{
   const by=!s&&k>=falls.a&&k<=falls.b,level=!k||!i||i===rows||by&&(i===falls.from||i===falls.from+1);
   let q=flooded[0]+step*(i+(level?0:.19*(2*hash(i,k,s)-1)));
   if(by&&i===falls.from+1)q=falls.at-48.4/long;
   let x=k?c+sway[k]*(sin(i*.9+k*1.3+2*s)+.5*sin(i*2.1+k*.7-s)):frame(q).edge;
   if(!s&&k===falls.a&&i>falls.from&&i<=falls.to)x=min(x,35.2);
   if(!s&&k===falls.b&&i>=falls.from&&i<=falls.to+1)x=max(x,103);
   return [q,x];
  }));
  for(let i=1;i<rows;i+=2)for(let k=wide;k<=last;k++)at[i][k]=[(at[i-1][k][0]+at[i+1][k][0])/2,(at[i-1][k][1]+at[i+1][k][1])/2];
  return at;
 });
 // Beside the rail runs a path between two strips of grass. It leans with the deck.
 const verge=(f,r,s)=>f.y+(s?1:-1)*f.tilt*r*(1-soft((r-20)/40))-1.15-1.05*clamp((r-f.edge)/(27-f.edge));
 const fields=[],lookup=[0,1].map(()=>Array.from({length:rows},()=>Array(last).fill(null)));
 for(const s of [0,1])for(let k=1;k<last;k++)for(let i=0;i<rows;i+=k>=wide?2:1){
  const by=!s&&k>=falls.a&&k<falls.b;
  if(by&&(i>falls.from&&i<falls.to||i===falls.from&&k>falls.a))continue;
  const basin=by&&i===falls.from,i1=i+(k>=wide?2:1),k1=basin?falls.b:k+1,q=flooded[0]+step*(i+i1)/2;
  // Beside the airfield the slope is only beginning, before the high fields it is steepest.
  let y=frame(q).y+rise[k]*(k>=wide?1+.55*ramp(q,.5,flooded[1]):1)*(k>3?.12+.88*ramp(q,.438,.468):1)+.7*(hash(i,k,s+5)-.5);
  // In front of the pool the fields go down to it, one after the other.
  if(by&&i<falls.from)y=min(y,pool+.95*(falls.from-i)+.35*(k-2));
  const r=hash(i,k,s+11),kind=basin?POOL:k<3?letters.indexOf(sown[s][k-1][i]):k===last-1||homes.some(([a,b,c])=>a===s&&b===i&&c===k)?STUBBLE:r<.34?OPEN:r<.6?ROWS:r<.74?YOUNG:r<.93?GRAIN:STUBBLE;
  const open=kind===OPEN||kind===ROWS||kind===POOL,f={s,i,i1,k,k1,y:basin?pool:y,kind,open,ring:open?bund:edging,at:[grid[s][i][k],grid[s][i1][k],grid[s][i1][k1],grid[s][i][k1]]};
  fields.push(f);
  for(let a=i;a<i1;a++)for(let b=k;b<k1;b++)lookup[s][a][b]=f;
 }
 // Which field is this, and how many metres is it from here to the nearest of its edges?
 const line_=(a,b,q)=>mix(a[1],b[1],clamp((q-a[0])/(b[0]-a[0]))),spot={field:null,rim:0};
 function find(q,x){
  const s=x<0?0:1,r=abs(x),at=grid[s];let i=max(0,min(rows-1,floor((q-flooded[0])/step))),k=0;
  for(let n=0;n<3;n++){
   const a=at[i],b=at[i+1];
   k=0;while(k<last-1&&r>=line_(a[k+1],b[k+1],q))k++;
   const near=line_(a[k],b[k],q),v=clamp((r-near)/(line_(a[k+1],b[k+1],q)-near));
   if(i>0&&q<mix(a[k][0],a[k+1][0],v))i--;else if(i<rows-1&&q>mix(b[k][0],b[k+1][0],v))i++;else break;
  }
  const f=spot.field=k?lookup[s][i][k]:null;
  if(!f)return spot;
  const [a,b,c,d]=f.at,near=line_(a,b,q),away=line_(d,c,q),v=clamp((r-near)/(away-near));
  spot.rim=min(r-near,away-r,(q-mix(a[0],d[0],v))*long,(mix(b[0],c[0],v)-q)*long);
  return spot;
 }
 const up=new T.Vector3(0,1,0);
 function place(q,x,out){
  const f=on(q),{field,rim}=find(q,x);let y;
  if(!field)y=verge(f,max(f.edge,min(abs(x),27)),x<0?0:1);
  // In the water one stands up to the ankles, in a crop on the ground it grows from.
  else if(field.open)y=field.y+(rim<broad?bund*(1-max(0,rim)/broad):-.34*min(1,(rim-broad)/.7));
  else y=field.y+mix(edging,.12,clamp(rim/broad));
  out.set(f.x+f.rx*x,y,f.z+f.rz*x);
  return up;
 }
 return {fields,grid,find,place,verge,world,frame,pool,rows,step,long,
  beside:(s,i,k)=>k<1||k>=last||i<0||i>=rows?null:lookup[s][i][k],
  // A place on the bund that holds a field on the side of the road: side, row, column,
  // and how far along the row.
  along:(s,i,k,w,out=.55)=>{const a=grid[s][i][k],b=grid[s][i+1][k];return [mix(a[0],b[0],w),(s?1:-1)*(mix(a[1],b[1],w)+out)]},
  // How high the water or the ground is here, in the world.
  level(q,x){const {field}=find(q,x);if(field)return field.y+(field.open?0:.12);const f=on(q);return verge(f,max(f.edge,min(abs(x),27)),x<0?0:1)}};
}

// --- its faces ------------------------------------------------------------------------------

const grass=[0x7f9f4c,0x8fae55,0x6c9048],shade=[0x59763c,0x648243],walls=[0x7a6a50,0x857257,0x6f6a50],banks=[0x5f7f42,0x6d8c48,0x557540,0x7a8a4a],foot=0x33372c,mud=0x3f3a2b,path=[0xa98f63,0x9a8159];
const tops=[null,null,[0x86ac48,0x9cbf55,0x74a04a],[0xd9b14a,0xe6c361,0xcda446],[0xb9a062,0xa99354,0xc4ad70]],flanks=[mud,mud,0x4f7a3a,0x94732f,0x8a7a4a,mud];
const pick=(list,a,b,c)=>list[floor(hash(a,b,c)*list.length)];
// Puts the ground into the store and returns the sheet of water that lies on it.
export function carve(land,store,ground){
 const {fields,world,grid,verge,frame}=land,sheet={position:[],cell:[],crop:[],index:[]};
 const quad=(q,p,t)=>{store.face(q,p[0],p[1],p[2],t[0],t[1],t[2]);store.face(q,p[0],p[2],p[3],t[0],t[2],t[3])};
 const rgb=(c,k=1)=>store.rgb(c).map(v=>v*k),crown=f=>f.y+f.ring;
 // Each corner of the water knows how far it is to the four edges, what grows there, how
 // much foam lies on it, and a number of its own.
 const corner=(p,cell,crop)=>{sheet.position.push(...p);sheet.cell.push(...cell);sheet.crop.push(...crop)},close=()=>{const n=sheet.position.length/3-4;sheet.index.push(n,n+1,n+2,n,n+2,n+3)};
 for(const f of fields){
  const {s,i,i1,k,k1,at,y,kind,open}=f,side=s?1:-1,out=at.map(([q,x])=>world(q,side*x,crown(f))),q=(at[0][0]+at[2][0])/2;
  // The inner ring: a step along both edges. The pool laps at the foot of the falls.
  const inner=out.map((p,n)=>{
   const go=m=>{const o=out[m],d=hypot(o[0]-p[0],o[2]-p[2])/(kind===POOL&&(n===1&&m===0||n===2&&m===3)?.05:broad);return [(o[0]-p[0])/d,(o[2]-p[2])/d]},a=go((n+1)%4),b=go((n+3)%4);
   return [p[0]+a[0]+b[0],y+heights[kind],p[2]+a[1]+b[1]];
  });
  const turf=rgb(pick(grass,i,k,s),.9+.2*hash(i,k,3)),low=rgb(flanks[kind]);
  if(k===last-1)quad(q,out,[turf,turf,rgb(shade[0]),rgb(shade[1])]);
  else{
   // Grass on the edge, and mud where the water licks at it. With a crop behind it this is
   // the side of the crop.
   for(let n=0;n<4;n++){if(kind===POOL&&n===1)continue;const m=(n+1)%4,t=rgb(pick(grass,i,k,n+s*4),.86+.28*hash(i,k,n));quad(q,[out[n],out[m],inner[m],inner[n]],[t,t,low,low])}
   if(open){
    const d=(a,b)=>hypot(inner[a][0]-inner[b][0],inner[a][2]-inner[b][2]),u=(d(0,1)+d(3,2))/2,v=(d(0,3)+d(1,2))/2,own=hash(i,k,s+60);
    for(const [m,[a,b]] of [[0,0],[1,0],[1,1],[0,1]].entries())corner(inner[m],[a*u,b*v,(1-a)*u,(1-b)*v],[kind===ROWS?1:0,kind===POOL?a:0,own]);
    close();
   }else{const a=rgb(pick(tops[kind],i,k,s+20)),b=rgb(pick(tops[kind],i,k,s+21),.93);quad(q,inner,[a,b,a,b])}
  }
  // Whoever lies higher holds the bank between two fields, down to the lower one. Near the
  // road it is stone, further up it is a slope of grass. It leans, and where two of them
  // meet at a corner they lean the same way.
  const file=b=>Array.from({length:i1-i},(_,n)=>land.beside(s,i+n,b)),rank=a=>Array.from({length:k1-k},(_,n)=>land.beside(s,a,k+n)),top=crown(f);
  const beyond=[k===1?[{y:y-1.4,ring:0}]:file(k-1),i1<rows&&kind!==POOL?rank(i1):[],k1<last?file(k1):[],rank(i-1)].map(list=>list.length?top-min(...list.map(o=>o?crown(o):top-14)):0);
  const middle=[0,2].map(c=>out.reduce((a,p)=>a+p[c]/4,0)),away=out.map((p,n)=>{const o=out[(n+1)%4],d=hypot(o[0]-p[0],o[2]-p[2]),u=[(o[2]-p[2])/d,(p[0]-o[0])/d],t=u[0]*(p[0]-middle[0])+u[1]*(p[2]-middle[1])<0?-1:1;return beyond[n]>.02?[u[0]*t,u[1]*t]:[0,0]});
  const stone=pick(k>3?banks:walls,i,k,s+30),lean=k>3?.42:.22;
  for(let n=0;n<4;n++){
   const deep=beyond[n]+.1,m=(n+1)%4;
   if(deep<.12)continue;
   const down=c=>{const a=away[c],b=away[(c+3)%4];return [out[c][0]+(a[0]+b[0])*lean*deep,top-deep,out[c][2]+(a[1]+b[1])*lean*deep]},dark=mix(.86,.5,min(1,deep/6));
   quad(q,[out[n],out[m],down(m),down(n)],[rgb(stone,1.12),rgb(stone,1.02),rgb(stone,dark),rgb(stone,dark*.8)]);
  }
 }
 // Beside the rail: grass, the path, grass. And a skirt under it.
 for(const s of [0,1])for(let i=0;i<rows;i++){
  const side=s?1:-1,cut=j=>{const [q,e]=grid[s][j][0],[p,x]=grid[s][j][1];return [world(q,side*e,verge(frame(q),e,s)),world(q,side*22.4,verge(frame(q),22.4,s)),world(p,side*x,verge(frame(p),min(27,x),s))]};
  const a=cut(i),b=cut(i+1),q=grid[s][i][0][0]+1e-6,g=rgb(pick(grass,i,s,40)),e=rgb(path[i%2]),h=rgb(pick(grass,i,s,41),.94),down=([x,y,z])=>[x,y-15,z];
  quad(q,[a[0],b[0],b[1],a[1]],[g,g,e,e]);quad(q,[a[1],b[1],b[2],a[2]],[e,e,h,h]);
  quad(q,[a[0],b[0],down(b[0]),down(a[0])],Array(4).fill(rgb(foot)));
 }
 // The last wall is as high as the high fields behind it.
 const c=new T.Vector3(),end=flooded[1],edges=[0,21,26,33,42,54,70,92,118,150,188,236];
 for(const s of [0,1])for(let j=0;j<edges.length-1;j++){
  const side=s?1:-1,p=[edges[j],edges[j+1]].map(x=>{ground.place(end+1e-6,side*max(x,frame(end).edge),c);return c.toArray()}),down=([x,y,z])=>[x,min(y-2,frame(end).y-4),z],t=pick(walls,j,s,50);
  quad(end-1e-6,[p[0],p[1],down(p[1]),down(p[0])],[rgb(grass[j%3]),rgb(grass[(j+1)%3]),rgb(t,.6),rgb(t,.5)]);
 }
 return sheet;
}

// --- the water --------------------------------------------------------------------------------

// Solid, so it costs one pass. It draws the sky it mirrors by itself. Where the picture is
// finished in passes (High and Auto), it also says through its alpha that it is wet, and
// the pass that mirrors the city in a rainy road finds towers, people and birds in it.
export function mirror(parent,{position,cell,crop,index}){
 const geometry=new T.BufferGeometry(),color=c=>({value:new T.Color(c)});
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('cell',new T.Float32BufferAttribute(cell,4));geometry.setAttribute('crop',new T.Float32BufferAttribute(crop,3));geometry.setIndex(index);
 const material=new T.ShaderMaterial({fog:true,side:T.DoubleSide,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),t:{value:0},surfaceWet:{value:deckWet},sun:{value:new T.Vector3(-.3,.4,-.85)},sunColor:color(0xffe1a4),topColor:color(0x244368),midColor:color(0xfcb480)},
  vertexShader:`attribute vec4 cell;attribute vec3 crop;varying vec4 vCell;varying vec3 vCrop,vSpot;
#include <common>
#include <fog_pars_vertex>
void main(){
 vCell=cell;vCrop=crop;vec4 spot=modelMatrix*vec4(position,1.);vSpot=spot.xyz;
 vec4 mvPosition=viewMatrix*spot;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,
  fragmentShader:`uniform float t;uniform vec4 surfaceWet;uniform vec3 sun,sunColor,topColor,midColor;varying vec4 vCell;varying vec3 vCrop,vSpot;
#include <common>
#include <fog_pars_fragment>
float dice(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(dice(j),dice(j+vec2(1.,0.)),f.x),mix(dice(j+vec2(0.,1.)),dice(j+vec2(1.)),f.x),f.y);}
void main(){
 vec3 eye=cameraPosition-vSpot;float far=length(eye);vec3 v=eye/far,c;
 float mirrored=step(1e-7,surfaceWet.x),row=vCell.y/1.7,fine=fwidth(row),along=vCell.x/1.25,thin=fwidth(along);
 // A breath of wind walks over the fields. Between its patches the water is glass.
 float paw=smoothstep(.5,.78,grain(vSpot.xz*.04+vec2(t*.13,-t*.09))),still=1./(1.+far*.02);
 vec2 p=vSpot.xz,r=vec2(sin(p.x*1.7+p.y*.6+t*1.7)+sin(p.x*.6-p.y*.9-t*.8),sin(p.y*1.9-p.x*.8+t*1.5)+cos(p.y*.5+p.x*.3+t*.7))*(.008+.04*paw)*still;
 vec3 n=normalize(vec3(r.x,1.,r.y)),m=reflect(-v,n);
 // Close by a field shows the blue overhead, further away the glow over the horizon. A
 // gust tips the water, so where it walks one sees blue as well.
 float h=max(m.y,0.)+.2*paw,low=1.-clamp(v.y,0.,1.);
 // The evening alone, a little darker, would be the colour of clay: there is silver in it.
 vec3 sky=mix(midColor*.72+vec3(.18,.24,.32),topColor*2.4+vec3(.04,.12,.21),smoothstep(.01,.3,h));
 float shore=min(min(vCell.x,vCell.z),min(vCell.y,vCell.w)),shine=.5+.5*low*low;
 // Shallow at the edge: there one sees the mud, further in only the sky.
 vec3 bed=mix(vec3(.1,.075,.045),vec3(.015,.035,.05),smoothstep(0.,2.4,shore));
 c=bed+sky*shine*mix(1.,.86,mirrored)*mix(.35,1.,smoothstep(0.,1.,shore));
 float s=max(dot(m,normalize(sun)),0.);c+=sunColor*(pow(s,220.)*(1.4+2.*paw)+pow(s,18.)*.2);
 float wet=mix(.3,.56,smoothstep(0.,1.4,shore))*(1.-.35*paw);
 // Seedlings stand in rows. The lower one looks, the more of them one sees and the less
 // water. Far away the rows close up into one green.
 float tall=.2+.24*low*low,stalk=1.-smoothstep(tall-.14-fine*.5,tall+.02+fine,abs(fract(row)-.5)),plant=mix(.6+.4*(1.-smoothstep(.25,.75,abs(fract(along+floor(row)*.37)-.5)*2.)),.85,clamp(thin*1.4,0.,1.));
 float green=vCrop.x*mix(stalk,.2+.62*low*low,clamp(fine*1.3,0.,1.))*plant*smoothstep(.5,1.6,shore);
 c=mix(c,vec3(.12,.4,.05)*(.6+.7*grain(vec2(floor(row),along*.7)))*(.5+.55*midColor),green);wet*=1.-.85*green;
 // Foam where the falls come down.
 float foam=smoothstep(.42,1.,vCrop.y),drift=grain(p*.38+vec2(t*.22,t*.3))*.55+grain(p*1.1-t*.35)*.3+grain(p*2.7+t*.5)*.15,froth=smoothstep(.86-.62*foam,1.08-.5*foam,drift+.12*foam);
 c=mix(c,vec3(.6,.76,.8)*(.55+.6*midColor),froth*.85);wet*=1.-.8*froth;
 gl_FragColor=vec4(c,1.-wet*mirrored);
 #include <colorspace_fragment>
 #include <fog_fragment>
}`});
 // shine.mjs hands over the colours of the sky.
 material.userData.sky=['sun','sunColor','topColor','midColor'];
 const mesh=new T.Mesh(geometry,material);mesh.name='Flooded fields';parent.add(mesh);
 return {mesh,set(t){material.uniforms.t.value=t}};
}

// --- all of it --------------------------------------------------------------------------------

// `soil` is the material of the high fields: it knows the lamps and the fires near by.
// `more(store)` puts down what stands on these fields.
export function flood(parent,land,ground,soil,more){
 const group=new T.Group();group.name='The flooded terraces';group.userData.dynamic=true;parent.add(group);
 const store=quarry(5,...flooded),sheet=carve(land,store,ground);more?.(store);
 const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});lamp.color=glow;
 for(const [list,paint,name] of [[store.lit,soil,'Terraces '],[store.bright,lamp,'Lights on the terraces ']])for(const [i,{at,tone}] of list.entries()){
  if(!at.length)continue;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3));geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,paint);mesh.name=name+i;mesh.receiveShadow=paint===soil;group.add(mesh);
 }
 return {group,water:mirror(group,sheet)};
}
