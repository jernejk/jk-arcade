// One small bird, and whom it brings along.
//
// After the snap nothing lives in the mine any more but its canary. It sits on one of the
// last lamps that burn, stays a little ahead of the dark, is at the doors before they open,
// and comes down where people look for each other. At the end of the lap, when the last
// bridge wakes up, it is back, and with it the pigeons of the town, to show the rider the way
// through the light. On Clockmakers' Row they all sit down on the roofs.
import {Matrix4,Vector3} from './three.mjs';
import {ground,heading,lapTime,place,ramp,troupe} from './place-kit.mjs';
import {birds,flock} from './place-beasts.mjs';
import {contact} from './doom-return.mjs';
import {noticeboard} from './place-quiet.mjs';

const {sin,cos,max,min,atan2}=Math,U=2.6;
export const canary={a:0xffd52e,b:0xfff3b8,c:0xffd52e};

// Where a bird is, and when: a list of [story distance, p, x, h, how it flies from there].
// The line between two of them is a curve, flown as fast as it takes.
export function flight(course,marks){
 const at=i=>marks[max(0,min(marks.length-1,i))],curve=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
 return marks.slice(1).map(([when],i)=>{
  const from=at(i),to=[1/3,2/3,1].map(u=>[1,2,3].map(k=>curve(at(i-1)[k],from[k],at(i+1)[k],at(i+2)[k],u)));
  let long=0,last=ground(course,...from.slice(1,4));
  for(const q of to){const next=ground(course,...q);long+=last.distanceTo(next);last=next}
  return {p:from[0],do:from[4]??'flap',to,speed:long/((when-from[0])*lapTime)};
 });
}

// Its places in the mine: in the gable of a frame, under the beams, and between the two doors
// of the van. On the way it flies through the gold dust, and takes one grain of it along.
export function theCanary(context){
 const {course}=context,town=place(context,'The canary',{from:.7,to:.7915,seed:3}),beam=[.73096,1.1,18.68],board=noticeboard(course),way=[
  [.7246,...beam],[.7268,.7336,-5,14.6],[.73,.7365,-10.5,13.1],[.734,.7398,-8,13.1],
  // Lights out. It is not afraid of that.
  [.738,.7435,0,12.8,'glide'],[.742,.7474,7,12.5,'glide'],[.746,.7514,6,12.5,'glide'],[.7485,.754,-1,13.2],[.7515,.757,-6,13.8],[.755,.7604,3,14.5],
  [.758,.7634,2,14,'glide'],[.76,.7656,-1,14.5],[.763,.7694,-6,19],[.7672,.775,3,24],[.7722,.7802,22,22],[.7765,...board]
 ];
 const step=town.folk('The canary of the mine',[{at:beam,yaw:-.3,home:.75,size:4.6,phase:0,tempo:1,acts:[{do:'perch'},...flight(course,way),{p:.7765,do:'perch',yaw:heading(course,board[0])-heading(course,beam[0])-.5}]}],{shape:birds(),wardrobe:[canary]});
 const grain=town.actor('A grain of gold',s=>{for(const [a,b,z,tone] of [[1,.16,0,'#ffe89c'],[.16,1,.02,'#ffe89c'],[.24,.24,.04,'#fffbe6']])s.face(tone,[-a,0,z],[0,-b,z],[a,0,z],[0,b,z])}),light=town.light('#ff9a4a',30);
 // A speck of light, not a thing: the rider may fly right through it.
 for(const part of grain.children)part.userData.opticalOnly=true;
 town.close();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  step(t,p);
  // Lamplight as long as there is any. Later on it has a light of its own.
  const found=ramp(p,.7452,.7475),lamps=ramp(p,.703,.712)*(1-ramp(p,.7312,.7352)),{at}=step.where(0,p),{forward,right}=course.point(p);
  // It shines on the side that the rider sees.
  light.power=2.4*lamps+1.7*found;light.color.set(found?'#ffd98a':'#ff9a4a');
  light.position.copy(at).addScaledVector(forward,-4);light.position.y-=1.5;
  // On the way it hangs under the bird. In the end it stands on the board, for everybody who looks.
  const set=ramp(p,.7753,.7767);
  grain.visible=found>0;grain.position.copy(at).addScaledVector(right,1.2*set);grain.position.y+=-1.5+2.1*set;
  grain.rotation.set(0,atan2(-forward.x,-forward.z),.3*sin(t*2.1)*(1-set));grain.scale.setScalar(.7*found*(1+.12*sin(t*5)));
  return true;
 };
}

