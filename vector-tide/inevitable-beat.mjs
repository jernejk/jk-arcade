// One slow beat for the end of the last lap. Whatever shuts, sinks or goes out
// does it on a stroke, and the strokes are counted down: nought is the last one.
// They are places on the road, so a pause, a jump and a photo agree on them.
export const beat=.0088,lastStroke=2.9942;
export const stroke=n=>lastStroke-n*beat;
// How many steps something still has to go that arrives on stroke n. It hangs
// still for most of a beat, then drops, fastest at the moment it stops.
const fall=.34;
export function above(t,p,n){
 const steps=(stroke(n)-p)/beat;
 if(steps<=0)return 0;
 const i=Math.floor(steps),f=steps-i;
 if(f===0)return i;
 return i+(t===0||f>=fall?1:1-(1-f/fall)**2);
}
// Whole before a stroke and gone soon after it. A still is one or the other.
export const spent=(t,p,when,long=.0016)=>{
 if(t===0)return +(p>=when);
 const x=Math.max(0,Math.min(1,(p-when)/long));
 return x*x*(3-2*x);
};
