import {Vector3, CatmullRomCurve3, Quaternion, Matrix4} from './three.mjs';
import {route as chongqing} from './route-chongqing.mjs';
import {route as sf} from './route-sf.mjs';
import {route as melbourne} from './route-melbourne.mjs';
import {route as sydney} from './route-sydney.mjs';
import {route as asgard} from './route-asgard.mjs';
import {route as wakanda} from './route-wakanda.mjs';
import {route as atlantis} from './route-atlantis.mjs';
import {route as moonRoute,moonViews,moonPost} from './route-moon.mjs';
import {moon} from './world-moon.mjs';

// Each control point is [east,south,height,width].
const city=[[0,0,20],[0,-125,20],[0,-260,20]];
export function track(id,name,region,tag,colors,nodes,night=false) {
  const [a,b,c,fog,sea,accent]=colors.split(' ').map(s=>'#'+s);
  return {id,name,region,tag,sky:[a,b,c],fog,sea,accent,nodes,night,seed:id.split('').reduce((s,c)=>Math.imul(31,s)+c.charCodeAt(0)|0,0)};
}
// Append only. Time trials, victories and the selected circuit use these indices.
export const tracks=[
 track('brisbane','Riverlight','Brisbane · Australia','Cross the Story Bridge at golden hour','493087 ff8d74 ffeaa0 f8af9c 1c687c 69ffeb',[
 ...city,[4,-348,21],[100,-473,29,31],[265,-470,41],[389,-395,34],[418,-280,22],[360,-166,14],[365,-52,12,32],[462,60,14],[474,191,26],[367,293,42],[194,267,39],[112,325,27],[17,334,21,30],[0,159,20]]),
 track('lagoon','Atoll Sprint','Motu · South Pacific','Skim the shallows, climb the headland','168ceb 99fdea fff6cb 95e8e7 04b9b5 ffed74',[
 [0,0,10],[0,-187,9],[97,-354,17],[258,-380,39],[361,-276,51],[352,-127,30,31],[222,22,10],[235,148,8],[392,196,10],[503,281,18],[455,437,31,32],[234,495,21],[78,414,12],[23,238,9]]),
 track('maribor','Drava Gold','Maribor · Slovenia','Fly from Lent into the vineyard hills','448adb ffe9bc fff7d3 ffdbb4 388892 ffd770',[
 ...city,[0,-351,19],[-73,-465,25],[-244,-470,44],[-373,-386,66,32],[-425,-237,60],[-330,-120,37],[-199,-62,31],[-165,64,20],[-302,161,12],[-368,275,17,30],[-236,384,39],[-66,339,34],[-2,225,20],[0,118,20]]),
 track('frost','Polar Echo','Svalbard · Norway','Chase the aurora through glacial ice','111647 647ccd b7faff 8392d4 124f78 72ffff',[
 [0,0,25],[0,-195,15],[73,-350,11],[196,-405,20],[355,-350,39,33],[482,-377,38],[582,-308,24],[526,-160,14],[361,-123,15],[270,-38,35],[318,60,62],[453,150,70,31],[417,263,48],[229,330,19],[64,255,14],[0,142,24]],true),
 track('tokyo','Midnight Loop','Tokyo · Japan','From the bay to the electric district','160946 ba3184 ffb95f 784479 191149 ff6bb6',[
 ...city,[0,-365,20],[84,-466,29],[216,-422,31],[238,-315,23],[319,-261,14],[470,-316,19],[586,-211,38,31],[551,-68,48],[410,-12,41],[359,115,30],[372,263,18],[263,405,12,29],[151,371,12],[76,286,22],[3,238,23],[0,121,20]],true),
 track('forge','Cinder Run','Caldera · Io','Dive from the rim through the foundry','340f33 ff6629 ffce67 b44746 e94518 ffee65',[
 [0,0,33],[0,-152,36],[-52,-317,59],[-193,-410,76],[-328,-318,39,32],[-333,-138,14],[-241,-41,18],[-224,45,37],[-335,87,54],[-499,32,40],[-587,160,18,30],[-515,302,15],[-302,339,39],[-136,263,66],[-65,147,45]],true),
 track('circuit','Light Shift','Sector 08 · Digital','Thread the bends inside a light engine','030220 192361 77cfff 222560 0a1031 4afff9',[
 [0,0,16],[0,-220,16],[76,-342,20],[232,-338,25],[317,-254,21],[314,-105,13],[399,-55,11],[490,-153,17],[597,-122,26],[671,66,38],[611,190,20],[424,182,13],[280,275,14],[166,265,39],[107,186,51],[37,159,47],[0,99,27]],true),
 track('canyon','Copper Wind','Red Mesa · Arizona','Slingshot across the sandstone basin','177ed2 ffaf74 fff5af eda985 ae4d26 8efae4',[
 [0,0,19],[0,-220,10],[-61,-368,21],[-205,-406,53],[-307,-300,68],[-310,-170,40],[-389,-97,20],[-567,-116,10],[-694,-15,16],[-614,106,12],[-419,94,18],[-336,202,38],[-434,342,56],[-351,441,42],[-137,359,16],[-11,236,23]]),
 track('haven','Evergreen','Hanging gardens · Arcadia','Climb the garden terraces to the summit','4488e1 9ff8e6 fffaaa ade6d9 41a79f fde36b',[
 [0,0,16],[0,-171,32],[22,-315,60],[186,-388,86,32],[305,-277,75],[270,-158,59],[194,-21,56],[265,43,39],[419,-24,24],[533,81,15],[547,223,11],[423,293,21],[331,214,36],[214,255,54],[159,387,41],[32,353,21],[-16,187,17]]),
 track('cloud','Sun Sail','Stratosphere · Venus','Race through a fleet above the clouds','826ad8 ffcbae fff5c9 f5cde6 e9adca ffce55',[
 [0,0,56],[0,-203,82],[-92,-340,97],[-224,-331,86],[-269,-160,34],[-376,-66,12],[-508,-161,20],[-642,-80,48],[-604,81,79],[-470,188,66],[-270,140,36],[-216,230,20],[-274,366,10],[-158,478,16],[12,354,51],[29,167,66]]),
 track('nexus','New Intelligence','The machine city · Nexus','Follow the pulse of a city that thinks','121347 5075b6 abfffe 48549b 132954 beff79',[
 [0,0,26],[0,-223,18],[80,-347,18],[205,-333,38],[264,-219,59],[397,-155,67],[530,-211,49],[635,-120,30],[597,27,19],[444,61,15],[346,-15,26],[221,55,28],[305,161,48],[449,231,69],[385,354,60],[228,407,33],[136,313,11],[37,228,12]],true),
 track('prism','Infinite Spectrum','Beyond orbit · Prism','Ride the colours to the edge of the sky','100832 503778 ffd1fe 503578 190f3a ff83db',[
 [0,0,61],[0,-175,37],[-110,-293,11],[-255,-202,23],[-251,-42,58],[-146,77,92],[-212,174,87],[-354,152,58],[-449,38,38],[-535,-145,12],[-675,-124,10],[-744,24,47],[-660,185,93],[-525,335,100],[-359,397,60],[-169,351,22],[-59,247,31]],true)
 ,track('celje','Three Stars','Celje · Slovenia','Ride the double crest above Nova vas','342571 ed8293 ffe3a2 e9abb1 287189 ffc558',[
 [0,0,13],[0,-149,12],[-19,-275,16],[-142,-363,26,31],
 // Up over the school, dip, one last rise, then the long drop into town.
 [-303,-391,94],[-420,-393,70],[-517,-361,82,29],[-658,-292,17],
 [-732,-179,12,31],[-691,-66,17],[-557,12,22],[-528,150,13],
 [-666,262,12,30],[-650,391,16],[-468,431,23],[-339,345,34,31],
 [-307,194,20],[-177,161,14],[-90,263,22,30],[10,201,15],[0,103,13]]),
 // North through the galleries, east past the screens, back along Hamilton Road.
 track('chermside','Northside Rush','Chermside · Brisbane North','Thread the galleries and chase the last bus','292077 f79291 ffe391 da99b4 255264 59f7d5',[
 [0,0,15],[0,-105,15],[0,-245,15],[0,-340,15],[42,-420,20,30],
 [149,-450,24],[250,-450,24],[380,-450,24],[477,-450,24],
 [594,-486,38,30],[686,-582,54,31],[819,-590,49],[877,-485,25,31],
 [834,-380,17],[713,-314,13,30],[685,-204,15],[791,-132,27,30],
 [887,-57,39,31],[916,77,26],[813,174,16,31],[674,142,12],
 [584,138,10],[486,168,12],[395,168,12],[242,168,12],
 [130,168,12],[36,144,12,31],[0,87,14]]),
 track('valley','Valley After Dark','Fortitude Valley · Brisbane','Leave the music strip for the Gateway crest','100e37 932e81 f48e83 865596 11315d ffaf44',[
 [0,0,14],[0,-119,14],[0,-260,14],[0,-401,14],[52,-492,19,31],
 [166,-502,23],[255,-399,33,31],[379,-377,24],[478,-468,16,31],
 [556,-568,14],[700,-591,21,29],[790,-511,24],[800,-406,27],
 [800,-282,47],[800,-91,78,28],[800,74,52],[800,188,30],
 [763,288,19,31],[665,325,13],[574,271,10,30],[483,226,7],
 [383,232,7],[270,349,13,31],[137,374,22],[36,301,29,32],[0,160,18]],true),
 // Two ages of one neighbourhood, mirrored around the twin meridian gates.
 track('clock','Second Hand City','Meridian · 1964 / 2164','Cross the hour and chase a city into the sky','291556 da5689 ffd692 765480 184965 5dfbe3',[
 [0,0,13],[0,-126,13],[0,-214,14],[36,-282,16,30],[119,-312,18],[204,-312,18],
 [300,-312,18],[396,-312,18],[481,-312,19],[567,-286,34,30],[604,-213,68],
 [591,-112,94],[683,-49,83,32],[794,-73,64],[875,10,77,31],[841,138,99],
 [710,179,89],[627,218,65],[564,282,30,30],[481,312,18],[396,312,18],
 [300,312,18],[204,312,18],[119,312,19],[22,324,27,30],[-95,403,49],
 [-222,385,60,31],[-307,254,45],[-298,95,26],[-174,61,16,31],
 [-98,160,18],[-13,133,13,31],[0,68,13]],true),
 track(...chongqing),
 track(...sf),
 track(...melbourne),
 track(...sydney),
 track(...asgard),
 track(...atlantis),
 track(...wakanda),
 {...track(...moonRoute),scenery:moon,tourStops:moonViews,fogDensity:.00106,cameo:moonPost}
];
// The road of Riverlight, corner for corner, through the town that Brisbane dreams of.
// Its seed keeps every lot in place; the evening is further gone and the rails glow pink.
tracks.push({...tracks[0],id:'dream',name:'Dream Brisbane',tag:'The road you know, the town you dreamt',
 sky:['#33258c','#f0689f','#ffd9b8'],fog:'#e58fb4',sea:'#23548f',accent:'#ff9df0'});

