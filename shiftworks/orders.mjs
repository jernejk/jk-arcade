// The game's snapshot is its save boundary. All experiments run on a new
// instance of the same simulation, including cooldowns, held parcels and twists.
function copy(run) {
  const {config,layout,state}=run.snapshot();
  return new run.constructor(config,layout,state);
}

function draft(run) {
  const trial=copy(run);
  if (trial.state.phase==='ready') trial.undoPlace();
  if (trial.state.phase==='place') trial.cancelPick();
  return trial;
}

function finish(trial) {
  if (!trial.startShift()) return;
  trial.finishShiftQuiet();
  return trial.state.results.at(-1);
}

// A gold order must be possible with the cards in hand. No upgrades,
// speculative future draws or rerolls are required. Don't award one for skipping.
export function findOrder(run) {
  const base=draft(run);
  if (base.state.phase!=='draft') return null;
  const skipped=copy(base);
  skipped.skipDraft();
  const floor=finish(skipped);
  const options=[];
  const {cols,rows}=base.layout;
  for (const [index] of base.state.offers.entries()) {
    base.pick(index);
    for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
      if (!base.placeAction(x,y)) continue;
      const test=copy(base);
      test.place(x,y);
      const result=finish(test);
      if (result?.cleared) options.push(result);
    }
    base.cancelPick();
  }
  const keys=['shipped','bestPkgValue','packagesShipped'];
  for (let i=0;i<keys.length;i++) {
    const key=keys[(base.state.shift-1+i)%keys.length];
    const goal=Math.max(...options.map(r=>r[key]));
    if (goal>floor[key] && (key!=='shipped' || goal>floor.quota)) return {key,goal};
  }
  return null;
}

export function matches(result,order) {
  return !!(order && result?.cleared && result[order.key]>=order.goal);
}

export function label({key,goal}) {
  if (key==='bestPkgValue') return 'One worth '+goal;
  if (key==='packagesShipped') return goal+' packages';
  return 'Ship '+goal;
}

function measure(trial) {
  if (!trial.startShift()) return;
  const parcels=[];
  const work=trial.state.machines.map(({id,kind,x,y})=>({id,kind,x,y,gate:0,cooldown:0,hits:0}));
  while (trial.state.phase==='running') {
    for (const event of trial.step()) {
      if (event.t==='ship' || event.t==='flush') parcels.push(event.value);
      if (event.t==='miss') {
        const machine=work.find(m=>m.id===event.machine);
        if (machine && (event.why==='gate' || event.why==='cooldown')) machine[event.why]++;
      }
    }
  }
  trial.state.machines.forEach((m,i)=>{ work[i].hits=m.hits; });
  return {parcels,work,result:trial.state.results.at(-1)};
}

export function forecast(run) {
  if (run.state.phase!=='ready') return;
  const trial=copy(run);
  const now=measure(trial);
  let next;
  if (trial.nextShift()) {
    trial.skipDraft();
    next=measure(trial);
  }
  const upgrades=[];
  for (const machine of run.state.machines) {
    const test=copy(run);
    const cost=test.upgradeCost(machine.id);
    if (!test.upgrade(machine.id)) continue;
    const result=finish(test);
    upgrades.push({id:machine.id,cost,delta:result.shipped-now.result.shipped});
  }
  return {now,next,upgrades};
}
