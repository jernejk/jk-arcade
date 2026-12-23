// The people of the Valley. They move on crowd.mjs, but this circuit needs
// hundreds of them, so the figure is lighter than people.mjs draws it, and only
// the moves used here are worked out.
//
//   gather(ctx,{name:'Taco queue',at:[x,y,z],wear:['dark','long','cap'],
//     loops:[{points:[[x,y,z],…],walkers:8}],                 // round and round, both ways
//     spots:[{at:[x,y,z],yaw,clip:'talk'},{at,yaw,clip:'cheer',look:{a:0xff0000}}]})
//
// A scene that directs its own actors passes `act(time,people)` and calls
// `people.stand(…)` itself. `cast` is how many of those there are.
//
// Another city needs a `ctx` like the one at the end of city-valley.mjs: `group`,
// `wakes` (a list, called with (time,camera) in every frame) and nothing else for
// this file. What only its own people do and wear goes into one object, made once
// for the whole city, and every call names it:
//
//   const river={
//     moves:{row:{seconds:2.4,stride:0,frames:12,pose:keys([[0,{…}],[.5,{…}]],true,{…})}},
//     clothes:{visor:(part,o)=>part('head',s=>cloth.limb(s,0xf4f1ea,[.13,.1],[.12,.09],.17,.2),o)},
//     uses:['walk','idle','talk','sit','cheer'],     // the moves from here and from crowd.mjs it needs.
//     hair:['dark','long','fair'],tops:[…],legs:[…],tint:[1.1,1.05,1]}
//   gather(ctx,{kit:river,name:'Eights',at,wear:['dark','long','visor'],spots:[{at,yaw,clip:'row'}]})
//
// All of it is optional. Leave out `uses` and the city gets every move below. Each
// one costs some loading time, so name them. A move that walks needs its `stride`,
// or feet slide. The Valley passes no kit and stays as it is.
import { crowd, figure, skeleton, clips, keys } from './crowd.mjs'
import { BackSide, DoubleSide } from './three.mjs'
import { rand } from './tracks.mjs'
import { tune } from './tune.mjs'
import { passed, stage, within } from './city-valley-kit.mjs'

const { sin, cos, max, min, abs, PI, floor, atan2, hypot } = Math
const TAU=PI*2

