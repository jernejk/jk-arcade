// What stands behind everything else: apartment towers with somebody home, and
// timber houses on stilts, the way Brisbane builds them on every hill.
const { floor, max } = Math
const both=[-1,1]

// Low walls catch the glow of the street, high ones fade into the sky.
const walls=[[0x4b3a80,0x221c47],[0x3d3f86,0x1c2148],[0x5a3577,0x2a1a44],[0x35508a,0x1a264c],[0x63406c,0x2c1d40]]
const glows=['#ff69a9','#47dff9','#9f81fb','#ffcf6a','#ea59ff','#ff8a5c']
const panes=['#ffd3ab','#ffc27a','#ed9aeb','#a4e4ff','#98b4ff','#ffe2b8']

export function highrise(s,x,z,w,d,h,yaw,r) {
  const pick=list=>list[floor(r()*list.length)], [low,high]=pick(walls), glow=pick(glows), light=pick(panes), form=floor(r()*5)
  s.at(x,0,z,yaw)
  const shaft=(w,d,y0,y1,cx=0,cz=0)=>{
    const shades=[low,low,high,high], a=w/2, b=d/2
    for(const [p,q,l] of [[[-a,b],[a,b],w],[[a,b],[a,-b],d],[[a,-b],[-a,-b],w],[[-a,-b],[-a,b],d]]) {
      s.quad(low,cx+p[0],y0,cz+p[1],cx+q[0],y0,cz+q[1],cx+q[0],y1,cz+q[1],cx+p[0],y1,cz+p[1],shades)
      // One or two bright flats on most floors, a hand in front of the wall.
      const ux=(q[0]-p[0])/l, uz=(q[1]-p[1])/l, out=.3
      for(let y=max(y0,4)+3;y<y1-4;y+=6.4)for(let v=1.6+r()*l*.4;v<l-3;) {
        const n=2+r()*l*.34, e=Math.min(l-1.4,v+n)
        if(r()<.62) {
          const px=cx+p[0]+uz*-out, pz=cz+p[1]+ux*out
          s.quad(r()<.25?pick(panes):light,px+ux*v,y,pz+uz*v,px+ux*e,y,pz+uz*e,px+ux*e,y+1.7,pz+uz*e,px+ux*v,y+1.7,pz+uz*v)
        }
        v=e+2+r()*l*.3
      }
    }
    s.quad(high,cx-a,y1,cz+b,cx+a,y1,cz+b,cx+a,y1,cz-b,cx-a,y1,cz-b)
  }
  const rim=(w,d,y)=>s.tube(glow,[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]],.6,true)
  if(form===1) { shaft(w,d,0,h*.7); shaft(w*.68,d*.68,h*.7,h); rim(w,d,h*.7+.2) }
  else if(form===2) {
    shaft(w,d,0,h*.86)
    s.hull(high,[[-w/2,h*.86,-d/2],[w/2,h*.86,-d/2],[w/2,h*.86,d/2],[-w/2,h*.86,d/2]],[[-w/2,h*.86+.1,-d/2],[w/2,h,-d/2],[w/2,h,d/2],[-w/2,h*.86+.1,d/2]])
    for(const k of both)s.beam(glow,[-w/2,h*.86+.3,k*d/2],[w/2,h+.2,k*d/2],.6)
  } else if(form===3) {
    shaft(w,d,0,h)
    for(const k of both) { s.block(low,k*w/2,h*.54,0,1.4,h*1.08,d+1.6,false); s.block(glow,k*(w/2+.75),h*.54,d/2+.5,.3,h*1.04,.3,false) }
  } else { shaft(w,d,0,h); if(form===4)rim(w,d,h+.2) }
  if(h>62) { s.beam(0x374062,[0,h,0],[0,h+9+h*.08,0],.6); s.block('#ff4761',0,h+9.6+h*.08,0,1.2,1.2,1.2) }
}

// A Queenslander: up on stilts for the breeze, a veranda all along the front,
// a tin roof, and the porch light on.
const paints=[0xf0e4d0,0xbcd8cc,0xf2c9a8,0xc9c3e6,0xe8b4a8,0xd6e2b4], tins=[0x8c4a48,0x5a7a86,0x9aa3b8,0x5f4a6e]
export function queenslander(s,x,y,z,yaw,r,stilts=true) {
  const paint=paints[floor(r()*6)], tin=tins[floor(r()*4)], w=15+r()*4, white=0xf7f0e6
  s.at(x,y,z,yaw)
  if(stilts)for(let i=0;i<4;i++)for(const k of [3,-9])s.beam(0x4d3a52,[-w/2+.8+i*(w-1.6)/3,-6,k],[-w/2+.8+i*(w-1.6)/3,3.4,k],.5,.5,false)
  s.block(0x8a6a5a,0,3.6,-2.6,w+1,.5,13.4)
  s.block(paint,0,6.6,-4.4,w-1.4,5.6,9,false)
  s.quad('#ffcf8a',-1.1,3.9,.16,1.1,3.9,.16,1.1,8,.16,-1.1,8,.16)
  for(const k of both) { s.quad('#ffd9a0',k*4.6-1.3,5,.16,k*4.6+1.3,5,.16,k*4.6+1.3,8.2,.16,k*4.6-1.3,8.2,.16); s.quad('#e8a45c',k*(w/2-.66),5,-4.4+k*1.5,k*(w/2-.66),5,-4.4-k*1.5,k*(w/2-.66),8,-4.4-k*1.5,k*(w/2-.66),8,-4.4+k*1.5) }
  for(let i=0;i<5;i++)s.beam(white,[-w/2+.4+i*(w-.8)/4,3.8,3.6],[-w/2+.4+i*(w-.8)/4,9.2,3.6],.3,.3,false)
  s.block(white,0,5.7,3.6,w,.3,.3,false); s.block(white,0,4.8,3.62,w,1.3,.08,false); s.block(white,0,9.1,3.6,w,.6,.4,false)
  const a=w/2+1.2
  s.hull(tin,[[-a,9.3,-10],[a,9.3,-10],[a,9.3,4.8],[-a,9.3,4.8]],[[-a*.45,13.6,-4.6],[a*.45,13.6,-4.6],[a*.45,13.6,-1.4],[-a*.45,13.6,-1.4]])
  if(stilts)s.beam(white,[2.4,3.8,3.8],[4.6,-6,11],2.6,.3)
}

// Side streets as the racers see them from above: a thread of light with a lamp
// at every corner.
export function streets(s,[x0,x1,z0,z1],stepX,stepZ,y=1.1) {
  s.at()
  for(let x=x0;x<=x1;x+=stepX)s.quad('#4a3466',x-1.6,y,z1,x+1.6,y,z1,x+1.6,y,z0,x-1.6,y,z0)
  for(let z=z0;z<=z1;z+=stepZ)s.quad('#4a3466',x0,y+.05,z+1.6,x1,y+.05,z+1.6,x1,y+.05,z-1.6,x0,y+.05,z-1.6)
  for(let x=x0;x<=x1;x+=stepX)for(let z=z0;z<=z1;z+=stepZ/2)s.quad('#ffc27a',x+2,y+.1,z+1,x+4,y+.1,z+1,x+4,y+.1,z-1,x+2,y+.1,z-1)
}
