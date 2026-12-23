import * as T from './three.mjs'
import { mergeGeometries } from './merge.mjs'
import { pip as chongqing } from './route-chongqing.mjs'
import { pip as sf } from './route-sf.mjs'
import { pip as melbourne } from './route-melbourne.mjs'
import { pip as sydney } from './route-sydney.mjs'
import { pip as asgard } from './route-asgard.mjs'
import { pip as wakanda } from './route-wakanda.mjs'
import { pip as atlantis } from './route-atlantis.mjs'
import { moonPost } from './route-moon.mjs'

// Artwork and its find camera use fixed world positions so reversing a course
// leaves the hiding place unchanged. Only the clue distance runs backwards.
function stop(at,name,clue,look,eye,end) {
  return {at,name,clue,eye,end,look,fov:55}
}

export const sightings = {
  chongqing, sf, melbourne, sydney, asgard, atlantis, wakanda, moon:moonPost,
  brisbane: stop(0.637, 'Chip Thief', 'At Streets Beach, a long beak is closing in on the last chip.',
    [477.69,37.84,211.7], [465.26,39.69,195.95], [458,37.2,207.04]),
  dream: stop(0.637, 'Chip Thief', 'At Streets Beach, a long beak is closing in on the last chip.',
    [477.69,37.84,211.7], [465.26,39.69,195.95], [458,37.2,207.04]),
  lagoon: stop(0.461, 'Duck Patrol', 'The village on stilts has a very small lifeguard.',
    [209.1,18.66,121.41], [224.48,20.51,108.27], [229.22,18.02,120.63]),
  maribor: stop(0.798, 'Grape Escape', 'A purple bunch is hanging about on Vineyard turn.',
    [-189.57,49.2,398.08], [-199.59,51.05,380.49], [-186.55,48.56,378.18]),
  frost: stop(0.091, 'Snow Day', 'One woolly cap and one carrot nose by the Ice Cathedral.',
    [-5.36,22.21,-227.17], [10.16,24.06,-214.15], [14.75,21.57,-226.56]),
  tokyo: stop(0.806, 'Lucky Paws', 'A golden bell rings under the blossom.',
    [199.15,16.74,380.48], [199.03,18.59,400.72], [186.58,16.1,396.21]),
  forge: stop(0.553, 'Hot Slice', 'Who ordered a pizza by the molten ladle?',
    [-448.66,56.07,27.02], [-447.81,57.92,47.4], [-460.37,55.43,43.27]),
  circuit: stop(0.114, 'Extra Life', 'Two sunsets, two buttons and one tiny joystick.',
    [3.24,25.55,-268.33], [17.07,27.4,-253.58], [23.15,24.91,-265.33]),
  canyon: stop(0.855, 'Prickly Pal', 'A little pot of trouble near Cactus Crossing.',
    [-129.13,22.68,337.3], [-125.73,24.53,357.25], [-114.18,22.04,350.79]),
  haven: stop(0.103, 'Busy Bee', 'Find the flower with a face beside the Sun Garden.',
    [-8.83,58.01,-264.82], [8.49,59.86,-254.78], [11.23,57.37,-267.76]),
  cloud: stop(0.059, 'Air Mail', 'A letter has escaped from the morning airship.',
    [-7.72,82.03,-159.31], [11.14,83.88,-151.64], [11.55,81.39,-164.85]),
  nexus: stop(0.308, 'Plus One', 'A tiny helper rides along on the way to Assembly Hall.',
    [470.91,67.56,-172.46], [453.89,69.41,-183.43], [464.38,66.92,-191.51]),
  prism: stop(0.728, 'Tiny Orbit', 'There is a second, much smaller ringed planet at Planetfall.',
    [-547.96,110.61,333.73], [-542.95,112.46,314.07], [-532.01,109.97,321.51]),
  celje: stop(0.57, 'Three Wishes', 'A crown glitters on the river road below Stari grad.',
    [-628.42,16.02,244.48], [-632.45,17.87,224.64], [-643.78,15.38,231.48]),
  chermside: stop(0.208, 'Late Showing', 'Find the popcorn under the cinema lights.',
    [281.78,31.56,-436.39], [273.58,33.41,-454.89], [286.78,30.92,-455.89]),
  valley: stop(0.046, 'Sound Check', 'Listen for a tiny keyboard near the music hall.',
    [13.65,21.5,-156.63], [-4.85,23.35,-148.43], [-5.85,20.86,-161.63]),
  clock: stop(0.119, 'Watchmaker', 'Find a pocket watch near the first clock.',
    [153.08,24.61,-299.92], [145.31,26.46,-318.6], [158.53,23.97,-319.3]),
}