const seated={hip:[0,-.43,-.12],footL:[.12,0,.34],footR:[.12,0,.34],torso:[.06,0,0]}
// Push out with one skate, ride on the other, then change over.
const glide=u=>{
  const s=sin(TAU*u), left=max(0,s), right=max(0,-s)
  return [u,{hip:[.09*s,-.13-.04*abs(s),0],turn:[0,.14*s,-.09*s],torso:[.34,-.22*s,.06*s],head:[-.24,.1*s,0],
    footL:[.1+.26*right,.05*right,.12-.42*right],footR:[.1+.26*left,.05*left,.12-.42*left],toeL:[.3*right],toeR:[.3*left],
    handL:[.24,-.3+.12*s,.14+.26*s],handR:[.24,-.3-.12*s,.14-.26*s]}]
}
const own={
  skate:{seconds:1.7,stride:3.4,frames:14,pose:keys([0,1,2,3,4,5,6,7].map(i=>glide(i/8)))},
  // One arm out, one leg out behind: a glide to be seen in.
  spiral:{seconds:3,frames:6,pose:keys([[0,{}],[.5,{hip:[.03,-.09,0],footR:[.12,.62,-.62]}]],true,
    {hip:[0,-.06,0],torso:[.78,0,0],head:[-.7,0,0],footL:[.05,0,.02],footR:[.12,.56,-.62],toeR:[1.3],handL:[.46,.02,.1],handR:[.46,.02,.1]})},
  strum:{seconds:.62,frames:8,pose:keys([[0,{}],[.5,{handR:[-.12,-.34,.24],torso:[.08,.1,.03],head:[.14,-.1,.08],hip:[.02,-.03,0],toeL:[.3]}]],true,
    {handL:[.2,-.12,.3],handR:[-.12,-.24,.26],elbowL:[1,-.4,0],elbowR:[1,-.2,-.4],torso:[.05,.06,0],head:[.1,.12,-.05],hip:[0,-.02,0]})},
  drum:{seconds:.44,frames:8,pose:keys([[0,{handL:[-.04,-.16,.36],handR:[-.04,-.36,.38]}],[.5,{handL:[-.04,-.36,.38],handR:[-.04,-.16,.36],head:[.2,0,.05]}]],true,
    {...seated,torso:[.2,0,0],head:[.05,0,0],footL:[.24,0,.34],footR:[.24,0,.34]})},
  mix:{seconds:.94,frames:10,pose:keys([[0,{}],[.5,{torso:[.2,.1,0],head:[.24,.1,0],hip:[0,-.04,0],handL:[.02,-.24,.42]}]],true,
    {torso:[.12,-.1,.02],head:[.08,-.1,.04],handL:[-.04,-.24,.42],handR:[.06,.18,.02],elbowR:[1,.1,.1]})},
  // Both hands on a camera, or on the glass of a shop window.
  photo:{seconds:4,frames:6,pose:keys([[0,{}],[.5,{torso:[-.06,.1,0]}]],true,{handL:[-.13,.08,.28],handR:[-.13,.08,.28],elbowL:[1,-.4,.1],elbowR:[1,-.4,.1],head:[-.06,0,0],torso:[-.03,-.08,0]})},
  press:{seconds:2.6,frames:8,pose:keys([[0,{}],[.3,{head:[-.24,.3,0],hip:[.03,.02,0],toeL:[.5],toeR:[.5]}],[.6,{handL:[.02,.2,.34],head:[-.2,-.24,.05]}]],true,
    {handL:[.02,.12,.34],handR:[.02,.12,.34],head:[-.2,0,0],torso:[.06,0,0],hip:[0,-.01,.05]})},
  toast:{seconds:3.2,frames:8,pose:keys([[0,{}],[.35,{handR:[.03,.22,.36],head:[-.12,0,0]}],[.6,{handR:[-.12,.08,.2],head:[-.2,0,0]}]],true,{handR:[.05,-.16,.32],handL:[.05,-.5,.05],torso:[-.02,0,0]})},
  toastsit:{seconds:3.6,frames:8,pose:keys([[0,{}],[.35,{handR:[.03,.1,.42],head:[-.1,.1,0]}],[.6,{handR:[-.12,.06,.22],head:[-.18,0,0]}]],true,{...seated,handL:[-.02,-.3,.36],handR:[0,-.24,.4]})},
  serve:{seconds:1.06,stride:1,frames:12,pose:u=>({...clips.walk.pose(u),handR:[.2,.12,.12],elbowR:[1,-.5,.1],itemR:[0,.02,1]})},
  marshal:{seconds:2.4,frames:12,pose:keys([[0,{handL:[.42,.1,.1],handR:[.42,.1,.1]}],[.5,{handL:[-.06,.5,.12],handR:[-.06,.5,.12]}]],true,{itemL:[.1,1,.1],itemR:[.1,1,.1],elbowL:[1,.1,0],elbowR:[1,.1,0]})},
  reach:{seconds:3,frames:8,pose:keys([[0,{}],[.5,{handR:[.0,.34,.4],hip:[0,.03,.04],toeL:[.6],toeR:[.6]}]],true,{handR:[0,.24,.4],head:[-.36,0,0],torso:[-.05,.1,0],itemR:[0,1,.2]})}
}
// Every move costs its share of the loading time, so only those somebody makes.
const lean=(name,frames)=>({...clips[name],frames})
const moves={walk:lean('walk',14),idle:lean('idle',10),talk:lean('talk',12),phone:lean('phone',6),cheer:lean('cheer',10),
  wave:lean('wave',10),clap:lean('clap',8),dance:lean('dance',12),sit:lean('sit',8),eat:lean('eat',10),point:lean('point',6),...own}
// One set of bones and one drawer of bodies per city, for as long as anybody holds
// on to its kit.
const cities=new WeakMap(), home={}
function city(kit=home) {
  let mine=cities.get(kit)
  if(!mine) {
    const known=kit.uses?Object.fromEntries(kit.uses.map(name=>{
      const move=moves[name]??clips[name]
      if(!move)throw new Error('Nobody knows the move '+name)
      return [name,move]
    })):moves
    cities.set(kit,mine={rig:skeleton({},[],{...known,...kit.moves}),shapes:new Map()})
  }
  return mine
}

