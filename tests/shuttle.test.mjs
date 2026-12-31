import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../site/play/vendor/three.module.min.js';
import { createWorld, createPlayer } from '../site/play/motion.js';
import { createPlaces } from '../site/play/places.js';
import { createLife } from '../site/play/life.js';
import { shuttle } from '../site/play/life-models.js';

const data = JSON.parse(readFileSync(new URL('../site/play/world/campus.json', import.meta.url)));
const world = createWorld(data);
const nav = createPlaces(data, world);

test('Gillig Low Floor shuttle model builds valid finite geometry, wheels, and line specs', () => {
  const scene = new T.Scene();
  const seenLines = new Set();
  for (let i = 0; i < 4; i++) {
    const coach = shuttle(scene, i);
    assert.ok(coach.userData?.spec?.line);
    seenLines.add(coach.userData.spec.line);
    coach.updateMatrixWorld(true);
    let meshes = 0;
    const box = new T.Box3().setFromObject(coach);
    assert.ok(box.min.y >= -0.05 && box.max.y <= 3.3, `Unexpected height ${box.min.y}..${box.max.y}`);
    assert.ok(box.max.z - box.min.z > 5.4 && box.max.z - box.min.z < 6.4, 'Gillig coach length out of lane bounds');
    coach.traverse((obj) => {
      if (!obj.isMesh) return;
      meshes++;
      for (const attr of Object.values(obj.geometry.attributes)) {
        assert.ok(attr.array.every(Number.isFinite));
      }
    });
    assert.ok(meshes >= 80, `Expected high-detail coach with >=80 meshes, got ${meshes}`);
    coach.userData.updateMotion(8.0, 0.25, 0.5, true);
    coach.userData.setDestination('38', 'MOUNTAINLAIR', 'BLUE & GOLD');
  }
  assert.deepEqual([...seenLines], ['01', '38', '39', '44']);
});

test('createLife operates 4 distinct Mountain Line fleet coaches without collision or obstruction', () => {
  const scene = new T.Scene();
  const p = createPlayer(world);
  const life = createLife(scene, data, world, nav, false);
  assert.equal(life.buses.length, 2);
  assert.equal(life.fleet.length, 4);
  assert.deepEqual(
    life.fleet.map((b) => b.lineNumber),
    ['01', '38', '39', '44']
  );
  // Advance 20s and verify all 4 coaches move cleanly on valid road envelopes
  for (let i = 0; i < 200; i++) life.update(p, 0.1, false, false);
  for (const coach of life.fleet) {
    assert.ok(Number.isFinite(coach.x) && Number.isFinite(coach.y) && Number.isFinite(coach.z));
    assert.ok(world.canStand(coach.x, coach.z), `Coach ${coach.lineNumber} left clear road`);
  }
  for (let i = 0; i < life.fleet.length; i++) {
    for (let j = i + 1; j < life.fleet.length; j++) {
      if (life.fleet[i].route === life.fleet[j].route) {
        const sep = Math.hypot(life.fleet[i].x - life.fleet[j].x, life.fleet[i].z - life.fleet[j].z);
        assert.ok(sep > 6.5, `Coaches ${life.fleet[i].lineNumber} and ${life.fleet[j].lineNumber} too close (${sep})`);
      }
    }
  }
});
