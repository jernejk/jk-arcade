// Editable accompaniment to the original release. All moves, saves, par and
// progression continue to use the original game's entry points.
window.addEventListener('DOMContentLoaded',()=>{
  'use strict';
  const game=window.__game;
  if(!game)return;
  const $=id=>document.getElementById(id),renderer=game.renderer,canvas=game.canvas;
  const settings='jewel-swap.classic-view.v1';
  let prefs={facets:true,quiet:false};
  try{prefs={...prefs,...JSON.parse(localStorage.getItem(settings))}}catch{}
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  function appearance(){
    renderer.reducedMotion=prefs.quiet || system.matches;
    document.documentElement.classList.toggle('quiet',renderer.reducedMotion);
    renderer.invalidateSprites();
    $('facets').textContent=prefs.facets?'Facets on':'Facets off';
    $('motion').textContent=renderer.reducedMotion?'Motion low':'Motion full';
    $('sounds').textContent=game.save.sound?'Sound on':'Sound off';
    $('symbols').textContent=game.save.symbols?'Shapes on':'Shapes off';
  }
  system.addEventListener?.('change',appearance);
  // A cushion crown and a circle of reflective facets in the picture's own
  // palette. Selecting a different earned cut still uses the bundled artwork.
  const original=renderer.jewelSprite.bind(renderer);
  renderer.jewelSprite=function(index){
    if(!prefs.facets || this.cut!=='round')return original(index);
    if(this.sprites.has(index))return this.sprites.get(index);
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const c=cv.getContext('2d'),colour=this.state.level.palette[index];
    c.translate(64,64);
    const loop=(r,y)=>Array.from({length:12},(_,k)=>{
      const a=(k+.5)*Math.PI/6;
      return [r*Math.cos(a),y+r*Math.sin(a)];
    });
    const a=loop(62,0),b=loop(39,-4);
    Jewels.fill(c,a,colour);
    c.lineWidth=3;c.strokeStyle='#211329a0';c.stroke();
    for(let i=0;i<12;i++){
      const j=(i+1)%12;
      Jewels.fill(c,[a[i],a[j],b[j]],i<5?'#12052560':'#ffffff70');
      Jewels.fill(c,[a[i],b[i],b[j]],i<5?'#fff9d536':'#23094728');
    }
    Jewels.fill(c,b,Jewels.grad(c,[-10,-40],[16,35],['#ffffff64','#ffffff08','#1f02222b']));
    c.strokeStyle='#ffffff6e';c.lineWidth=1.5;c.stroke();
    Jewels.glow(c,-27,-32,25,'255,255,251',.82);
    Jewels.sparkle(c,-27,-32,11,'white');
    this.sprites.set(index,cv);
    return cv;
  };
  appearance();
  $('options').onclick=()=>{appearance();$('tips').showModal()};
  $('close-tips').onclick=()=>$('tips').close();
  $('collection').onclick=()=>{$('tips').close();game.showHome()};
  $('tips').addEventListener('keydown',e=>e.stopPropagation());
  for(const [id,key] of [['facets','facets'],['motion','quiet'],['sounds','sound'],['symbols','symbols']]){
    $(id).onclick=()=>{
      if(key in prefs){
        prefs[key]=!prefs[key];
        try{localStorage.setItem(settings,JSON.stringify(prefs))}catch{}
      }else game.setOption(key,!game.save[key]);
      appearance();
    };
  }
  function update(){
    const pick=game.selection && !game.selection.onShelf &&
      game.state.shelf.filter(c=>c!=null).length<game.state.capacity;
    $('flow').hidden=!!pick;
    $('lift').hidden=!pick;
    if(pick)$('lift').textContent='Lift '+game.selection.cells.size;
    $('percentage').textContent=Math.round(parseFloat($('progress-fill').style.width)||0)+'% home';
    const home=document.querySelector('.home-top');
    if(home && !home.querySelector('.home-return')){
      const link=$('return').cloneNode(true);
      link.removeAttribute('id');link.className='home-return';
      home.append(link);
    }
  }
  // These original methods cover keyboard, tap, undo and automatic Flow alike.
  for(const key of ['updateGuide','updateProgress','showHome']){
    const base=game[key].bind(game);
    game[key]=function(...args){const result=base(...args);update();return result};
  }
  const lift=()=>{
    if(game.selection && !game.selection.onShelf){
      game.sfx.unlock();game.tapShelf(-1);
      if(game.selection)game.notice('No room yet. Use Flow or place matching jewels.',2100);
    }
  };
  $('lift').onclick=lift;
  window.addEventListener('keydown',e=>{
    if($('tips').open || game.screenUp() || e.target.closest('button,a'))return;
    if(e.key===' ' && game.selection){e.preventDefault();lift()}
    if(e.key==='Escape')game.clearSelection();
  });
  let touch=null,timer;
  const lens=$('lens');
  function hide(){
    clearTimeout(timer);lens.hidden=true;touch=null;
  }
  function inspect(x,y){
    const rect=canvas.getBoundingClientRect();
    const d=canvas.width/rect.width;
    const c=lens.getContext('2d');
    const w=Math.min(94,Math.max(35,renderer.layout.board.cell*2.8));
    c.clearRect(0,0,192,192);
    c.drawImage(canvas,(x-rect.left-w/2)*d,(y-rect.top-w/2)*d,w*d,w*d,0,0,192,192);
    c.beginPath();c.arc(96,96,32,0,Math.PI*2);c.strokeStyle='#fffbd1';c.lineWidth=3;c.stroke();
    lens.style.left=Math.max(4,Math.min(innerWidth-100,x-48))+'px';
    lens.style.top=(y>122?y-116:y+24)+'px';lens.hidden=false;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !renderer.layout)return;
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    touch={x:e.clientX,y:e.clientY,i:renderer.hitTestCell(x,y),id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
    timer=setTimeout(()=>{if(touch)inspect(touch.x,touch.y)},300);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!touch || touch.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>12 || !lens.hidden){
      clearTimeout(timer);inspect(e.clientX,e.clientY);
    }
  });
  canvas.addEventListener('pointercancel',hide);
  canvas.addEventListener('pointerup',e=>{
    if(!touch || touch.id!==e.pointerId)return;
    const {i,x,y}=touch;hide();
    // The original handles ordinary taps and ignores displacements over 12 px.
    if(Math.hypot(e.clientX-x,e.clientY-y)<=12)return;
    const rect=canvas.getBoundingClientRect(),a=e.clientX-rect.left,b=e.clientY-rect.top;
    const target=renderer.hitTestCell(a,b),shelf=renderer.hitTestShelf(a,b);
    if(shelf!==null && i!=null && game.state.jewels[i]!=null && game.state.jewels[i]!==game.state.level.target[i]){
      game.settle();game.selectBoard(i);lift();
    }else if(target!=null && i!=null && game.state.jewels[target]==null &&
        game.state.jewels[i]!=null && game.state.jewels[i]!==game.state.level.target[i] &&
        game.state.jewels[i]===game.state.level.target[target]){
      game.settle();game.selectBoard(i);game.tap(a,b);
    }else if(target!=null)game.tap(a,b);
  });
  const scene=()=>{hide();Garden.paint($('valley'),1)};
  window.addEventListener('resize',scene);
  scene();update();
  if(!['#home','#gallery','#cabinet'].includes(location.hash))game.hideScreens();
  if(location.hash==='#gallery')document.querySelector('[data-action="gallery"]')?.click();
  if(location.hash==='#cabinet')game.showCabinet();
});