// Open rings and sleeves, so nothing inside a figure is ever drawn.
const box=(bottom,top,y0,y1,z=0)=>[[bottom,y0],[top,y1]].map(([[w,d],y])=>[[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]])
const limb=(s,tone,bottom,top,y0,y1,z)=>s.hull(tone,...box(bottom,top,y0,y1,z),false)
const ring=(n,r,y,z=0)=>Array.from({length:n},(_,i)=>{ const a=-(i+.5)/n*TAU; return [r*sin(a),y,z+r*cos(a)] })
function shell(s,tone,rings,cap=true) {
  for(let i=1;i<rings.length;i++)s.hull(tone,rings[i-1],rings[i],false)
  const top=rings.at(-1)
  if(cap)for(let i=1;i<top.length-1;i++)s.face(tone,top[0],top[i+1],top[i])
}
const white=0xffffff
const hair=(tone,low)=>(part,o)=>part('head',s=>{
  shell(s,tone,[ring(5,.125,.15,-.018),ring(5,.128,.22,-.018),ring(5,.06,.288,-.018)])
  limb(s,tone,[.092,.032],[.108,.04],low,.18,-.09)
},o)
// The same scissors for the clothes of another city.
export const cloth={box,limb,ring,shell,hair,white}

// Everything a figure can put on, by name. dye 1 is the top, 2 the trousers, 3 the skin.
const outfits={
  dark:hair(0x2a1c26,.05), fair:hair(0xd9a35c,.0), long:hair(0x4a2a22,-.22), pink:hair(0xff6fae,-.1),
  cap:(part,o)=>part('head',s=>{ shell(s,white,[ring(5,.132,.17,-.012),ring(5,.128,.24,-.012),ring(5,.06,.3,-.012)]); limb(s,white,[.088,.07],[.08,.06],.168,.186,.15) },{...o,dye:1}),
  skirt:(part,o)=>{ for(const side of ['L','R'])part('thigh'+side,s=>limb(s,white,[.135,.13],[.09,.1],-.34,.06),{...o,dye:1}) },
  coat:(part,o)=>{ for(const side of ['L','R'])part('thigh'+side,s=>limb(s,white,[.098,.09],[.088,.095],-.26,.06),{...o,dye:1}) },
  apron:(part,o)=>part('torso',s=>s.face(0xf6eedb,[-.13,-.2,.114],[.13,-.2,.114],[.13,.32,.114],[-.13,.32,.114]),o),
  vest:(part,o)=>part('torso',s=>{ limb(s,'#eaff5a',[.15,.1],[.18,.112],.08,.14); limb(s,'#eaff5a',[.17,.108],[.186,.112],.24,.3) },o),
  glass:(part,o)=>part('itemR',s=>{ s.block('#ffb733',0,0,.05,.075,.075,.13); s.block('#fff8e4',0,0,.125,.08,.08,.03) },o),
  phone:(part,o)=>part('itemR',s=>{ s.block(0x20263a,0,.01,.06,.075,.014,.15); s.face('#a9e6ff',[-.03,.002,-.005],[.03,.002,-.005],[.03,.002,.125],[-.03,.002,.125]) },o),
  lens:(part,o)=>part('itemR',s=>{ s.block(0x1b2033,-.02,.02,.02,.2,.12,.1); s.beam(0x2b3148,[-.02,.03,.06],[-.02,.03,.26],.1); s.block('#8fd8ff',-.02,.03,.265,.08,.08,.01) },o),
  guitar:(part,o)=>part('torso',s=>{ s.beam(0xc9772e,[.12,-.02,.16],[-.1,-.12,.16],.26,.08); s.beam(0x3a2230,[.1,-.01,.17],[.5,.18,.2],.05,.03); s.beam(0x3a2230,[.5,.18,.2],[.6,.23,.2],.08,.03); s.beam(0x2b1720,[.04,-.05,.202],[-.03,-.08,.202],.08,.01) },o),
  shades:(part,o)=>part('head',s=>s.face(0x141826,[-.098,.12,.112],[.098,.12,.112],[.098,.168,.112],[-.098,.168,.112]),o),
  skates:(part,o)=>{ for(const side of ['L','R'])part('foot'+side,s=>{ s.block('#ff4e9c',0,-.1,.05,.09,.035,.25,false); s.block('#fff6be',0,-.14,.05,.06,.05,.22,false) },o) },
  wands:(part,o)=>{ for(const side of ['L','R'])part('item'+side,s=>s.beam('#ff7a2e',[0,0,.02],[0,0,.42],.045),o) },
  stick:(part,o)=>part('itemR',s=>s.beam('#7dffb2',[0,0,.02],[0,0,.32],.035),o)
}

