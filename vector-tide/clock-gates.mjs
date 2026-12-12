import {Mesh, CylinderGeometry, ShaderMaterial, DoubleSide} from './three.mjs'
import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'

export const mint='#72ffea', gold='#ffcb62', pink='#ff5e92', pearl='#fff7d4'
const iron=0x252047, alloy=0xb27352, brass=0xfac473

// A ring in the local XY plane. A filled disc and open arcs share the same
// subdivision, so clocks and the big wheel also read cleanly from the side.
export function rim(b,color,x,y,z,r,width,depth,n=48,start=0,sweep=TAU){
  const p=(i,R,d)=>[x+R*Math.sin(start+i*sweep/n),y+R*Math.cos(start+i*sweep/n),z+d]
  const front=depth/2,back=-front
  for(let i=0;i<n;i++){
    const j=i+1
    b.face(color,p(i,r,front),p(j,r,front),p(j,r,back),p(i,r,back))
    for(const sign of sides){
      const a=sign===1?i:j, c=i+j-a, d=sign*front
      if(width===r) b.face(color,[x,y,z+d],p(c,r,d),p(a,r,d))
      else b.face(color,p(c,r,d),p(a,r,d),p(a,r-width,d),p(c,r-width,d))
    }
    if(width<r) b.face(color,p(j,r-width,front),p(i,r-width,front),p(i,r-width,back),p(j,r-width,back))
  }
}

function clockFace(ctx,z,sign,echo){
  const yaw=sign*Math.PI/2, y=72
  const color=sign>0?mint:gold
  const b=new Section(), lamps=[]
  rim(b,iron,0,0,0,24,24,4,60)
  rim(b,brass,0,0,2.6,23.7,1.65,1,60)
  rim(b,color,0,0,2.16,21.3,.26,.19,60)
  rim(b,alloy,0,0,2.15,15,.62,.21,60)
  rim(b,0x34667b,0,0,2.17,12.8,12.8,.22)
  rim(b,'#113147',0,0,2.33,12.1,12.1,.1)
  for(let i=0;i<60;i++){
    const a=i*TAU/60, x=Math.sin(a),v=Math.cos(a)
    const p=r=>[x*r,v*r,2.76]
    if(i%5===0){
      b.beam(pearl,p(16),p(20.3),1.16,.4)
      b.beam(iron,p(23.2),p(26.6),1.94,1.93)
      lamps.push([x*19.6,v*19.6,3.22,color])
    }else b.beam(color,p(19.35),p(20.45),.47,.26)
  }
  for(let j=0;j<4;j++){
    const a=j*TAU/4
    b.beam(pearl,[12*Math.sin(a),12*Math.cos(a),2.7],[14*Math.sin(a),14*Math.cos(a),2.7],1.16,.39)
  }
  rim(b,pearl,0,0,5.65,1.8,1.8,1.25,12)
  const x=300+sign*12
  const node=ctx.place(b,x,y,z,yaw)
  lampGlow(node,lamps,9)
  const hands=[]
  for(const [length,w,c] of [[11,1.48,pink],[18,.76,color]]){
    const blade=new Section()
    blade.block(c,0,length*.44,0,w,length*.76,.36)
    blade.block(c,0,-1.31,0,w*.68,5.1,.34)
    blade.face(c,[-w*1.3,length*.81,.14],[w*1.3,length*.81,.14],[0,length,.14])
    const depth=hands.length?4.82:3.95
    hands.push(ctx.place(blade,x+sign*depth,y,z,yaw,true))
  }
  // The strike sends twelve ticks out from the dial. Their physical path
  // stays above the tunnel. No flashing light or camera-space overlay.
  const pulse=new Section()
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    const p=r=>[Math.sin(a)*r,Math.cos(a)*r,0]
    pulse.beam(i%3===0?pearl:color,p(19),p(22),.72,.47)
  }
  const ticks=ctx.place(pulse,x+sign*6.74,y,z,yaw,true)
  return (time,d)=>{
    // Reach twelve exactly as the trackside wave overtakes the viewer.
    const u=time?smooth(109,236,d):1
    const wave=time?smooth(74,116,d):0
    ticks.visible=wave>0&&wave<1
    ticks.scale.setScalar(1.54-.72*wave)
    hands[0].rotation.z=-u*(echo?2.1:1.07)
    hands[1].rotation.z=u*(TAU+(echo?1.24:1.8))
  }
}

