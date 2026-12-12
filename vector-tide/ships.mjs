import * as T from './three.mjs'
import { mergeGeometries } from './merge.mjs'

export const pilots = [
  { id:'codex', name:'Codex', color:'#00dcff', accent:'#ff7131', ship:'Slipstream',
    bio:'Finds the perfect line. Then trims a millisecond.', handling:4, speed:3, accel:4 },
  { id:'grokbot', name:'Grokbot', color:'#ff405c', accent:'#80faff', ship:'Overbite',
    bio:'Has a throttle where the brake should be.', handling:2, speed:5, accel:4 },
  { id:'claude', name:'Claude', color:'#ff9147', accent:'#ffe268', ship:'Sunspot',
    bio:'Says thank you on every overtake.', handling:4, speed:4, accel:3 },
  { id:'qwen', name:'Qwen', color:'#af7cff', accent:'#61ffeb', ship:'Night Kite',
    bio:'Threads a gap before anyone sees it.', handling:5, speed:4, accel:2 },
  { id:'kimi', name:'Kimi', color:'#ff58b3', accent:'#caff57', ship:'Sugar Rush',
    bio:'Collects stickers and photo finishes.', handling:4, speed:2, accel:5 },
  { id:'deepseek', name:'DeepSeek', color:'#358dff', accent:'#43ffb8', ship:'Undertow',
    bio:'Surfs the slipstream until the final bend.', handling:3, speed:5, accel:3 },
  { id:'gemini', name:'Gemini', color:'#ffdc48', accent:'#b392ff', ship:'Twin Halo',
    bio:'Has a backup plan for the backup plan.', handling:5, speed:3, accel:3 },
  { id:'mistral', name:'Mistral', color:'#bafa44', accent:'#ff663b', ship:'Crosswind',
    bio:'Trusts the wind and a very large spoiler.', handling:3, speed:4, accel:4 }
]

const V = T.Vector3
const graphite = '#101930', ink = '#070d1d', steel = '#465776', alloy = '#aac2d9'
const snow = '#f4faff', hot = '#f6ffff', stop = '#ff294d', smoke = '#223254'
const both = [-1,1], tau = 2*Math.PI
const tint = hex => new T.Color(hex)

// One batch per material and moving part. Draw the bodywork directly into
// triangle lists, then add the curved parts with their own smooth normals.
function batch(parent, material) {
  const positions = [], colors = [], parts = []
  function tri(a,b,c,color) {
    const {r,g,b:blue} = tint(color)
    positions.push(...a,...b,...c)
    colors.push(r,g,blue,r,g,blue,r,g,blue)
  }
  function face(color, points) {
    for (let i=2; i<points.length; i++) tri(points[0],points[i-1],points[i],color)
  }
  function skin(color,a,b) {
    for (let i=0; i<a.length; ++i) {
      const j=(i+1)%a.length
      face(Array.isArray(color)?color[i]:color, [a[i],b[i],b[j],a[j]])
    }
  }
  function primitive(geo, center, color, rotation) {
    if (rotation?.isQuaternion) geo.applyQuaternion(rotation)
    else if (rotation) geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    geo.translate(...center)
    if (geo.index) geo = geo.toNonIndexed()
    geo.deleteAttribute('uv')
    const rgb = tint(color)
    const attr = new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
    for (let i=0; i<attr.count; i++) attr.setXYZ(i,rgb.r,rgb.g,rgb.b)
    geo.setAttribute('color',attr)
    parts.push(geo)
  }
  const box = (c,p,size,rot) => primitive(new T.BoxGeometry(...size),p,c,rot)
  const orb = (c,p,r,n=12) => primitive(new T.SphereGeometry(1,n,Math.ceil(n*.65)).scale(...r),p,c)
  const disk = (c,p,r,len,n=12,axis='z') => primitive(
    new T.CylinderGeometry(r,r,len,n),p,c,axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:null)
  function bar(c,a,b,w,h=w) {
    const d = new V(...b).sub(new V(...a))
    box(c,new V(...a).addScaledVector(d,.5).toArray(),[w,h,d.length()],
      new T.Quaternion().setFromUnitVectors(new V(0,0,1),d.normalize()))
  }
  // Octagonal sections along the hull. The deck function samples strips
  // between stations for flush paintwork, lamps and intake cutouts.
  function hull(stations, deck, bevel=deck, side=smoke, keel=graphite, cap=side, flat=.65) {
    let prev
    for (const [z,x,w,lo,hi] of stations) {
      const h = hi-lo
      const section = [[-flat*w,hi],[flat*w,hi],[w,hi-h*.31],[w,lo+h*.33],
        [.66*w,lo],[-.66*w,lo],[-w,lo+h*.33],[-w,hi-h*.31]].map(([dx,y])=>[x+dx,y,z])
      if (prev) skin([deck,bevel,side,keel,keel,keel,side,bevel],prev,section)
      else face(cap,section)
      prev=section
    }
    face(cap,prev.reverse())
    function stripe(c,from,to,left,right,layer,offset=.006) {
      function pt(i,z,u) {
        const [az,ax,aw,,ay]=stations[i-1], [bz,bx,bw,,by]=stations[i]
        const t=(z-az)/(bz-az)
        return [ax+(bx-ax)*t+flat*u*(aw+(bw-aw)*t),ay+(by-ay)*t+offset,z]
      }
      for (let i=1; i<stations.length; ++i) {
        const a=Math.max(from,stations[i-1][0]), b=Math.min(to,stations[i][0])
        if (a<b) (layer?.face||face)(c,[pt(i,a,left),pt(i,b,left),pt(i,b,right),pt(i,a,right)])
      }
    }
    // Local coordinates for decals follow the underside of the bevel.
    stripe.flank = (s,z,dy,pad=.009) => {
      const i=stations.findIndex(([az])=>az>z)
      const [az,ax,aw,al,ah]=stations[i-1], [bz,bx,bw,bl,bh]=stations[i]
      const t=(z-az)/(bz-az)
      const x=ax+(bx-ax)*t+s*(aw+(bw-aw)*t+pad)
      const y=(al+ah)*.5+(bl+bh-al-ah)*.5*t+dy
      return [x,y,z]
    }
    return stripe
  }
  function finish() {
    if (positions.length) {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geo.computeVertexNormals()
      parts.push(geo)
    }
    if (!parts.length) return
    const geometry = mergeGeometries(parts)
    positions.length = colors.length = parts.length = 0
    if (material.isMeshBasicMaterial) geometry.deleteAttribute('normal')
    const mesh = new T.Mesh(geometry,material)
    parent.add(mesh)
    return mesh
  }
  return {face,skin,orb,bar,box,disk,hull,finish}
}