// One body with the listed clothes. `far` is the plain cut for a crowd that is
// never seen from close by.
export function folk(names,far=false,kit) {
  const key=(far?'far:':'')+names.join(), {rig,shapes}=city(kit)
  if(shapes.has(key))return shapes.get(key)
  const shape=figure(rig,(part,k)=>{
    part('root',s=>limb(s,white,[.15,.095],[.14,.085],-.09,.1),{dye:2})
    part('torso',s=>{
      limb(s,white,[.135,.085],[.19,.108],0,.36)
      limb(s,white,[.19,.108],[.075,.055],.36,.48)
    },{dye:1})
    part('head',s=>{
      if(far) return shell(s,white,[ring(4,.075,-.04),ring(4,.13,.12),ring(4,.09,.26)])
      limb(s,white,[.05,.05],[.05,.05],-.05,.04)
      shell(s,white,[ring(5,.07,.02,.02),ring(5,.115,.1,.012),ring(5,.108,.2,.008)],false)
      s.face(white,[-.022,.085,.1],[.022,.085,.1],[0,.13,.135])
    },{dye:3})
    if(far)part('head',s=>shell(s,0x2a1c26,[ring(4,.14,.15,-.02),ring(4,.1,.29,-.02)]))
    for(const side of ['L','R']) {
      part('arm'+side,s=>limb(s,white,[.045,.045],[.06,.06],-k.upper,.035),{dye:1})
      part('fore'+side,s=>{ limb(s,white,[.034,.036],[.044,.044],-k.fore-.02,.02); if(!far)s.hull(white,...box([.026,.036],[.03,.04],-k.fore-.09,-k.fore)) },{dye:3})
      part('thigh'+side,s=>limb(s,white,[.06,.064],[.085,.09],-k.thigh-.03,.04),{dye:2})
      part('shin'+side,s=>limb(s,white,[.045,.05],[.062,.066],-k.shin-.01,.03),{dye:2})
      part('foot'+side,s=>s.hull(0xf2efe6,...[[-k.sole,.05,-.078,.18],[.01,.036,-.06,.14]].map(([y,w,b,f])=>[[-w,y,b],[w,y,b],[w,y,f],[-w,y,f]]),!far))
    }
    names.forEach((name,i)=>(kit?.clothes?.[name]??outfits[name])(part,{wear:i+1}))
  })
  // The numbers crowd.mjs keeps for what a look puts on.
  shape.number=Object.fromEntries(names.map((name,i)=>[name,i+1]))
  shapes.set(key,shape)
  return shape
}

const skins=[0xf3c7a2,0xe0a57c,0xc98a5e,0x9a6242,0x6f4430,0xf8d7bd]
const nightOut=[0xff6f59,0x2fb5c4,0xffc94a,0xf4f1ea,0x8f73e6,0x4e7ae8,0xf0529a,0x5fc075,0xff9f43,0x9fd8d0,0xd1475c,0x46d0b8]
const denim=[0x35406a,0x4a6190,0x6a6474,0xc8b28e,0x2c3350,0x7a4b3a,0x54708a]
const heads=['dark','dark','long','long','fair','pink']

// A repeatable set of looks: hair for everyone, `some` for one in three and
// `every` for all of them.
function looksFor(shape,count,seed,{some=[],every=[],tops=nightOut,legs=denim,hair=heads}={}) {
  const r=rand(seed), pick=list=>list[floor(r()*list.length)], {number}=shape
  const hairs=hair.filter(name=>name in number)
  return Array.from({length:count},()=>{
    const worn=[...every,...(hairs.length?[pick(hairs)]:[]),...(some.length&&r()<.45?[pick(some)]:[])]
    return {a:pick(tops),b:pick(legs),c:pick(skins),wear:worn.map(name=>number[name])}
  })
}

