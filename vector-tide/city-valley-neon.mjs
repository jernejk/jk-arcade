// The moving neon of Brunswick Street. Every shop hangs one little act over the
// pavement, big enough to get the joke at racing speed, with a face for both
// directions. All acts of the street share one crew and so one draw.
//
//   const pose=acts.pizza(crew,joint)   // joint: on top of the shop's sign, +Z up the street
//   pose(time)                          // a function of the time alone
import { TAU } from './city-geometry.mjs'
import { clamp, ease, mix, visit, beat } from './city-valley-kit.mjs'
import { pixelWord } from './city-valley-screens.mjs'

const { sin, cos, abs, PI, max } = Math
const both=[-1,1]
const night='#1a1430', pearl='#fff6be', milk='#fff3dc', gold='#ffc23d', pink='#ff4e9c', teal='#41fff0', red='#ff4436', leaf='#6fe04a'
// Colour glows, white does not: a white this large would burn out and lose its
// shape. It is painted instead and takes the light of the crew and the street.
const plaster=0xfff6ea, china=0xffe9cc

const show=(node,k=1)=>node.scale.setScalar(max(0,k))
// Something flat that both ends of the street can see.
const disc=(s,color,x,y,z,r,n=12)=>{ for(const f of both)s.wheel(color,x,y,f*z,r,.14,n,'z') }
const smile=(s,color,x,y,z,r,w=.16,from=-1,to=1)=>{ for(const f of both)s.tube(color,Array.from({length:7},(_,i)=>{ const a=mix(from,to,i/6); return [x+r*sin(a),y-r*cos(a),f*z] }),w) }

