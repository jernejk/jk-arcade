// The clash on the airfield as one score. The two who fight, the dust, the puddles, the
// people behind the fire engine and the airship in the back all read it, so a chapter jump
// into the middle of the blow finds everybody in the same instant.
//
// Places are metres on the apron: the upright frame of the airport landmark, +X to the
// right of the ride, +Z towards the rider who is coming.
import {Vector3} from './three.mjs';
import {ramp} from './place-road.mjs';

const {sign,max,min,abs,sin,cos,exp,PI}=Math;

// He jumps in between. The armour comes down hard and slides. It fires. The ray leaves the
// shield for the sky, and on its way it cuts a rope.
export const beat={hop:.3742,land:.3798,down:.381,fire:.387,glance:.3893,cut:.3928,step:.3973};
// Four stills before the slow-motion clock below: planted, full contact, the ray
// cutting the rope, and both back at rest. The same frame drives the apron effects.
export function clashFrame(p,t){
 if(t!==0||p>=.401)return p;
 if(p<beat.fire)return .3855;
 if(p<beat.cut)return .3882;
 return p<beat.step?.395:.401;
}

// The ray is on the shield, and for more than half a second the ride goes on while the
// apron nearly stands still: sparks hang, drops hang. Then it all catches up.
export const held=p=>p-.0026*ramp(p,.3882,.3922)*(1-ramp(p,.3922,.3982));
// How far the armour has slid on its heels, and how far the ray has pushed the shield.
export const slid=q=>ramp(q,beat.down,.3855);
export const shoved=q=>q>beat.fire?1-exp((beat.fire-q)/.0011):0;

// The concrete is flat between the two and falls away to either end.
export const deck=z=>sign(z)*max(0,abs(z)-16)*.037;

// Where the soles are: the armour where it comes down and where its slide ends, the shield
// where he lands and where the push leaves him.
export const soles={
 armour:[[[-47.9,-1.5],[-40,4.5]],[[-32.4,-9.2],[-24.3,-3.1]]],
 shield:[[[24.4,-3.5],[28.7,-3.4]],[[43.1,3],[47.7,2.1]]]
};

// The airship: a hundred and fifty metres of somebody else's post, its tail at +X. It rises
// on two ropes while everybody looks the other way. When the rope at its tail goes, the tail
// swings up, as slowly as something of that size does, and it drifts off.
export const winch=[new Vector3(66,deck(-256),-256),new Vector3(-62,deck(-256),-256)];
export const loose=q=>max(0,(q-beat.cut)*161);
export function parcel(q,t=0,out={}){
 const up=ramp(q,.316,.386),s=loose(q),free=1-exp(-s*.3);
 out.x=4+5*up-34*free*free+1.2*sin(t*.21);out.y=84+112*up+20*free+1.4*sin(t*.33);out.z=-330-40*free*free;
 out.yaw=.16+.14*free;out.pitch=-.03+.02*sin(t*.27)+.46*(1-cos(PI*min(1,s/2.3)))*.5;out.roll=.02*sin(t*.4)+.05*free;
 return out;
}
// Where the ropes leave the hull, tail first.
export const hooks=[[47,-15.5,0],[-47,-15.5,0]];
const turn={},one=new Vector3();
export function hook(i,q,t=0,out=new Vector3()){
 const {x,y,z,yaw,pitch,roll}=parcel(q,t,turn),[a,b,c]=hooks[i];
 // Turned like an Euler of the order YZX. Pitch lifts the tail.
 const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
 const y1=b*cr-c*sr,z1=b*sr+c*cr,x2=a*cp-y1*sp,y2=a*sp+y1*cp;
 return out.set(x+x2*cy+z1*sy,y+y2,z+z1*cy-x2*sy);
}
// The ray gets it here, so much of the way down.
export const severed=.16;
export const nick=hook(0,beat.cut).lerp(winch[0],severed);

// Which way the ray leaves the shield at `from`: up, over his shoulder, and out over the
// field to the rope.
const rise=new Vector3(-.5,.82,.28).normalize(),over=new Vector3(-.55,.78,-.35).normalize();
export function thrown(q,from,out){
 const u=ramp(q,beat.glance+.0002,beat.cut);
 one.subVectors(nick,from).normalize();
 return out.copy(rise).multiplyScalar((1-u)*(1-u)).addScaledVector(over,2*u*(1-u)).addScaledVector(one,u*u).normalize();
}