export function gather(ctx,{kit,name,at,near=170,far=390,size=2.7,seed=7,wear=['dark','long','fair'],some=[],every=[],tops=kit?.tops,legs=kit?.legs,looks=30,plain=false,
  loops=[],spots=[],cast=0,act,steady=false,tint=kit?.tint??[1.32,1.16,1.12],reach=1.6}) {
  const r=rand(seed*31+5), shape=folk(wear,plain,kit), {number}=shape
  const walkers=loops.reduce((sum,{walkers:n=0})=>sum+n,0)
  const wardrobe=looksFor(shape,looks,seed,{some,every,tops,legs,hair:kit?.hair})
  // A spot can bring a look of its own: colours, or clothes by name.
  const dressed=spots.map(({look})=>{
    if(!look)return null
    const base=wardrobe[floor(r()*looks)]
    wardrobe.push({...base,...look,wear:look.wear?look.wear.map(n=>number[n]):base.wear})
    return wardrobe.length-1
  })
  // Directed actors can bring clothes too: pass their looks as a list instead of a
  // number and put `people.actors[i]` on stage.
  const actors=Array.isArray(cast)?cast.map((look,i)=>wardrobe.push({...wardrobe[i%looks],...look,wear:(look.wear??[]).map(n=>number[n])})-1):[]
  const people=crowd(ctx.group,shape,walkers+spots.length+(actors.length||+cast||0),{name,looks:wardrobe,reach})
  people.actors=actors
  people.mesh.material.color.setRGB(...tint)
  // Whoever looks down an open sleeve sees the inside of the cloth and not the
  // wall behind it. The shadows stay as they were.
  people.mesh.material.side=DoubleSide
  people.mesh.material.shadowSide=BackSide
  const routes=loops.flatMap(({points,walkers:n=0,pace=1.35,clip='walk',both=true,size:tall=size})=>{
    const marks=[0], ways=[], round=[...points,points[0]]
    for(let i=1;i<round.length;i++) {
      const [x,y,z]=round[i].map((v,j)=>v-round[i-1][j]), flat=hypot(x,z)||1
      marks.push(marks[i-1]+hypot(x,y,z))
      ways.push([x/flat,z/flat])
    }
    return Array.from({length:n},(_,i)=>({round,marks,ways,clip,length:marks.at(-1),start:(i+.35*r())/n*marks.at(-1),way:both&&r()<.5?-1:1,
      speed:pace*tall*(.84+.32*r()),tall:tall*(.92+.16*r())}))
  })
  const poses=spots.map((spot,i)=>({clip:'idle',yaw:0,...spot,index:dressed[i],phase:spot.phase??r(),tempo:spot.tempo??.88+.24*r(),tall:(spot.size??size)*(spot.exact?1:.93+.14*r())}))
  const {mesh,at:{position,rotation,scale}}=people
  let put=0, close=0, whole=0
  // Direct one actor by hand. `u` counts cycles of the clip.
  people.stand=(id,x,y,z,yaw,clip,u,tall=size,pitch=0,lean=0)=>{
    position.set(x,y,z); rotation.set(pitch,yaw,lean); scale.setScalar(tall)
    if(people.put(id,clip,u))put++
  }
  people.number=number
  people.wardrobe=wardrobe
  // Only the front rows of the list throw a shadow: see below who stands there.
  mesh.onBeforeShadow=()=>{ whole=mesh.count; mesh.count=min(whole,close) }
  mesh.onAfterShadow=()=>{ mesh.count=whole }
  stage(ctx,{at,near,far,steady,cast:[people],act(time,d) {
    // Beyond `near` a crowd gathers one by one instead of all at once.
    const here=d<near?1:max(0,(far-d)/(far-near)), away=i=>(i*.618034+.31)%1>here
    // On High the lens decides who comes: first those close enough to see their
    // shadows, then the others, and nobody who is behind it. The lighter modes
    // draw the first few of the list, and those must always be the same few.
    const listed=tune.crowd<1, absent=(x,y,z,round)=>!listed&&(passed(x,y,z)||within(x,z,110)!==(round===0))
    people.begin()
    put=0
    // The directed actors come first: a thinned crowd keeps every one of them.
    act?.(time,people)
    const directed=put
    for(let round=listed?1:0;round<2;round++) {
      for(let i=0;i<poses.length;i++) {
        const {at:[x,y,z],yaw,clip,phase,tempo,tall,index}=poses[i]
        if(away(i)||absent(x,y,z,round))continue
        people.stand(index??(i*7+3)%looks,x,y,z,yaw,clip,phase+people.beat(clip,time*tempo),tall)
      }
      for(let i=0;i<routes.length;i++) {
        if(away(i+.5))continue
        const {round:path,marks,ways,length,start,way,speed,tall,clip}=routes[i], n=ways.length
        const run=start+way*speed*time, d=run-floor(run/length)*length
        let j=1
        while(j<n&&marks[j]<d)j++
        const a=path[j-1], b=path[j], span=marks[j]-marks[j-1]||1, u=(d-marks[j-1])/span
        const px=a[0]+(b[0]-a[0])*u, py=a[1]+(b[1]-a[1])*u, pz=a[2]+(b[2]-a[2])*u
        if(absent(px,py,pz,round))continue
        // Turn through a corner over a step, half before it and half after.
        const [x,z]=ways[j-1], left=u*span, right=span-left, near=left<right?ways[(j-2+n)%n]:ways[j%n]
        const k=max(0,1-(left<right?left:right)/(tall*.8))*.5
        people.stand((i*5+1)%looks,px,py,pz,
          atan2(way*(x*(1-k)+near[0]*k),way*(z*(1-k)+near[1]*k)),clip,people.steps(clip,start*way+time*speed,tall),tall)
      }
      if(round===0)close=put
    }
    if(listed)close=put
    people.end(directed)
  }})
  return people
}
