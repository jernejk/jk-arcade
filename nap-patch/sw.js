importScripts('../offline-game.js');
const animals=['cat','corgi','curlydog','echidna','koala','otter','platypus','possum','quokka','wallaby','wombat'];
installGame('nap-patch',4,[
  'manifest.webmanifest','assets/evening.svg','app.91b5a805c8.css','app.c96683d239.js',
  'v2.93c465e77e.css','quilting.css','quilting.js','stitches.mjs','data/bank.json',
  'assets/fonts/nunito-latin.woff2',
  ...['favicon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','maskable-512.png'].map(file=>'assets/icons/'+file),
  ...animals.flatMap(name=>['asleep','awake'].map(state=>'assets/animals/'+name+'-'+state+'.svg'))
]);
