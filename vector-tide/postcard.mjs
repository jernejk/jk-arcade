// All dimensions in this file are print units. Only the stationery scales.
// Draw the captured view last, on integer boundaries, at its native size.
const paper='#fff7de', ink='#142843', coral='#ef553f', gold='#ffce64'
const blue='#397fa0', teal='#17696f', ice='#94f1dc'

export function postcard(source,{title,region,course,index,count}){
  const {width:w,height:h}=source
  const card=document.createElement('canvas')
  const scale=w/Math.min(1000,Math.max(690,690*w/h))
  const gap=Math.ceil(21*scale)
  card.width=w+gap*2
  card.height=h+gap+Math.ceil(165*scale)
  const ctx=card.getContext('2d')
  const wide=card.width/scale, high=card.height/scale
  ctx.fillStyle=paper
  ctx.fillRect(0,0,card.width,card.height)
  ctx.save()
  ctx.scale(scale,scale)
  // Airmail edging runs through the paper margin only.
  const repeats=Math.round((wide-28)/90), pitch=(wide-28)/repeats
  for(const y of [7,high-13]){
    for(let i=0;i<repeats*2;i++){
      const x=14+i*pitch*.5
      ctx.fillStyle=i%2?teal:coral
      ctx.beginPath()
      ctx.moveTo(x,y+6);ctx.lineTo(x+5,y)
      ctx.lineTo(x+.29*pitch+5,y);ctx.lineTo(x+.29*pitch,y+6)
      ctx.fill()
    }
  }

  ctx.translate(0,(h+gap)/scale)
  const left=gap/scale+6
  const stamp=wide-gap/scale-86
  const available=stamp-208-left
  ctx.fillStyle=coral
  ctx.beginPath()
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8, r=i%2?4.3:13
    ctx.lineTo(left+12+Math.cos(a)*r,42+Math.sin(a)*r)
  }
  ctx.fill()
  function label(text,style,x,y,limit,center){
    ctx.font=style
    const bounds=ctx.measureText(text)
    const width=Math.max(bounds.width,bounds.actualBoundingBoxRight||0)
    // A little condensation suits the sports lettering. For longer names,
    // bring down the type size as well, keeping the line optically centred.
    const sx=Math.min(1,limit/width),sy=Math.min(1,Math.max(.64,sx*1.18))
    ctx.save()
    ctx.translate(x,y-center*(1-sy))
    ctx.scale(sx,sy)
    ctx.fillText(text,0,0)
    ctx.restore()
  }
  ctx.fillStyle=teal
  label(region.toUpperCase(),'700 24px Space, sans-serif',left+36,50,available-36,9)
  ctx.fillStyle=ink
  label(title,'italic 900 65px "Exo 2", sans-serif',left,118,available,22)
  ctx.save()
  ctx.translate(stamp,76)
  ctx.rotate(.066)
  postage(ctx,course)
  ctx.restore()
  cancel(ctx,stamp-139,76,index,count)
  ctx.restore()
  ctx.drawImage(source,gap,gap)
  return card
}

