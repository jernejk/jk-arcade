// Night gardens. The panoramic painting is regenerated at the new aspect on a fold.
window.Garden=(()=>{
'use strict';
const {fill,glow,grad,sparkle}=Jewels;
const skies=[
 ['#100e33','#433478','#b05c9c','#ffc493','#55367a'],
 ['#241034','#652958','#dd667f','#ffd0a1','#742f5d'],
 ['#1b133e','#60375d','#de7e60','#ffe093','#853e64'],
 ['#071c34','#165070','#53aeac','#fbdfaa','#245374'],
 ['#1a103b','#502580','#ad79d5','#ffbec3','#60398a'],
 ['#081c34','#115564','#48aa95','#f8d6a0','#285273'],
 ['#210e30','#66314e','#ff763f','#ffe089','#762e48'],
 ['#0e1134','#293884','#6c98ca','#e1f8ff','#3e4785']
];
function paint(canvas,garden=0){
  let seed=123+garden*123446;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const c=canvas.getContext('2d');
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
  if(!w||!h)return;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  c.scale(d,d);
  const colors=skies[garden], size=Math.min(w,h),wide=w>h*1.11;
  const hx=w*(wide?.27:.5),hy=h*.6;
  c.fillStyle=grad(c,[0,0],[0,hy],colors.slice(0,4));c.fillRect(0,0,w,h);
  glow(c,hx,hy-h*.1,h*.46,'255,199,119',.62);
  for(let i=0;i<190;i++){
    const x=r()*w,y=r()*hy;
    c.globalAlpha=r()*.6+.2;
    sparkle(c,x,y,i%9===0?r()*3+2:r()*1.5+.3);
  }
  c.globalAlpha=1;
  const moonX=wide?w*.082:w*.12,moonY=h*.18;
  glow(c,moonX,moonY,size*.19,'255,216,145',.38);
  c.save();c.translate(moonX,moonY);c.rotate(-.45);
  const rad=size*.044;
  c.beginPath();c.arc(0,0,rad,-Math.PI/2,Math.PI/2,true);
  c.bezierCurveTo(-.8*rad,rad*.66,-.8*rad,-rad*.66,0,-rad);
  c.fillStyle='#ffe8ac';c.fill();c.restore();
  // A few long banks of backlit mist.
  for(let i=0;i<38;i++){
    const x=r()*w,y=hy-h*(.07+.32*r()),l=w*(.02+.14*r());
    c.beginPath();c.ellipse(x,y,l,Math.max(1,l*.026),-.045,0,Math.PI*2);
    c.fillStyle='rgba(255,205,185,'+(.03+.12*r())+')';c.fill();
  }
  function fir(x,y,z,color){
    const points=[[x,y-z]];
    for(let i=1;i<=6;i++){
      const y1=y-z+i*z/6;
      points.push([x+i*z*.029,y1],[x+i*z*.012,y1-z*.044]);
    }
    points.push([x,y]);
    for(let i=6;i>=1;i--){
      const y1=y-z+i*z/6;
      points.push([x-i*z*.012,y1-z*.044],[x-i*z*.029,y1]);
    }
    fill(c,points,color);
  }
  for(let layer=0;layer<4;layer++){
    const colour=[colors[4]+'93',colors[4],'#302250','#1d1a3e'][layer];
    const ridge=[];
    for(let i=0;i<=36;i++){
      const x=i/36*w;
      const y=hy+h*(layer*.052-.096)-h*(.06*r()+.09*Math.cos(i*.49+layer*2)**2+.12*Math.min(1,Math.abs(x-hx)/w*2));
      ridge.push([x,y]);
    }
    fill(c,[...ridge,[w,h],[0,h]],colour);
    if(layer>0)for(let i=0;i<36;i++){
      for(let k=0;k<8;k++){
        const [x,y]=ridge[i],y1=ridge[i+1][1];
        fir(x+w*k/288,y+(y1-y)*k/8+3,h*.015*(layer+1)*(.3+r()),colour);
      }
    }
  }
  const water=hy+h*.06;
  c.fillStyle=grad(c,[0,water],[0,h],[colors[2],'#65477f','#242045','#100e2b']);c.fillRect(0,water,w,h-water);
  for(let i=0;i<285;i++){
    const x=r()*w,y=water+(h-water)*r();
    c.fillStyle=Math.abs(x-hx)<r()*size*.16?'#ffe5ab94':'#e8a2d83d';
    c.fillRect(x,y,r()*w*.045,r()*1.8);
  }
  for(let side of [-1,1]){
    c.save();c.translate(side===1?0:w,0);c.scale(side,1);
    for(let i=0;i<45;i++){
      const x=size*.22*r(),y=water+size*.1*r();
      fir(x,y,size*(.25+r()*.38)*Math.max(.06,1-x/(size*.23)),'#171632');
    }
    fill(c,[[0,water-1],[size*.17,water+10],[size*.38,water+size*.09],[size*.11,water+size*.12],[size*.44,h],[0,h]],'#14132e');
    // Ink leaves, little foxgloves and stars among the grasses.
    for(let i=0;i<120;i++){
      const x=size*r()*.48,y=h-size*(1-x/(size*.55))*r()*.37;
      const len=size*(.028+.07*r());
      c.save();c.translate(x,y);c.rotate(r()*1.6-.8);
      c.fillStyle=['#16233f','#36295a','#11122e','#233154'][i%4];
      c.beginPath();c.moveTo(0,len*2);c.quadraticCurveTo(-len*.52,len*.4,0,0);
      c.quadraticCurveTo(len*.35,len*.8,0,len*2);c.fill();
      if(i%4===0){
        for(let k=0;k<4;k++){
          c.beginPath();c.ellipse((k%2?.05:-.05)*len,-k*len*.12,len*(.09-k*.009),len*.12,(k%2?1:-1)*.64,0,Math.PI*2);
          c.fillStyle=['#8154a1','#ad75c1','#d88cbe','#ffcdad'][k];c.fill();
        }
      }
      c.restore();
    }
    c.restore();
  }
  for(let i=0;i<54;i++){
    const x=w*r(),y=h*(.48+.51*r());
    glow(c,x,y,r()*15+6,'255,191,74',.48);sparkle(c,x,y,r()*3+.7,'#fff0a6');
  }
}
return {paint,skies};
})();
