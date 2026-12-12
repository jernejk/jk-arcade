import {scenery} from './mint-art.js';
import {tip,guides,gates,bumpers} from './moon.js';

const gold='#ffdf8c', teal='#6affdd', ink='#06172a', ivory='#fff2c4';
export function renderer(canvas) {
  const c=canvas.getContext('2d');
  const scale=canvas.width/360;
  c.scale(scale,scale);
  const TAU=Math.PI*2;
  let bed,theme;
  function disc(x,y,r,fill,stroke,w=1) {
    c.beginPath();
    c.arc(x,y,r,0,TAU);
    if (fill) {c.fillStyle=fill; c.fill();}
    if (stroke) {c.lineWidth=w; c.strokeStyle=stroke; c.stroke();}
  }
  function line(x,y,u,v,w,stroke) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.strokeStyle=stroke; c.lineWidth=w; c.lineCap='round'; c.stroke();
  }
  function metal(y,r) {
    const grad=c.createLinearGradient(0,y-r,0,y+r);
    ['#fff6bd','#ffcf70','#b56736','#ffde96'].forEach((k,i)=>grad.addColorStop(i/3,k));
    return grad;
  }
  function shine(x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'ad'); g.addColorStop(1,col+'00');
    disc(x,y,r,g);
  }
  function label(x,y,text,size,col) {
    c.font='bold '+size+'px system-ui'; c.textAlign='center'; c.textBaseline='middle';
    c.lineWidth=3; c.strokeStyle='#06152d'; c.strokeText(text,x,y);
    c.fillStyle=col; c.fillText(text,x,y);
  }
  function star(x,y,r,col) {
    c.beginPath();
    for (let i=0;i<10;i++) {
      const a=i*TAU/10, d=i%2?r*.43:r;
      c.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    c.fillStyle=col;c.fill();
  }
  function paddle(f,sun) {
    const end=tip(f), args=[f.x,f.y,end.x,end.y];
    line(f.x,f.y+4,end.x,end.y+4,22,ink);
    line(...args,19,metal(f.y,12));
    line(...args,14,ink);
    const ready=f.recovery===0 || (f.omega<0 && f.power===1);
    line(...args,10,sun && ready?'#ffc13f':ready?'#44bcac':'#286078');
    if (sun && ready) shine(end.x,end.y,24,gold);
    line(f.x,f.y-2,end.x,end.y-2,2,'#a4ffe6');
    disc(f.x,f.y,11,metal(f.y,11),ink,1.5);
    disc(f.x,f.y,6,'#12405e');
    disc(f.x,f.y,2.5,sun && ready?gold:teal);
    c.beginPath();
    c.arc(f.x,f.y,7,-Math.PI/2,-Math.PI/2+TAU*(1-f.recovery/.42));
    c.strokeStyle=sun?gold:teal;c.lineWidth=2;c.stroke();
  }
  function coin(x,y,t,silver) {
    const col=silver?teal:gold;
    disc(x,y+3,10,'#040b2390');
    disc(x,y,9,silver?'#86e4f4':metal(y,9),ivory,1.4);
    disc(x,y,6.8,silver?'#1c758d':'#b15728',col,1);
    star(x,y,5.3,ivory);
    disc(x+6*Math.cos(t),y+6*Math.sin(t),1.8,'white');
  }
  return (s,aim,calm)=>{
    if (theme!==s.board.art) {theme=s.board.art; bed=scenery({id:theme},scale);}
    c.drawImage(bed,0,0,360,500);
    const t=calm?0:s.t;
    for (const g of guides) {
      line(...g,13,ink); line(...g,9,'#aa6b42'); line(...g,4,'#ffdf9c');
    }
    for (const side of [1,-1]) {
      c.save();
      if (side<0) {c.translate(360,0);c.scale(-1,1);}
      for(let i=0;i<3;i++) {
        line(25+i*12,378+i*10,25+i*12,467,5,'#0a1d30');
        disc(26+i*12,405+i*11,2.5,'#dfaf6b');
      }
      for (let i=0;i<5;i++) {
        const lit=s.streak>i && s.t-s.last<1.5;
        disc(26,95+i*19,4,lit?teal:ink,lit?'white':'#5f8793',1);
      }
      c.restore();
    }
    for(const {x,y} of gates) {
      const col=s.portal?teal:'#9294aa';
      if (s.portal) shine(x,y,44,teal);
      disc(x,y,21,'#09203c',col,1.8);
      c.beginPath(); c.arc(x,y,17,t*3,t*3+4); c.strokeStyle=col;c.lineWidth=2.5;c.stroke();
      disc(x,y,11,col); disc(x+5,y-3,10,'#09203c');
    }
    const sun=s.hits>=s.board.goal;
    for (const p of bumpers(s)) {
      const {x,y,r}=p;
      const paid=p.seal && !sun && s.lit.includes(p.i);
      const ready=p.seal && !paid && (!s.board.order || p.i===s.hits || sun);
      const col=paid?teal:ready?gold:'#8fc9dc';
      if (ready || paid) shine(x,y,r*2.1,col);
      disc(x,y+5,r+2,ink);
      disc(x,y,r+1,p.seal?metal(y,r):'#37728e',ink,2);
      disc(x,y,r-3,paid?'#157572':'#102744',col,1.5);
      if (sun && p.seal) {
        for(let i=0;i<12;i++) {
          const a=i*TAU/12+t*.65;
          line(x+Math.sin(a)*17,y+Math.cos(a)*17,x+Math.sin(a)*23,y+Math.cos(a)*23,2.5,s.powered?gold:'#8f9eb1');
        }
        disc(x,y,13,s.powered?gold:'#43697e',ivory,1.5);
        if(s.powered) shine(x,y,50,'#ffbd57');
        else label(x,y,'↑',20,ivory);
      } else if (!p.seal) {
        disc(x,y,r-6,ink,'#7affee',1.5);disc(x-1,y-2,2,'white');
      } else if (paid) label(x,y,'✓',r,teal);
      else if (s.board.order) label(x,y,String(p.i+1),19,ready?ivory:col);
      else star(x,y,r*.63,col);
    }
    s.flippers.forEach(f=>paddle(f,sun && !s.powered));
    if (s.phase==='ready') {
      const x=180+aim*103;
      for (let j=1;j<=5;j++) disc(x+aim*j*3,46+j*8,2,ivory);
      line(x-17,22,x+17,22,9,'#523136');
      line(x-17,19,x+17,19,5,gold);
      coin(x,46,t,false);
    }
    s.balls.forEach((b,i)=>{
      if (!calm) b.trail.forEach(({x,y},j)=>{
        if (j%2) disc(x,y,1+j*.24,i?'#66faed6a':'#ffe4a067');
      });
      if (s.powered) shine(b.x,b.y,25,gold);
      coin(b.x,b.y,s.t*8,!!i);
    });
    if (s.shield>0 && s.phase==='play') {
      line(143,479,217,479,3,'#74fade');
      label(180,489,'SAVE',10,teal);
    } else label(180,483,s.stageLabel||'MOON MINT',12,gold);
    for (const e of s.events) {
      if (!e.text) continue;
      const a=(s.t-e.time)/.8;
      c.globalAlpha=Math.max(0,1-a*a);
      const big=e.type==='passage'||e.type==='save'||e.type==='gold'||e.type==='lift';
      if(e.type==='lift' && !calm && a<.64) {
        for(let j=0;j<3;j++) {
          const y=e.y-125*a+j*14;
          line(e.x-16,y+8,e.x,y,3,teal);
          line(e.x,y,e.x+16,y+8,3,teal);
        }
      }
      if (!calm && a<.5) disc(e.x,e.y,15+47*a,null,big?teal:gold,2);
      label(e.x,e.y-15-(calm?0:31*a),e.text,big?18:13,big?teal:ivory);
    }
    c.globalAlpha=1;
  };
}
