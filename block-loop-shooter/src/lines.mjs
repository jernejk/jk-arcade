import {dispatch} from './dispatch.mjs';

const stop = (name, ammo, a, b, forks=0) => ({name,ammo,tracks:b?[a,b]:[a],forks});
const ticket = (name, ammo, a, b, forks, reverses=1) => ({
  ...stop(name,ammo,a,b,forks), ordered:true, reverses,
});
export const lines = [
  'First service', 'The junction', 'Split signal', 'Crystal line', 'Midnight express', 'Return tickets',
];

export const stages = [
  stop('Ripple', 'y', 'bbrryyrrbb'),
  stop('Two tickets', 'br', 'yybbyybbrrbb'),
  stop('On the turn', 'by', 'brrybyyrrbryr'),
  stop('On both rails', 'ry', 'yybrrbyy', 'brryyrrb'),
  stop('Short change', 'bry', 'rbbrbrrb', 'rbyybr'),
  stop('Last carriage', 'byy', 'bybbyb', 'byybryr'),

  stop('Wild card', 'r*', 'rybbyr', 'bvrrvb'),
  stop('Long way home', 'bby', 'yrbrbryyrby', 'bybbyb'),
  stop('Crosstown', 'byy', 'rybyrbyyb', 'ybyyby'),
  stop('North quay', 'bby*', 'ybbyrbbr', 'rbvyyvbyvvyr'),
  stop('Violet hour', 'ryy*', 'vybrrbv', 'bvybyybyrvb'),
  stop('Interchange', 'vvy*', 'rvyvryvvy', 'vbyvybyvvyv'),

  stop('Double take', 'r', 'byrryb', 'vbyrrybv', 1),
  stop('First in line', 'ry', 'byrryb', 'vbrbvryr', 1),
  stop('Catch the local', 'bbr', 'rybyryby', 'ybrrbrbry', 1),
  stop('Convergence', 'ryy', 'byrrbyybyb', 'ryyrbrb', 1),
  stop('Switchback', 'brr', 'rbrrbrbyryb', 'ybrbyrbr', 1),
  stop('Two for one', 'bvy*', 'vyrrbyybyv', 'rybbyvvryry', 1),

  stop('Under glass', 'yr', 'BRyyrrbb', 'Vbrrbv'),
  stop('Night market', 'brvy', 'YBvbvbbvy', 'Brvyyvb'),
  stop('Locked gates', 'bbrv', 'Yvbbvbby', 'BVrybvvbyvb'),
  stop('Ghost train', 'bvy*', 'rbrYvbyby', 'YvyRbr', 1),
  stop('Cut crystal', 'bbv*', 'Vbbryrbbryvvrv', 'BYrbbrbbyb', 1),
  stop('Glass elevator', 'brr*', 'ByvrvyrbbrYrryb', 'yBrbvrbbrvy', 1),

  stop('The night shift', 'rrvy*', 'YvyrryvBrbvy', 'Yryrvvryvyvrvy', 1),
  stop('All stations', 'rvy**', 'ryrryrBrrb', 'bYvyrvyvyvbryr', 1),
  stop('Twin engines', 'brvy*', 'rvvybbyrbyyb', 'brrbRvvrBVbbvyb', 2),
  stop('Super express', 'rvyy*', 'ybybyVYbbyrvrv', 'Ybbryybvbyrryry', 2),
  stop('Last connection', 'bbbrv*', 'YVbrbrvyrbvbr', 'yryByVyvvybvb', 1),
  stop('Aurora terminal', 'rrrrv*', 'vbrbvyvvByryby', 'YvbrrbyVRyryvrv', 1),

  ticket('First call', 'ryr', 'yvryrryvy', 'rvyyvr', 0, 0),
  ticket('Turnaround', 'yrb', 'ryby'),
  ticket('Back window', 'byyr', 'rbrRybbRB'),
  ticket('Tail lights', 'vbbv', 'brvyvyrbybby', 'bvrbbrvRbbrb', 1),
  ticket('Free transfer', 'yv*ry', 'brVbbvrvbryyr', 'vyrryvbybRBvbr', 1),
  ticket('Violet loop', 'vvvrb', 'vybvbrbrybrb', 'vrYryrvrvrv', 2),
];

export function daily(date) {
  return {name:'Daily express', ...dispatch(date)};
}
