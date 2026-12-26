// How each circuit is lit and graded on High, and each part of the story. The
// scenery keeps its own colours. A look only says how light behaves there.
//
// heat   how much brighter than their paint lamps burn (1 is plain paint)
// disc   the same for the sun or the moon in the sky
// spill  how much of that light spreads around them
// deck   how much of the vivid paint on the road is neon
// high   how high the sun or the moon stands, in degrees, and turn how far its
//        light is turned from the one in the sky
// sun    what sunshine gains on lit surfaces, and sky the light from above
// shade  how much of the sunshine a shadow takes away
// tint   what a self-lit colour keeps in the shade: red, green, blue
// road   what the road gains in the sunshine: red, green, blue
// contact  how dark it gets where things meet
// haze   how thick the air is, per kilometre, and glare how it glows to the sun
// shafts how clearly the light stands in the air behind houses and bridges
// wet    how much the road mirrors, and pools how much of that lies in puddles
// exposure, contrast and colour are 1 at rest, and edge darkens the corners
// low    the tint of the dark parts, and light the tint of the bright ones
const day={heat:1.4,disc:4.5,spill:.13,deck:1,high:40,turn:0,sun:.26,sky:-.05,shade:.92,tint:[.58,.62,.75],road:[1.8,1.7,1.55],
 contact:.8,haze:.7,glare:.7,shafts:.55,wet:.14,pools:0,
 exposure:1.08,contrast:1.14,colour:1.08,edge:.26,low:[.95,.98,1.06],light:[1.02,1,.97]};
const night={heat:2.1,disc:1.2,spill:.24,deck:1,high:44,turn:0,sun:.16,sky:-.03,shade:.7,tint:[.68,.7,.82],road:[1.3,1.3,1.38],
 contact:.7,haze:.9,glare:.5,shafts:.25,wet:.4,pools:.4,
 exposure:1.14,contrast:1.16,colour:1.1,edge:.42,low:[.93,.95,1.1],light:[1.02,1,.99]};

