// Compose only the solved picture, its palette and the player's chosen cut.
// No dates, account details, save data or remote assets belong on a print.
window.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const game = window.__game;
  if (!game) return;
  const el = id => document.getElementById(id);
  const page = el('print'), canvas = el('print-art'), c = canvas.getContext('2d');
  const themes = [
    ['Twilight', '#11152f','#423474','#ffdc94','#fffae4'],
    ['Orchid', '#501d42','#a73e60','#ffd3b2','#fff1d4'],
    ['Tidal', '#062838','#0a646d','#91efd3','#fff3c9'],
  ];
  let frame = 0;
  function paint() {
    const [name,ink,light,gold,text] = themes[frame];
    const {width,height,target} = game.state.level;
    const title = game.board.title;
    const sky = c.createRadialGradient(540,545,35,540,575,785);
    sky.addColorStop(0,light);sky.addColorStop(1,ink);
    c.fillStyle=sky;c.fillRect(0,0,1080,1350);
    c.strokeStyle=gold;
    for (const inset of [36,48]) {
      c.lineWidth=inset===36?4:1.6;
      c.beginPath();c.roundRect(inset,inset,1080-2*inset,1350-2*inset,52);c.stroke();
    }
    for (const [x,y] of [[85,85],[995,85],[85,1265],[995,1265]]) Jewels.sparkle(c,x,y,24,gold);
    for(let i=1;i<=76;i++){
      const x=85+(i*167)%910, y=170+(i*211)%850;
      c.globalAlpha=.15+(i%5)*.09;
      Jewels.sparkle(c,x,y,3+i%8,text);
    }
    c.globalAlpha=1;
    c.fillStyle=gold;c.textAlign='center';c.font='750 29px Bricolage, sans-serif';
    c.fillText('J E W E L   S W A P',540,133);
    const size=Math.min(868/width,850/height);
    const x0=(1080-size*width)/2, y0=609-size*height/2;
    for(let i=0;i<target.length;i++){
      const colour=target[i];
      if(colour==null)continue;
      const x=x0+(i%width)*size, y=y0+Math.floor(i/width)*size;
      c.fillStyle=ink;c.beginPath();c.roundRect(x,y+size*.06,size,size,size*.29);c.fill();
      c.drawImage(game.renderer.jewelSprite(colour),x,y,size,size);
      if((i*37)%41<2)Jewels.sparkle(c,x+size*.24,y+size*.2,size*.41,'#fffceb');
    }
    c.strokeStyle=gold;c.lineWidth=2;
    for(const x of [263,590]){c.beginPath();c.moveTo(x,1093);c.lineTo(x+227,1093);c.stroke();}
    Jewels.sparkle(c,540,1093,28,gold);
    c.fillStyle=text;c.font='italic bold 82px Georgia, serif';c.fillText(title,540,1200,876);
    c.fillStyle=gold;c.font='660 26px Bricolage, sans-serif';
    c.fillText('PICTURE COLLECTION    ·    '+name.toUpperCase(),540,1262);
    canvas.setAttribute('aria-label',title+' in the '+name+' frame');
    const link=el('save-print');
    link.download='jewel-swap-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+name.toLowerCase()+'.png';
    link.href=canvas.toDataURL('image/png');
  }
  el('make-print').onclick = () => {
    if(!game.recorded || !el('overlay').classList.contains('show'))return;
    paint();page.showModal();
  };
  el('paper').onclick = () => {frame=(frame+1)%themes.length;paint();};
  el('print-close').onclick = () => page.close();
  page.addEventListener('keydown',e=>e.stopPropagation());
  page.addEventListener('close',()=>el('save-print').removeAttribute('href'));
});
