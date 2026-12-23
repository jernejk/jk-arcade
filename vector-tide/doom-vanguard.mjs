// One low-detail spear bearer for the valley and the later portal.
// The caller supplies the ground position and scale in the local bank.
export function spearGuard(rank,v,dark=0x302336,tabard=0xc36c45){
  rank.face(dark,v(-1,5),v(-.65,3),v(.9,3),v(1.27,5.06));
  rank.face(dark,v(-.48,4.89),v(-.66,5.86),v(.66,5.86),v(.45,5));
  rank.face(dark,v(-.66,5.86),v(-.32,6.31),v(.32,6.37),v(.66,5.86));
  rank.face(tabard,v(-1.14,5,.1),v(-.03,3.19,.12),v(1.28,5,.1));
  for(const d of [-1,1]){
   rank.face(dark,v(.7*d,3.2),v(1.32*d,0,.5*d),v(.54*d,0,.5*d),v(-.18*d,3));
  }
  rank.face(0x775368,v(-1.66,4.48,.3),v(-.42,4.87,.43),v(-.41,3.08,.38),v(-1.11,2.37,.4));
  rank.face('#fbc28d',v(-1.66,4.48,.36),v(-.42,4.87,.48),v(-1,4.48,.57));
  rank.face(0x211c32,v(.7,3.27,.04),v(1.7,4.12,.04),v(1.63,4.68,.04),v(.85,4.65,.04));
  rank.face(0x302336,v(.79,0),v(.95,0),v(2.39,8.72),v(2.22,8.7));
  rank.face('#ffe3a3',v(2.02,8.47,.06),v(2.42,9.96,.06),v(2.62,8.39,.06),v(2.25,7.93,.06));
}
