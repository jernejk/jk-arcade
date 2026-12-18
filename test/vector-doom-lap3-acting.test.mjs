import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Drive,lap3Cues} from '../vector-tide/doom-lap3.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('Doom notices, readies his arm, then lights the gauntlet as the same real road slows',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const pose=p=>{
  camera.position.copy(c.at((p-.004)*c.length,0,8).p);
  draw(p*170,1/60,{s:p*c.length});
 };
 const peak=group.getObjectByName('Tony’s warning · same mountain, occupied by Doom');
 const figure=peak.getObjectByName('Doom · sovereign of the branch');
 const arm=figure.getObjectByName('Doom arm 1'),head=figure.getObjectByName('Face within the green hood');
 const field=figure.getObjectByName('Doom gauntlet · edict light');
 const root=figure.position.clone();
 pose(2.333);const before=arm.rotation.clone();
 assert.equal(field.visible,false);
 pose(2.356);const ready=arm.rotation.clone();
 assert.ok(before.x-ready.x>.5,'he cocks the gauntlet before the drag takes hold');
 assert.equal(field.visible,false);
 assert.ok(lap3Drive(2.356)>1.23,'pilot still cruising before the edict');
 pose(2.378);const at=arm.rotation.clone(),look=head.rotation.clone();
 assert.equal(field.visible,true);
 assert.ok(Math.abs(at.z-ready.z)>.35,'the arm sweeps inward at the moment of command');
 assert.ok(Math.abs(look.y)>.3,'he locks onto the passing pilot rather than looking forward');
 assert.ok(lap3Drive(2.378)<.48&&lap3Cues(2.355,2.378).includes('edict'));
 pose(2.43);assert.equal(field.visible,false);
 assert.ok(figure.position.equals(root),'same rooted summit throughout the gesture');
 pose(2.356);assert.deepEqual(arm.rotation.toArray(),ready.toArray(),'chapter seek resets to the exact acting pose');
});

test('the throne carries an occupant who leans into the rise and settles as Battleworld comes through',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const pose=p=>draw(p*170,1/60,{s:p*c.length});
 const sitter=group.getObjectByName('Doom seated above the vault'),throne=sitter.parent;
 const head=sitter.getObjectByName('Throne occupant · green hood');
 const arm=sitter.getObjectByName('Throne occupant · resting gauntlet');
 const planet=group.getObjectByName('Battleworld · intact world behind the crown');
 pose(2.865);const start=throne.position.y,stare=head.rotation.x,rest=arm.rotation.x;
 pose(2.908);
 assert.ok(throne.position.y>start+4&&head.rotation.x<stare-.3&&arm.rotation.x<rest-.5);
 const lifted=arm.rotation.x;
 pose(2.94);
 assert.ok(throne.position.y>start+7&&arm.rotation.x>lifted+.4);
 assert.ok(planet.parent===throne.parent&&planet.position.z<-170,'world remains behind the independent throne');
 assert.equal(c.heroShot(c,2.986*c.length),null,'the finale keeps the moving drive toward the assembled world');
 pose(2.865);assert.equal(arm.rotation.x,rest);
});
