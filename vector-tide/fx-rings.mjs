// Rings of light in one draw: the punch behind a boost, the snap of a drift, a
// knock, the hoops of the draft and of the Tractor. Each ship punches its own
// shape through the air. A ring is described anew every frame from its age, so
// the same moment always gives the same picture.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'
import { batch, glaze, paint } from './fx-batch.mjs'

const segments=48
// The first eight belong to the ships, in the order of `pilots`.
// A pool is a filled disc of light: give it a band as wide as its radius.
export const shapes={ plain:8, star:9, arcs:10, dashes:11, pool:12, gate:13 }

export function rings(root,name,capacity) {
  const position=[],index=[]
  for (let i=0;i<=segments;i++) {
    position.push(i/segments,-1,0,i/segments,1,0)
    if (i) {const k=i*2;index.push(k-2,k-1,k,k,k-1,k+1)}
  }
  const material=new T.ShaderMaterial({
    uniforms:{glow:flareValue},
    vertexShader:`
      attribute vec4 centre;   // place and radius
      attribute vec4 across;   // first axis and half the width of the band
      attribute vec4 over;     // second axis, the shape, and behind the point its height above the deck
      attribute vec4 tone;     // colour in display values, opacity
      attribute vec4 turn;     // angle, how white it is, share of the circle, how solid
      varying vec4 color, extra;
      varying vec2 at;         // turns around the ring, place across the band
      varying float look, size;
      float corners(float a,float n) {
        float k=6.28318/n;
        return cos(k*.5)/cos(mod(a,k)-k*.5);
      }
      void main() {
        float a=(position.x-.5)*6.28318*turn.z,r=1.;
        look=floor(over.w);
        if (look==0.) r=corners(a,6.);
        else if (look==1.) r=1.+.13*(abs(fract(position.x*12.)*2.-1.)-.5);
        else if (look==3.) r=1./(abs(cos(a))/1.06+abs(sin(a))/(a>0.?.92:1.34));   // short above, long below
        else if (look==5.) r=1.+.34*(fract(position.x*2.)-.5);
        else if (look==7.||look==13.) r=mix(1.,min(1.25,1./max(abs(cos(a)),abs(sin(a)))),.75);
        else if (look==9.) r=1.+.34*pow(abs(cos(a*2.5)),6.);
        a+=turn.x;
        vec2 dir=vec2(cos(a),sin(a));
        float far=max(0.,centre.w*r+position.y*across.w);
        vec3 p=centre.xyz+(across.xyz*dir.x+over.xyz*dir.y)*far;
        vec4 view=viewMatrix*vec4(p,1.);
        at=vec2(position.x,position.y);size=centre.w/max(.01,across.w);
        // A ring that rolls past the lens dissolves before it fills the view.
        color=vec4(tone.rgb,tone.a*smoothstep(1.5,5.,-view.z));
        // One that stands on the road melts into it. The deck would cut it off.
        float high=(over.w-look)*4.;
        if (high>0.) color.a*=smoothstep(.0,.75,high+dir.y*far*length(over.xyz));
        extra=turn;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`${glaze}
      varying vec4 color, extra;
      varying vec2 at;
      varying float look, size;
      float soft(float d,float w) {return exp(-d*d/(w*w));}
      void main() {
        float x=at.y,a=at.x,line=soft(x,.20),body=.46*(1.-x*x)*(1.-x*x),shine=-1.,solid=extra.w,alpha=color.a;
        int kind=int(look+.5);
        vec3 tone=color.rgb;
        if (kind==0) line=soft(x-.30,.17)+.8*soft(x+.40,.11);                     // two ruled hexagons
        else if (kind==1) {line=soft(x,.24);body*=1.5;}                            // teeth
        else if (kind==2) {                                                        // a corona
          float ray=.5+.5*cos(a*6.28318*20.);
          line=.85*soft(x+.3,.22)+.75*ray*ray*fall(-.2,1.,x)*step(-.3,x);body*=1.8;
        } else if (kind==3) {                                                      // a kite on two strings
          float q=abs(fract(a*4.+.5)-.5);
          line=(soft(x-.18,.19)+.60*soft(x+.55,.12))*mix(1.,.62,smoothstep(.0,.5,q))+soft(q,.045)*soft(x-.1,.6);
          body*=.7+1.2*fall(.0,.34,q);
        } else if (kind==4) {                                                      // gumballs in two flavours
          // The light on each ball comes from the upper left, wherever it hangs.
          float n=14.,t=(a-.5)*6.28318*extra.z+extra.x;
          vec2 q=vec2((fract(a*n)-.5)*size*6.28318/n,x),lamp=vec2(.36*sin(t)+.42*cos(t),-.36*cos(t)+.42*sin(t));
          // They get smaller at the end: a ball you can see through looks like mud.
          float grow=sqrt(alpha),d=length(q)/max(grow,.05),far=length(q/max(grow,.05)-lamp);
          line=fall(.84,.96,d);body=0.;alpha=min(1.,alpha*6.);solid=max(solid,.9);
          if (mod(floor(a*n),2.)>.5) tone=mix(tone.rbg,tone,.2);
          shine=fall(.14,.40,far);
          tone=mix(tone,vec3(1.),.18*fall(.2,1.,far))*(1.-.30*smoothstep(.7,1.5,far));
        } else if (kind==5) {                                                      // two arms of a whirlpool
          float f=fract(a*2.),arm=smoothstep(0.,.45,f)*fall(.90,1.,f);
          line=soft(x,.22)*arm*1.1;body*=arm;
        }
        else if (kind==6) {line=soft(x-.45,.10)+soft(x+.45,.10);body*=1.3;}        // two halos
        else if (kind==7) line=soft(abs(fract(x*1.5+.25)-.5),.16)*(1.-x*x);        // combed
        else if (kind==9) {line=soft(x,.30);body*=1.6;}
        else if (kind==10) line=soft(x,.20)*smoothstep(.02,.10,abs(fract(a*3.)-.5));
        else if (kind==11) line=soft(x,.22)*smoothstep(.18,.24,abs(fract(a*12.)-.5));
        else if (kind==12) {float r=max(0.,.5-.5*x);line=pow(r,7.);body=r*r*(.55+.45*r);}
        // An open ring thins out towards its ends.
        float ends=extra.z<.999?smoothstep(0.,.22,.5-abs(a-.5)):1.;
        line=clamp(line,0.,1.);
        float white=shine<0.?line*extra.y:shine;
        glaze(mix(tone,vec3(1.),white),max(line*.7,white),(line+body)*alpha*ends,solid);
      }`,
    ...paint
  })
  const all=batch(root,name,{position:[position,3],index},['centre','across','over','tone','turn'],capacity,material),{mesh,data}=all
  // `right` and `up` span the ring. `band` is half its width in metres, `high` the
  // height of the middle of a standing ring above the deck.
  function ring(p,right,up,radius,band,shape,color,alpha,{angle=0,white=.7,share=1,solid=.3,high=0}=plain) {
    if (alpha<.004) return
    let k=all.next()
    if (k<0) return
    data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=radius
    data[k++]=right.x;data[k++]=right.y;data[k++]=right.z;data[k++]=band
    data[k++]=up.x;data[k++]=up.y;data[k++]=up.z;data[k++]=shape+(high?Math.min(.99,Math.max(.004,high/4)):0)
    data[k++]=color.r;data[k++]=color.g;data[k++]=color.b;data[k++]=alpha
    data[k++]=angle;data[k++]=white;data[k++]=share;data[k++]=solid
  }
  return {mesh,ring,commit:all.commit}
}
const plain={}