const table={
 brisbane:{heat:1.6,spill:.18,wet:.17,colour:1.1,low:[.96,.95,1.08],light:[1.04,1,.95]},
 // The same road an hour later, when lamps count for more than the sun.
 dream:{heat:1.75,spill:.2,wet:.24,colour:1.14,low:[.98,.92,1.12],light:[1.04,.98,.98]},
 // Clear tropical air.
 lagoon:{haze:.45,glare:.6,colour:1.12,contrast:1.16,low:[.9,1,1.06]},
 // The sun stands right over the old town. Hills and roofs should still show in front of it.
 maribor:{disc:3,spill:.1,glare:.4,shafts:.2,colour:1.1,light:[1.03,1.01,.95]},
 // Ice keeps a road polished.
 frost:{heat:1.5,disc:2,spill:.2,wet:.5,pools:.25,haze:.3,contrast:1.24,low:[.88,.96,1.13],light:[.98,1.01,1.03]},
 tokyo:{heat:2.2,spill:.28,wet:.6,pools:.6,contrast:1.2,colour:1.12,low:[.98,.91,1.12]},
 // Smoke and embers.
 forge:{heat:1.75,spill:.28,wet:.36,pools:.2,haze:1.3,glare:.8,shafts:.4,low:[1.06,.93,1],light:[1.05,1,.92]},
 circuit:{heat:2.4,spill:.32,wet:.6,pools:0,haze:.6,contrast:1.24,colour:1.14,low:[.86,.95,1.15]},
 // Dust lies on everything.
 canyon:{wet:.05,haze:1.1,low:[1,.96,1.04],light:[1.05,1.01,.93]},
 // Leaves after the rain.
 haven:{shafts:.3,wet:.18,haze:.45,exposure:1.14,colour:1.12,edge:.2,low:[.93,1.02,1.03],light:[1.02,1.01,.96]},
 // Pastels want little contrast and a dark road under them.
 cloud:{heat:1.25,disc:3,glare:.5,shafts:.25,exposure:1.1,contrast:1.08,colour:1.12,edge:.14,haze:.5,road:[1.5,1.45,1.45],low:[.97,.95,1.08],light:[1.03,1,.99]},
 nexus:{heat:2.1,disc:1.8,spill:.28,wet:.5,pools:.1,contrast:1.2,low:[.88,.95,1.14]},
 prism:{heat:1.35,spill:.24,wet:.5,pools:0,haze:.4,colour:1.14,contrast:1.2,low:[.97,.9,1.13]},
 celje:{colour:1.12,low:[.97,.98,1.04],light:[1.05,1,.95]},
 chermside:{heat:1.5,spill:.16,wet:.2,colour:1.14,haze:.5,sun:.16,low:[.93,1.01,1.04],light:[1.04,1,.96]},
 // It has just stopped raining.
 valley:{heat:2.2,spill:.28,wet:1,pools:1,contrast:1.2,colour:1.12,low:[.96,.91,1.13],light:[1.03,1,.98]},
 clock:{heat:1.9,spill:.22,wet:.42,pools:.3,low:[.88,.95,1.13]},
 chongqing:{heat:2.2,spill:.28,wet:.65,pools:.65,contrast:1.2,low:[.86,.97,1.13]},
 // Fog over the bay.
 sf:{haze:1.1,colour:1.09,low:[.97,.97,1.04],light:[1.05,1.01,.94]},
 melbourne:{heat:1.8,spill:.22,wet:.45,pools:.5,low:[.97,.92,1.11],light:[1.05,1,.94]},
 // Turned so that the sails of the opera house shine.
 sydney:{turn:-75,wet:.12,haze:.5,contrast:1.16,low:[.92,.98,1.08]},
 // The road is a rainbow under glass, with a light of its own. A strong mirror would turn it grey.
 asgard:{heat:1.4,spill:.24,deck:.1,road:[1.25,1.25,1.25],wet:.22,pools:0,exposure:1.08,contrast:1.14,colour:1.1,light:[1.04,1.01,.95]},
 // The water has sunbeams of its own.
 atlantis:{heat:1.7,spill:.24,shafts:0,wet:.4,pools:.1,low:[.82,1,1.1],light:[.99,1.02,1]},
 wakanda:{heat:1.5,spill:.16,colour:1.1,low:[.97,.94,1.08],light:[1.05,1.01,.94]},
 // There is hardly any air up here.
 moon:{heat:1.9,disc:1.8,spill:.24,haze:.35,wet:.4,pools:0,contrast:1.22,low:[.95,.93,1.12],light:[1,1,1.02]}
};
export const looks=table;

const triples=Object.keys(day).filter(key=>Array.isArray(day[key])),numbers=Object.keys(day).filter(key=>!triples.includes(key));

// The picture as it was painted, without any of this. A look that fades out ends
// here, and so does the game when it draws straight to the canvas.
export const plain={heat:1,disc:1,spill:0,deck:1,high:40,turn:0,sun:0,sky:0,shade:0,tint:[1,1,1],road:[1,1,1],
 contact:0,haze:0,glare:0,shafts:0,wet:0,pools:0,exposure:1,contrast:1,colour:1,edge:0,low:[1,1,1],light:[1,1,1]};

// A copy to write into.
export function copy(look){
 const own={...look};
 for(const key of triples)own[key]=[...own[key]];
 return own;
}
// Without an entry a course still gets a sensible day or night. Where the light
// changes along the road, blend() writes into this answer.
export const lookOf=course=>copy({...(course.night?night:day),...table[course.id]});

// One sky turns from evening to night and back along the road.
const evening={clock:{heat:1.6,spill:.18,wet:.25,pools:.2,low:[.98,.94,1.08],light:[1.05,1,.94]}};
export const eveningOf=course=>evening[course.id]&&{...day,...evening[course.id]};

// The story, by distance in laps. Each entry says how the light is there, and
// it glides from one to the next.
const cool={...night,wet:.5,pools:.5,exposure:1.24,contrast:1.18,low:[.86,.95,1.15],light:[1.04,1,.95]};
const dusty={...night,heat:1.7,wet:.05,pools:0,haze:2,glare:1.2,shafts:.6,sun:.45,shade:.85,road:[1.8,1.55,1.3],
 exposure:1.36,contrast:1.16,colour:1.06,low:[1.1,.94,.92],light:[1.12,1,.84]};