const ink = 0x101939, shell = 0xf5f9ff, teal = 0x0cccbf, red = 0xf24464, gold = 0xffb22c
const mint = 0x77ffde, blue = 0x2d63c3, purple = 0x874af3, rose = 0xff7185
const tau = Math.PI*2, sides = [-1,1]

// One draw per moving part. The toy is built only when a new world loads.
class Parts {
  parts = []
  add(c,geo,x,y,z,rz=0) {
    if (geo.index) geo = geo.toNonIndexed()
    geo.rotateZ(rz).translate(x,y,z)
    geo.deleteAttribute('uv')
    const color = new T.Color(c)
    const rgb = new Float32Array(geo.attributes.position.count*3)
    for (let i=0;i<rgb.length;i+=3) color.toArray(rgb,i)
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    this.parts.push(geo)
  }
  box(c,x,y,z,w,h,d,rz) {
    this.add(c,new T.BoxGeometry(w,h,d),x,y,z,rz)
  }
  badge(c,x,y,z,w,h,d,r,rz) {
    const a=w/2,b=h/2
    const outline = [[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r],[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r]]
    this.patch(c,x,y,z,outline,d,rz)
  }
  patch(c,x,y,z,points,d,rz) {
    const shape = new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)))
    this.add(c,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),x,y,z-d/2,rz)
  }
  bulb(c,x,y,z,w,h=w,d=w,rz) {
    this.add(c,new T.DodecahedronGeometry().scale(w,h,d),x,y,z,rz)
  }
  drum(c,x,y,z,r,h,top=r,rz) {
    this.add(c,new T.CylinderGeometry(top,r,h,12),x,y,z,rz)
  }
  ring(c,x,y,z,r,thickness,rx=Math.PI/2,rz=0) {
    this.add(c,new T.TorusGeometry(r,thickness,5,18).rotateX(rx),x,y,z,rz)
  }
  line(c,a,b,w) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b)
    const axis = end.clone().sub(start)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
    this.add(c,new T.CylinderGeometry(w,w,axis.length(),7).applyQuaternion(q),...start.lerp(end,.5))
  }
  star(c,x,y,z,r,n=5) {
    this.patch(c,x,y,z,Array.from({length:n*2},(_,j)=>{
      const a = Math.PI*j/n,rad = j%2?r*.5:r
      return [Math.sin(a)*rad,Math.cos(a)*rad]
    }),.095)
  }
  bake(parent,light=false) {
    const Material = light ? T.MeshBasicMaterial : T.MeshLambertMaterial
    const mesh = new T.Mesh(mergeGeometries(this.parts),new Material({vertexColors:true}))
    parent.add(mesh)
    return mesh
  }
}

const coats = {wakanda:0xc75c25,asgard:purple,atlantis:0xb86431,melbourne:0x087458,sydney:0xffca26,chongqing:red,sf:blue,brisbane:teal,dream:purple,lagoon:gold,maribor:purple,frost:red,tokyo:red,forge:red,circuit:blue,
  canyon:0xd5662a,haven:0x44ce57,cloud:blue,nexus:teal,prism:purple,celje:blue,chermside:red,valley:purple,clock:0xb15a39}

