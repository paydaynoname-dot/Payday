'use strict';
class Mission {
  constructor(mode = 0) {
    this.mode = mode;
    this.x = 0;
    this.z = 6.9;
    this.yaw = 0;
    this.pitch = -0.012;
    this.elapsed = 0;
    this.remaining = [65, 36, 22][mode];
    this.mask = false;
    this.bag = false;
    this.unlock = 0;
    this.door = 0;
    this.picked = new Set();
    this.end = '';
    this.action = '';
    this.timer = 0;
    this.duration = 0;
    this.item = -1;
    this.penalty = 0;
    this.speed = 0;
    this.gates = (mode === 0 ? [] : mode === 1 ? [2.2] : [-0.65, 4.2]).map((z) => ({
      z,
      passed: false,
      hit: false,
    }));
    this.crouch = 0;
    this.ducking = false;
    this.hits = 0;
    this.total = 0;
    this.callback = () => {};
  }
  get escaping() {
    return this.live && this.count >= this.required;
  }
  get gate() {
    return this.escaping ? this.gates.find((g) => !g.passed) : null;
  }
  get count() {
    return this.picked.size;
  }
  get time() {
    return this.timer / this.duration || 0;
  }
  get pulse() {
    return 0.5 + 0.49 * Math.sin(this.elapsed * (2.36 + this.mode * 0.41));
  }
  get target() {
    return [0.36, 0.68, 0.45][this.unlock] || 0;
  }
  get zone() {
    return 0.156 - 0.023 * this.mode;
  }
  get live() {
    return this.door >= 1 && !this.end;
  }
  get required() {
    return [3, 4, 6][this.mode];
  }
  get near() {
    return Math.hypot(this.x + 1.1, this.z + 5.12) < 2.32 && this.z > -6;
  }
  get exit() {
    return Math.abs(this.x) < 1.93 && this.z > 7.78;
  }
  free(x, z) {
    if (z > 9.29 || z < -12.23) return false;
    if (z < -5.03 && z > -6.75) return this.door >= 1 && Math.abs(x) < 1.07;
    if (z >= -5.03) {
      if (Math.abs(x) > 2.09) return false;
      if (this.door > 0.14 && z < -2.51 && x > 1.04) return false;
      if (this.door < 1 && z < -4.45 && x > -0.83) return false;
      return true;
    }
    if (Math.abs(x) > 2.84) return false;
    for (let table of [-8.15, -10.9])
      if (Math.abs(z - table) < 0.78 && Math.abs(Math.abs(x) - 1.37) < 1.07) return false;
    return true;
  }
  nearest(spots, onlyInRange) {
    let k = -1,
      best = 1e8;
    spots.forEach(([x, z], i) => {
      if (this.picked.has(i)) return;
      let dx = x - this.x,
        dz = z - this.z,
        d = Math.hypot(dx, dz),
        dot = (-Math.sin(this.yaw) * dx - Math.cos(this.yaw) * dz) / Math.max(0.01, d);
      if (onlyInRange && (d > 2.035 || dot < -0.19 || this.z > -6.55)) return;
      let score = d + (onlyInRange ? 0.57 * (1 - dot) : 0);
      if (score < best) {
        k = i;
        best = score;
      }
    });
    return k;
  }
  available(spots) {
    if (this.action || this.end) return '';
    if (!this.mask) return 'mask';
    if (!this.bag) return 'bag';
    if (this.unlock < 3) return this.near ? 'panel' : '';
    if (!this.live) return '';
    if (this.exit && this.count >= this.required) return 'exit';
    if (this.gate && this.z > -3.65) return 'duck';
    return this.nearest(spots, true) !== -1 ? 'cash' : '';
  }
  act(spots) {
    let a = this.available(spots);
    if (!a || a === 'duck') return;
    if (a === 'panel') {
      if (Math.abs(this.pulse - this.target) <= this.zone) {
        this.unlock++;
        this.callback('ok');
      } else {
        this.penalty += 1;
        this.remaining = Math.max(10, this.remaining - 2);
        this.callback('miss');
      }
    }
    if (a === 'cash') this.item = this.nearest(spots, true);
    this.duration = { mask: 1.41, bag: 1.32, panel: 0.32, cash: 1.13, exit: 0.52 }[a];
    this.timer = 0;
    this.action = a;
    this.callback(a);
  }
  step(dt, forward, strafe) {
    if (this.end) return;
    this.elapsed += dt;
    if (this.live) {
      this.remaining -= dt;
      if (this.remaining <= 0) {
        this.remaining = 0;
        this.end = 'late';
        this.callback('late');
        return;
      }
    } else if (this.unlock === 3) {
      if (!this.door) this.callback('open');
      this.door = Math.min(1, this.door + dt / 2.36);
      if (this.door === 1) this.callback('alarm');
    }
    if (this.action) {
      this.timer += dt;
      if (this.time >= 1) {
        const a = this.action;
        this.action = '';
        if (a === 'mask' || a === 'bag') this[a] = true;
        if (a === 'cash') {
          this.picked.add(this.item);
          this.item = -1;
          this.total += 25000;
          this.callback('stow');
        }
        if (a === 'exit') {
          this.end = 'clear';
          this.callback('clear');
        }
      }
    }
    this.crouch += ((this.ducking ? 1 : 0) - this.crouch) * (1 - Math.exp(-dt * 13));
    let m = Math.hypot(forward, strafe),
      speed = Math.min(m, 1) * (this.action ? 0.17 : 1);
    this.speed += (speed - this.speed) * (1 - Math.exp(-dt * 13));
    let dist =
        ((1 - this.crouch * 0.32) * (3.72 - 0.197 * this.count) * speed * dt) / Math.max(0.001, m),
      sa = Math.sin(this.yaw),
      ca = Math.cos(this.yaw);
    let nx = this.x + (strafe * ca - forward * sa) * dist,
      nz = this.z + (-strafe * sa - forward * ca) * dist;
    if (this.free(nx, this.z)) this.x = nx;
    if (this.free(this.x, nz)) this.z = nz;
    const gate = this.gate;
    if (gate && this.z > gate.z) {
      gate.passed = true;
      gate.hit = this.crouch < 0.72;
      if (gate.hit) {
        this.hits++;
        this.remaining = Math.max(0, this.remaining - 3);
        this.callback('trip');
      } else this.callback('slip');
    }
  }
}
Mission.spots = [
  [-1.48, -8],
  [-0.94, -8.38],
  [1.33, -8.07],
  [-1.29, -10.82],
  [0.99, -10.66],
  [1.65, -11.03],
];
if (typeof module !== 'undefined') module.exports = Mission;