function paint() {
  return new T.MeshPhongMaterial({vertexColors:true, side:T.DoubleSide, shininess:24, specular:0x535775})
}
function lights() {
  return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
}

export function makeShip(index) {
  const spec=pilots[index]
  const body=new T.Group(), head=new T.Group()
  body.name=spec.ship
  head.name=spec.name
  body.add(head)
  const c=spec.color, a=spec.accent
  const deep=['#036ba9','#97082d','#d44516','#6236d6','#c6196d','#1c40aa','#ef8412','#519720'][index]
  const glow=[c,a,a,a,a,a,a,'#ff8734'][index]
  const b=batch(body,paint()), l=batch(body,lights())
  const h=batch(head,paint()), g=batch(head,lights()), e=batch(head,lights())
  const jets=[]
  body.userData.jets=[]
  // Slices of an elliptical nozzle. Changing the segment count and
  // clocking also gives hexagons, diamonds and flat rectangular ports.
  function port(x,y,z,w,r,n=12,angle=Math.PI/n,open=false) {
    const ring=(radius,dz) => Array.from({length:n},(_,i)=>{
      const theta=angle-tau*i/n
      return [x+w*radius*Math.cos(theta),y+r*radius*Math.sin(theta),z+dz]
    })
    const shroud=ring(1,-.22), rim=ring(.96,0), inside=ring(.79,.012)
    b.skin(steel,shroud,rim)
    b.skin(alloy,rim,ring(.89,.012))
    b.skin(graphite,ring(.89,.012),inside)
    l.skin(glow,inside,ring(.66,.018))
    if (open) {
      b.skin(ink,ring(.66,.018),ring(.66,-.22))
      l.skin(glow,ring(.66,-.22),ring(.81,-.22))
      b.skin(steel,ring(.81,-.22),shroud)
    } else {
      b.skin(ink,ring(.66,.018),ring(.57,-.022))
      l.skin(glow,ring(.57,-.022),ring(.37,-.017))
      l.face(hot,ring(.37,-.017).reverse())
    }
    jets.push({x,y,z,w,r,open})
    body.userData.jets.push(new V(x,y,z+.04))
  }
  // A fin rises out of the deck, leaning towards the outside edge.
  function fin(s,x,lean,points,color,inset,mark=a) {
    const sheet=(p,d) => p.map(([z,y])=>[s*(x+lean*y+d),y,z])
    const front=sheet(points,.032), back=sheet(points,-.032)
    b.skin(graphite,front,back)
    b.face(color,front)
    b.face(color,back.reverse())
    if (inset) for (const d of both) l.face(mark,sheet(inset,.038*d))
  }
  function vents(deck,start,count,step,lo=-.8,hi=.8) {
    for (let i=0;i<count;i++) deck(ink,start+i*step,start+i*step+step*.54,lo,hi)
  }
  function brace(s,x,y,z,dx,dy,dz) {
    const p=[s*x,y,z], q=[s*dx,dy,dz]
    b.bar(graphite,p,q,.15,.14)
    p[1]+=.073
    q[1]+=.073
    b.bar(alloy,p,q,.094,.04)
  }

  function racePlate(hull,s,z,H=.22) {
    // High contrast numbers hand-set in the metalwork. Mirror the placement
    // on the far side while preserving the reading direction of the digits.
    function paint(points,color,pad) {
      l.face(color,points.map(([u,v])=>hull.flank(s,z-(u+.19*v)*s*H,v*H,pad)))
    }
    paint([[-.93,-.44],[-.76,.44],[.93,.44],[.76,-.44]],graphite,.011)
    paint([[-1.26,-.44],[-1.09,.44],[-.87,.44],[-1.04,-.44]],a,.011)
    const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg']
    const bars=[[0,.28,.424,.121],[.15,.14,.126,.299],[.15,-.14,.126,.299],
      [0,-.28,.424,.121],[-.15,-.14,.126,.299],[-.15,.14,.126,.299],[0,0,.424,.121]]
    for (const [j,digit] of [0,index+1].entries()) {
      for (const ch of glyphs[digit]) {
        const [x,y,w,h]=bars[ch.charCodeAt(0)-97]
        paint([[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>
          [(j-.5)*.563+x+w*.5*dx,y+h*.5*dy]),snow,.017)
      }
    }
  }
  if (index===0) {
    // Slipstream. A narrow keel hangs between two suspended nacelles.
    const deck=b.hull([[-2.31,0,.17,-.18,-.06],[-2,0,.28,-.28,.055],
      [-.77,0,.51,-.38,.29],[0,0,.56,-.48,.17],[.54,0,.5,-.36,.37],
      [1.56,0,.22,-.08,.13]],snow,c,smoke,deep,ink)
    deck(c,-2.31,-.83,-.48,.48)
    deck(graphite,-2.15,-.9,-.25,.25,b,.012)
    deck(a,-1.27,-1.16,-1,1,l,.018)
    deck(graphite,.49,1.52,-.63,.63)
    deck(c,.82,1.45,-.2,.2,l,.012)
    l.box(hot,[0,-.121,-2.321],[.23,.039,.022])
    l.box(stop,[0,.062,1.57],[.219,.042,.028])
    for (const s of both) {
      brace(s,.32,-.16,-1,.98,-.12,-.62)
      brace(s,.28,.01,.4,1,-.03,1.07)
      const pod=b.hull([[-1.4,1.14*s,.095,-.17,-.055],[-.62,1.07*s,.21,-.29,.115],
        [.68,.99*s,.36,-.43,.31],[1.47,1.04*s,.405,-.46,.285],
        [1.84,1.07*s,.365,-.415,.205]],snow,snow,c,graphite,ink)
      l.box(a,[1.14*s,-.102,-1.405],[.106,.034,.015])
      pod(c,-1.28,.67,-1,1)
      pod(graphite,-.32,.44,-.64,.64,b,.012)
      pod(hot,-1.15,-.55,-.4,.4,l,.012)
      pod(a,.67,.82,-1,1)
      vents(pod,1,4,.11)
      racePlate(pod,s,.241,.223)
      l.bar(a,[1.457*s,-.12,1.51],[1.448*s,-.117,1.647],.068)
      b.hull([[.29,1.23*s,.061,.072,.135],[1.34,1.31*s,.21,.115,.24],
        [1.9,1.54*s,.04,.19,.23]],deep,c)
      fin(s,1.19,.42,[[.37,.14],[1.66,.68],[1.87,.66],[1.67,.15]],c,
        [[1.11,.405],[1.53,.58],[1.62,.58],[1.24,.405]],hot)
      l.bar(a,[1.457*s,.645,1.68],[1.457*s,.645,1.851],.049)
      port(1.059*s,-.108,1.995,.415,.377,6,0)
      l.bar(stop,[.101*s,.06,1.576],[.363*s,.173,1.014],.049)
    }
  }
  if (index===1) {
    // Overbite. Forked nose, low outriggers and a single deep turbine.
    const deck=b.hull([[-1.5,0,.31,-.275,-.04],[-.64,0,.55,-.48,.255],
      [0,0,.62,-.515,.174],[.61,0,.57,-.48,.332],[1.65,0,.478,-.42,.275]],
      graphite,deep,steel,graphite,ink)
    vents(deck,-1.39,4,.115)
    deck(a,-.89,-.83,-.84,.84,l)
    deck(c,.58,1.47,-.31,.31)
    for (const s of both) {
      const fang=b.hull([[-2.23,.55*s,.081,-.225,-.12],[-1.53,.616*s,.193,-.318,.075],
        [-.24,.73*s,.32,-.43,.216],[.72,.94*s,.35,-.41,.167],
        [1.58,1.32*s,.138,-.26,-.02]],c,c,graphite,deep,ink)
      l.box(a,[.55*s,-.165,-2.235],[.09,.032,.015])
      l.box(stop,[1.32*s,-.115,1.59],[.174,.056,.021])
      fang(graphite,-1.78,1.49,.21*s,.75*s)
      fang(hot,-1.85,-1.66,-.92,.91,l,.012)
      fang(a,-1.26,-.75,.25*s,.4*s,l,.012)
      racePlate(fang,s,-.721,.209)
      fang(ink,.105,.18,-1,1)
      fang(ink,.25,.325,-1,1)
      fang(ink,.39,.465,-1,1)
      brace(s,.44,0,.75,1.17,-.092,1.21)
      b.hull([[-.33,1.033*s,.084,-.17,-.09],[.67,1.275*s,.32,-.26,.015],
        [1.35,1.393*s,.08,-.21,-.09]],steel,graphite,ink)
      fin(s,.919,.52,[[.16,.07],[1.265,.722],[1.83,.8],[1.354,-.013]],c,
        [[.643,.298],[1.273,.656],[1.69,.71],[1.368,.544]],a)
      fin(s,1.31,.31,[[.26,-.12],[1.24,.32],[1.58,.33],[1.27,-.13]],graphite,
        [[.83,.095],[1.23,.279],[1.514,.29],[1.407,.175]],stop)
      l.bar(stop,[1.38*s,.006,1.54],[.703*s,.078,.904],.055)
    }
    b.disk(graphite,[0,-.033,1.31],.516,1.07,16)
    for (let i=0;i<3;i++) b.disk(i===1?graphite:c,[0,-.033,1.01+.258*i],.535,.17,16)
    l.disk(stop,[0,-.033,1.627],.53,.055,16)
    port(0,-.033,2.037,.54,.54,16)
  }
  if (index===2) {
    // Sunspot. Cream top deck, a curved cowling and stepped tailplane.
    const cream='#fff3c8'
    const deck=b.hull([[-2.22,0,.19,-.218,.029],[-2.08,0,.39,-.306,.145],
      [-1.66,0,.54,-.393,.257],[-.8,0,.588,-.478,.307],[0,0,.629,-.46,.25],
      [.69,0,.591,-.43,.29],[1.81,0,.48,-.39,.108]],c,c,cream,deep,graphite,.61)
    deck(cream,-2.21,-.733,-.414,.414)
    deck(deep,-2.21,-.733,-.102,.102,b,.012)
    vents(deck,.7,4,.136)
    for (const s of both) {
      b.disk(steel,[s*.15,-.094,-2.2],.09,.084)
      l.disk(hot,[s*.15,-.094,-2.249],.069,.019)
      b.hull([[-1,.515*s,.088,-.17,-.07],[-.37,.82*s,.565,-.23,.06],
        [.342,.86*s,.64,-.27,.047],[.91,.67*s,.38,-.24,-.12]],cream,c,deep)
      const pod=b.hull([[-.93,.955*s,.14,-.16,.127],[-.82,.955*s,.255,-.274,.241],
        [-.3,.991*s,.36,-.375,.314],[.674,1.004*s,.337,-.38,.256],
        [1.389,.89*s,.258,-.38,.061],[1.691,.85*s,.232,-.337,.035]],c,c,cream,smoke,graphite)
      racePlate(deck,s,-1.337,.226)
      pod(cream,-.914,.778,-.28,.28)
      pod(deep,.09,.205,-1,1,b,.012)
      pod(deep,.269,.384,-1,1,b,.012)
      b.disk(cream,[s*.955,-.022,-.91],.204,.091)
      b.disk(ink,[s*.955,-.022,-.965],.162,.04)
      l.disk(a,[s*.955,-.022,-.99],.072,.021)
      b.bar(steel,[s*.855,-.12,1.1],[s*.865,.389,1.65],.09,.089)
      b.bar(cream,[s*1.212,.264,1.09],[s*1.212,.492,1.804],.071,.226)
      l.box(stop,[s*1.206,.495,1.82],[.069,.14,.036])
      port(.855*s,-.129,1.855,.351,.273,8)
    }
    const foil=b.hull([[1.304,0,1.064,.244,.298],[1.568,0,1.23,.315,.414],
      [1.817,0,1.2,.39,.454]],cream,c,deep,graphite,c,.9)
    foil(c,1.33,1.817,-.276,.276)
    l.box(stop,[0,.432,1.82],[.71,.038,.023])
    port(0,-.135,2,.479,.328,8)
  }
  if (index===3) {
    // Night Kite. Swept tips and floating facets on a paper-thin delta.
    const deck=b.hull([[-2.39,0,.04,-.08,-.035],[-1.22,0,.303,-.319,.175],
      [-.61,0,.502,-.438,.282],[0,0,.588,-.537,.174],
      [.663,0,.522,-.426,.344],[1.866,0,.197,-.227,.093]],c,deep,graphite,steel,ink,.45)
    deck('#eddbff',-2.36,-.778,-.7,.7)
    deck(a,-2.34,-.948,-.26,.26,l,.011)
    deck(ink,.685,1.71,-.8,.8)
    deck(a,.931,1.71,-.14,.14,l,.013)
    for (const s of both) {
      const wing=b.hull([[-1.14,.331*s,.048,-.094,.069],
        [.262,.926*s,.65,-.303,.113],[.623,.954*s,.601,-.307,.151],
        [1.566,.919*s,.268,-.285,.029],[1.763,.858*s,.169,-.24,.018]],deep,c,graphite,ink,steel,.58)
      racePlate(wing,s,.429,.137)
      wing('#e6cafc',-.904,.278,.41*s,.79*s)
      wing(a,-.784,.172,.19*s,.27*s,l)
      wing(ink,.644,1.649,-.57,.44)
      wing(c,.753,1.522,-.39,.21,b,.012)
      const pane=(x,y,z)=>[x*s,y,z]
      const p=pane(.48,.163,-.52), q=pane(1.572,.108,.31),
        r=pane(1.488,.529,1.35), t=pane(.72,.273,.73)
      b.face(c,[p,q,r])
      b.face('#dbc5ff',[p,r,t])
      b.face(deep,[q,t,r])
      b.face(graphite,[q,p,t])
      l.bar(a,q,r,.032)
      l.bar(a,t,r,.034)
      b.bar(smoke,pane(1.08,.042,1.05),pane(1.48,.491,1.348),.079)
      port(.879*s,-.068,1.901,.351,.333,4,0)
    }
    port(0,-.081,2.021,.263,.267,4,0)
  }
  if (index===4) {
    // Sugar Rush. Catamaran blades with two vertical jets.
    const deck=b.hull([[-1.674,0,.154,-.266,-.061],[-1.341,0,.365,-.32,.107],
      [-.742,0,.477,-.456,.294],[0,0,.57,-.466,.205],[.641,0,.488,-.329,.37],
      [1.47,0,.261,-.195,.123]],snow,c,deep,graphite,graphite)
    deck(c,-1.65,-.829,-.73,.73)
    deck(a,-1.65,-1.11,-.29,.29,l,.012)
    l.box(a,[0,-.146,-1.683],[.167,.039,.023])
    vents(deck,.678,4,.145)
    for (const s of both) {
      brace(s,.32,-.079,-.775,.92,-.05,-.98)
      brace(s,.331,-.132,.474,.921,-.04,.885)
      const ski=b.hull([[-2.222,.916*s,.084,-.171,-.117],[-1.391,1.03*s,.256,-.255,.06],
        [-.325,1.15*s,.283,-.399,.13],[.614,1.175*s,.32,-.446,.28],
        [1.218,1.115*s,.341,-.502,.401],[1.888,1.06*s,.283,-.453,.327]],
        c,c,deep,graphite,ink,.78)
      racePlate(ski,s,.096,.185)
      ski(snow,-2.22,1.824,-.61*s,.137*s)
      ski(hot,-1.84,-1.011,.379*s,.72*s,l)
      ski(deep,-.702,.77,.379*s,.72*s)
      for (let i=0; i<3; i++) ski(a,.28+.16*i,.355+.16*i,-.95,.95,l,.014)
      b.bar(c,[.39*s,.084,.72],[1.039*s,.34,1.061],.136,.17)
      b.bar(deep,[.365*s,.141,.683],[1.092*s,.386,1.079],.096,.102)
      b.hull([[.881,1.174*s,.058,.31,.363],[1.64,1.139*s,.236,.477,.57],
        [1.979,1.331*s,.071,.549,.588]],snow,c,deep,steel,c)
      l.bar(a,[1.255*s,.53,1.616],[1.386*s,.589,1.975],.045)
      b.bar(c,[1.18*s,.218,1.48],[1.159*s,.528,1.638],.111,.127)
      port(1.058*s,-.059,2.036,.312,.455,8)
    }
    l.box(stop,[0,-.013,1.479],[.472,.099,.023])
  }
  if (index===5) {
    // Undertow. Forward swept hydrofoils and a tall dorsal radiator.
    const deck=b.hull([[-2.42,0,.104,-.139,-.065],[-2.045,0,.308,-.231,.054],
      [-1.38,0,.476,-.385,.22],[-.74,0,.541,-.427,.283],
      [0,0,.599,-.493,.193],[.695,0,.571,-.481,.291],[1.597,0,.29,-.316,.164],
      [1.927,0,.098,-.192,-.011]],c,deep,snow,smoke,ink,.55)
    deck(deep,-2.39,-.833,-.523,.523)
    deck(a,-2.029,-1.094,-.191,.191,l,.01)
    for (const s of both) {
      b.hull([[-1.02,1.484*s,.059,-.102,-.04],[-.247,1.017*s,.384,-.255,.05],
        [.277,.978*s,.591,-.286,.089],[1.052,.763*s,.494,-.292,.028]],
        deep,c,snow,graphite,steel)
      l.bar(a,[1.505*s,-.068,-.986],[1.562*s,-.119,.279],.036)
      const gill=b.hull([[-.599,.655*s,.109,-.176,.068],[.046,.779*s,.276,-.343,.194],
        [.719,.766*s,.391,-.406,.274],[1.391,.706*s,.379,-.456,.196],
        [1.751,.643*s,.331,-.418,.18]],c,c,snow,steel,ink)
      racePlate(deck,s,-1.22,.191)
      for (const d of both) l.box(a,[.655*s,-.051+d*.034,-.605],[.141,.023,.018])
      gill(a,-.48,-.082,-.703,.703,l)
      vents(gill,.118,3,.138,-.863,.76)
      gill(snow,.779,1.638,.131*s,.718*s)
      gill(deep,.779,1.638,.238*s,.39*s,b,.011)
      b.bar(smoke,[.511*s,-.108,.835],[.324*s,.048,1.415],.18)
      port(.657*s,-.107,1.91,.397,.382,14)
    }
    fin(1,0,0,[[.484,.206],[1.214,.802],[1.467,.881],[1.734,.114],[1.45,-.064]],deep,
      [[.834,.421],[1.273,.771],[1.437,.822],[1.343,.718]],a)
    l.bar(stop,[0,.764,1.519],[0,.207,1.711],.078)
  }
  if (index===6) {
    // Twin Halo. The thrust rings are open all the way through.
    const violet='#492477'
    const deck=b.hull([[-2.151,0,.307,-.167,.034],[-1.829,0,.48,-.325,.171],
      [-.739,0,.526,-.436,.284],[0,0,.643,-.512,.226],
      [.653,0,.591,-.398,.338],[1.369,0,.322,-.23,.17],[1.73,0,.223,-.184,.079]],
      c,c,snow,violet,graphite,.61)
    deck(violet,-2.14,-.762,-.66,.66)
    deck(snow,-2.14,-1.466,-.18,.18,b,.011)
    deck(violet,.681,1.719,-.498,.498)
    deck(a,.822,1.601,-.13,.13,l,.012)
    l.box(a,[0,-.051,1.743],[.395,.114,.046])
    for (const s of both) {
      const wing=b.hull([[-1.382,.619*s,.098,-.161,-.068],[-.823,.881*s,.526,-.249,.09],
        [-.368,.935*s,.596,-.284,.181],[.367,1.024*s,.447,-.257,.097],
        [.853,1.051*s,.244,-.183,.065]],snow,c,violet,graphite,violet)
      racePlate(deck,s,-1.595,.166)
      wing(c,-1.356,.821,-.639,.66)
      wing(violet,-.605,.728,-.183,.313,b,.012)
      wing(a,-.301,.34,-.084,.214,l,.018)
      l.box(hot,[.204*s,-.068,-2.16],[.126,.051,.024])
      const x=1.036*s
      for (const d of both) {
        b.bar(violet,[.704*s,-.061,.23],[x,d*.455,1.288],.169,.116)
        b.bar(c,[x,d*.474,1.226],[x,d*.474,1.786],.196,.116)
        l.bar(a,[x,d*.519,1.298],[x,d*.52,1.77],.054)
      }
      const ring=(radius,z) => Array.from({length:16},(_,i)=>[
        x+radius*Math.cos(i*tau/16),radius*Math.sin(i*tau/16),z])
      b.skin(violet,ring(.406,1.166),ring(.381,1.885))
      b.skin(c,ring(.503,1.218),ring(.536,1.472))
      b.skin(snow,ring(.536,1.472),ring(.521,1.893))
      l.skin(a,ring(.406,1.166),ring(.503,1.218))
      port(x,0,2.079,.527,.527,16,0,true)
    }
  }
  if (index===7) {
    // Crosswind. A wide front splitter and a two-tier adjustable foil.
    const deck=b.hull([[-2.117,0,.438,-.281,-.067],[-1.709,0,.622,-.374,.115],
      [-.774,0,.611,-.459,.317],[0,0,.69,-.519,.236],[.662,0,.771,-.449,.267],
      [1.782,0,.516,-.417,.119]],c,c,graphite,steel,ink,.77)
    deck(ink,-2.116,-.77,-.656,.178)
    deck(a,-2.116,-.77,.309,.48)
    vents(deck,.718,5,.114)
    b.hull([[-2.176,0,.573,-.316,-.245],[-1.698,0,1.225,-.347,-.263],
      [-1.467,0,1.245,-.264,-.174]],graphite,steel,c,ink,ink)
    l.box(hot,[0,-.169,-2.123],[.69,.05,.026])
    for (const s of both) {
      const pod=b.hull([[-1.832,.899*s,.124,-.262,-.152],[-1.198,.955*s,.267,-.323,.013],
        [-.245,1.024*s,.402,-.419,.125],[.63,1.017*s,.467,-.462,.211],
        [1.737,.971*s,.442,-.398,.175]],graphite,c,deep,graphite,ink,.774)
      racePlate(pod,s,.204,.21)
      l.box(a,[.899*s,-.203,-1.843],[.139,.044,.025])
      pod(c,-1.821,-.604,-.948,.922)
      pod(a,-.514,-.411,-1,1,l)
      pod(c,-.314,1.677,-.87*s,-.28*s)
      for (let j=0;j<5;j++) pod(steel,.031+j*.148,.103+j*.148,-.123*s,.884*s)
      b.bar(ink,[.924*s,.087,.487],[.918*s,.477,1.534],.127)
      b.bar(steel,[.91*s,.113,1.563],[.91*s,.48,1.532],.132)
      fin(s,1.33,.16,[[1.17,.341],[1.548,.719],[2.064,.719],[2.015,.273]],c,
        [[1.431,.429],[1.592,.597],[2.011,.597],[1.957,.431]],graphite)
      l.bar(stop,[1.389*s,.376,2.033],[1.437*s,.669,2.069],.074)
      port(.873*s,-.125,1.917,.827,.407,4)
    }
    for (let i=0;i<3;i++) b.box(steel,[0,.014-i*.068,1.797],[.42,.033,.059])
    b.box(ink,[0,.433,1.517],[2.862,.062,.34],[.201,0,0])
    b.box(c,[0,.532,1.79],[2.874,.077,.294],[-.27,0,0])
    l.box(stop,[0,.56,1.945],[1.534,.047,.023])
  }

  // The shoulders and hands stay planted while the pilot looks into a bend.
  b.orb(ink,[0,.251,.057],[.412,.304,.32])
  b.orb(deep,[0,.24,.32],[.393,.246,.228])
  b.disk(steel,[0,.427,-.063],.244,.112,12,'y')
  b.box(graphite,[0,.346,-.596],[.523,.066,.05])
  b.box(steel,[0,.345,-.614],[.225,.103,.068])
  l.box(glow,[0,.359,-.652],[.144,.024,.019])
  for (const s of both) {
    b.orb(c,[.343*s,.34,-.087],[.15,.14,.16],8)
    b.bar(smoke,[.339*s,.356,-.148],[.31*s,.318,-.536],.123,.128)
    b.orb(graphite,[.313*s,.336,-.561],[.106,.11,.107],8)
    b.bar(a,[.315*s,.383,-.483],[.311*s,.38,-.551],.123,.081)
    b.bar(steel,[.35*s,.358,-.354],[.35*s,.363,-.382],.081,.136)
  }
  const shell=[snow,graphite,'#fff1cd',c,c,deep,c,c][index]
  const y=[.812,.764,.793,.721,.708,.798,.758,.763][index]
  const rx=[.421,.404,.411,.417,.388,.439,.399,.428][index]
  const ry=[.348,.32,.368,.323,.317,.358,.334,.31][index]
  const round=[2,4,5,6].includes(index)
  if (round) {
    h.orb(shell,[0,0,0],[rx,ry,.392],16)
  } else {
    h.hull([[-.34,0,rx*.796,-ry*.633,ry*.62],[-.238,0,rx*.961,-ry*.911,ry*.88],
      [.032,0,rx,-ry,ry],[.221,0,rx*.926,-ry*.88,ry*.916],[.374,0,rx*.667,-ry*.64,ry*.548]],
      shell,shell,shell,index===1?deep:steel,shell,.697)
  }
  // Recessed black glass and a narrow reflected highlight along the brow.
  if (index!==2) {
    const w=rx*.892, r=index===7 ? .145 : .213
    h.hull([[-.413,0,w*.837,-r*.795,r*.727],[-.378,0,w,-r*.913,r*.947],
      [-.271,0,w*1.047,-r,r],[-.159,0,w*.844,-r*.645,r*.739]],smoke,smoke,ink,graphite,ink,.768)
    g.bar('#385176',[-w*.538,r*.665,-.417],[w*.318,r*.665,-.417],.012)
  }
  for (const s of both) {
    // Concentric ear seals also give the profile a readable point of light.
    const r=index===6 ? .197 : index===2 ? .154 : .131
    h.disk(graphite,[s*rx*.938,0,-.001],r+.023,.095,12,'x')
    h.disk(index===5?snow:deep,[s*(rx+.004),0,-.001],r,.083,12,'x')
    g.disk(glow,[s*(rx+.053),0,-.001],r*.681,.027,12,'x')
    h.disk(graphite,[s*(rx+.073),0,-.001],r*.434,.023,8,'x')
    if (index!==2 && index!==5) g.box(index===0?a:glow,[.183*s,-.086,-.419],[.06,.018,.013])
  }
  function eye(x,r,tone=glow,z=-.422) {
    e.orb(tone,[x,0,z],[r*.53,r,.021],10)
  }
  const line=(color,x1,y1,x2,y2,w,layer=e) => layer.bar(color,[x1,y1,-.43],[x2,y2,-.43],w,w)
  if (index===0) {
    for (const s of both) {
      eye(.128*s,.099)
      e.orb(hot,[.123*s,.046,-.44],[.021,.03,.01],8)
      h.bar(smoke,[.143*s,.331,-.097],[.143*s,.345,.049],.048,.018)
      h.bar(smoke,[.143*s,.345,.049],[.131*s,.322,.199],.048,.018)
    }
    line(c,-.05,-.067,0,-.089,.019,g)
    line(c,0,-.089,.05,-.067,.019,g)
    h.bar(graphite,[-.358,.031,.046],[-.453,.334,.164],.032)
    g.orb(a,[-.453,.334,.164],[.057,.057,.057],8)
    h.hull([[-.318,0,.116,.166,.264],[-.2,0,.115,.265,.34],
      [.067,0,.11,.299,.37],[.236,0,.097,.255,.341],[.382,0,.082,-.017,.218]],c,c,c,deep,c)
    h.box(graphite,[0,.023,.383],[.428,.145,.048])
    for (let n=-1;n<=1;n++) g.box(n===1?a:c,[n*.102,.023,.415],[.073,.067,.013])
  }
  if (index===1) {
    for (const s of both) {
      e.face(glow,[[.057*s,-.017,-.429],[.229*s,.096,-.429],[.213*s,-.003,-.429],[.073*s,-.065,-.429]])
      h.hull([[-.19,.291*s,.091,.074,.207],[.013,.342*s,.067,.197,.296],
        [.213,.409*s,.028,.407,.459]],c,c,deep,deep,c)
      h.bar(c,[.265*s,.134,-.357],[.384*s,.228,.086],.086)
      h.bar(c,[.384*s,.228,.086],[.238*s,.11,.332],.092)
      g.bar(stop,[.237*s,.111,.381],[.076*s,-.022,.392],.043)
      g.face(snow,[[.078*s,-.09,-.427],[.145*s,-.09,-.427],[.096*s,-.146,-.427]])
    }
    h.hull([[-.301,0,.044,.181,.251],[.034,0,.057,.23,.405],
      [.315,0,.049,.034,.276],[.417,0,.034,-.153,.011]],c,c,deep,deep,c)
  }
  if (index===2) {
    h.box(graphite,[0,.011,-.323],[.356,.063,.125])
    for (const s of both) {
      h.disk(deep,[.17*s,.019,-.302],.19,.179,16)
      h.disk(c,[.17*s,.019,-.396],.175,.042,16)
      h.disk(ink,[.17*s,.019,-.423],.147,.034,16)
      eye(.164*s,.081,a,-.458)
      g.bar('#5a6585',[.191*s,.124,-.444],[.265*s,.078,-.444],.019)
      for (let j=0;j<2;j++) h.orb(deep,[(.136+j*.068)*s,-.165,-.293+j*.028],[.021,.021,.021],6)
      h.bar(c,[.358*s,.009,-.086],[.268*s,.236,.057],.056)
    }
    h.orb(c,[0,.283,.028],[.274,.115,.272])
    h.disk(steel,[0,.388,.027],.065,.048,10,'y')
    g.disk(a,[0,.416,.027],.048,.024,10,'y')
    h.orb(deep,[0,.041,.354],[.237,.135,.064])
    g.bar(a,[-.128,.041,.42],[.128,.041,.42],.042)
    line(c,-.047,-.153,.046,-.153,.018,g)
  }
  if (index===3) {
    for (const s of both) {
      h.hull([[-.13,.307*s,.122,.138,.325],[.012,.375*s,.093,.184,.519],
        [.181,.307*s,.073,.119,.329]],c,c,deep,deep,c)
      g.face(a,[[.236*s,.303,-.146],[.379*s,.304,-.146],[.376*s,.457,-.069]])
      g.face(a,[[.276*s,.341,.182],[.363*s,.341,.182],[.371*s,.455,.099]])
      line(a,.08*s,-.014,.145*s,.067,.04)
      line(a,.145*s,.067,.212*s,-.014,.04)
      h.bar(deep,[.166*s,.291,.175],[.236*s,.053,.373],.066)
      g.bar(a,[.153*s,.331,.167],[.054*s,.151,.389],.031)
    }
    g.orb(a,[0,.091,.397],[.057,.057,.034],6)
    line(a,-.047,-.054,0,-.081,.018,g)
    line(a,0,-.081,.047,-.054,.018,g)
  }
  if (index===4) {
    for (const s of both) {
      h.bar(deep,[.157*s,.206,.026],[.256*s,.445,.209],.105)
      h.orb(c,[.25*s,.405,.206],[.087,.138,.139])
      g.orb(a,[.25*s,.418,.104],[.045,.085,.041],8)
      h.bar(snow,[.116*s,.161,.338],[.208*s,.163,.283],.047)
    }
    eye(.134,.093)
    line(a,-.21,.063,-.094,.001,.035)
    line(a,-.094,.001,-.21,-.04,.035)
    g.face(a,[[-.049,-.052,-.43],[.049,-.052,-.43],[0,-.121,-.43]])
    h.orb(deep,[0,-.016,.367],[.159,.133,.061])
    g.face(a,[[0,-.095,.432],[-.089,.016,.432],[-.053,.062,.432],[0,.029,.432]])
    g.face(a,[[0,-.095,.432],[.089,.016,.432],[.053,.062,.432],[0,.029,.432]])
  }
  if (index===5) {
    h.disk(steel,[0,0,-.403],.196,.075,16)
    g.disk(a,[0,0,-.447],.174,.027,16)
    h.disk(ink,[0,0,-.465],.144,.024,16)
    e.orb(a,[0,0,-.485],[.09,.093,.024])
    e.orb(hot,[.038,.038,-.51],[.031,.031,.012],8)
    h.hull([[-.144,0,.043,.282,.349],[.203,0,.056,.126,.462],
      [.343,0,.039,.027,.327],[.45,0,.029,-.133,-.079]],c,c,c,c)
    for (const s of both) {
      for (let i=0;i<2;i++) g.bar(a,[.217*s,(i-.5)*.054,-.428],[.295*s,(i-.5)*.054,-.421],.021)
      h.bar(snow,[.337*s,-.109,.074],[.088*s,-.189,.309],.107)
      g.bar(a,[.292*s,-.012,.283],[.082*s,-.09,.417],.037)
    }
  }
  if (index===6) {
    for (const s of both) {
      const x=.139*s
      e.face(glow,[[x-.078,0,-.43],[x,.104,-.43],[x+.078,0,-.43],[x,-.102,-.43]])
      eye(x,.049,hot,-.442)
      h.bar('#603e9c',[.359*s,.017,.09],[.221*s,.044,.319],.088)
    }
    for (let i=0;i<12;i++) {
      const pt=t=>[.281*Math.cos(t),.416+.042*Math.sin(t),.262*Math.sin(t)]
      g.bar(a,pt(i*tau/12),pt((i+1)*tau/12),.032)
    }
    h.disk('#603e9c',[0,.05,.359],.141,.062)
    g.disk(a,[0,.05,.397],.104,.023)
    h.disk(graphite,[0,.05,.413],.064,.024)
    line(glow,-.03,-.079,.03,-.079,.017,g)
  }
  if (index===7) {
    for (let i=-4;i<=4;i++) e.box(i===0?hot:glow,[i*.054,0,-.433],[.04,.045+Math.abs(i)*.018,.024])
    for (let j=0;j<4;j++) {
      const z=j*.131-.163
      h.box(graphite,[0,.329,z],[.127,.134,.087],[-.384,0,0])
      g.box(a,[0,.394,z-.024],[.127,.044,.088],[-.384,0,0])
    }
    h.box(smoke,[0,.012,.365],[.531,.205,.083])
    for (let j=-1;j<=1;j++) g.box(a,[0,.012+j*.053,.414],[.337,.031,.02])
    for (let i=-2;i<=2;i++) h.box(graphite,[i*.046,-.186,-.335],[.024,.055,.031])
  }

  b.finish()
  l.finish()
  h.finish()
  g.finish()
  const eyes=e.finish()
  const flame=exhaust(jets,glow,c)
  body.add(flame)
  body.userData.update=(time,speed=0,boost=0,steer=0) => {
    const phase=time*2.47+index
    head.position.set(steer*.048,y+.016*Math.sin(phase)-.023*speed,-.111-.043*boost)
    head.rotation.set(.084-.136*speed+.032*Math.sin(phase*1.52),
      -.42*steer+.159*(1-speed)*Math.sin(phase*.63),-.117*steer+.036*Math.cos(phase*.9))
    const blink=(time+index*.45+1)%(3.47+index*.133)
    eyes.scale.y=Math.max(.092,Math.min(1,Math.abs(blink-.086)/.086))
    flame.material.uniforms.reach.value=.16+.58*speed+.88*boost+.052*Math.sin(time*46)
    flame.material.opacity=.41+.31*speed+.24*boost+.04*Math.sin(time*73)
  }
  body.userData.update(0)
  return body
}

// Soft layers follow each port in 3D. Their edges fade in every view,
// including a camera looking straight down the axis of the thrust.
function exhaust(jets,glow,trail) {
  const pos=[],uv=[],plume=[],colors=[],indices=[]
  const flame=tint(glow), white=tint(hot), tail=tint(trail).lerp(white,.17)
  for (const {x,y,z,w,r,open} of jets) {
    const radius=Math.sqrt(w*r)
    function layer(offset,size,alpha,color) {
      const start=pos.length/3
      for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pos.push(x,y,z+.045)
        uv.push(u,v)
        plume.push(offset,size*radius,alpha)
        colors.push(color.r,color.g,color.b)
      }
      indices.push(start,start+1,start+2,start,start+2,start+3)
    }
    layer(0,1.68,open ? .39 : .55,flame)
    layer(0,.85,.76,flame)
    layer(0,.46,.92,white)
    for (let i=1;i<=8;i++) {
      const f=i/8
      layer(f*1.12,.69-.24*f,.24*(1-.91*f),flame.clone().lerp(tail,f))
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('plume',new T.Float32BufferAttribute(plume,3))
  geo.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeBoundingSphere()
  geo.boundingSphere.radius+=2.5 // maximum boosted extension plus its glow
  const material=new T.ShaderMaterial({
    uniforms:{ reach:{value:0}, power:{value:1} },
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`
      uniform float reach;
      attribute vec3 plume, tint;
      varying vec2 disc;
      varying vec4 light;
      void main() {
        vec4 p=modelViewMatrix*vec4(position+vec3(0.,0.,plume.x*reach),1.);
        p.xy+=uv*plume.y;
        gl_Position=projectionMatrix*p;
        disc=uv;
        light=vec4(tint,plume.z);
      }`,
    fragmentShader:`
      uniform float power;
      varying vec2 disc;
      varying vec4 light;
      void main() {
        float falloff=max(0.,1.-dot(disc,disc));
        gl_FragColor=vec4(light.rgb,light.a*power*falloff*falloff);
        #include <colorspace_fragment>
      }`
  })
  // The time trial ghost and photo mode also control material opacity.
  const mesh=new T.Mesh(geo,material)
  mesh.onBeforeRender=()=>{ material.uniforms.power.value=material.opacity }
  return mesh
}