function cancel(c,x,y,index,count){
  c.save()
  c.translate(x,y)
  c.rotate(-.15)
  c.lineWidth=2.4
  c.strokeStyle=teal
  c.fillStyle=teal
  c.globalAlpha=.9
  for(const r of [52,47]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  for(let j=-1;j<=1;j++){
    const y=j*14
    c.beginPath()
    c.moveTo(56,y)
    c.bezierCurveTo(70,y-14,90,y+12,106,y-1)
    c.stroke()
  }
  c.textAlign='center'
  c.font='700 15px Space, sans-serif'
  c.fillText('STOP',0,-19)
  c.font='italic 900 36px "Exo 2", sans-serif'
  c.fillText(String(index+1).padStart(2,'0'),0,13)
  c.font='700 14px Space, sans-serif'
  c.fillText('OF '+count,0,32)
  c.restore()
}

// Illustrated postage, drawn entirely with the local palette. Each stamp
// has the same die cut, a sky, a horizon, and a different tiny silhouette.
function postage(c,id){
  function rect(fill,x,y,w,h){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function disc(fill,x,y,r){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function line(stroke,width,...points){
    c.strokeStyle=stroke;c.lineWidth=width;c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function shape(fill,...points){
    c.fillStyle=fill;c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.fill()
  }
  function star(x,y,r,color=paper){
    const a=r*.28
    shape(color,x,y-r,x+a,y-a,x+r,y,x+a,y+a,x,y+r,x-a,y+a,x-r,y,x-a,y-a)
  }
  rect('#dbcda9',-79,-63,158,126)
  rect('#fffdf2',-80,-65,158,126)
  for(const s of [-1,1]){
    for(let i=-6;i<=6;i++)disc(paper,i*12,63*s-2,3.6)
    for(let i=-4;i<=4;i++)disc(paper,79*s-1,i*12-2,3.6)
  }
  c.translate(-70,-55)
  c.scale(1.38,1.38)
  c.save()
  c.beginPath();c.rect(0,0,100,61);c.clip()
  const night=['tokyo','prism','nexus','circuit','valley','clock','chongqing','melbourne','asgard'].includes(id)
  const sky=c.createLinearGradient(0,0,0,55)
  sky.addColorStop(0,night?'#453484':blue)
  sky.addColorStop(1,night?'#fe6379':ice)
  rect(sky,0,0,100,61)
  disc(night?gold:'#fff4bf',70,25,17)
  if(night)for(const [x,y,r] of [[11,10,2],[47,7,3],[91,9,3],[32,19,2]])star(x,y,r)
  else for(const [x,y,w] of [[-2,18,34],[18,12,23],[71,29,29]])rect(paper,x,y,w,1.8)
  shape(blue,-1,49,15,34,35,45,51,39,68,42,90,33,103,38,103,62,-1,62)
  rect(teal,0,48,100,16)
  for(const [x,y] of [[9,53],[47,56],[60,51],[74,57]])rect(ice,x,y,17,1.5)

  switch(id){
    case 'wakanda':{
      rect('#ff9e69',0,0,100,61);disc(gold,29,24,18)
      for(const [x,h] of [[4,28],[19,40],[51,15],[69,5],[86,21]]){
        shape(ink,x,61,x+3,h+12,x-2,h,x+16,h,x+11,h+12,x+15,61)
        line(gold,2,x-1,h,x+7,h+9,x+15,h)
        rect(teal,x+5,h+13,4,37)
      }
      shape(ink,0,34,33,34,43,47,100,46,100,61,0,61)
      for(const x of [4,15,26])rect(ice,x,35,6,29)
      line(paper,2,1,28,100,44)
      star(76,15,6)
      break
    }
    case 'asgard':{
      for(const [x,h] of [[52,22],[87,22],[68,10]]){
        rect(ink,x,h+8,13,39)
        shape(gold,x-4,h+10,x+6,h,x+16,h+10)
        rect(gold,x+5,h+13,2,9)
        star(x+6,h-2,3)
      }
      for(const [i,tone] of ['#ef476d',gold,ice,teal,blue].entries()){
        line(tone,3.6,-6,42+i*3,19,27+i*3,40,26+i*3,57,38+i*3,72,61+i*3)
      }
      break
    }
    case 'atlantis':{
      rect(teal,0,0,100,61)
      for(const x of [9,33,57,81]){
        shape(blue,x+8,0,x+13,0,x,61,x-17,61)
        rect(ink,x,34,8,26);rect(paper,x-1,32,11,3)
      }
      shape(gold,0,31,47,14,100,31)
      rect(ink,0,31,100,3)
      disc(ink,48,21,15);disc(gold,48,21,12);disc(ice,48,21,9)
      star(48,20,7)
      for(const [x,y,r] of [[10,9,3],[23,16,2],[78,13,3],[89,7,2]])disc(ice,x,y,r)
      break
    }
    case 'melbourne':{
      // A green tram under the Arts Centre lattice.
      line(gold,1.6,63,47,79,11,92,47,63,47,83,27,75,27,92,47)
      line(paper,1,79,4,79,46)
      star(79,7,3)
      rect(ink,0,48,100,4)
      for(const x of [12,42])line(ink,2,x-3,59,x+6,48)
      line(ink,1.6,0,11,58,11,34,22)
      rect(ink,10,21,51,31)
      rect(gold,11,23,49,17)
      rect(teal,11,40,49,9)
      for(let x=13;x<59;x+=9)rect(ink,x,26,7,10)
      rect(paper,17,19,37,3)
      for(const x of [17,53])disc(paper,x,44,2.6)
      rect(gold,30,41,10,3)
      break
    }
    case 'sydney':{
      for(const x of [6,79]){
        rect(ink,x,20,9,28)
        rect(gold,x+1,22,2,19)
      }
      for(let x=16;x<79;x+=6)rect(ink,x,11+16*((x-47)/34)**2,1.35,23)
      line(ink,3.3,10,33,20,19,34,12,47,10,60,12,74,19,84,33)
      rect(ink,0,33,100,3)
      for(const [x,y,w] of [[56,30,25],[40,19,33],[30,28,24],[21,35,18]]){
        shape(ice,x,46,x,y,x+w,46)
        shape(paper,x-1,y,x+w*.64,y+4,x+w,46,x+w*.53,46)
      }
      shape(gold,21,46,87,46,91,51,17,51)
      rect(ink,15,51,79,2)
      break
    }
    case 'sf':{
      const red='#d7462d'
      for(const x of [21,73]){
        rect(red,x-1,11,4,38)
        rect(red,x+6,11,4,38)
        for(const y of [13,18,24,31,39])rect(red,x,y,8,2.5)
        rect(ink,x-3,47,15,4)
      }
      line(red,2,0,36,21,12,35,24,46,28,57,27,65,23,74,12,100,36)
      for(let x=5;x<99;x+=6)rect(red,x,Math.min(28,13+Math.min(Math.abs(x-21),Math.abs(x-74))*.86),1.2,22)
      rect(red,0,35,100,4);rect(ink,0,39,100,2)
      for(const [x,y,w] of [[0,33,18],[64,39,36],[0,43,58],[35,49,55]])rect(paper,x,y,w,2)
      break
    }
    case 'chongqing':{
      for(const [x,y] of [[14,12],[29,6],[45,9],[58,16]]){
        rect(ink,x,y,10,46-y)
        rect(ice,x+1,y,1,42-y)
        for(let h=y+1;h<43;h+=4)rect(teal,x+4,h,5,2)
      }
      rect(ice,10,15,62,6);rect(teal,10,19,62,2)
      for(let i=0;i<3;i++){
        const x=52-i*9,y=27+i*8
        rect(ink,x,y,55,10)
        for(let j=x+2;j<98;j+=4)rect(gold,j,y+1,2,4)
        shape(coral,x-6,y-4,x+3,y-1,100,y-1,100,y+1,x,y+1)
      }
      for(let y=51;y<59;y+=3)rect(gold,39-y%4,y,42,1.5)
      star(83,11,6)
      break
    }
    case 'dream':
    case 'brisbane':
      for(const x of [10,19,28,74,82,91]){
        rect(teal,x,x%11+25,6,22)
        rect(ice,x+1,x%11+26,2,5)
      }
      for(const x of [25,75]){
        rect(ink,x-3,19,6,35)
        line(ink,3,50,35,x,17,x*1.8-40,43)
        for(let i=-2;i<=2;i++)if(i)rect(ink,x+i*6-1,20+Math.abs(i)*5,2,20)
      }
      rect(ink,0,41,100,6)
      line(gold,2,0,41,25,18,50,35,75,18,100,41)
      for(let x=3;x<100;x+=7)disc(paper,x,43,1)
      break
    case 'maribor':
    case 'haven':{
      if(id==='maribor'){
        for(const x of [25,38]){
          rect(coral,x-4,22,8,16)
          shape(ink,x-6,23,x,7,x+6,23)
          rect(paper,x-1,25,2,6)
        }
      }else{
        for(const x of [17,52,84]){
          rect(ink,x-1,26,2,12)
          disc(teal,x,23,9);disc(ice,x+4,21,6)
        }
      }
      rect(ink,0,35,100,5)
      for(const x of [16,50,84]){
        c.strokeStyle=id==='maribor'?coral:paper
        c.lineWidth=5;c.beginPath();c.arc(x,52,15,Math.PI,Math.PI*2);c.stroke()
      }
      break
    }
    case 'celje':
      shape(ink,-1,59,23,42,49,38,83,50,104,57,104,66,-1,66)
      rect(ink,22,29,56,18)
      for(const x of [27,48,72]){
        rect(ink,x-6,22,12,18)
        shape(coral,x-8,23,x,11,x+8,23)
        rect(gold,x-1,25,3,7)
      }
      line(ink,1.4,48,14,48,5)
      shape(gold,48,5,61,7,48,10)
      for(const [x,y] of [[41,33],[55,33],[48,41]])star(x,y,4,gold)
      break
    case 'tokyo':
      for(const [y,color,n] of [[16,ink,80],[33,coral,64],[48,teal,53]]){
        const x=88-n
        shape(color,x,y-8,x+14,y-1,72,y-7,83,y-5,83,y+5,72,y+7,x+14,y+2,x,y+8,x+4,y)
        disc(paper,74,y,4.5);disc(ink,75,y,2.5)
        for(let i=0;i<3;i++)line(gold,1.2,54+i*4,y-2,56+i*4,y,54+i*4,y+2)
      }
      rect(ink,85,8,2.3,49)
      break
    case 'frost':
      shape(ice,14,1,44,13,82,1,44,21)
      line(paper,1.3,16,1,44,17,76,4)
      shape(ink,-4,46,23,10,43,36,59,19,94,49)
      shape(paper,10,27,23,10,34,25,24,21,20,26,18,22)
      shape(paper,46,33,59,19,76,33,63,29,57,31,53,27)
      rect(ice,0,50,100,4)
      break
    case 'lagoon':
      shape(gold,0,59,25,47,54,50,89,60)
      line(ink,4.5,49,54,43,35,33,17)
      for(const x of [5,12,36,54,63]){
        const y=x%2?29:8
        shape(ink,33,17,(x+32)/2,y-8,x,y,(x+32)/2,y)
      }
      line(ink,1.8,69,27,75,31,81,25)
      break
    case 'valley':
      shape(ink,8,30,22,31,35,17,51,15,65,22,75,35,87,40,97,35,95,46,85,50,53,42,28,44)
      shape(ice,8,30,28,36,53,35,68,40,31,44)
      shape(ink,40,30,63,52,45,45)
      disc(paper,28,28,1.8)
      for(const [x,y] of [[46,20],[47,31],[41,25],[54,24]])star(x,y,3)
      shape(ink,67,53,75,50,84,54,89,50,86,57,77,57)
      break
    case 'chermside':
      c.translate(50,31);c.rotate(-.13)
      rect(ink,-29,-9,58,32)
      rect(coral,-26,0,52,20)
      star(0,10,9)
      c.translate(-29,-12);c.rotate(-.19)
      rect(ink,0,-9,58,9)
      for(let i=5;i<56;i+=12)line(paper,4,i+5,-8,i,-1)
      break
    case 'canyon':
      shape(coral,-3,54,13,26,31,14,63,18,73,27,84,53,65,53,57,33,40,28,32,32,23,55)
      shape(ink,-2,60,17,49,45,55,99,46,104,63)
      rect(ink,81,22,5,31)
      line(ink,4,75,29,75,37,92,37,92,26)
      break
    case 'forge':
      shape(ink,-6,60,35,23,55,23,104,61)
      shape(coral,14,45,35,23,55,23,71,36,52,28,58,50,43,29,29,36)
      for(const x of [29,41,53])disc(gold,x,4+x%11,3)
      break
    case 'nexus':
      rect(ink,24,15,52,36)
      rect(ice,28,19,44,28)
      for(const x of [38,62])rect(ink,x-2,25,5,9)
      line(ink,3,45,36,50,40,55,36)
      line(ink,3,50,15,50,6);disc(gold,50,6,3)
      break
    case 'clock':
      disc(ink,47,30,26);disc(gold,47,30,22);disc(ink,47,30,19)
      for(let i=0;i<12;i++)disc(ice,47+16*Math.sin(i*Math.PI/6),30+16*Math.cos(i*Math.PI/6),1.4)
      line(paper,3,38,21,47,30,58,22)
      disc(coral,47,30,3.3)
      break
    case 'cloud':
      disc(coral,38,22,18)
      shape(gold,38,4,47,22,41,42,34,42,29,22)
      rect(ink,34,44,8,6)
      rect(paper,50,36,47,3)
      break
    case 'circuit':
      disc(coral,38,22,7)
      rect(ink,0,35,100,26)
      for(let i=-4;i<=4;i++)line(ice,1,50+i*5,35,50+i*23,62)
      for(const y of [36,39,44,52])rect(coral,0,y,100,1.2)
      for(let i=0;i<3;i++)rect('#bf4987',49,22+i*5,42,1.4)
      break
    case 'prism':
      disc(ink,47,31,23)
      disc(coral,47,31,20)
      c.translate(47,31);c.rotate(-.34)
      c.strokeStyle=paper;c.lineWidth=4
      c.beginPath();c.ellipse(0,0,39,8,0,0,Math.PI*2);c.stroke()
      star(-25,-24,5)
  }
  c.restore()
  rect(ink,0,61,100,14)
  c.fillStyle=paper
  c.textAlign='center'
  c.font='italic 900 12px "Exo 2", sans-serif'
  c.fillText('VECTOR TIDE',50,72,93)
}