function pylons(ctx,z,echo){
  const b=new Section(), lamps=[]
  const c=echo?pink:mint
  for(const s of sides){
    const x=s*34
    b.block(iron,x,35,0,16,72,35)
    b.block(alloy,x,43,0,13,86,31)
    b.block(iron,x,82,0,9,22,19)
    b.block(c,x,92,0,10,1,20)
    b.drum(brass,x,93,0,6,1,15,8)
    b.drum(pearl,x,107,0,.79,.36,9,8)
    lamps.push([x,116,0,pearl])
    for(const j of sides){
      for(const i of [-1,0,1]){
        const h=79+7*(1-Math.abs(i))
        b.block(brass,x+i*4,h/2,j*18.1,2.2,h,2.4)
        b.block(i?gold:c,x+i*4,h/2,j*19.42,.6,h-2,.28)
      }
      for(let i=0;i<3;i++) {
        const u=x+s*(11+i*6)
        b.block(iron,u,23-i*4,j*4,6.8,46-i*8,23.5)
        b.block('#ed9a64',u,45-i*8,j*16,5.5,1,.74)
      }
      b.beam(brass,[x,73,j*9],[s*6,83,j*9],4.2)
      b.beam(brass,[x,41,j*9],[s*6,51,j*9],4.2)
      b.beam(mint,[s*27,94,j*11],[s*7,84,j*11],.74)
    }
    b.beam(iron,[s*43,71,0],[s*71,0,0],6,6)
    b.beam(c,[s*47,62,0],[s*72,0,0],1.1,7)
  }
  b.block(iron,0,68,0,60,17,16)
  b.block(iron,0,94,0,19,17,12)
  b.drum(brass,0,102,0,10,1.2,18)
  b.drum(c,0,120,0,.72,.5,16)
  lamps.push([0,136,0,c])
  for(const j of sides){
    for(const i of [-1,0,1]) b.block(pearl,4*i,99.1,j*6.2,1.7,9-3*Math.abs(i),.6)
  }
  // Brass ribs frame a glazed bore, 42 metres wide at road level.
  for(let i=-5;i<=5;i++){
    const r=23.2+Math.abs(i)*.76
    rim(b,iron,0,21,i*13,r+2,2.2,2.2,30)
    rim(b,i===0?pearl:i<0?mint:gold,0,21,i*13,r,1.1,.72,30)
    for(let j=0;j<10;j++){
      const a=TAU*j/10+i*.08
      b.beam(j%2?brass:c,[Math.sin(a)*r,21+Math.cos(a)*r,i*13],
        [Math.sin(a)*(r+5),21+Math.cos(a)*(r+5),i*13],1.8,1.7)
    }
  }
  const node=ctx.place(b,300,0,z,-Math.PI/2)
  lampGlow(node,lamps,22)
}

// Local cylinder coordinates keep the clockwork spirals glued to the bridge,
// including in reverse and during a handoff from a flyby to the chase camera.
// Only the tube wall shades fragments. There is no full-screen flash or blur.
function chronoscope(ctx,z,echo){
  const uniforms={phase:{value:0},energy:{value:0},direction:{value:echo?-1:1}}
  const tube=new Mesh(new CylinderGeometry(21.6,21.6,156,60,1,true),new ShaderMaterial({
    uniforms,side:DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 local;
      void main(){
        local=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float phase,energy,direction;
      varying vec3 local;
      void main(){
        float t=local.y;
        float a=atan(local.z,local.x)/6.283185;
        float x=t*.048+phase;
        float rim=1.-smoothstep(48.,78.,abs(t));
        float cork=sin(6.283185*(a*6.+.38*x*direction));
        float foil=pow(max(0.,cork),12.);
        float trail=fract(24.*a+t*.011*direction);
        float run=fract(3.1*x+sin(floor(24.*a+t*.011*direction)*13.17));
        float dash=smoothstep(.86,.96,trail)*(1.-smoothstep(.0,.4,run));
        float wave=pow(max(0.,cos(6.283185*x)),8.);
        vec3 warm=vec3(1.,.22,.11),ice=vec3(.035,1.,.85);
        vec3 accent=mix(ice,warm,smoothstep(-38.,38.,t));
        vec3 col=vec3(.016,.019,.10)+accent*(.06+.18*cork*cork+.48*foil);
        col+=vec3(.78,.88,1.)*(1.6*dash+wave*.19+energy*foil*.68);
        gl_FragColor=vec4(col,rim*(.42+.48*energy));
        #include <colorspace_fragment>
      }`
  }))
  tube.position.set(300,21,z)
  tube.rotation.z=Math.PI/2
  ctx.group.add(tube)
  return (time,d)=>{
    uniforms.phase.value=time*.84
    uniforms.energy.value=time?1-smooth(62,116,d):.48
  }
}

export function smooth(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

export function gate(ctx,z){
  const echo=z>0
  pylons(ctx,z,echo)
  const update=[chronoscope(ctx,z,echo),...sides.map(s=>clockFace(ctx,z,s,echo))]
  return (time,p)=>{
    const d=p?Math.hypot(p.x-300,p.z-z):300
    for(const tick of update) tick(time,d)
  }
}
