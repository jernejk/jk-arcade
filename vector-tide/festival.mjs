// Keep clock lighting separate from the daylight circuits and their saved ghosts.
// These are shallow views of a built road, never a new spline or a new race ID.
const palettes={
 brisbane:['#100f46','#ac4777','#ffc681','#463b79','#163268','#ffdb79'],
 maribor:['#181145','#d65b69','#ffba62','#523568','#282d75','#ffcb78'],
 celje:['#0e1244','#4264a9','#f2dcfe','#414478','#1a315b','#81f4ff'],
 melbourne:['#210c42','#c04673','#ffd176','#5b386f','#312556','#ffa56d'],
 sydney:['#080e39','#4853b0','#bdfffc','#343b78','#073b60','#68ffed'],
 asgard:['#080924','#743670','#ff9a85','#423673','#302768','#fff689'],
 atlantis:['#06092e','#7251c6','#ffc0ed','#27216a','#181740','#ff8bd5'],
 wakanda:['#18083a','#ae4c8c','#ffb379','#543972','#2b2364','#d895ff']
};
const cache=new WeakMap();
export function festivalCourse(course){
 if(course.festival||!palettes[course.id])return course;
 if(!cache.has(course)){
  const [zenith,horizon,sun,fog,sea,accent]=palettes[course.id];
  const variant={...course,festival:true,night:true,sky:[zenith,horizon,sun],fog,sea,accent};
  if(course.base)variant.base=festivalCourse(course.base);
  cache.set(course,variant);
 }
 return cache.get(course);
}