// Pip's two-tone shell, luminous face, hover boots and open palm are shared
// across the collection. The right sleeve pivots from the shoulder.
function traveller(id,root,item) {
  const body = new Parts(), leds = new Parts(), eyes = new Parts(), hand = new Parts()
  const coat = item.coat ?? coats[id]
  body.badge(coat,0,.39,-.06,2.29,1.64,1.55,.45)
  body.badge(shell,0,.39,.33,2.34,1.62,1.06,.44)
  body.badge(ink,0,.39,.76,2.09,1.34,.35,.38)
  body.badge(coat,0,-.91,0,1.3,1.14,1.09,.35)
  body.drum(ink,0,-.46,0,.47,.24)
  body.badge(shell,0,-.95,.4,.94,.75,.48,.21)
  leds.star(gold,0,-.93,.645,.29,4)
  for (const s of sides) {
    body.bulb(coat,s*1.16,.33,0,.25,.45,.5)
    body.bulb(shell,s*1.32,.33,.16,.14,.27,.29)
    body.bulb(ink,s*.46,-1.5,0,.22,.31,.23)
    body.badge(shell,s*.47,-1.68,.11,.66,.45,.87,.12)
    body.drum(ink,s*.47,-1.92,0,.26,.13)
    leds.drum(mint,s*.47,-2.04,0,.12,.16,.22)
    eyes.badge(mint,s*.445,.018,0,.28,.47,.08,.112)
    eyes.box(shell,s*.445-.04,.133,.054,.102,.11,.024)
    leds.box(rose,s*.747,.197,.968,.235,.084,.048,-s*.105)
    leds.line(mint,[0,.048,.969],[s*.189,.177,.969],.054)
  }
  body.line(ink,[-.53,-.8,0],[-1.15,-1,.54],.2)
  body.bulb(shell,-1.12,-1,.55,.325,.28,.3)
  hand.line(ink,[0,0,0],[.82,-.34,.36],.18)
  hand.bulb(coat,.8,-.34,.37,.3)
  hand.line(shell,[.84,-.33,.4],[1.08,.38,.67],.185)
  hand.badge(shell,1.08,.42,.7,.63,.63,.37,.12,-.18)
  for (let i=-1;i<=1;i++) hand.badge(shell,1.15+i*.235,.8-Math.abs(i)*.085,.71,.202,.46,.26,.075,-.21-i*.12)
  hand.bulb(gold,1.08,.4,.875,.17,.17,.07)
  hand.bulb(shell,.76,.445,.76,.115,.23,.136,.55)
  costume(id,body,leds,item.costume)
  body.bake(root)
  leds.bake(root,true)
  const pupils = eyes.bake(root,true)
  pupils.position.set(0,.56,.978)
  const wave = hand.bake(root)
  wave.position.set(.52,-.75,0)
  return {wave,pupils}
}


