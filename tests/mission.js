const assert = require('node:assert/strict');
const Mission = require('../Web/mission.js');
const points = Mission.spots;
const dt = 1 / 120;
function play(mode, fail = false) {
  const m = new Mission(mode);
  const advance = (n, dir = 0) => {
    for (let i = 0; i < n; i++) m.step(dt, dir, 0);
  };
  function action(a) {
    assert.equal(m.available(points), a);
    m.act(points);
    advance(Math.ceil(m.duration / dt) + 1);
  }
  action('mask');
  action('bag');
  advance(450, 1);
  assert.ok(m.z >= -4.46);
  assert.equal(m.near, true);
  for (let i = 0; i < 3; i++) {
    let wait = 0;
    while (Math.abs(m.pulse - m.target) > m.zone * 0.6 && ++wait < 500) advance(1);
    action('panel');
    assert.equal(m.unlock, i + 1);
  }
  advance(300);
  assert.equal(m.live, true);
  if (fail) {
    advance(8000);
    assert.equal(m.end, 'late');
    return;
  }
  advance(88, 1);
  for (let i = 0; i < 3; i++) action('cash');
  assert.equal(m.total, 75000);
  assert.equal(m.count, 3);
  if (mode !== 0) {
    advance(107, 1);
    for (let i = 0; i < 3; i++) action('cash');
  }
  assert.ok(m.count >= m.required);
  assert.equal(m.available(points), '');
  m.yaw = Math.PI;
  for (let i = 0; i < 965; i++) {
    m.ducking = !!(m.gate && m.gate.z - m.z < 1.05);
    advance(1, 1);
  }
  assert.equal(m.hits, 0);
  assert.ok(m.gates.every((g) => g.passed));
  assert.equal(m.exit, true);
  action('exit');
  assert.equal(m.end, 'clear');
  assert.equal(m.total, mode === 0 ? 75000 : 150000);
  console.log('Mission cleared, level', mode, 'remaining', m.remaining.toFixed(1), 's');
}
for (let i = 0; i < 3; i++) play(i);
play(2, true);
let m = new Mission();
m.mask = m.bag = true;
m.x = -1;
m.z = -4;
m.elapsed = 0.6;
m.act(points);
assert.equal(m.penalty, 1);
assert.equal(m.remaining, 63);
assert.equal(m.unlock, 0);
assert.equal(m.free(0, -5.9), false);
console.log('Timeout, penalty and locked door validated');

const hard = new Mission(2);
hard.unlock = 3;
hard.door = 1;
hard.z = -0.66;
hard.picked = new Set([0, 1, 2, 3, 4, 5]);
hard.step(0.017, -1, 0);
assert.equal(hard.hits, 1);
assert.ok(hard.remaining < 19);
hard.step(0.017, -1, 0);
assert.equal(hard.hits, 1);
console.log('Laser gates and penalties validated');
