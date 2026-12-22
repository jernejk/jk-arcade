import test from 'node:test';
import assert from 'node:assert/strict';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {suite,portals,melody,snapAt} from '../vector-tide/doom-suite.mjs';

const c=createDoomVisit(),score=c.soundtrack;
function play(p,bar=0){
 const notes=[],drums=[];
 const ensemble={pitch:(...a)=>notes.push(a),hit:(...a)=>drums.push(a)};
 for(let s=0;s<16;s++)suite.arrange({s,bar,side:s%2?2:0,time:s*15/suite.bpm,
  beat:15/suite.bpm,ensemble,progress:p});
 return {notes,drums};
}

test('van, machine, field, choice and lake use one player even on a chapter seek',()=>{
 for(const p of [.751,.765,.892,.96,1.004,1.24,1.274,1.329,1.775,1.847,1.889,1.901,1.999]){
  const id='doom'+c.storyBeat(p*c.length,c.length);
  assert.equal(score.scores[score.themes[id]??id],suite);
 }
 assert.equal(score.engineLevel(.59),1);
 assert.ok(score.engineLevel(.606)<.1,'the engine hushes for the held breath before the strike');
 assert.equal(score.engineLevel(.62),1);
 assert.ok(score.engineLevel(1.902)<.2);
 assert.equal(score.engineLevel(1.96),1);
 assert.equal(score.transition('doombranches','doomsplit').duration,5);
});
test('all voicings stay finite and the lake keeps a steady string bed without drums',()=>{
 for(let i=751;i<2000;i++)for(let bar=0;bar<8;bar++){
  const {notes,drums}=play(i/1000,bar);
  assert.ok(notes.some(n=>n[1]==='bow'));
  for(const [t,,key,duration,vol,lane] of notes){
   assert.ok(t>=0&&key>20&&key<100&&duration>0&&vol>0&&lane>=0&&lane<=4);
  }
  if(i>=1858&&i<=1910)assert.equal(drums.length,0);
 }
 assert.ok(play(.765).notes.some(n=>n[1]==='pizz'));
 assert.ok(play(.977).notes.some(n=>n[1]==='brass'));
});
test('the snap and its minor reply use route crossings under both throttle limits',()=>{
 assert.deepEqual(melody.map(x=>x[1]),[66,69,71,76,74,65,69,70,76,74]);
 assert.equal(melody[0][0],snapAt);
 assert.deepEqual(portals,[1.388,1.5,1.603,1.679]);
 for(const throttle of [-1,0,1]){
  const state={x:0,s:1.328*c.length,helm:{throttle,steer:0}};
  const hits=[];
  while(state.s/c.length<1.925){
   const a=state.s/c.length;
   state.s+=c.tourDrive(state,1/30,c.length).speed/30;
   const b=state.s/c.length;
   assert.ok(b>a&&b-a<.01);
   for(const mark of [...portals,...melody.map(m=>m[0])])if(a<mark&&b>=mark)hits.push(mark);
   assert.equal(c.storyCues(a,b,state).includes('ironsnap'),a<snapAt&&b>=snapAt);
  }
  assert.deepEqual(hits,[...portals,...melody.map(m=>m[0])]);
 }
});