// Each costume is a pair of props. A tall silhouette catches the pilot's eye
// from the road, while the second joke is easier to see on a tour.
function costume(id,b,l,custom) {
  const orange = 0xff712f, leaf = 0x35c162, yellow = 0xffdf4e
  function leafPair(x,y,z) {
    for (const s of sides) b.bulb(leaf,x+s*.22,y,z,.31,.12,.2,s*.45)
  }
  function cap(c) {
    b.drum(c,0,1.25,0,.85,.29,.68)
    b.badge(c,0,1.12,.69,1.76,.105,.93,.05)
    b.bulb(gold,0,1.39,0,.125)
  }
  function parcel(c) {
    b.badge(c,-1.26,-.62,.91,.89,.77,.52,.12)
  }
  function scarf(c) {
    b.drum(c,0,-.476,.022,.74,.196,.7)
    b.box(c,-.484,-.78,.749,.235,.734,.132,-.24)
  }

  if (custom) return custom(b,l,{scarf,purple,mint,blue,rose})
  switch (id) {
    case 'wakanda': {
      // A geologist with a lamp on the brim and a luminous crystal sample.
      const amethyst=0xbc7aff
      scarf(purple)
      b.bulb(orange,0,1.26,0,1.15,.84,.97)
      b.drum(gold,0,1.12,0,1.36,.19,1.32)
      b.box(ink,0,1.61,.86,.74,.57,.34)
      l.bulb(mint,0,1.63,1.04,.251,.223,.096)
      b.drum(ink,-1.25,-.7,1.01,.44,.23,.53)
      for(let i=-1;i<=1;i++){
        const x=-1.25+i*.25,h=i?.4:.81
        l.drum(amethyst,x,-.38,1.11,.142,h,.17)
        l.drum(i?mint:shell,x,-.38+h,1.11,.17,.32,0)
      }
      break
    }
    case 'asgard': {
      // Winged postal cap and a sealed scroll for the squirrel.
      scarf(purple)
      b.drum(gold,0,1.21,0,.98,.32,.93)
      b.drum(purple,0,1.5,0,.93,.38,.34)
      l.star(yellow,0,1.44,.98,.326,4)
      for(const s of sides){
        for(let j=0;j<3;j++){
          b.bulb(j===1?mint:shell,s*(1.22-j*.057),1.94-.264*j,0,.79-.065*j,.196,.29,s*(.86-.22*j))
        }
        l.ring(yellow,s*.95,1.35,.33,.18,.06,0)
      }
      const paper=0xffefb5
      b.drum(paper,-1.34,-.74,1.13,.245,1.52,.245,.34)
      b.drum(red,-1.34,-.74,1.13,.26,.27,.26,.34)
      l.star(yellow,-1.34,-.74,1.42,.16)
      for(const s of sides)b.bulb(gold,-1.34-s*.28,-.74+s*.78,1.13,.28,.12,.28,.34)
      break
    }
    case 'atlantis': {
      // Riveted brass diving suit. Keep the face and waving hand clear.
      const brass=0xca753b
      b.bulb(brass,0,.49,-.34,1.65,1.56,1.06)
      b.drum(brass,0,-.55,0,1.17,.27,1.12)
      b.ring(gold,0,.43,.83,1.15,.144,0)
      b.ring(ink,0,.43,.95,1.028,.061,0)
      for(let i=0;i<12;i++){
        const a=i*tau/12
        b.bulb(shell,1.16*Math.sin(a),.43+1.16*Math.cos(a),.97,.073)
      }
      for(const s of sides)b.badge(gold,s*1.51,.43,-.32,.35,.75,.8,.08)
      b.drum(ink,0,1.94,-.06,.42,.28)
      l.bulb(mint,0,2.13,-.07,.36,.29,.36)
      for(const [x,y,r] of [[-1.81,.86,.17],[-1.96,1.42,.26],[-1.72,2,.12]])l.ring(mint,x,y,0,r,.04,0)
      l.star(rose,-1.33,-1.03,.91,.47)
      break
    }
    case 'melbourne': {
      // The conductor carries a flat white with a tiny fern in the foam.
      const pine=coats[id]
      b.drum(ink,0,1.27,0,.91,.33)
      b.drum(pine,0,1.63,0,.93,.47,1.13)
      b.drum(gold,0,1.43,0,.957,.08)
      b.badge(ink,0,1.19,.76,1.88,.12,1.09,.05)
      l.ring(gold,0,1.65,1.055,.17,.046,0)
      l.star(yellow,0,1.65,1.07,.13)
      for(const s of sides)l.box(gold,s*.32,1.65,.997,.24,.064,.06)
      b.ring(shell,-1.68,-.53,1.08,.236,.07,0)
      b.drum(shell,-1.24,-.5,1.08,.3,.65,.46)
      b.drum(pine,-1.24,-.52,1.08,.36,.22,.41)
      l.star(yellow,-1.24,-.51,1.48,.1)
      b.drum(0x99432a,-1.24,-.181,1.08,.407,.018)
      for(let i=-1;i<=1;i++)for(const s of sides)
        b.bulb(shell,-1.24+s*.095,-.163,1.07+i*.129,.114,.017,.059)
      break
    }
    case 'sydney': {
      // Alternating panels on a patrol cap, a chin strap and a rescue board.
      scarf(red)
      b.bulb(red,0,1.13,0,.93,.65,.88)
      for(const s of sides){
        b.bulb(yellow,s*.44,1.38,.12,.34,.44,.713,s*-.5)
        b.line(yellow,[s*.84,1.19,.51],[s*.93,-.21,.72],.066)
        b.line(yellow,[s*.93,-.21,.72],[0,-.48,.86],.066)
      }
      b.bulb(red,0,1.79,0,.135)
      b.badge(yellow,-1.61,-.45,.96,.94,3.45,.28,.44,.23)
      for(const y of [-.91,.91])b.badge(red,-1.61-y*.23,-.45+y,1.11,.906,.35,.05,.064,.23)
      for(const s of sides)b.badge(ink,-1.61+s*.265,-.45+s*.062,1.14,.113,.635,.073,.05,.23)
      l.star(shell,-1.61,-.45,1.143,.22,6)
      break
    }
    case 'chongqing': {
      // A pillowy toque, red neckerchief and a curved pepper held by its stem.
      scarf(red)
      b.drum(shell,0,1.47,0,.71,.71,.83)
      for(let i=-1;i<=1;i++)b.bulb(shell,.51*i,1.91-.12*Math.abs(i),0,.6,.51,.77)
      b.drum(gold,0,1.25,0,.78,.09)
      l.star(red,0,1.62,.844,.20)
      b.line(leaf,[-1.53,-.11,1.03],[-1.2,.36,1.13],.075)
      b.bulb(leaf,-1.26,.23,1.02,.29,.13,.23,.46)
      b.bulb(red,-1.42,-.04,1.02,.24,.37,.25,.46)
      b.bulb(red,-1.23,-.39,1.02,.183,.36,.20,.68)
      b.line(red,[-1.12,-.59,1.03],[-.76,-.68,1.04],.10)
      l.bulb(rose,-1.48,.025,1.247,.05,.12,.04,.53)
      for(const s of sides)l.star(yellow,s*.81,1.35,.6,.136)
      break
    }
    case 'sf': {
      cap(shell)
      b.drum(blue,0,1.235,0,.88,.15)
      l.badge(ink,0,1.25,.87,.49,.37,.1,.06)
      l.ring(gold,0,1.31,.95,.056,.023,0)
      l.line(gold,[0,1.31,.95],[0,1.12,.95],.03)
      for(const s of sides)l.line(gold,[0,1.12,.95],[s*.128,1.2,.95],.03)
      scarf(gold)
      b.ring(orange,-1.23,-.46,1.06,.57,.168,0)
      for(const s of sides){
        b.bulb(shell,-1.23+s*.57,-.46,1.06,.184,.171,.185)
        b.bulb(shell,-1.23,-.46+s*.57,1.06,.17,.186,.184)
      }
      break
    }
    case 'dream':
    case 'brisbane': {
      // One ibis, caught mid-heist.
      b.bulb(shell,.17,1.59,0,.77,.47,.45)
      b.bulb(ink,.664,1.46,-.055,.34,.196,.31,-.32)
      b.bulb(shell,.335,1.61,.272,.55,.295,.25,.13)
      b.line(ink,[-.34,1.63,0],[-.68,2.1,.08],.149)
      b.bulb(ink,-.76,2.06,.13,.302,.273,.253)
      l.bulb(gold,-.853,2.108,.352,.069)
      b.line(ink,[-.89,2.07,.19],[-1.276,1.884,.275],.1)
      b.line(ink,[-1.276,1.884,.275],[-1.51,1.449,.337],.066)
      b.box(yellow,-1.51,1.379,.338,.613,.128,.118,.67)
      parcel(red)
      for(let i=-2;i<=2;i++)
        b.box(yellow,-1.26+i*.163,-.187+(i%2)*.15,.924,.14,.68,.168,-i*.16)
      l.star(yellow,-1.26,-.62,1.18,.243)
      break
    }
    case 'lagoon': {
      b.line(teal,[.966,.13,.493],[1.254,1.76,.281],.116)
      b.drum(orange,1.247,1.823,.28,.15,.31)
      b.badge(teal,0,.57,.927,1.922,.838,.08,.174)
      for (const s of sides) b.badge(ink,s*.448,.57,.973,.764,.691,.056,.182)
      b.ring(gold,0,-1.2,.018,.87,.266)
      b.bulb(gold,-1.2,-.325,.944,.495)
      b.bulb(gold,-1.184,-.783,.753,.334,.49,.353)
      b.bulb(orange,-1.47,-.424,1.29,.281,.131,.208)
      for (const s of sides) l.bulb(ink,-1.3+s*.19,-.26,1.335,.073)
      break
    }
    case 'maribor': {
      const fruit = [0x9645df,0x61239c,0xba58fb]
      for(let i=-1;i<=1;i++)b.bulb(fruit[i+1],i*.47,1.383,0,.34)
      for(const s of sides)b.bulb(fruit[1+s],s*.235,1.788,0,.338)
      leafPair(0,2.136,0)
      b.drum(0xb56225,-1.27,-.725,.86,.363,.497,.539)
      b.ring(gold,-1.27,-.537,.86,.51,.065)
      for(let i=-1;i<=1;i++)b.bulb(fruit[1-i],-1.26+.262*i,-.393,.98,.23)
      b.bulb(fruit[0],-1.19,-.135,.787,.228)
      leafPair(-1.43,-.06,.82)
      break
    }
    case 'frost': {
      scarf(red)
      b.bulb(red,0,1.139,0,.938,.715,.759)
      b.drum(shell,0,1.25,0,1.02,.263)
      b.bulb(shell,0,1.954,.06,.319)
      b.bulb(shell,-1.326,-.602,.93,.436)
      b.bulb(shell,-1.321,-.021,.933,.343)
      b.drum(teal,-1.323,-.28,.94,.316,.124)
      for(const s of sides)b.bulb(ink,-1.324+s*.124,.053,1.21,.062)
      b.bulb(orange,-1.422,-.057,1.278,.204,.069,.082,.22)
      b.drum(ink,-1.328,.257,.923,.337,.068)
      b.drum(ink,-1.328,.397,.923,.235,.266)
      break
    }
    case 'tokyo': {
      for(const s of sides) {
        const ear = [[-.416,0],[.416,0],[0,.912]]
        b.patch(shell,s*.737,1.025,.23,ear,.55,-s*.231)
        b.patch(rose,s*.769,1.167,.527,[[-.241,0],[.241,0],[0,.498]],.063,-s*.231)
        for(let i=0;i<2;i++)l.box(red,s*.872,.343+i*.123,.993,.374,.045,.042,s*.142)
      }
      b.drum(red,0,-.47,0,.775,.21)
      b.bulb(gold,0,-.591,.794,.277)
      l.line(ink,[0,-.635,1.034],[0,-.761,1.017],.031)
      b.bulb(gold,-1.277,-.415,.958,.502,.65,.133,.164)
      for(const s of sides)l.box(ink,-1.277,-.422+s*.123,1.098,.491,.079,.036)
      l.box(ink,-1.277,-.411,1.098,.079,.689,.036)
      break
    }
    case 'forge': {
      b.drum(shell,0,1.455,0,.667,.526,.737)
      for(let i=-1;i<=1;i++)b.bulb(shell,i*.551,2.025-.174*Math.abs(i),0,.534,.444,.61)
      scarf(red)
      const slice = [[-.566,.322],[.566,.322],[0,-.715]]
      b.patch(yellow,-1.236,-.289,1.008,slice,.14,.316)
      b.line(orange,[-1.89,-.133,1.001],[-.795,.231,1.001],.121)
      for(const [x,y] of [[-1.418,-.218],[-1.079,-.128],[-1.193,-.512]])
        b.bulb(red,x,y,1.101,.123,.123,.044)
      break
    }
    case 'circuit': {
      for(let i=-2;i<=2;i++)
        l.box(i%2?mint:rose,i*.243,1.474-.092*Math.abs(i),0,.162,.952-.24*Math.abs(i),.816)
      b.badge(ink,-1.206,-.724,.942,1.381,.527,.7,.141)
      l.box(mint,-1.206,-.715,1.307,1.118,.073,.039)
      b.drum(shell,-1.571,-.225,.966,.077,.647)
      b.bulb(red,-1.571,.138,.966,.219)
      for (const s of sides) l.drum(s>0?rose:mint,-.953+s*.148,-.435,.959,.12,.135)
      break
    }
    case 'canyon': {
      b.drum(0x713a21,0,1.488,.043,.82,.693,.612)
      b.drum(red,0,1.318,.043,.793,.173,.747)
      b.drum(0xb66c35,0,1.125,.047,1.477,.156,1.533,-.089)
      l.star(yellow,0,1.46,.789,.236)
      b.drum(orange,-1.339,-.848,.866,.282,.401,.418)
      b.drum(leaf,-1.339,-.255,.861,.196,.819)
      b.bulb(leaf,-1.339,.166,.86,.197)
      for(const s of sides){
        b.line(leaf,[-1.34,-.354,.865],[-1.34+s*.396,-.231,.867],.128)
        b.bulb(leaf,-1.34+s*.41,-.123,.866,.132,.307,.14)
      }
      l.star(rose,-1.381,.334,.925,.18)
      break
    }
    case 'haven': {
      for(let i=0;i<10;i++){
        const a=i*tau/10
        b.bulb(i%2?yellow:gold,Math.sin(a)*1.305,.421+Math.cos(a),-.13,.406,.786,.319,-a)
      }
      b.bulb(gold,-1.291,-.395,.86,.617,.401,.405)
      for(const s of sides) {
        b.drum(ink,-1.302+s*.173,-.393,.875,.398,.113,.398,Math.PI/2)
        b.bulb(shell,-1.33+s*.184,-.022,.689,.161,.367,.141,-s*.46)
      }
      b.bulb(ink,-1.754,-.379,.981,.099)
      break
    }
    case 'cloud': {
      cap(blue)
      l.star(gold,0,1.289,.784,.131)
      b.badge(shell,-1.15,-.553,.954,1.343,.853,.149,.045)
      for(const s of sides){
        b.line(blue,[-1.15,-.621,1.053],[-1.15+s*.596,-.164,1.053],.044)
        b.bulb(shell,s*1.179,1.373,.164,.505,.142,.162,s*.449)
      }
      l.bulb(red,-1.15,-.64,1.093,.137,.137,.031)
      break
    }
    case 'nexus': {
      b.drum(ink,0,1.119,0,1.14,.128)
      b.bulb(ink,0,1.287,0,.728,.52,.791)
      b.drum(teal,0,1.302,0,.721,.132)
      b.badge(teal,-1.319,-.635,.86,.627,.671,.533,.137)
      b.badge(shell,-1.319,-.082,.964,1.013,.798,.636,.156)
      b.badge(ink,-1.319,-.066,1.253,.855,.65,.159,.145)
      for(const s of sides)l.bulb(mint,-1.316+s*.174,.011,1.348,.08,.138,.061)
      l.box(mint,-1.319,-.221,1.351,.186,.055,.057)
      b.drum(ink,-1.339,.306,.964,.497,.07)
      b.bulb(ink,-1.339,.387,.964,.297,.2,.33)
      b.drum(teal,-1.339,.387,.964,.295,.073)
      break
    }
    case 'prism': {
      b.bulb(purple,0,1.647,.044,.488)
      l.ring(mint,0,1.647,.044,.761,.055,1.395,.337)
      l.bulb(gold,.713,1.872,.046,.124)
      b.line(shell,[-1.241,-.947,.688],[-1.412,.05,.846],.066)
      l.star(yellow,-1.412,.173,.846,.461)
      for(const s of sides) l.star(rose,-1.41+s*.414,.519,1,.116,4)
      break
    }
    case 'celje': {
      b.drum(gold,0,1.32,0,.761,.285,.959)
      for(let i=-1;i<=1;i++){
        b.drum(gold,i*.561,1.485,.328,.275,.659,0,-i*.197)
        l.star(yellow,i*.627,1.822+.204*(1-Math.abs(i)),.363,.275,6)
      }
      b.line(gold,[-1.36,-1.38,.798],[-1.36,.561,.798],.049)
      b.patch(blue,-1.36,.414,.78,[[-.033,0],[-.841,-.108],[-.744,-.28],[-.81,-.796],[-.011,-.679]],.084)
      for(const [x,y] of [[-1.6,.215],[-1.932,.144],[-1.774,-.114]])l.star(yellow,x,y,.88,.146,6)
      break
    }
    case 'chermside': {
      for(const s of sides) {
        const c=s<0?red:blue
        b.badge(c,s*.476,.57,.967,.923,.847,.044,.095)
        b.badge(ink,s*.476,.57,.994,.719,.641,.02,.074)
      }
      parcel(shell)
      for(let i=-1;i<=1;i++)b.box(red,-1.263+i*.28,-.618,1.187,.134,.707,.039)
      for(let i=0;i<12;i++){
        const t=i*tau/7
        b.bulb(i%2?yellow:shell,-1.268+.36*Math.cos(t),-.20+.155*Math.floor(i/7),.923+.193*Math.sin(t),.18)
      }
      break
    }
    case 'valley': {
      b.ring(ink,0,.206,0,1.272,.11,0)
      for(const s of sides){
        b.bulb(rose,s*1.285,.243,.05,.298,.569,.58)
        l.box(mint,s*1.338,.199,.56,.17,.31,.083)
      }
      b.badge(purple,-.651,-.831,.958,2.412,.658,.389,.163,-.297)
      for(let i=0;i<8;i++){
        const x=(i-4)*.221,y=-1.029-x*.306
        l.box(shell,x-.521,y,1.168,.192,.427,.051,-.297)
        if(i%3)l.box(ink,x-.408,y+.098,1.21,.122,.197,.053,-.297)
      }
      l.bulb(rose,-.675,1.61,.18,.253,.168,.136,.22)
      l.box(rose,-.48,1.909,.18,.115,.736,.117)
      l.box(rose,-.303,2.216,.18,.396,.135,.128,-.165)
      break
    }
    case 'clock': {
      b.drum(ink,0,1.61,.065,.658,.919,.748)
      b.drum(ink,0,1.184,.065,1.017,.135)
      b.drum(0xb15a39,0,1.433,.065,.706,.27)
      l.star(gold,0,1.428,.783,.195,8)
      for (const s of sides) b.bulb(0x853b19,s*.267,-.026,1,.268,.1,.084,-s*.29)
      l.ring(gold,.451,.535,1.038,.346,.046,0)
      b.bulb(gold,-1.36,-.388,.834,.636,.636,.218)
      b.drum(gold,-1.36,.229,.834,.103,.169)
      l.ring(gold,-1.36,.39,.834,.143,.04,0)
      l.ring(gold,-1.36,-.388,1.028,.524,.054,0)
      l.bulb(shell,-1.36,-.388,1,.498,.498,.104)
      for(let i=0;i<12;i++){
        const a=i*tau/12
        l.box(ink,-1.36+Math.sin(a)*.395,-.388+Math.cos(a)*.395,1.1,.031,.085,.032,-a)
      }
      l.line(ink,[-1.36,-.388,1.12],[-1.36,-.095,1.12],.035)
      l.line(ink,[-1.36,-.388,1.12],[-1.555,-.388,1.12],.04)
      l.bulb(red,-1.36,-.388,1.16,.059)
      break
    }
  }
}