export const acts={
  // Two eyes that would rather not be seen before their first cup.
  coffee(crew,on) {
    crew.part(s=>{
      s.drum('#ff7a4a',0,.3,0,2.2,3.4,5.2,14,0,0)
      s.drum(plaster,0,1.8,0,2.66,3.1,1.7,14,0,0)
      s.drum('#5a2a1c',0,5.3,0,0,3.3,.1,14,0,1)
      s.tube('#ff7a4a',[[2.9,4.6,0],[4.7,4.4,0],[4.9,2.8,0],[2.6,1.9,0]],.6)
      s.drum(china,0,0,0,3.1,4.2,.32,16,0,1)
    },{on})
    const eyes=crew.part(s=>{ for(const k of both)s.ball('#ffffff',k*1.2,0,0,1.12,10,6) },{on})
    const look=crew.part(s=>{ for(const k of both)disc(s,night,k*1.2,0,1.08,.52,10) },{on:eyes})
    return time=>{
      const t=beat(time,9)*9
      eyes.position.y=3.6+visit([[0,0],[.5,0],[1.8,1.7],[2.6,1.7],[3.3,2.9],[6.2,2.9],[6.5,0],[7.6,0],[8.2,1.2],[8.7,0],[9,0]],t,.05)
      look.position.x=visit([[0,0],[2,0],[2.3,-.42],[3.2,-.42],[3.9,.42],[4.8,.42],[5.4,-.3],[6,0],[9,0]],t)
      look.scale.set(1,abs(t-4.4)<.09||abs(t-5.2)<.07?.15:1,1)
    }
  },
  // The recipe comes straight out of the book.
  pizza(crew,on) {
    crew.part(s=>{ for(const k of both) {
      s.beam('#c23a5c',[0,.25,0],[k*4.5,1.5,0],.36,3.6)
      s.beam(milk,[k*.1,.62,0],[k*4.2,1.78,0],.42,3.2)
      for(let i=0;i<3;i++)for(const f of both)s.beam('#c9a184',[k*(1+i),1.04+.27*i,f*(.4+.35*i)],[k*(1.7+i),1.24+.27*i,f*(.4+.35*i)],.07,.5)
    } },{on})
    const pie=(s,from,to)=>{
      const p=(i,r,z)=>[r*cos(i*TAU/16),r*sin(i*TAU/16),z]
      for(let i=from;i<to;i++) {
        for(const f of both) {
          const tri=(c,r,z)=>s.face(c,...(f>0?[p(0,0,z),p(i,r,z),p(i+1,r,z)]:[p(0,0,-z),p(i+1,r,-z),p(i,r,-z)]))
          tri('#ffd45e',2.9,.32)
          s.face('#e8923a',...(f>0?[p(i,2.9,.32),p(i,3.4,.36),p(i+1,3.4,.36),p(i+1,2.9,.32)]:[p(i+1,2.9,-.32),p(i+1,3.4,-.36),p(i,3.4,-.36),p(i,2.9,-.32)]))
        }
        s.face('#c8702a',p(i,3.4,.36),p(i,3.4,-.36),p(i+1,3.4,-.36),p(i+1,3.4,.36))
      }
    }
    const pizza=crew.part(s=>{ pie(s,2,16); for(const [a,r] of [[2.7,1.9],[4.6,1.1],[6,2.2],[8,1.6],[9.6,2.3],[11,1],[12.6,2],[14.7,1.7]])disc(s,red,r*cos(a*TAU/16),r*sin(a*TAU/16),.36,.42,8); for(const [a,r] of [[3.7,2.4],[7,1.3],[10.4,1.7],[13.7,1.1]])disc(s,leaf,r*cos(a*TAU/16),r*sin(a*TAU/16),.36,.2,6) },{on})
    const slice=crew.part(s=>{ pie(s,0,2); disc(s,red,1.9*cos(TAU/16),1.9*sin(TAU/16),.36,.42,8) },{on:pizza})
    return time=>{
      const t=beat(time,8)*8
      pizza.position.y=6+visit([[0,0],[1,-.5],[2,1.4],[3.2,0],[8,0]],t)
      pizza.rotation.z=TAU*visit([[0,0],[1,0],[3.4,1],[8,1]],t)+.05*sin(time)
      const out=ease(4,4.9,t)*(1-ease(6.6,7.4,t))
      slice.position.set(1.5*out*cos(TAU/16),1.5*out*sin(TAU/16),0)
    }
  },
  // Sweet, small, and not to be trusted.
  kitten(crew,on) {
    const head=crew.part(s=>{
      s.ball('#5c1746',0,3.4,0,3.1,12,7,2.7)
      for(const k of both) {
        s.hull('#5c1746',[[k*1.8-1,5,-.6],[k*1.8+1,5,-.6],[k*1.8+1,5,.6],[k*1.8-1,5,.6]],[[k*2.7-.1,7.3,-.1],[k*2.7+.1,7.3,-.1],[k*2.7+.1,7.3,.1],[k*2.7-.1,7.3,.1]])
        s.tube(pink,[[k*.75,5.6,0],[k*2.75,7.6,0],[k*2.95,4.8,0]],.3)
        s.tube(red,[[k*1,5.9,0],[k*1.25,6.7,0],[k*.95,7.5,0]],.36)
        for(const f of both)for(let i=0;i<2;i++)s.beam(milk,[k*1.7,2.6-.35*i,f*2.6],[k*4.1,2.95-.85*i,f*2],.12)
      }
      disc(s,pink,0,2.95,2.98,.3,6)
      smile(s,pink,-.55,2.7,2.94,.55,.14); smile(s,pink,.55,2.7,2.94,.55,.14)
      for(const f of both)s.face(milk,...(f>0?[[.62,2.2,2.95],[.95,2.25,2.9],[.75,1.7,2.95]]:[[.95,2.25,-2.9],[.62,2.2,-2.95],[.75,1.7,-2.95]]))
    },{on})
    const eyes=crew.part(s=>{ for(const k of both) { disc(s,'#9dff4a',k*1.25,0,2.78,.66,10); for(const f of both)s.block(night,k*1.25,0,f*2.9,.2,.95,.1) } },{on:head,at:[0,3.85,0]})
    let last=on
    const tail=[0,1,2,3].map(i=>last=crew.part(s=>{
      if(i<3)s.beam(pink,[0,0,0],[0,1.5,0],.42-.05*i)
      else { s.face(red,[-.9,0,.08],[.9,0,.08],[0,1.6,.08]); s.face(red,[.9,0,-.08],[-.9,0,-.08],[0,1.6,-.08]) }
    },{on:last,at:i?[0,1.45,0]:[3.4,.4,-.6]}))
    return time=>{
      const t=beat(time,6.4)*6.4
      head.rotation.z=.1*sin(time*TAU/6.4)
      eyes.scale.y=t>4.6&&t<4.75||t>4.95&&t<5.1?.12:1-.45*ease(1,1.6,t)*(1-ease(3,3.6,t))
      tail.forEach((node,i)=>{ node.rotation.z=(i?0:-.7)+.42*sin(time*1.9-i*.8) })
    }
  },
  // A mug with a training plan.
  beer(crew,on) {
    const mug=crew.part(s=>{
      s.drum('#ffb02e',0,.2,0,2.3,2.3,4.7,14,0,0)
      for(let i=0;i<7;i++) { const a=(i+.5)*TAU/7; s.beam('#ffd987',[2.34*cos(a),.5,2.34*sin(a)],[2.34*cos(a),4.4,2.34*sin(a)],.2) }
      for(const f of both) { for(const k of both) { s.block(night,k*.75,3,f*2.35,.36,.62,.14); s.beam(night,[k*1.2,3.75,f*2.3],[k*.45,3.45,f*2.36],.18) } s.block(night,0,1.9,f*2.38,1.1,.22,.12) }
      s.drum(milk,0,0,0,2.5,2.4,.3,14)
    },{on})
    const foam=crew.part(s=>{ for(const [x,z,r] of [[0,0,1.6],[1.5,.5,1.1],[-1.5,.4,1.15],[.6,-1.5,1.1],[-.8,1.5,1.1],[1.1,1.3,.9],[-1.1,-1.3,1]])s.ball('#fff9ea',x,.4,z,r,8,4,r*.8); s.ball('#fff9ea',2.2,-.4,.9,.6,7,4) },{on:mug,at:[0,4.8,0]})
    const arms=both.map(k=>{
      const upper=crew.part(s=>{ s.beam('#ffd27a',[0,0,0],[k*2,0,0],.66); s.ball('#ffd27a',k*2,0,0,.42,8,4) },{on:mug,at:[k*2.1,2.6,0]})
      const fore=crew.part(s=>{ s.beam('#ffd27a',[0,0,0],[0,2.2,0],.58); s.ball('#ffd27a',0,2.35,0,.55,8,4) },{on:upper,at:[k*2,0,0]})
      return {upper,fore,k}
    })
    const bar=crew.part(s=>{
      s.beam('#cfd8ea',[-6,0,0],[6,0,0],.26)
      // Pretzels. Twelve kilos each.
      for(const k of both) { s.tube('#d8843a',Array.from({length:12},(_,i)=>[k*5.5+1.15*sin(i*TAU/12),1.25*cos(i*TAU/12),0]),.5,true); s.tube('#d8843a',[[k*5.5-.9,-.8,0],[k*5.5+.4,.3,0]],.4); s.tube('#d8843a',[[k*5.5+.9,-.8,0],[k*5.5-.4,.3,0]],.4); for(let i=0;i<5;i++)s.block('#ffffff',k*5.5+1.15*sin(i*1.3),1.25*cos(i*1.3),.26,.18,.18,.12) }
    },{on:mug})
    return time=>{
      const t=beat(time,3.6), up=t<.5?ease(.06,.46,t):1-ease(.54,.94,t), hold=.06*sin(time*17)*up
      mug.rotation.z=.02*sin(time*2)
      bar.position.set(0,4.4+3.4*up+hold,0)
      bar.rotation.z=.05*sin(time*5)*up
      for(const {upper,fore,k} of arms) { upper.rotation.z=k*mix(-.5,.62,up); fore.rotation.z=k*mix(.62,-.72,up) }
      foam.position.y=4.8+.3*up
      foam.scale.set(1+.05*up,1+.25*up,1+.05*up)
    }
  },
  // Good luck, one plate at a time.
  sushi(crew,on) {
    const cat=crew.part(s=>{
      s.ball(plaster,0,2.6,0,2.2,12,6,2.6)
      s.ball(plaster,0,6,0,1.9,12,6,1.6)
      for(const k of both) {
        s.hull('#ff8a5c',[[k*1.2-.6,7,-.35],[k*1.2+.6,7,-.35],[k*1.2+.6,7,.35],[k*1.2-.6,7,.35]],[[k*1.5-.05,8.3,-.05],[k*1.5+.05,8.3,-.05],[k*1.5+.05,8.3,.05],[k*1.5-.05,8.3,.05]])
        smile(s,night,k*.75,6.6,1.78,.36,.14,PI-1.2,PI+1.2)
        disc(s,'#ff9a8a',k*1.2,5.6,1.5,.26,8)
      }
      disc(s,red,0,5.85,1.92,.2,6)
      smile(s,night,0,5.7,1.9,.4,.11)
      s.drum(red,0,4.55,0,1.55,1.5,.42,14,0,0)
      disc(s,gold,0,4.3,1.75,.42,10)
      // A coin would be ordinary. This is salmon.
      for(const f of both) { s.block(china,-1.1,2.6,f*2.2,1.9,.7,.8); s.block('#ff7a4a',-1.1,3.1,f*2.2,2.1,.36,.9); for(let i=0;i<3;i++)s.block('#ffc2a0',-1.7+i*.6,3.3,f*2.2,.12,.05,.92) }
    },{on})
    const paw=crew.part(s=>{ s.beam(plaster,[0,0,0],[.4,2.6,0],.95); s.ball(plaster,.42,2.9,0,.78,8,5); disc(s,'#ff9a8a',.42,2.9,.7,.3,8) },{on:cat,at:[1.75,4,0]})
    const plates=[0,1,2,3,4,5].map(i=>crew.part(s=>{
      s.drum([red,teal,gold][i%3],0,0,0,.6,.95,.2,10)
      s.block(china,0,.42,0,.95,.44,.55)
      s.block(['#ff7a4a','#ffd45e','#ff5f86'][i%3],0,.72,0,1.05,.2,.62)
    },{on}))
    return time=>{
      const t=beat(time,2.6)
      paw.rotation.x=.5*sin(t*TAU)+.2
      cat.rotation.z=.03*sin(time*TAU/5.2)
      plates.forEach((p,i)=>{ const a=time*.62+i*TAU/6; p.position.set(4.3*cos(a),.1,2.7*sin(a)); p.rotation.y=-a })
    }
  },
  // The tiger never burns its tongue. It says.
  ramen(crew,on) {
    crew.part(s=>{
      s.drum(red,0,.4,0,1.9,3.7,2.5,16,0,0); s.drum(china,0,2,0,3.2,3.6,.35,16,0,0); s.drum(china,0,0,0,1.7,1.5,.45,12)
      s.drum('#ffcf6a',0,2.7,0,0,3.6,.08,16,0,1)
      for(const f of both) { s.wheel(milk,-2,2.95,f*1.9,.66,.3,10,'z',pink); s.drum('#ffb02e',1.9,2.8,f*1.7,.55,.55,.25,8) }
      s.block('#2f7a4a',2.7,3.7,0,1.2,2.2,.16)
    },{on})
    const head=crew.part(s=>{
      s.ball('#ff9a2e',0,0,0,2.2,12,6,1.9)
      for(const k of both) {
        s.ball('#ff9a2e',k*1.6,1.6,0,.72,8,4); disc(s,milk,k*1.6,1.6,.66,.36,8)
        for(const f of both) {
          s.wheel('#ffffff',k*.8,.45,f*1.95,.46,.2,10,'z'); s.wheel(night,k*.72,.45,f*2.08,.24,.1,8,'z')
          for(let i=0;i<3;i++)s.beam(night,[k*2.12,.5-i*.55,f*.8],[k*1.25,.3-i*.42,f*1.75],.2)
          s.beam(night,[k*.5,1.75,f*1.05],[k*.35,1.05,f*1.72],.2)
        }
      }
      for(const f of both)s.ball(milk,0,-.6,f*1.7,.82,9,4,.6)
      disc(s,'#ff5f86',0,-.28,2.42,.24,6)
    },{on,at:[0,7.2,0]})
    const sticks=crew.part(s=>{ for(const f of both)s.beam('#c2412e',[-.4,0,f*.35],[5.2,1.5,f*.7],.2) },{on})
    const noodles=crew.part(s=>{ for(let i=0;i<5;i++)s.tube('#ffe9a4',[[-.5+i*.25,0,-.3+.15*i],[-.35+i*.2,-.35,.2-.1*i],[-.6+i*.28,-.7,-.2+.1*i],[-.45+i*.25,-1,.1]],.16) },{on})
    return time=>{
      const t=beat(time,5)*5, lift=visit([[0,0],[.6,0],[2,1],[3.1,1],[3.6,1],[4.4,0],[5,0]],t,.03), slurp=ease(2.1,3.4,t)*(1-ease(3.5,3.6,t))
      const y=mix(3.2,6.4,lift)
      sticks.position.set(-.1,y,0); sticks.rotation.z=.06*sin(time*3)
      noodles.position.set(-.1,y,0); noodles.scale.set(1,max(.02,mix(.35,y-2.7,lift)*(1-.86*slurp)),1)
      head.position.y=7.2-.5*ease(1.6,2.2,t)*(1-ease(3.6,4.1,t))
      head.rotation.z=.09*sin(t*7)*slurp+.05*sin(time*TAU/5)
    }
  },
  // Every five seconds somebody sighs.
  kiss(crew,on) {
    const birds=both.map(k=>crew.part(s=>{
      const m=([x,y,z=0])=>[-k*x,y,z]
      s.ball('#ff5f9a',-k*2.9,2.9,0,1.5,10,5,1.05)
      s.beam('#ff8ab8',m([3.9,2.9]),m([5.1,3.9]),1,.7)
      s.tube(pink,[m([2.2,3.5]),m([1.7,4.3]),m([2.2,5.2]),m([2.95,6.2]),m([2.8,7.4]),m([1.9,8]),m([1.05,7.6])],.62)
      s.ball('#ff5f9a',-k*.95,7.45,0,.62,8,5)
      s.tube(milk,[m([.55,7.35]),m([.2,7])],.36); s.tube(night,[m([.2,7]),m([.05,6.6])],.3)
      disc(s,night,-k*1,7.65,.6,.13,6)
      s.tube('#ff9ac4',[m([2.8,2]),m([2.9,1]),m([2.7,0])],.22)
      s.tube('#ff9ac4',[m([3.2,2]),m([4,1.4]),m([3.1,1])],.2)
    },{on}))
    const heart=crew.part(s=>{ for(const f of both) { const p=(x,y)=>[x*f,y,f*.2]; s.face(red,p(0,-1.1),p(1.15,.15),p(.6,.85),p(0,.45)); s.face(red,p(0,-1.1),p(0,.45),p(-.6,.85),p(-1.15,.15)) } },{on})
    return time=>{
      const t=beat(time,5)*5, lean=visit([[0,0],[1.2,0],[2,1],[2.9,1],[3.9,0],[5,0]],t,.04)
      birds.forEach((b,i)=>{ b.rotation.z=both[i]*mix(-.07,.015,lean); b.position.x=both[i]*mix(-.35,0,lean); b.position.y=.08*sin(time*2.4+i*PI) })
      const u=clamp((t-2.05)/2.2)
      heart.position.set(.5*sin(u*5),7.8+2.6*u,0)
      show(heart,ease(0,.18,u)*(1-ease(.75,1,u))*(1+.12*sin(time*9)))
    }
  },
  // Two editions, one front page.
  papers(crew,on) {
    const fighters=both.map(k=>{
      const body=crew.part(s=>{
        s.drum(plaster,0,.6,0,1.25,1.25,5.4,12,0,1)
        s.drum(0xd9cfb8,0,5.98,0,.8,.8,.06,10,0,1)
        for(const f of both) {
          s.block('#4a4458',0,4.95,f*1.24,1.6,.4,.1)
          for(let i=0;i<4;i++)s.block('#a9a0a8',k*-.05,1.2+i*.34,f*1.24,1.5-(i%2)*.4,.13,.08)
          for(const j of both) { s.block(night,j*.42,3.95,f*1.26,.24,.46,.1); s.beam(night,[j*.8,4.5,f*1.2],[j*.2,4.32,f*1.27],.14) }
          s.block(night,0,3.1,f*1.27,.7,.18,.1)
        }
        s.drum(k<0?'#3fa9ff':red,0,2.2,0,1.32,1.32,.5,12,0,0)
        for(const j of both)s.beam(night,[j*.5,.7,0],[j*.6,0,.1],.3)
      },{on,at:[k*2.7,0,0]})
      const arms=[0,1].map(i=>crew.part(s=>{ s.beam(0xd9cfb8,[0,0,0],[-k*1.5,0,0],.34); s.ball(k<0?'#3fa9ff':red,-k*2,0,0,.82,9,5) },{on:body,at:[-k*.9,3.2-i*.5,i?-.7:.7]}))
      return {body,arms,k}
    })
    return time=>{
      const t=beat(time,3.2)
      fighters.forEach(({body,arms,k},who)=>{
        const mine=beat(t+(who?.5:0),1), jab=ease(.08,.2,mine)*(1-ease(.24,.42,mine)), hit=ease(.62,.7,mine)*(1-ease(.76,1,mine))
        body.rotation.z=-k*(.06*sin(time*4+who)-.34*hit+.12*jab)
        body.position.y=.12*abs(sin(time*4+who*1.6))
        arms[0].position.x=-k*(.9+1.55*jab); arms[1].position.x=-k*(.9+.25*sin(time*4))
        arms[0].rotation.z=-k*.22*(1-jab); arms[1].rotation.z=k*.3
      })
    }
  },
  // It is the lemon that started it.
  schnitzel(crew,on) {
    const face=(s,z,y=0)=>{ for(const k of both)smile(s,night,k*.95,y+1.1,z,.5,.18,PI-1.25,PI+1.25) }
    const blob=Array.from({length:14},(_,i)=>{ const a=i*TAU/14, r=1+.09*sin(i*2.7)+.06*cos(i*5); return [3.5*r*cos(a),2.7*r*sin(a)] })
    const schnitz=crew.part(s=>{
      for(let i=0;i<14;i++) {
        const [a,b]=blob[i],[c,d]=blob[(i+1)%14]
        for(const f of both)s.face('#e8983a',...(f>0?[[0,0,.62],[a,b,.4],[c,d,.4]]:[[0,0,-.62],[c,d,-.4],[a,b,-.4]]))
        s.face('#b86a24',[a,b,.4],[a,b,-.4],[c,d,-.4],[c,d,.4])
        s.block('#ffca78',.72*a,.72*b,(i%2?1:-1)*.52,.3,.26,.14)
      }
      face(s,.72)
    },{on,at:[-1.3,3.6,0]})
    const mouth=crew.part(s=>{ for(const f of both)for(let i=0;i<8;i++) { const p=j=>[1.05*sin(j*PI/8-PI/2)*f,-1.05*cos(j*PI/8-PI/2),f*.74]; s.face(i>1&&i<6?'#ff6f86':night,[0,0,f*.74],p(i),p(i+1)) } },{on:schnitz,at:[0,.1,0]})
    const lemon=crew.part(s=>{
      s.wheel('#ffd23d',0,0,0,1.75,.6,16,'z','#fff4a0')
      for(const f of both)for(let i=0;i<8;i++)s.beam('#ffd23d',[0,0,f*.31],[1.5*cos(i*PI/4),1.5*sin(i*PI/4),f*.31],.12,.05)
      for(const k of both)smile(s,night,k*.55,.65,.38,.3,.14,PI-1.25,PI+1.25)
      smile(s,night,0,.05,.4,.62,.2)
    },{on,at:[3.6,1.9,.3]})
    const ha=[0,1,2].map(i=>crew.part(s=>pixelWord(s,'HA',0,0,-.1,.24,.24,.2,[pink,gold,teal][i],pink,true),{on}))
    return time=>{
      const t=beat(time,4.8), fit=ease(.1,.2,t)*(1-ease(.6,.85,t)), shake=fit*sin(time*15)
      schnitz.position.y=3.6+.18*fit*abs(sin(time*15)); schnitz.rotation.z=.07*shake+.05*sin(time*TAU/4.8)
      mouth.scale.set(1,.35+.75*fit+.12*shake,1)
      lemon.rotation.z=-.16*fit*sin(time*15+1)-.15; lemon.position.y=1.9+.2*fit*abs(sin(time*15+1))
      ha.forEach((w,i)=>{ const u=clamp((t-.12-i*.14)/.5); w.position.set(1.4+i*1.9-1.3*(1-u),6+2.6*u+i*.4,.4); w.rotation.z=.2*sin(u*7+i); show(w,ease(0,.15,u)*(1-ease(.7,1,u))) })
    }
  },
  // Moo. Moo too.
  cows(crew,on) {
    const herd=both.map((k,i)=>{
      const head=crew.part(s=>{
        s.hull(i?0xe08a50:plaster,[[-1,-1.6,-1.1],[1,-1.6,-1.1],[1,-1.6,1.1],[-1,-1.6,1.1]],[[-1.35,1.5,-1.2],[1.35,1.5,-1.2],[1.35,1.5,1.2],[-1.35,1.5,1.2]])
        for(const f of both) {
          s.block('#ff9ab0',0,-1.2,f*1.25,2.1,1.1,.6)
          for(const j of both) { s.block(night,j*.5,-1.1,f*1.58,.26,.34,.1); s.wheel('#ffffff',j*.72,.55,f*1.22,.4,.16,9,'z'); s.wheel(night,j*.68,.5,f*1.34,.2,.1,8,'z') }
          s.block(i?plaster:'#4a2c3c',i?0:.95,1,f*1.18,i?.7:.8,1.05,.12)
        }
        for(const j of both) { s.beam('#e8d3a0',[j*.9,1.5,0],[j*1.6,2.5,0],.34) }
        s.drum(red,0,-2,0,1.05,1.05,.32,10,0,0); s.drum(gold,0,-2.75,1.05,.5,.25,.7,8)
      },{on,at:[k*2.6,3.6,0]})
      const ears=both.map(j=>crew.part(s=>s.beam(i?'#8f4c28':'#4a2c3c',[0,0,0],[j*1.45,.2,0],.55,.4),{on:head,at:[j*1.3,.9,0]}))
      const jaw=crew.part(s=>{ s.block('#ff7a98',0,-.2,0,1.7,.5,2.7) },{on:head,at:[0,-1.75,0]})
      return {head,ears,jaw}
    })
    const flames=[0,1,2,3,4].map(i=>crew.part(s=>{ for(const [c,w,h] of [['#ff6a2e',.75,2],['#ffc23d',.42,1.3]])for(const f of both)s.face(c,...(f>0?[[-w,0,.1+.1*(c==='#ffc23d')],[w,0,.1+.1*(c==='#ffc23d')],[0,h,.1]]:[[w,0,-.1-.1*(c==='#ffc23d')],[-w,0,-.1-.1*(c==='#ffc23d')],[0,h,-.1]])) },{on,at:[-4+i*2,0,0]}))
    crew.part(s=>{ for(let i=0;i<9;i++)s.beam('#8a93aa',[-4.8+i*1.2,.05,-1],[-4.8+i*1.2,.05,1],.14); for(const f of both)s.beam('#cfd8ea',[-5,.05,f*1],[5,.05,f*1],.2) },{on})
    return time=>{
      herd.forEach(({head,ears,jaw},i)=>{
        // The second one says everything half a second later.
        const t=beat(time-i*.62,4.4)*4.4, moo=ease(.3,.6,t)*(1-ease(1.7,2,t)), chew=(1-moo)*sin(time*4.2+i*2)
        head.rotation.x=0
        head.position.y=3.6+.45*moo; head.rotation.z=(i?-1:1)*(.05*sin(time*1.4)+.1*moo)
        jaw.position.set(.22*chew,-1.75-.75*moo,0)
        ears.forEach((e,j)=>{ e.rotation.z=(j?1:-1)*(.12+.3*ease(2.6,2.7,t)*(1-ease(2.85,3,t))-.2*moo) })
      })
      flames.forEach((f,i)=>{ f.scale.set(1,.75+.3*sin(time*4.1+i*1.9)+.14*sin(time*7.3+i),1) })
    }
  },
  // The fish has heard about the chips and wants to see for itself.
  chipper(crew,on) {
    crew.part(s=>{
      const cone=(i,r,y)=>[r*cos(i*TAU/12),y,r*sin(i*TAU/12)]
      for(let i=0;i<12;i++)s.face(i%2?'#3fa9ff':plaster,cone(i,.7,0),cone(i,2.5,4.2),cone(i+1,2.5,4.2),cone(i+1,.7,0))
      for(let i=0;i<20;i++) { const a=i*2.4, r=.45*Math.sqrt(i); s.beam(i%2?gold:'#ffdc74',[r*cos(a),3.4,r*sin(a)],[r*1.35*cos(a+.3),5.1+.9*abs(sin(i*2.1)),r*1.35*sin(a+.3)],.42) }
    },{on})
    const fish=crew.part(s=>{
      s.ball('#54c8ff',0,0,0,1.7,10,6,.95)
      for(const f of both) { s.wheel('#ffffff',-.95,.25,f*1.28,.32,.1,8,'z'); s.wheel(night,-1,.25,f*1.36,.16,.08,6,'z'); s.face('#d6f2ff',...(f>0?[[-.2,-.3,1.72],[.7,-.5,1.55],[.7,.2,1.55]]:[[.7,-.5,-1.55],[-.2,-.3,-1.72],[.7,.2,-1.55]])) }
      for(const j of both)s.beam('#2f8fe8',[1.4,0,0],[2.7,j*1.05,0],.7,.2)
      s.beam('#2f8fe8',[-.2,.8,0],[.7,1.5,0],.6,.18)
    },{on})
    const shaker=crew.part(s=>{ s.drum('#e9f3ff',0,-1.5,0,.75,.95,2.1,8,0,2); s.drum('#9fb0c8',0,.6,0,1,.7,.7,8); pixelWord(s,'S',0,-.5,-.95,.2,.24,1.9,'#3fa9ff','#3fa9ff',true) },{on,at:[4,7.4,0]})
    const grains=Array.from({length:7},(_,i)=>crew.part(s=>s.block('#ffffff',0,0,0,.2,.2,.2),{on}))
    return time=>{
      const t=beat(time,5.2)*5.2, u=clamp((t-.7)/1.9)
      // Up out of the chips, over in an arc, and back in head first.
      fish.position.set(mix(1.6,-1.8,u),4.6+17*u*(1-u),0)
      fish.rotation.z=mix(-1.15,1.25,u)
      show(fish,u>0&&u<1?ease(0,.14,u)*(1-ease(.88,1,u)):0)
      const tip=ease(2.9,3.4,t)*(1-ease(4.5,5,t))
      shaker.rotation.z=2.2*tip+.22*tip*sin(time*14)
      shaker.position.set(4-1.4*tip,7.4+.7*tip,0)
      grains.forEach((g,i)=>{ const v=beat(time,.7,i/7); g.position.set(1.3-.5*v+.7*sin(i*2.3),7.4-2.4*v,.6*cos(i*2.3)); show(g,tip>.9?1:0) })
    }
  },
  // Socks go in as pairs. Nobody asks.
  laundry(crew,on) {
    const box=crew.part(s=>{
      s.block(0xeef4ff,0,3.6,0,6.6,7.2,3.6)
      for(const f of both) {
        s.block('#9fd8ff',0,6.4,f*1.84,6.2,1,.1); s.block(night,1.7,6.4,f*1.92,2,.55,.08)
        for(let i=0;i<3;i++)s.wheel([pink,gold,teal][i],-2.5+i*.85,6.4,f*1.92,.26,.1,8,'z')
        s.wheel('#8ea3c8',0,3.1,f*1.84,2.55,.2,20,'z'); s.wheel('#15305c',0,3.1,f*1.95,2.1,.2,18,'z')
      }
      for(const k of both)s.block('#8ea3c8',k*2.6,-.1,0,.8,.3,2.6)
    },{on})
    const socks=[0,1,2].map(i=>crew.part(s=>{ const c=[pink,gold,teal][i]; for(const f of both) { s.beam(c,[0,.75,f*2.1],[0,-.2,f*2.1],.6,.14); s.beam(c,[-.1,-.25,f*2.1],[.65,-.4,f*2.1],.56,.14); s.block('#ffffff',0,.62,f*2.12,.62,.2,.16) } },{on:box}))
    const suds=Array.from({length:6},(_,i)=>crew.part(s=>s.ball(i%2?'#dff6ff':'#ffd9ec',0,0,0,.5,8,5),{on}))
    return time=>{
      const t=beat(time,8), spin=ease(.35,.5,t)*(1-ease(.85,.95,t)), a=time*2.1
      box.rotation.z=.035*spin*sin(time*16); box.position.x=.12*spin*sin(time*16+1)
      socks.forEach((s,i)=>{ const b=a+i*TAU/3, r=1.05+.2*sin(time*1.3+i); s.position.set(r*sin(b),3.1+r*cos(b),0); s.rotation.z=-b+.6*sin(time*2+i) })
      suds.forEach((b,i)=>{ const u=beat(time,4.6,i/6); b.position.set(-2+i*.8+.7*sin(u*6+i),7.3+4.4*u,.9*sin(i*2)); show(b,ease(0,.15,u)*(1-ease(.85,1,u))*(.6+.25*(i%3))) })
    }
  }
}
