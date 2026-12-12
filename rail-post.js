// A paper souvenir with a tiny print of the actual route. Animation uses
// the browser's own PNG encoder. No upload, script or remote font in the file.
(() => {
  'use strict';
  const {pen,ink,gold,white}=RailArt;
  const W=900,H=600;
  function painter(canvas,data) {
    const c=canvas.getContext('2d');
    const scale=canvas.width/W;
    c.setTransform(scale,0,0,scale,0,0);
    const {rect,at,line,dot,type,life,whale,portrait,star}=pen(c);
    const base=document.createElement('canvas');
    base.width=canvas.width;base.height=canvas.height;
    const paper=base.getContext('2d');
    paper.setTransform(scale,0,0,scale,0,0);
    const p=pen(paper);
    p.rect(0,0,W,H,'#fff2d6');
    const scarlet='#bc4841',blue='#255678',rnd=Rail.random(914);
    for(let i=0;i<85;i++) for(const j of [0,H-9]) {
      p.path('M'+(i*23-9)+' '+j+'h14l-8 9h-14Z',i%2?blue:scarlet);
    }
    for(let j=0;j<1100;j++) p.dot(rnd(W),rnd(H),.75,'#99584529');
    p.rect(23,22,854,450,ink,11);
    p.at(26,25,1,()=>{
      paper.beginPath();paper.roundRect(0,0,848,444,8);paper.clip();p.sky(848,444,data);
    });
    const island=Rail.islands[data.island];
    const title=data.name || island.name;
    p.type('✦    T H E   S T A R L I G H T   L I N E    ✦',450,59,16,'#9cffe4');
    p.type(title,450,107,55,ink,'400 Sign',594);
    p.type(title,450,103,55,'#ffe1a0','400 Sign',594);
    p.type(data.caption,48,515,31,ink,'800 Rail',550,'left');
    p.type(data.day+'   /   '+Rail.seasons[data.season].toUpperCase()+'   /   '+Rail.cars[data.car].name.toUpperCase(),48,554,18,blue,'750 Rail',541,'left');
    const points=data.path.map(i=>[636+i%6*16,500+Math.floor(i/6)*15]);
    for(let j=0;j<30;j++) p.dot(636+j%6*16,500+Math.floor(j/6)*15,2.1,'#be9774');
    for(let j=1;j<points.length;j++) p.line(...points[j-1],...points[j],scarlet,3);
    if(points.length) {p.dot(...points[0],5,ink);p.dot(...points.at(-1),5,blue);}
    else p.star(674,531,29,scarlet);
    p.line(604,493,604,567,'#be9774',1.5);
    p.at(803,531,1,()=>{
      p.dot(0,0,49,blue);p.dot(0,0,46,'#fff1d2');p.dot(0,0,42,blue);p.dot(0,0,40,'#fff1d2');
      p.type('NIGHT',0,-20,13,blue,'400 Sign');p.type('TRAIN',0,21,13,blue,'400 Sign');
      p.type(data.score ? '★'.repeat(data.score) : '☾',0,0,20,scarlet);
    },-.17);
    // The motion is deliberately periodic in the exported loop.
    return function draw(t) {
      c.drawImage(base,0,0,W,H);
      at(26,25,1,()=>{
        c.beginPath();c.roundRect(0,0,848,444,8);c.clip();
        life(848,444,data,t);
        whale(425+Math.sin(t*Math.PI/2)*42,162+Math.cos(t*Math.PI/2)*8,.713,t);
      });
      at(801,93,1,()=>{
        rect(-40,-48,80,96,white);
        for(let j=0;j<8;j++) for(const k of [-1,1]) dot(k*40,j*12-42,3.5,ink);
        for(let j=0;j<7;j++) for(const k of [-1,1]) dot(j*11-33,k*48,3.5,ink);
        rect(-33,-41,66,82,blue);rect(-29,-37,58,74,'#182544');
        portrait(data.island,0,-4,.98);
        type('0'+(data.island+1),-16,28,12,gold);star(18,27,6,gold);
      },.13);
      for(let j=0;j<3;j++) pen(c).path('M719 '+(103+j*9)+'q14 -9 28 0t28 0t28 0',null,'#d87c597a',2.4);
    };
  }
  const bytes32=n=>new Uint8Array([n>>>24,n>>>16,n>>>8,n]);
  const crcTable=Array.from({length:256},(_,i)=>{
    for(let j=0;j<8;j++) i=i&1?0xedb88320^(i>>>1):i>>>1;
    return i;
  });
  function chunk(name,...parts) {
    const tag=new TextEncoder().encode(name);
    let crc=0xffffffff;
    for(const part of [tag,...parts]) for(const b of part) crc=crcTable[(crc^b)&255]^(crc>>>8);
    return [bytes32(parts.reduce((n,a)=>n+a.length,0)),tag,...parts,bytes32(crc^0xffffffff)];
  }
  function encode(canvas) {
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('No image')),'image/png'));
  }
  async function print(data,motion,progress) {
    await document.fonts.ready;
    const canvas=document.createElement('canvas');
    canvas.width=motion?630:1800;canvas.height=motion?420:1200;
    const draw=painter(canvas,data);
    if(!motion) {draw(.32);return encode(canvas);}
    const frames=32,parts=[];
    let seq=0,format;
    for(let i=0;i<frames;i++) {
      progress(i+1,frames);
      draw(i/8);
      const png=new Uint8Array(await (await encode(canvas)).arrayBuffer());
      const view=new DataView(png.buffer);
      const header=png.subarray(16,29);
      if (!i) {
        if(![2,6].includes(header[9])) throw Error('Unexpected PNG');
        format=header;
        parts.push(png.subarray(0,33),...chunk('acTL',bytes32(frames),bytes32(0)));
      }
      if (header.some((b,j)=>b!==format[j])) throw Error('Frame format changed');
      parts.push(...chunk('fcTL',bytes32(seq++),header.subarray(0,8),bytes32(0),bytes32(0),new Uint8Array([0,1,0,8,0,0])));
      for(let off=8;off<png.length-11;) {
        const length=view.getUint32(off),name=String.fromCharCode(...png.subarray(off+4,off+8));
        if(name==='IDAT') {
          const pixels=png.subarray(off+8,off+8+length);
          parts.push(...(i?chunk('fdAT',bytes32(seq++),pixels):chunk('IDAT',pixels)));
        }
        off+=length+12;
      }
    }
    return new Blob([...parts,...chunk('IEND')],{type:'image/png'});
  }
  function download(blob,name) {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=name;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }
  window.RailPost={painter,print,download};
})();
