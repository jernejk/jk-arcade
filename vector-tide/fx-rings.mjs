// Rings of light in one draw: the punch behind a boost, the snap of a drift, a
// knock, the hoops of the draft and of the Tractor. Each ship punches its own
// shape through the air. A ring is described anew every frame from its age, so
// the same moment always gives the same picture.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'

const floats=20, segments=48
// The first eight belong to the ships, in the order of `pilots`.
export const shapes={ plain:8, star:9, arcs:10, dashes:11 }

export function rings(root,name,capacity) {
  const data=new Float32Array(capacity*floats)
  const buffer=new T.InstancedInterleavedBuffer(data,floats,1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry(),position=[],ids=[]
  for (let i=0;i<=segments;i++) {
    position.push(i/segments,-1,0,i/segments,1,0)
    if (i) {const k=i*2;ids.push(k-2,k-1,k,k,k-1,k+1)}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setIndex(ids)
  ;['centre','across','over','tone','turn'].forEach((key,i)=>geo.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,4*i)))
  geo.instanceCount=0
  const material=new T.ShaderMaterial({
    uniforms:{glow:glowValue},
    vertexShader:`
      attribute vec4 centre;   // place and radius
      attribute vec4 across;   // first axis and half the width of the band
      attribute vec4 over;     // second axis and the shape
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
        look=over.w;
        if (look==0.) r=corners(a,6.);
        else if (look==1.) r=1.+.13*(abs(fract(position.x*12.)*2.-1.)-.5);
        else if (look==3.) r=corners(a,4.)*.94;
        else if (look==5.) r=1.+.34*(fract(position.x*2.)-.5);
        else if (look==7.) r=mix(1.,min(1.25,1./max(abs(cos(a)),abs(sin(a)))),.75);
        else if (look==9.) r=1.+.34*pow(abs(cos(a*2.5)),6.);
        a+=turn.x;
        vec2 dir=vec2(cos(a),sin(a));
        float far=max(0.,centre.w*r+position.y*across.w);
        vec3 p=centre.xyz+(across.xyz*dir.x+over.xyz*dir.y)*far;
        vec4 view=viewMatrix*vec4(p,1.);
        at=vec2(position.x,position.y);size=centre.w/max(.01,across.w);
        // A ring that rolls past the lens dissolves before it fills the view.
        color=vec4(tone.rgb,tone.a*smoothstep(1.5,5.,-view.z));
        extra=turn;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform float glow;
      varying vec4 color, extra;
      varying vec2 at;
      varying float look, size;
      float soft(float d,float w) {return exp(-d*d/(w*w));}
      void main() {
        float x=at.y,a=at.x,line=soft(x,.20),body=.46*(1.-x*x)*(1.-x*x);
        if (look==0.) line=soft(x-.30,.17)+.8*soft(x+.40,.11);                    // two ruled hexagons
        else if (look==1.) {line=soft(x,.24);body*=1.5;}                           // teeth
        else if (look==2.) {                                                       // a corona
          float ray=.5+.5*cos(a*6.28318*20.);
          line=.85*soft(x+.3,.22)+.75*ray*ray*smoothstep(1.,-.2,x)*step(-.3,x);body*=1.8;
        } else if (look==3.) {                                                     // a kite with bows
          float corner=.5+.5*cos(a*6.28318*4.);
          line=soft(x,.15)+smoothstep(.12,.0,abs(abs(fract(a*4.+.5)-.5)-abs(x)*.13)-.015)*step(abs(fract(a*4.+.5)-.5),.13)*.9;
          body*=.4+.6*corner;
        } else if (look==4.) {                                                     // gumballs
          float n=14.,d=length(vec2((fract(a*n)-.5)*size*6.28318/n,x));
          line=smoothstep(.92,.62,d)*(.62+.38*smoothstep(.2,.6,d));body*=.35;
        } else if (look==5.) {                                                     // two arms of a whirlpool
          float f=fract(a*2.),arm=smoothstep(0.,.45,f)*smoothstep(1.,.90,f);
          line=soft(x,.22)*arm*1.1;body*=arm;
        }
        else if (look==6.) {line=soft(x-.45,.10)+soft(x+.45,.10);body*=1.3;}       // two halos
        else if (look==7.) line=soft(abs(fract(x*1.5+.25)-.5)-.0,.16)*(1.-x*x);    // combed
        else if (look==9.) {line=soft(x,.30);body*=1.6;}
        else if (look==10.) line=soft(x,.20)*smoothstep(.02,.10,abs(fract(a*3.)-.5));
        else if (look==11.) line=soft(x,.22)*smoothstep(.18,.24,abs(fract(a*12.)-.5));
        // An open ring thins out towards its ends.
        float ends=extra.z<.999?smoothstep(0.,.22,.5-abs(a-.5)):1.;
        float k=clamp((line+body)*color.a*ends,0.,1.);
        if (k<.004) discard;
        vec3 c=mix(color.rgb,vec3(1.),clamp(line,0.,1.)*extra.y);
        gl_FragColor=vec4(pow(c,vec3(2.2))*mix(1.,glow,clamp(line,0.,1.)*.7),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*k,k*extra.w);
      }`,
    transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.NormalBlending,toneMapped:false,side:T.DoubleSide
  })
  material.forceSinglePass=true
  const mesh=new T.Mesh(geo,material)
  mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=3;mesh.visible=false
  root.add(mesh)
  let n=0
  // `right` and `up` span the ring. `band` is half its width in metres.
  function ring(p,right,up,radius,band,shape,color,alpha,{angle=0,white=.7,share=1,solid=.3}=plain) {
    if (n>=capacity||alpha<.004) return
    let k=n++*floats
    data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=radius
    data[k++]=right.x;data[k++]=right.y;data[k++]=right.z;data[k++]=band
    data[k++]=up.x;data[k++]=up.y;data[k++]=up.z;data[k++]=shape
    data[k++]=color.r;data[k++]=color.g;data[k++]=color.b;data[k++]=alpha
    data[k++]=angle;data[k++]=white;data[k++]=share;data[k++]=solid
  }
  function commit() {
    mesh.visible=n>0
    geo.instanceCount=n
    if (n) {buffer.clearUpdateRanges();buffer.addUpdateRange(0,n*floats);buffer.needsUpdate=true}
    n=0
  }
  return {mesh,ring,commit}
}
const plain={}