export function wrap(s,l){
  // Just below zero, adding a lap can round up to the excluded endpoint.
  const d=s-l*Math.floor(s/l);
  return d>=l?0:d;
}
export function rand(seed) {
  return ()=>{seed=seed+0x6d2b79f5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
}

export function buildCourse(def) {
  const nodes=def.nodes;
  const spline=new CatmullRomCurve3(nodes.map(([x,z,y])=>new Vector3(x,y,z)),true);
  spline.arcLengthDivisions=nodes.length*80;
  const length=spline.getLength(), count=Math.ceil(length/2), step=length/count;
  const positions=Array.from({length:count},(_,i)=>spline.getPointAt(i/count));
  const pos=i=>positions[wrap(i,count)];
  const widths=Float32Array.from(positions,(_,i)=>{
    const f=spline.getUtoTmapping(i/count)*nodes.length, k=Math.floor(f);
    return (nodes[k][3]||26)*(1-f+k)+(nodes[(k+1)%nodes.length][3]||26)*(f-k);
  });
  const dirs=positions.map((_,i)=>pos(i+2).clone().sub(pos(i-2)).normalize());
  const headings=dirs.map(v=>Math.atan2(v.x,-v.z));
  const delta=(i,d)=>{const a=headings[wrap(i+d,count)]-headings[wrap(i-d,count)];return Math.atan2(Math.sin(a),Math.cos(a))/(2*d*step)};
  const curves=Float32Array.from(positions,(_,i)=>(delta(i,3)+delta(i,6)+delta(i,9))/3);
  const banks=Float32Array.from(positions,(_,i)=>Math.atan(delta(i,19)*(def.id==='prism'?41:26)));
  const frames=dirs.map((v,i)=>{
    const r=new Vector3(-v.z,0,v.x).normalize().applyAxisAngle(v,banks[i]);
    return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(r,r.clone().cross(v),v.clone().negate()));
  });
  function at(s,x=0,h=0){
    const k=wrap(s/step,count), i=Math.floor(k), j=(i+1)%count, f=k-i;
    const q=frames[i].clone().slerp(frames[j],f);
    const right=new Vector3(1,0,0).applyQuaternion(q);
    const up=new Vector3(0,1,0).applyQuaternion(q);
    const p=pos(i).clone().lerp(pos(j),f).addScaledVector(right,x).addScaledVector(up,h);
    return {p,q,right,up,forward:new Vector3(0,0,-1).applyQuaternion(q),width:widths[i]*(1-f)+widths[j]*f,bank:banks[i]*(1-f)+banks[j]*f,curve:curves[i]*(1-f)+curves[j]*f};
  }
  return {...def,length,step,count,positions,curves,widths,banks,at,point:(t,x,h)=>at(t*length,x,h),index:s=>wrap(Math.round(s/step),count)};
}

// Preserve the physical landmarks. Turn the racing frame through 180° about
// its local normal, exchanging left and right and placing the apexes backwards.
export function reverseCourse(base){
  const {count,length}=base;
  const flip=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.PI);
  const at=(s,x=0,h=0)=>{
    const f=base.at(-s,-x,h);
    f.forward.negate();f.right.negate();f.q.multiply(flip);
    f.curve*=-1;f.bank*=-1;
    return f;
  };
  const rev=(field,sign)=>Float32Array.from({length:count},(_,i)=>sign*field[(count-i)%count]);
  return {...base,reverse:true,base,at,point:(t,x,h)=>at(t*length,x,h),
    positions:base.positions.map((_,i)=>base.positions[(count-i)%count]),
    curves:rev(base.curves,-1),banks:rev(base.banks,-1),widths:rev(base.widths,1)};
}