export function hitchhiker(scene,forwardCourse) {
  const {id} = forwardCourse
  const item = forwardCourse.cameo ?? sightings[id]
  const center = new T.Vector3(...item.look)
  const group = new T.Group()
  group.name = 'Pip · '+item.name
  group.position.copy(center)
  const root = new T.Group()
  group.add(root)
  root.scale.setScalar(1.19)
  const {wave,pupils} = traveller(id,root,item)
  const inward = forwardCourse.point(item.at).p.sub(center).setY(0).normalize()
  const yaw = Math.atan2(inward.x,inward.z)
  const phase = item.at*20
  function animate(time,cam) {
    let turn = 0
    if (cam?.position && time) {
      const x = cam.position.x-center.x, z = cam.position.z-center.z
      // Always face the road. Limiting the turn in the inward half-plane
      // avoids flipping around as the chase camera overtakes the toy.
      turn = .79*Math.atan2(x*inward.z-z*inward.x,Math.max(15,x*inward.x+z*inward.z))
    }
    group.rotation.y = yaw+turn
    const beat = time*2.46+phase
    root.position.y = time ? .192*Math.sin(beat) : 0
    root.rotation.z = time ? .062*Math.cos(beat*.61) : 0
    const blink = Math.abs((time+phase)%3.39-.113)
    pupils.scale.y = time ? .13+.87*T.MathUtils.smoothstep(blink,.026,.1) : 1
    wave.rotation.z = .18 + (time ? .25*Math.sin(beat*2.6) : 0)
  }
  animate(0)
  scene.add(group)
  return {group,center,radius:3.22,animate}
}