// Pigeons wait on the arch of the first gate until the spark. Lap 1 and lap 2 both ask for
// this flight: whoever is in the light with the rider before the line is there after it.
export function throughTheLight({course,company}){
 const gate=course.point(.958),frame=new Matrix4().compose(gate.p,gate.q,new Vector3(1,1,1)),metre=1/course.length;
 // On a roof of the Row: where the house is, which way it looks, and a spot on it.
 const roof=(p,x,yaw,[a,b,c],look=0)=>({to:[p+(a*sin(yaw)-c*cos(yaw))*U*metre,x+(a*cos(yaw)+c*sin(yaw))*U,-.6+b*U],yaw:yaw+look});
 // The shut shops have a ledge along the front that is wide enough for a pigeon.
 const low=side=>roof(1.0251,27.4,-.86,[side*1.2,4.21,.04],side*.5),high=side=>roof(1.0279,27.4,-.8,[side*1.45,5.63,.04],side*.6),frameTop=x=>roof(1.0332,25.6,-.62,[x,3.79,0],x);
 const roofs=[low(1),roof(1.0309,-27.2,1.27,[1.2,4.21,.04]),high(-1),roof(1.0204,23,-.2,[0,4.38,0],.6),frameTop(-.9),roof(1.0407,26.8,-.8,[-1.3,5.63,.04]),low(-1),frameTop(.5),high(1),roof(1.0306,26.6,-.74,[0,7.05,.04],.2)];
 const people=roofs.map(({to:end,yaw},i)=>{
  // The last one is the canary. It was not on the arch, it comes from behind.
  const lead=i===9,a=.62+i*.235,x=lead?3:31*cos(a),h=lead?16:19+31*sin(a)+2.5,d=i%2?1:-1,rank=1+(i>>1),off=lead?.9405:contact+.0002+.00035*(i*4%9),from=lead?.936:.958;
  const by=(when,k,far,lift,how)=>[when,when+(lead?far[1]:far[0]+3.4-2.5*rank)*metre,(lead?-2:-2+d*(.6+1.75*rank))+.9*sin(i*2.1+k*1.7),lift+(lead?0:.45*rank)+.7*sin(i*1.3+k*2.3),how];
  const marks=[[off,from,x,h],...(lead?[[.9475,.9489,1,15]]:[[.9475+.0004*(i%4),.9648+.0004*i,x*.55+d*2,31-i%3*2],[.956,.956+74*metre,x*.2+d*2,24]]),
   by(.965,1,[50,40],17.6),by(.9755,2,[37,32],15),by(.986,3,[24,18],13.8),by(.9945,4,[17,9],13.3),by(1.001,5,[16,8],13.3,i%3===1?'glide':'flap'),by(1.0065,6,[20,12],13.8),by(1.011,7,[30,24],17)];
  // Whoever lives nearest is home first.
  const [,q,y,z]=marks.at(-1),down=1.011+ground(course,q,y,z).distanceTo(ground(course,...end))*1.12/46/lapTime,mix=(u,v,w)=>u+(v-u)*w;
  marks.push([mix(1.011,down,.55),mix(q,end[0],.6),mix(y,end[1],.5),max(z,end[2])+4],[down,...end]);
  return {at:[from,x,h],world:lead?undefined:new Vector3(x,h,.5).applyMatrix4(frame),yaw:lead?Math.PI:i*1.3,look:lead?6:i%6,size:lead?4:3.6+.3*(i%3),...(lead?{when:[off,1.046]}:{}),
   acts:[{do:lead?'flap':i%3?'perch':'peck'},...flight(course,marks),{p:down,do:i%4===3||lead?'peck':'perch',yaw:heading(course,end[0])-heading(course,from)+yaw}]};
 });
 // They sit there from the cut to the yard on.
 return troupe(company,course,[{when:[.891,1.046],home:.937,looks:[...flock.pigeon,...flock.gull,canary],people}],{shape:birds(),wardrobe:[],seed:53});
}