const warned={...dusty,contrast:1.24,edge:.6,low:[1.1,.89,.97]};
// A town has come down. The sun is a pale disc behind its dust, and nothing mirrors.
const settling={...dusty,high:43.4,wet:0,shafts:.15,glare:.8,haze:2.4,contact:.3,exposure:1.22,contrast:1.08,colour:.9,edge:.42,low:[1,.96,.98],light:[1.06,1,.93]};
const clear={...day,colour:1.09};
const gold={...day,colour:1.16,glare:1,low:[.92,.95,1.1],light:[1.06,1.01,.92]};
const drained={...night,wet:.3,haze:1.4,exposure:1.2,contrast:1.05,colour:.72,edge:.55,low:[.93,.97,1.08],light:[1,1,1]};
// Almost no light gets down here. Whatever does must be seen.
const buried={...cool,wet:.6,haze:.4,exposure:1.9,contrast:1,colour:1.1,edge:.3,low:[1,.95,1.04]};
const empty={...cool,exposure:1.5,contrast:1.12,colour:.88,wet:.6};
const dawn={...day,wet:.25,colour:1.14,glare:1,light:[1.07,1.01,.92]};
const heist={...cool,exposure:1.3,low:[.82,.98,1.14]};
const split={...cool,exposure:1.3,low:[.84,1.02,1.08]};
const throne={...night,heat:2.3,spill:.34,wet:.7,pools:.05,haze:1.3,glare:.9,shafts:.5,exposure:1.42,contrast:1.18,colour:1.14,edge:.5,
 low:[.82,1.05,.95],light:[1.05,1.03,.9]};
