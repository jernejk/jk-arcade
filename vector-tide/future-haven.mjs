import { v, node, polar, line, sides, tau, Panels, gallery, yaw } from './future-forms.mjs'

const stone=0xfff1cf, porcelain=0xfffdf0, jade=0x278b7f, bronze=0xe0a64f
const lawn=0x78c955, ivy=0x21995a, lagoon=0x158582, laurel=0x287c4a
const flowers=[0xff6c86,0xffae72,0xff95bd,0xffec85]
const leaves=[0x4eb858,0x75cd53,0x24975f,0xb4d952]

export function haven(k) {
  const { world, course, range, pick, rand, site, place, drum, box, beam, rock, pipe,
    hoop, panels, fleet }=k
  const rain=[]
  function tree(g,x,y,z,h,kind) {
    const a=node(g,x,y,z,rand()*tau)
    drum(a,0x815842,0,h*.35,0,h*.079,h*.71,h*.044,5)
    if (kind===0) {
      rock(a,laurel,0,h*.64,0,h*.18,h*.59,h*.18)
      rock(a,ivy,0,h*.79,0,h*.13,h*.51,h*.13)
    } else {
      const shade=kind===1 ? pick(leaves) : pick(flowers)
      rock(a,kind===1 ? laurel : 0xcb5066,0,h*.65,0,h*.45,h*.23,h*.43)
      for (let i=0;i<3;i++) {
        const p=polar(h*.26,tau*i/3,h*range(.72,.87))
        rock(a,shade,...p,h*.37,h*.27,h*.34)
      }
    }
  }
  // Clusters of climbing plants cascade in loose scallops around each terrace.
  function fringe(g,x,y,z,w,depth) {
    const faces=new Panels()
    const hue=pick(flowers)
    for (let i=0;i<13;i++) {
      const f=i/12
      const u=x+w*(f-.5)
      const s=Math.sin(f*Math.PI)
      const len=depth*(.21+.8*s)*range(.48,1.12)
      const d=range(-.46,.46)
      const c=pick([ivy,laurel,lawn,0x64b23a])
      const drift=range(-.35,.35)
      const stalk=(f,side) => [u+drift*f+side*(1.4-f)*w*.028,y-len*f,z+d+.76*f]
      for(let j=0;j<4;j++) {
        const f=j/4, tip=stalk(f+.28,0)
        for(const side of sides) {
          faces.face([c,0x60b944,0x296745],[stalk(f,0),stalk(f-.05,side*1.45),tip])
        }
      }
      if(i%4===0)rock(g,hue,u,y-.8,z+.69,1.36,.84,.84)
      if(i===6)rock(g,hue,...stalk(.54,0),.52,.83,.54)
    }
    panels(g,faces)
    rock(g,ivy,x,y,z,w*.57,1.46,2)
  }

  function cascade(g,x,y,z,width,height,reach=7) {
    const curtain=new Panels()
    const column=(f,t)=>v(x+width*(f-.5)*(1+t*.08),y-height*t*t,z+reach*t+Math.sin(f*16)*.33)
    for(let j=0;j<12;j++) {
      const shade=pick([0x5bdaea,0x3ccae0,0x81ebeb,0xb7f9ef])
      const gradient=[0xffffff,shade,shade,0x58cfd8,0x99eff2,0xe5ffff]
      for(let a=0;a<5;a++) {
        const color=[gradient[a],gradient[a],gradient[a+1],gradient[a+1]]
        curtain.face(color,[column(j/12,a/5),column((j+1)/12,a/5),
          column((j+1)/12,(a+1)/5),column(j/12,(a+1)/5)])
      }
    }
    panels(g,curtain,true)
    for(let i=0;i<7;i++) {
      const p=column(i/6,1)
      rock(g,i%2 ? '#f4ffff' : '#a6f4ee',...p,width*.21,range(.96,2.33),2.75)
    }
    g.updateWorldMatrix(true,false)
    for (let i=0;i<13;i++) {
      const f=rand(),p=column(f,0)
      p.z+=.52
      const a=p.clone().applyMatrix4(g.matrixWorld)
      const b=p.clone().add(v(width*(f-.5)*.08,0,reach)).applyMatrix4(g.matrixWorld).sub(a)
      const gravity=p.clone().add(v(0,-height,0)).applyMatrix4(g.matrixWorld).sub(a)
      rain.push({a,b,gravity,phase:rand(),scale:range(.78,1.5)})
    }
  }

  function deck(g,y,r,n=10) {
    drum(g,porcelain,0,y-3.8,0,r*.73,5.6,r,n)
    // Seat the grass and bronze directly on the layer below, avoiding
    // a second full disc just behind each visible terrace.
    drum(g,jade,0,y-1.4,0,r*1.01,1.2,r*1.01,n)
    drum(g,bronze,0,y-.55,0,r*1.024,.5,r*1.024,n)
    drum(g,lawn,0,y+.06,0,r,.72,r,n)
  }
  function shrine(g,y,r) {
    const crown=node(g,0,y,0)
    drum(crown,stone,0,1,0,r,2,r,10)
    for(let i=0;i<8;i++) {
      const p=polar(r*.8,tau*i/8,8)
      drum(crown,porcelain,...p,1,13,.7,6)
    }
    drum(crown,stone,0,14,0,r*1.12,2.6,r,10)
    drum(crown,lagoon,0,17,0,r,5,r*.6,10)
    drum(crown,bronze,0,21,0,r*.6,3,1,10)
    drum(crown,bronze,0,28,0,.66,14,0,6)
  }

  // Garden terraces telescope out of a narrow trunk, then step back up to a pavilion.
  function terrace(t,side,r,top,type) {
    const g=site(t,side*(r+range(29,41)),r+10)
    if (!g) return
    g.rotateY(-side*1.22)
    const h=g.position.y+top
    g.position.y=0
    const float=type===1
    const bottom=float ? Math.max(2,h-41) : -2
    drum(g,stone,0,(bottom+h)/2,0,r*.32,h-bottom,r*.49)
    for (let i=0;i<3;i++) {
      const y=h-i*17
      if (y<5) continue
      const width=r*(.8+i*.1)
      deck(g,y,width)
      for (const s of sides) {
        const a=node(g,0,0,0,s*.79)
        fringe(a,0,y+.34,width*.96,width*.75,range(6,13))
        tree(a,0,y,width*.75,range(7,14),i===0 ? 0 : pick([0,1,2]))
      }
    }
    if (type===2) {
      tree(g,0,h,0,22,2)
      for(let i=0;i<3;i++)tree(g,(i-1)*6,h,6,7,1)
    } else shrine(g,h,r*.48)
    if(float) {
      drum(g,bronze,0,bottom-5,0,.8,12,r*.53,8)
      rock(g,'#fff799',0,bottom-11,0,1.48,3,1.48)
    }
    if (type!==2) {
      const stop=float?0:Math.max(0,h-34)
      cascade(g,0,h+.4,r*.79,r*.61,h-stop+.28)
      if (stop>2) {
        drum(g,stone,0,stop-2,r+1,r*.43,4,r*.61)
        drum(g,'#69e4e2',0,stop+.08,r+1,r*.58,.3)
        cascade(g,0,stop+.23,r+10,r*.76,stop+.23)
      }
    }
  }
  for(const [t,side,r,h,type] of [
    [.047,-1,26,31,0],[.079,1,20,36,1],[.126,-1,24,28,2],[.166,-1,30,12,1],
    [.205,1,23,22,2],[.254,-1,23,26,0],[.282,1,20,32,1],[.391,1,27,18,2],
    [.431,1,26,39,0],[.47,-1,29,29,0],[.509,1,21,39,1],[.562,-1,26,44,0],
    [.604,1,24,24,0],[.654,-1,29,22,2],[.702,1,26,26,1],[.74,-1,21,20,0],
    [.804,-1,21,22,0],[.856,-1,24,38,1],[.897,1,22,36,0],[.952,-1,24,24,2]
  ]) terrace(t,side,r,h,type)

  // Wide aqueduct bridges carry planted walkways high above the race.
  for(const [t,count] of [[.067,1],[.191,2],[.445,1],[.582,2],[.74,1],[.912,2]]) {
    for(let n=0;n<count;n++) {
      const g=place(t+n*.011)
      const h=g.position.y
      // Butt the lawn against the parapet. Recess the piers and ledge
      // ends so the long sides and trim never share a visible plane.
      box(g,porcelain,0,24.9,0,106,5.4,12)
      box(g,jade,0,22,0,107.5,1.28,12.6)
      box(g,bronze,0,22.8,0,108,.56,13)
      box(g,bronze,0,26.8,0,108,.48,12.75)
      box(g,ivy,0,28.05,0,106,.9,12)
      for (const s of sides) {
        const foot=v(s*27,-h-3,0)
        beam(g,stone,foot,v(s*27,25,0),7.6,11.5)
        const arch=[v(s*25,2,0),v(s*23.3,12,0),v(s*18,18.5,0),v(s*9,21.3,0),v(0,22,0)]
        pipe(g,porcelain,line(arch),2.66,11,7).scale.z=2.38
        pipe(g,bronze,line(arch),.48,11,4).position.z=6.38
        drum(g,porcelain,s*27,6,6,2.7,32,2.1,10)
        drum(g,bronze,s*27,17,6,3.22,1.51,3.22,10)
        drum(g,jade,s*27,15,6,2.66,2.51,2.66,10)
        tree(g,s*14,28,0,12,0)
        fringe(g,s*23,28,6,19,12)
        if (n===0) {
          deck(node(g,s*43,0,0),28.24,13)
          tree(g,s*42,28,0,15,2)
          cascade(g,s*39,28,7,10,h+28)
        }
      }
      fringe(g,0,28,6,21,10)
    }
  }

  // A vaulted conservatory on the high descent. Daylight between the ribs.
  const start=.29,end=.359
  gallery(k,start,end,[[-23,-3],[-23,12],[-16,21],[-7,25],[7,25],[16,21],[23,12],[23,-3]],
    (i,j)=> j===0||j===6 ? lagoon : i%4===1 ? undefined : j===3 ? 0xa9eddb : stone,false)
  for(let j=0;j<=12;j++) {
    const g=place(start+(end-start)*j/12,0,0,true)
    for (const s of sides) {
      drum(g,stone,s*21.3,5,0,2.6,21,1.82,8)
      drum(g,bronze,s*21.3,13,0,2.9,2,2.9,8)
      const rib=line([v(21.3*s,12,0),v(17*s,18,0),v(11*s,21,0),v(0,24,0)])
      pipe(g,porcelain,rib,1.43,8,6)
      if (j%3===0) {
        const a=node(g,21*s,0,-4,-s*tau/4)
        cascade(a,0,17,0,7,21,3)
      } else {
        tree(g,21.5*s,-1,-5,9,pick([0,1]))
        fringe(g,15*s,20,0,8,5)
      }
    }
    rock(g,bronze,0,22,0,1.7,2.6,1.7)
  }

  // Sun flowers with pale stone sails form the three skyline landmarks.
  for(const [t,s,size] of [[.11,-1,1.2],[.524,-1,1.15],[.831,-1,1.34]]) {
    const g=place(t,66*s,35)
    g.rotateY(-s*.53)
    g.scale.setScalar(size)
    hoop(g,porcelain,0,0,0,26,2.6,42)
    hoop(g,bronze,0,0,1.3,23.2,.86,42)
    hoop(g,bronze,0,0,0,12,.63,32)
    rock(g,'#ffeb85',0,0,0,8,8,8,1)
    for(let j=0;j<14;j++) {
      const petal=node(g)
      petal.rotation.z=tau*j/14
      const wing=rock(petal,j%2?porcelain:0x9be1c7,28,0,0,16,4.5,2.8)
      wing.rotation.y=.44
      beam(petal,bronze,v(12,0,0),v(24,0,0),.75)
    }
    drum(g,stone,0,-52,0,6,60,11)
    deck(g,-20,15)
  }

  // Layered green ridges, distant spires and groves near the balustrade.
  for(let i=0;i<93;i++) {
    const t=i/93, s=pick(sides)
    const r=range(32,72)
    const g=site(t,s*range(135,305),r+25)
    if(!g)continue
    const h=range(35,146)
    g.position.y=0
    rock(g,pick([0x327d7a,0x4c9e7c,0x386b79]),0,-15,0,r,h,r,1)
    rock(g,pick(leaves),0,h*.76-15,0,r*.74,h*.28,r*.73)
    if(i%3===0) {
      drum(g,porcelain,0,h*.5,0,r*.2,h*1.3,r*.14,9)
      drum(g,jade,0,h*1.15,0,r*.21,8,r*.13,9)
      drum(g,bronze,0,h*1.15+18,0,r*.1,31,.01,6)
    }
  }
  for(let i=0;i<66;i++) {
    const t=i/66, s=pick(sides)
    if (t>.28 && t<.365) continue
    const g=site(t,s*range(30,49),13)
    if(!g)continue
    const h=g.position.y
    drum(g,0x49776a,0,-h*.5-4,0,7,h,11,8)
    drum(g,lawn,0,-4,0,11,1.8,10,8)
    for(let j=0;j<4;j++) tree(g,range(-6,6),-3,(j-1.5)*4,range(8,20),pick([0,0,1,2]))
    rock(g,ivy,0,-2,0,10,3,9)
  }

  const drop=node()
  box(drop,'#d5ffff',0,0,0,.22,2.48,.22)
  fleet(drop,rain,(o,{a,b,gravity,phase,scale},time)=>{
    const f=(time*.46+phase)%1
    o.position.copy(a).addScaledVector(b,f).addScaledVector(gravity,f*f)
    o.scale.setScalar(scale)
  })

  const flock=[]
  for(const t of [.048,.141,.231,.409,.543,.69,.815,.962]) {
    const p=k.position(t,0,27), turn=yaw(course.point(t).forward)
    for(let j=0;j<9;j++) {
      const side=j%2?1:-1, d=Math.ceil(j/2)
      flock.push({p,turn,side,d,phase:range(0,tau),size:range(.72,1.37)})
    }
  }
  for(const side of sides) {
    const wing=node(), feathers=new Panels()
    feathers.sheet(0xfff5d5,[0,0,1],[0,0,-1.2],[side*2,.61,-.43],[side*1.6,.63,.7])
    feathers.sheet(0x17495c,[side*1.6,.63,.7],[side*2,.61,-.43],[side*3.88,.24,1.21])
    panels(wing,feathers)
    if(side>0) rock(wing,0xffefd2,0,0,0,.49,.44,1.83)
    fleet(wing,flock,(o,{p,turn,d,side:s,phase,size},time)=>{
      const a=time*.31+turn
      o.position.set(p.x+48*Math.cos(a)+d*s*4,p.y+3*Math.sin(a)+d,p.z+42*Math.sin(a)+d*4)
      o.rotation.set(0,-a-Math.PI/2,.22+side*.43*Math.cos(phase+time*5.2),'YXZ')
      o.scale.setScalar(size)
    })
  }
}
