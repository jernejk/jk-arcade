// Vector Tide • Highway to Doom: the scenery you can hear, along sixteen kilometres of road. The fields are explained in
// nearby.mjs. from and to are metres of the ride: the road passes the same places three times, and each time something else
// stands there. Where things are was read from the scenery; test/vector-nearby.test.mjs compares the two.
// The orchestra is in front and all of this behind it: dark is the highest that a place may sound, in hertz.
// Silent stay: the breath before the snap and all of the ash after it, and the throne when the music goes.
import { line, nearest, spot, way } from './whereabouts.mjs'

export const doom = [
  // --- The first lap ---
  // A square claps, two trains cross over the road, and something very large comes through the sky. Everybody runs.
  { file: 'crowd', where: spot(29, 46, -132), near: 34, far: 135, level: .22, dark: 1800, from: -60, to: 330 },
  { file: 'el-train', where: way([180, 16, 64, -320], [300, -134, 64, -249]), near: 44, far: 150, level: .33, dark: 3200, from: 172, to: 322, fade: 24 },
  { file: 'el-train', where: way([180, -140, 74, -262], [300, 10, 74, -333]), near: 44, far: 150, level: .5, dark: 3200, from: 172, to: 322, fade: 24 },
  { file: 'run', where: line([-53, 47, -190], [-94, 49, -296], [-141, 53, -413], [-148, 54, -479], [-141, 55, -543]), near: 27, far: 85, level: .161, dark: 2600, from: 330, to: 590 },
  { file: 'run', where: line([-1, 48, -203], [-46, 50, -320], [-89, 48, -425], [-94, 49, -478], [-88, 51, -533]), near: 27, far: 85, level: .162, dark: 2600, from: 330, to: 590 },
  { file: 'sky-beast', where: way([330, -116, 116, -530], [380, -116, 116, -524], [440, -119, 115, -488], [500, -122, 110, -450], [573, -124, 110, -428]), near: 62, far: 200, level: .291, dark: 2600, from: 345, to: 720, fade: 45 },
  // The cables over the river, the dome that breaks, the town that tears itself out of the ground, and a bell.
  { file: 'stay-cables', where: line([-104, 78, -576], [-75, 82, -656], [-33, 87, -727]), near: 24, far: 66, level: .188, from: 580, to: 810, fade: 40 },
  { file: 'dome', where: spot(21, 82, -872), near: 60, far: 210, level: .22, dark: 2200, from: 820, to: 1080, fade: 1, passed: [886] },
  { file: 'earth-tears', where: spot(195, 96, -1040), near: 100, far: 230, level: .2, dark: 1600, from: 1005, to: 1260 },
  { file: 'belfry', where: spot(374, 126, -977), near: 44, far: 170, level: .11, dark: 2200, from: 1080, to: 1460, fade: 1, passed: [1260.7, 1327.7, 1394.3], calm: true },
  { file: 'mountain', where: spot(716, 118, -958), near: 62, far: 190, level: .22, dark: 1500, from: 1440, to: 1860 },
  // Two of them in armour on the runway, three gliders, the falls, and copper ribs that hum over the road.
  { file: 'armour-1', where: spot(1154, 79, -747), near: 90, far: 230, level: .56, dark: 2800, from: 2000, to: 2160, fade: 1, passed: [2071] },
  { file: 'armour-2', where: spot(1103, 79, -696), near: 80, far: 220, level: .36, dark: 2400, from: 2100, to: 2280, fade: 1, passed: [2166] },
  { file: 'gliders', where: way([2480, 1469, 99, -188], [2540, 1428, 105, -212], [2600, 1364, 109, -251], [2660, 1299, 105, -290], [2720, 1257, 99, -316]), near: 62, far: 230, level: .17, dark: 1500, from: 2520, to: 2760, fade: 1, passed: [2578] },
  { file: 'falls', where: line([1435, 88, -156], [1435, 60, -122]), near: 74, far: 230, level: .2, dark: 1700, from: 2480, to: 3060, fade: 90 },
  { file: 'copper-ribs', where: nearest([1364, 78, -51], [1361, 79, -19], [1357, 81, 13], [1352, 83, 46], [1346, 85, 78], [1339, 88, 109], [1330, 90, 141]), near: 9, far: 46, level: .322, from: 2840, to: 3130, fade: 40 },
  { file: 'landing', where: way([2990, 1309, 190, 370], [3030, 1305, 146, 368], [3070, 1302, 109, 366], [3110, 1300, 99, 366]), near: 110, far: 330, level: .321, dark: 2600, from: 3010, to: 3240, fade: 50 },
  // Water in the mine, and a canary that shows the way out of it. Then a city without anybody: there it is silent.
  { file: 'mine', where: line([867, 99, 695], [770, 88, 740], [668, 75, 775], [617, 69, 790]), near: 16, far: 60, level: .188, from: 3816, to: 4090, fade: 40 },
  { file: ['canary-1', 'canary-2', 'canary-3'], where: way([3960, 698, 84, 769], [3980, 683, 80, 782], [4000, 666, 78, 785], [4020, 647, 75, 783], [4040, 627, 72, 781], [4060, 607, 69, 785], [4100, 571, 65, 807]), near: 44, far: 120, level: .272, from: 3960, to: 4090, fade: 1, passed: [3980, 4012, 4040] },
  { file: 'dead-street', where: line([518, 48, 838], [387, 34, 849], [255, 27, 838], [130, 27, 789], [25, 33, 709]), near: 25, far: 80, level: .085, dark: 900, from: 4180, to: 4720 },
  { file: 'dead-street', where: line([509, 47, 791], [387, 32, 801], [265, 24, 791], [154, 24, 748], [59, 31, 675]), near: 25, far: 80, level: .085, dark: 900, from: 4180, to: 4720 },
  { file: 'el-train', where: way([4287, 284, 39, 735], [4467, 252, 39, 897]), near: 46, far: 190, level: .09, dark: 1100, from: 4280, to: 4500, fade: 30 },
  { file: 'stay-cables', where: line([26, 56, 673], [2, 57, 644], [-19, 59, 613]), near: 24, far: 66, level: .14, dark: 1600, from: 4700, to: 4850, fade: 40 },
  { file: 'great-clock', where: spot(-54, 50, 453), near: 36, far: 130, level: .13, dark: 1200, from: 4820, to: 5160 },
  { file: 'river-yard', where: spot(-101, 42, 74), near: 52, far: 160, level: .5, dark: 3000, from: 5200, to: 5470, fade: 40 },
  // --- The second lap ---
  // Clocks on both sides of a narrow street, the great wheel behind them, a crane at the dock and the boats of the night.
  { file: 'clock-row', where: line([-36, 52, -190], [-38, 56, -243], [-42, 58, -290]), near: 22, far: 72, level: .085, dark: 1500, from: 5560, to: 5980 },
  { file: 'clock-row', where: line([22, 47, -86], [11, 50, -161], [8, 55, -215], [2, 60, -285], [-1, 60, -303]), near: 22, far: 72, level: .095, dark: 1500, from: 5480, to: 5860 },
  { file: 'great-clock', where: spot(6, 63, -285), near: 30, far: 105, level: .08, dark: 1200, from: 5620, to: 5880 },
  { file: 'hoist', where: spot(5, 70, -487), near: 28, far: 105, level: .19, dark: 2200, from: 5880, to: 6110 },
  { file: 'river-yard', where: spot(66, 90, -743), near: 40, far: 150, level: .15, dark: 2200, from: 6160, to: 6440 },
  { file: 'ship-bell', where: spot(70, 97, -743), near: 44, far: 190, level: .1, dark: 2200, from: 6200, to: 6420, fade: 1, passed: [6266], calm: true },
  // Those who come back, the last wind on the mountain, and a column on its way to the field.
  { file: 'reunion', where: spot(491, 147, -914), near: 76, far: 210, level: .191, from: 6580, to: 6848, fade: 50 },
  { file: 'mountain', where: spot(716, 118, -958), near: 62, far: 190, level: .115, dark: 1300, from: 6880, to: 7230 },
  { file: 'convoy', where: line([684, 103, -922], [716, 101, -922], [744, 100, -927], [766, 101, -953], [794, 99, -952], [857, 95, -919]), near: 27, far: 115, level: .15, dark: 1200, from: 7050, to: 7290, fade: 50 },
  // The field: two armies on both sides, the shields, the storm that strikes three times, somebody who flies, the fires.
  { file: 'battle', where: line([923, 97, -978], [1195, 93, -843], [1481, 99, -595], [1580, 94, -246], [1564, 116, 112], [1436, 142, 449], [1201, 147, 728], [907, 127, 921], [586, 80, 1024]), near: 66, far: 190, level: .17, dark: 1600, from: 7240, to: 9680, fade: 200 },
  { file: 'battle-far', where: line([864, 93, -869], [1139, 90, -733], [1374, 94, -533], [1457, 91, -232], [1442, 113, 87], [1329, 139, 387], [1121, 145, 634], [855, 124, 808], [560, 77, 903]), near: 66, far: 190, level: .17, dark: 1600, from: 7240, to: 9680, fade: 200 },
  { file: 'shield-wall', where: spot(1001, 92, -843), near: 30, far: 110, level: .45, dark: 2200, from: 7320, to: 7540 },
  { file: 'shield-wall', where: spot(1176, 148, 621), near: 40, far: 130, level: .4, dark: 2200, from: 8880, to: 9110 },
  { file: 'storm', where: spot(1365, 241, 387), near: 130, far: 330, level: .24, dark: 1600, from: 8360, to: 8850, fade: 100 },
  { file: 'lightning', where: spot(1439, 134, 306), near: 46, far: 340, level: .46, dark: 3000, from: 8600, to: 8900, fade: 1, passed: [8658] },
  { file: 'lightning-far', where: spot(1439, 134, 306), near: 46, far: 340, level: .4, dark: 2000, from: 8600, to: 8900, fade: 1, passed: [8681, 8707] },
  { file: 'flyer', where: way([9110, 1134, 169, 682], [9130, 1110, 168, 703], [9150, 1076, 166, 732], [9170, 1034, 162, 765], [9190, 992, 157, 795], [9210, 956, 152, 818], [9250, 911, 147, 844], [9290, 875, 143, 866]), near: 34, far: 170, level: .55, dark: 3400, from: 9080, to: 9300, fade: 1, passed: [9112] },
  { file: 'flyer', where: way([9530, 588, 102, 953], [9560, 553, 98, 960], [9575, 536, 96, 963], [9590, 510, 94, 962], [9620, 434, 91, 948], [9650, 340, 87, 921], [9680, 248, 81, 885], [9710, 169, 71, 846]), near: 40, far: 180, level: .47, dark: 3400, from: 9500, to: 9740, fade: 1, passed: [9548] },
  { file: 'grass-fire', where: nearest([1055, 142, 802], [1000, 137, 863], [945, 131, 916], [913, 128, 917], [771, 108, 953]), near: 36, far: 120, level: .3, dark: 2400, from: 9130, to: 9560 },
  { file: 'grass-fire', where: nearest([987, 138, 772], [911, 131, 775], [826, 120, 819], [795, 114, 871], [689, 98, 859], [602, 83, 895], [564, 77, 917], [316, 49, 874]), near: 36, far: 120, level: .29, dark: 2400, from: 9130, to: 9880 },
  // The lake, and the tree whose branches are light.
  { file: 'lake', where: spot(-46, 39, 501), near: 46, far: 140, level: .09, dark: 700, from: 10310, to: 10540, fade: 100 },
  { file: 'light-tree', where: line([-102, 42, 262], [-115, 73, 233]), near: 46, far: 150, level: .14, dark: 1500, from: 10540, to: 11080 },
  // --- The third lap ---
  // Through a curtain of glass and under two worlds that grind against each other. Then a tune remembers those who fell, alone.
  { file: 'bead-curtain', where: spot(-57, 52, -280), near: 62, far: 150, level: .17, dark: 1800, from: 11150, to: 11300, fade: 1, passed: [11196] },
  { file: 'worlds', where: spot(-3, 141, -892), near: 125, far: 430, level: .267, dark: 2400, from: 11440, to: 12360, fade: 90 },
  // The road holds you, the tower goes dark, a railway breaks away overhead, and a world is put together.
  { file: ['groan-1', 'groan-2', 'groan-3'], where: line([994, 89, -847], [1083, 83, -767], [1168, 78, -682]), near: 12, far: 44, level: .17, dark: 1800, from: 12860, to: 13110, fade: 1, passed: [12884, 12966, 13056] },
  { file: 'lights-out', where: spot(1319, 104, -116), near: 84, far: 280, level: .42, dark: 2000, from: 13560, to: 13840, fade: 1, passed: [13646] },
  { file: ['track-tears-1', 'track-tears-2'], where: way([13890, 1225, 80, 314], [14070, 1222, 104, 330], [14270, 1226, 181, 460]), near: 74, far: 260, level: .2, dark: 1300, from: 13980, to: 14340, fade: 1, passed: [14052, 14160] },
  { file: 'strain', where: line([1121, 107, 503], [1010, 104, 601], [887, 95, 684], [822, 89, 718]), near: 12, far: 44, level: .180, from: 14400, to: 14780, fade: 30 },
  { file: 'masonry', where: spot(760, 120, 812), near: 96, far: 300, level: .463, dark: 2600, from: 14460, to: 15040, fade: 90 },
  // And the throne over the road, in a vault that breathes.
  { file: ['groan-2', 'groan-3', 'groan-1'], where: line([-36, 37, 587], [-90, 40, 441], [-103, 37, 286]), near: 12, far: 44, level: .28, dark: 2400, from: 15738, to: 16060, fade: 1, passed: [15766, 15862, 15968] },
  { file: 'stone-vault', where: spot(-57, 108, 119), near: 130, far: 540, level: .17, from: 15620, to: 16262, fade: 120 },
]