export const chapters=[
 [0,cool],[.13,cool],
 // Two battles and the warning between them. The red stays until the town has come down.
 [.165,dusty],[.25,dusty],[.29,warned],[.3315,warned],[.339,settling],[.347,settling],
 // A wide airfield in clear morning light, then a green valley.
 [.368,clear],[.44,clear],[.49,gold],[.57,{...dusty,colour:1.1,wet:.2}],
 [.6,{...dusty,contrast:1.26,edge:.55}],[.625,{...dusty,contrast:1.26,edge:.55}],
 // Half of the world is gone, and most of the colour with it. Then the lamps are lit
 // again, one by one, and some of it comes back.
 [.636,drained],[.645,drained],[.664,{...drained,colour:1.04,light:[1.09,1,.9]}],[.69,{...drained,colour:1.06,light:[1.08,1,.91]}],[.71,buried],[.75,buried],[.775,empty],[.875,empty],
 [.925,dawn],[1.01,dawn],[1.067,heist],[1.22,heist],
 // The last battle: heat, smoke and low light.
 [1.277,{...dusty,edge:.55}],[1.546,dusty],
 // The day goes out, and what comes down is blue. Then the red is back.
 ...[1.566,1.597].map(at=>[at,{...dusty,haze:1.5,sun:.25,road:[1.4,1.4,1.5],colour:1.08,low:[.86,.93,1.14],light:[.99,1.01,1.05]}]),
 [1.626,dusty],[1.72,dusty],[1.84,{...dusty,haze:1.4,colour:.95}],[1.847,{...dusty,haze:1.3,colour:.95}],
 // One front of clear light, the grey that it leaves, and in the end a little warmth.
 ...[1.852,1.8565].map(at=>[at,{...dusty,haze:.9,glare:.7,shafts:.5,sun:.34,road:[1.4,1.4,1.4],exposure:1.38,contrast:1.18,colour:1.05,edge:.38,low:[.9,.96,1.09],light:[1.01,1.02,1.01]}]),
 [1.868,{...drained,haze:1.5,colour:.8,exposure:1.27,contrast:1.09,low:[.93,.97,1.07]}],[1.884,{...drained,haze:1.5,colour:.94,exposure:1.31,contrast:1.1,low:[.97,.94,1.06],light:[1.08,1,.9]}],
 [1.93,cool],[2,split],[2.045,split],
 // Three worlds, each in its own cold: salt, iron, and leaves that have had their time.
 ...[2.07,2.14].map(at=>[at,{...cool,exposure:1.2,colour:.94,haze:1.1,edge:.5,low:[.88,.98,1.12],light:[.97,1,1.03]}]),
 ...[2.19,2.24].map(at=>[at,{...cool,exposure:1.2,colour:1.04,edge:.52,low:[1.02,.92,1.03],light:[1.06,.98,.92]}]),
 // The road is at its fullest here, and in air this thick nobody misses the soft shade
 // in the corners. Without it and the shafts there is room for the whole forest. Where
 // everything dries out the road does so too, for a moment.
 ...[[2.275,.4],[2.312,0],[2.33,0],[2.34,.4]].map(([at,wet])=>[at,{...cool,wet,contact:0,shafts:0,exposure:1.24,colour:1.06,edge:.5,low:[.84,1,1.06],light:[.98,1.02,.95]}]),
 // Green light gains the world, and ends at the throne.
 ...[2.36,2.395].map(at=>[at,{...throne,contact:0,shafts:0,spill:.26,wet:.45,edge:.5,exposure:1.36,colour:1.08}]),
 [2.42,{...throne,spill:.26,wet:.45,edge:.5,exposure:1.36,colour:1.08}],[2.45,{...throne,spill:.26,wet:.45,edge:.45}],
 [2.46,{...throne,spill:.26,wet:.45,edge:.45,colour:1.21,exposure:1.43,low:[.81,1.03,1.01]}],
 // Three worlds touch, and the streets under them go out. It never gets lighter again
 // for long: only the assembly in the sky and the seat keep the light they had.
 [2.5,{...throne,spill:.26,wet:.5,edge:.42,colour:1.02,exposure:1.28,low:[.8,1,1.1]}],[2.6,{...throne,spill:.28,wet:.5,edge:.42,colour:.96,exposure:1.14,low:[.8,1,1.12]}],
 [2.65,{...throne,spill:.28,wet:.5,colour:1,exposure:1.2,low:[.8,1,1.08]}],[2.685,throne],[2.746,throne],
 [2.75,{...throne,colour:.94,exposure:1.16,low:[.82,1,1.06]}],[2.855,{...throne,colour:.9,exposure:1.1,low:[.82,.99,1.08]}],[2.866,throne],[2.93,throne],
 // Below the throne every stroke of the Tolls takes some of the light, and the last one
 // takes nearly all of what is left.
 [2.957,{...throne,colour:1,exposure:1.24,haze:1.1,glare:.7,shafts:.3,low:[.84,.98,1.08],light:[.98,1.01,1.03]}],
 [2.985,{...throne,colour:.86,exposure:1.06,haze:1,glare:.6,shafts:.2,low:[.84,.96,1.14],light:[.95,1.01,1.08]}],[2.9942,{...throne,colour:.8,exposure:.98,haze:1,glare:.6,shafts:.2,low:[.84,.96,1.16],light:[.94,1.01,1.09]}],
 ...[2.996,3].map(at=>[at,{...throne,colour:.6,exposure:.8,haze:1,glare:.4,shafts:.1,low:[.84,.96,1.16],light:[.92,1.01,1.1]}])
];

// Write the look between two others into `out`, which keeps its own arrays.
export function blend(out,a,b,t){
 for(const key of numbers)out[key]=a[key]+(b[key]-a[key])*t;
 for(const key of triples)for(let i=0;i<3;i++)out[key][i]=a[key][i]+(b[key][i]-a[key][i])*t;
 return out;
}
export function chapter(out,p){
 let i=1;
 while(i<chapters.length-1&&chapters[i][0]<p)i++;
 const [from,a]=chapters[i-1],[to,b]=chapters[i],t=Math.min(1,Math.max(0,(p-from)/(to-from)));
 return blend(out,a,b,t*t*(3-2*t));
}
