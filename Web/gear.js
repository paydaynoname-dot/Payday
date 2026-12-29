'use strict';
const nylon = paint(0x34404a, 0.84, 0.07, weave),
  leather = paint(0x162028, 0.55, 0.19, weave),
  rubber = paint(0x21282b, 0.5, 0.07),
  stitch = paint(0x84785e, 0.76),
  strap = paint(0x69543b, 0.84, 0.09, weave);
const paper = paint(0xb6bc99, 0.81),
  band = paint(0xf1ba75, 0.63),
  ink = paint(0xffffff, 0.8, 0, {
    map: tex(512, 256, (c, w, h) => {
      c.fillStyle = '#cfdfbd';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#345853';
      c.lineWidth = 5;
      c.strokeRect(12, 12, 488, 232);
      c.lineWidth = 2;
      c.strokeRect(18, 18, 476, 220);
      for (let i = 0; i < 70; i++) {
        c.beginPath();
        for (let x = 22; x <= 490; x += 3) c.lineTo(x, 27 + 2.88 * i + sin(x * 0.071 + i * 0.36) * 5);
        c.strokeStyle = '#52775780';
        c.stroke();
      }
      c.fillStyle = '#274d42';
      c.font = 'bold 54px Georgia';
      for (let x of [28, 392]) for (let y of [66, 218]) c.fillText('100', x, y);
      for (let x of [115, 397]) {
        c.beginPath();
        c.arc(x, 125, 44, 0, TAU);
        c.fill();
        c.fillStyle = '#ccdcab';
        c.font = 'bold 32px Georgia';
        c.textAlign = 'center';
        c.fillText('M', x, 137);
        c.fillStyle = '#274d42';
      }
      c.font = 'bold 24px Georgia';
      c.fillText('MERIDIAN', 256, 44);
      c.fillText('ONE HUNDRED', 256, 225);
    }),
  });
function stack(p, x, y, z) {
  let g = group(p, x, y, z);
  box(g, paper, 0, 0, 0, 0.17, 0.049, 0.079);
  let o = plane(g, ink, 0, 0.02465, 0, 0.17, 0.079);
  o.rotation.x = -PI / 2;
  for (let k = -2; k < 3; k++) box(g, stitch, 0, k * 0.009, 0, 0.1703, 0.00065, 0.0793);
  box(g, band, 0, 0, 0, 0.032, 0.051, 0.0806);
  box(g, cream, 0, 0, 0, 0.021, 0.0512, 0.081);
  return g;
}
const spots = Mission.spots;
const loot = spots.map(([x, z], i) => {
  let g = group(world, x, 1.073, z);
  g.rotation.y = (rand() - 0.5) * 0.42;
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 3; k++) {
      let n = stack(g, ((j % 2) - 0.5) * 0.188, 0.027 + k * 0.052, (Math.floor(j / 2) - 1) * 0.112);
      n.rotation.y = (rand() - 0.5) * 0.13;
    }
  shadow(g, 0, 0, 0.76, 0.62, 0.001);
  return batch(g);
});
const load = group(view);
stack(load, 0, 0, 0);
stack(load, 0, 0.051, 0).rotation.y = 0.06;
batch(load);
const bag = group(view),
  bagShell = group(bag),
  payload = [];
const cavity = paint(0x030506, 0.97);
rounded(bagShell, nylon, 0, -0.058, 0, 0.404, 0.138, 0.201, 0.046);
rounded(bagShell, cavity, 0, 0.012, 0, 0.375, 0.005, 0.162, 0.032);
for (let s of [-1, 1]) {
  rounded(bagShell, leather, 0, -0.055, s * 0.105, 0.414, 0.145, 0.028, 0.034);
  rounded(bagShell, nylon, s * 0.201, -0.048, 0, 0.05, 0.145, 0.194, 0.021);
  for (let x of [-0.125, 0.125]) {
    box(bagShell, strap, x, -0.05, 0.124 * s, 0.037, 0.16, 0.009);
    for (let k of [-1, 1]) box(bagShell, stitch, x + 0.015 * k, -0.05, 0.13 * s, 0.001, 0.157, 0.001);
    rounded(bagShell, brass, x, 0.018, 0.126 * s, 0.037, 0.021, 0.007, 0.004);
    box(bagShell, black, x, 0.018, 0.132 * s, 0.028, 0.013, 0.005);
  }
  tube(
    bagShell,
    leather,
    [
      [-0.2, 0.018, 0.092 * s],
      [-0.119, 0.027, 0.094 * s],
      [0, 0.006, 0.09 * s],
      [0.12, 0.026, 0.096 * s],
      [0.2, 0.019, 0.09 * s],
    ],
    0.006,
  );
  for (let j = 0; j < 54; j++) {
    let x = (j - 27) * 0.007;
    box(bagShell, brass, x, 0.017 - 0.01 * cos(26 * x), s * 0.087, 0.004, 0.006, 0.008);
  }
}
rounded(bagShell, black, 0, -0.052, 0.124, 0.109, 0.049, 0.005, 0.003);
label(bagShell, 'K G S    /    0 7', 0.096, 0.018, 0, -0.05, 0.128, '#c7b38d');
tube(
  bagShell,
  strap,
  [
    [-0.125, 0.02, -0.12],
    [-0.11, 0.092, -0.133],
    [-0.06, 0.123, -0.14],
    [0.07, 0.12, -0.14],
    [0.12, 0.074, -0.13],
    [0.125, 0.02, -0.12],
  ],
  0.009,
);
tube(
  bagShell,
  strap,
  [
    [-0.125, 0.02, 0.135],
    [-0.092, -0.068, 0.16],
    [-0.03, -0.078, 0.168],
    [0.076, -0.086, 0.16],
    [0.125, 0.02, 0.135],
  ],
  0.009,
);
batch(bagShell);
for (let i = 0; i < 6; i++) {
  let l = stack(bag, ((i % 2) - 0.5) * 0.174, 0.006 + 0.017 * Math.floor(i / 2), i < 2 ? 0.03 : -0.024);
  l.rotation.y = (rand() - 0.5) * 0.158;
  payload.push(batch(l));
}
// The face shell uses a curved cross section with a pronounced bridge and recessed eye sockets.
const mask = group(view),
  ivory = paint(0xefe6cf, 0.28, 0.2),
  obsidian = paint(0x081116, 0.24, 0.67);
function face(x, y) {
  let a = abs(x),
    fold = Math.exp(-((a - 0.049) ** 2 / 0.00046 + (y - 0.021) ** 2 / 0.00032));
  return (
    0.046 -
    0.058 * (x / 0.114) ** 2 -
    0.019 * (y / 0.151) ** 2 +
    0.036 * Math.exp(-((x / 0.017) ** 2 + ((y + 0.018) / 0.036) ** 2)) -
    0.021 * fold +
    0.009 * Math.exp(-(((y - 0.047) / 0.015) ** 2))
  );
}
function shell() {
  let v = [],
    uv = [],
    idx = [],
    n = 72,
    h = 64;
  for (let j = 0; j <= h; j++) {
    let t = j / h,
      y = (t - 0.5) * 0.297,
      w = 0.116 * sqrt(max(0.0003, 1 - (2 * t - 1) ** 2)) * (0.7 + 0.3 * q(t, 0, 0.52));
    for (let i = 0; i <= n; i++) {
      let x = w * ((2 * i) / n - 1);
      v.push(x, y, face(x, y));
      uv.push(i / n, t);
      let k = j * (n + 1) + i;
      if (i * j) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
mesh(mask, shell(), ivory);
for (let s of [-1, 1]) {
  let edge = (points, m, r, off = 0.003) =>
    tube(
      mask,
      m,
      points.map(([x, y]) => [s * x, y, face(x, y) + off]),
      r,
    );
  let lens = orb(mask, obsidian, s * 0.051, 0.019, 0.039, 0.043, 0.021, 0.013);
  lens.rotation.z = s * 0.22;
  lens.rotation.y = s * 0.43;
  edge(
    [
      [0.009, 0.026],
      [0.028, 0.044],
      [0.062, 0.052],
      [0.1, 0.063],
    ],
    obsidian,
    0.006,
  );
  edge(
    [
      [0.012, 0.037],
      [0.032, 0.055],
      [0.07, 0.064],
      [0.092, 0.075],
    ],
    gold,
    0.002,
  );
  edge(
    [
      [0.017, 0.011],
      [0.04, -0.004],
      [0.078, 0.001],
      [0.105, 0.034],
    ],
    black,
    0.0035,
  );
  for (let j = 0; j < 3; j++) {
    let x = 0.019 + j * 0.014;
    edge(
      [
        [x, -0.063 + j * 0.011],
        [x + 0.005, -0.083 + j * 0.011],
        [x + 0.012, -0.104 + j * 0.013],
      ],
      black,
      0.0038,
    );
  }
  edge(
    [
      [0.096, 0.001],
      [0.083, -0.034],
      [0.06, -0.059],
      [0.054, -0.094],
    ],
    gold,
    0.0026,
  );
  edge(
    [
      [0.013, 0.091],
      [0.035, 0.105],
      [0.052, 0.118],
    ],
    gold,
    0.002,
  );
  for (let y of [-0.019, 0.065])
    disk(mask, brass, s * 0.097, y, face(0.097, y) + 0.004, 0.004, 0.008, 8);
}
edgeCenter();
function edgeCenter() {
  for (let i = 0; i < 2; i++) {
    let r = 0.015 + i * 0.007;
    tube(
      mask,
      gold,
      [
        [0, 0.092 + r, 0.047],
        [r, 0.092, 0.045],
        [0, 0.092 - r, 0.049],
        [-r, 0.092, 0.045],
        [0, 0.092 + r, 0.047],
      ],
      0.0015,
      12,
    );
  }
}
batch(mask);
// Elliptical cross sections, ordered from cuff towards the fingertips along local -Z.
function loft(p, m, rows, n = 20) {
  let v = [],
    uv = [],
    idx = [];
  rows.forEach(([z, x, y, w, h], i) => {
    for (let j = 0; j <= n; j++) {
      let a = (j * TAU) / n;
      v.push(x + cos(a) * w, y + sin(a) * h, z);
      uv.push(j / n, i / (rows.length - 1));
      let k = v.length / 3 - 1;
      if (i * j) idx.push(k - n - 2, k, k - n - 1, k - n - 2, k - 1, k);
    }
  });
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(p, g, m);
}
function glove(s) {
  let arm = group(view),
    root = group(arm);
  root.scale.x = s;
  let palm = group(root);
  loft(palm, nylon, [
    [0.61, 0.084, -0.12, 0.093, 0.092],
    [0.35, 0.042, -0.064, 0.076, 0.079],
    [0.18, 0.018, -0.025, 0.066, 0.065],
    [0.149, 0.006, -0.012, 0.068, 0.059],
    [0.138, 0.007, -0.011, 0.059, 0.057],
    [0.122, 0, -0.003, 0.061, 0.058],
    [0.105, 0, 0, 0.056, 0.054],
    [0.067, 0, 0, 0.054, 0.049],
    [0.054, 0, 0, 0.044, 0.043],
    [0.052, 0, 0, 0.04, 0.036],
  ]);
  loft(palm, leather, [
    [0.087, 0, 0, 0.039, 0.034],
    [0.023, 0, 0, 0.037, 0.032],
    [0, 0, 0, 0.036, 0.031],
    [-0.021, 0, 0, 0.041, 0.031],
    [-0.057, 0, 0, 0.05, 0.026],
    [-0.083, 0.001, 0.001, 0.048, 0.023],
    [-0.094, 0, 0, 0.04, 0.015],
    [-0.102, 0, 0, 0.026, 0.004],
  ]);
  loft(palm, rubber, [
    [0.044, 0, 0, 0.044, 0.039],
    [0.011, 0, 0, 0.042, 0.036],
    [0.009, 0, 0, 0.038, 0.032],
  ]);
  for (let z of [0.012, 0.041, 0.063]) {
    let r = ring(palm, black, 0, 0, z, z > 0.05 ? 0.052 : 0.042, 0.0025, 28);
    r.scale.y = 0.89;
  }
  for (let i = 0; i < 4; i++) {
    let x = (i - 1.5) * 0.022;
    orb(palm, rubber, x, 0.018, -0.073 + abs(x) * 0.17, 0.012, 0.009, 0.019);
    tube(
      palm,
      rubber,
      [
        [x * 0.74, 0.026, -0.017],
        [x * 0.91, 0.024, -0.042],
        [x, 0.019, -0.069],
      ],
      0.0015,
      6,
    );
  }
  if (s < 0) {
    let g = group(palm, 0, 0.034, 0.033);
    cyl(g, iron, 0, 0.004, 0, 0.032, 0.014);
    cyl(g, gold, 0, 0.012, 0, 0.029, 0.004);
    cyl(g, black, 0, 0.015, 0, 0.026, 0.003);
    for (let i = 0; i < 12; i++) {
      let h = group(g);
      h.rotation.y = (i * TAU) / 12;
      box(h, cream, 0, 0.017, 0.021, 0.0017, 0.001, 0.005);
    }
    for (let i of [1, -1]) {
      let h = group(g);
      h.rotation.y = i * 0.97;
      box(h, mint, 0, 0.018, 0.008, 0.0014, 0.001, i === 1 ? 0.022 : 0.015);
    }
  } else rounded(palm, rubber, 0, 0.034, 0.026, 0.056, 0.009, 0.029, 0.004);
  batch(palm);
  let fingers = [];
  for (let i = 0; i < 5; i++) {
    let thumb = i === 4,
      x = thumb ? -0.037 : (i - 1.5) * 0.023,
      f = group(root, x, thumb ? -0.009 : 0.001, thumb ? -0.022 : -0.086 + abs(x) * 0.27),
      joints = [],
      l = [0.079, 0.086, 0.081, 0.067, 0.075][i],
      r = [0.012, 0.0125, 0.0118, 0.0107, 0.015][i];
    for (let j = 0; j < 3; j++) {
      let d = l * [0.45, 0.31, 0.24][j];
      r *= 0.96;
      let m = group(f);
      loft(
        m,
        leather,
        [
          [r * 0.35, 0, 0, r * 0.77, r * 0.83],
          [0, 0, 0, r, r],
          [-0.55 * d, 0, 0, r * 0.92, r * 0.96],
          [-0.92 * d, 0, 0, r * 0.94, r * 0.91],
          [-d - r * 0.48, 0, 0, r * 0.74, r * 0.66],
          [-d - r * 0.73, 0, 0, 0.0001, 0.0001],
        ],
        12,
      );
      orb(m, rubber, 0, r * 0.79, -d * 0.46, r * 0.71, 0.0027, d * 0.43);
      batch(m);
      joints.push(f);
      f = group(f, 0, 0, -d);
    }
    fingers.push(joints);
  }
  arm.pose = (x, y, z, pitch, yaw, roll, curl) => {
    if (arm.blend != null) {
      let blend = arm.blend,
        base = arm.base;
      [x, y, z, pitch, yaw, roll, curl] = [x, y, z, pitch, yaw, roll, curl].map((v, i) =>
        mix(base[i], v, blend),
      );
    } else arm.base = [x, y, z, pitch, yaw, roll, curl];
    arm.position.set(s * x, y, z);
    arm.rotation.set(pitch, s * yaw, s * roll, 'YXZ');
    fingers.forEach(([a, b, c], i) => {
      if (i === 4) {
        a.rotation.set(-0.45, -0.0 + 0.65 - 0.71 * curl, 1.04);
        b.rotation.x = -0.19 - 0.56 * curl;
        c.rotation.x = -0.28 - 0.55 * curl;
      } else {
        let v = curl * (0.91 + i * 0.053);
        a.rotation.set(-0.1 - v * 0.88, (1.5 - i) * 0.068, 0);
        b.rotation.x = -0.09 - v * 1.19;
        c.rotation.x = -0.1 - v * 0.87;
      }
    });
  };
  return arm;
}
const left = glove(-1),
  right = glove(1);
function animateGear(action, t, count, clock, speed, sway) {
  let bob = 0.006 * sin(clock * 2.7) + 0.013 * speed * sin(clock * 12),
    swing = 0.026 * sin(clock * 6) * speed;
  left.blend = right.blend = null;
  left.pose(0.292 + sway, -0.221 + bob, -0.316 + swing, 0.48, 0.43, -0.84, 0.41);
  right.pose(0.285 - sway, -0.208 - bob, -0.328 - swing, 0.52, 0.45, -0.86, 0.45);
  left.blend = right.blend = q(t, 0.015, 0.22) * (1 - q(t, action === 'mask' ? 0.87 : 0.8, 1));
  mask.visible = action === 'mask';
  bag.visible = action === 'bag' || action === 'cash';
  load.visible = action === 'cash' && t > 0.22 && t < 0.75;
  if (mask.visible) {
    let a = q(t, 0, 0.41),
      b = q(t, 0.48, 0.94),
      z = -0.46 + 0.485 * b,
      y = -0.52 + 0.502 * a + 0.034 * b;
    mask.position.set(0.038 * (1 - a), y, z);
    mask.rotation.set(-0.43 * (1 - a) + b * 0.12, 0.44 * (1 - a), 0.13 * sin(t * TAU));
    for (let [i, h] of [
      [-1, left],
      [1, right],
    ])
      h.pose(
        0.141 + 0.041 * (1 - a) + 0.12 * b,
        y - 0.065 + i * 0.014,
        z + 0.077,
        0.39,
        0.26,
        -1.22,
        0.39,
      );
  }
  if (bag.visible) {
    let equip = action === 'bag',
      a = q(t, 0, 0.33),
      b = q(t, 0.57, 1),
      lift = equip ? 0.305 * b : 0;
    let x = equip ? -0.024 - 0.39 * b : -0.146,
      y = (equip ? -0.148 : -0.209) - 0.35 * (1 - a) + lift - (equip ? 0 : 0.32 * q(t, 0.76, 1)),
      z = -0.495 + (equip ? 0.49 * b : 0.058);
    bag.position.set(x, y, z);
    bag.rotation.set(
      0.26 - 0.32 * b,
      equip ? 0.19 + 0.86 * b : 0.28,
      equip ? -0.16 + 0.73 * b : 0.045 + 0.026 * sin(t * PI * 4),
    );
    payload.forEach((m, i) => (m.visible = i < count + (t >= 0.71 && action === 'cash' ? 1 : 0)));
    left.pose(0.217 - x, y + 0.04, z + 0.107, 0.23, 0.19, -1.06, 0.58);
    if (equip) right.pose(0.196 + x * 0.28, y + 0.045 - 0.39 * b, z + 0.096, 0.22, 0.41, -1.14, 0.61);
    else {
      let reach = q(t, 0, 0.24),
        lift = q(t, 0.21, 0.48),
        drop = q(t, 0.49, 0.76),
        out = q(t, 0.73, 1);
      let x = 0.23 - 0.089 * reach + 0.05 * lift - 0.313 * drop + 0.39 * out,
        y = -0.225 + 0.112 * reach + 0.121 * lift - 0.19 * drop - 0.104 * out,
        z = -0.341 - 0.322 * reach + 0.293 * lift - 0.086 * drop + 0.141 * out;
      load.position.set(x, y, z);
      load.rotation.set(0.61 - 0.31 * drop, 0.24 + 0.04 * drop, -0.15 * lift + 0.19 * drop);
      right.pose(
        x + 0.119,
        y + 0.02,
        z + 0.096,
        0.19 + 0.23 * out,
        0.24,
        -1.12,
        0.14 + 0.21 * reach - 0.25 * out,
      );
    }
  }
  if (action === 'panel') {
    let a = sin(t * PI);
    right.pose(
      0.28 - 0.133 * a,
      -0.22 + 0.192 * a,
      -0.32 - 0.27 * a,
      0.49 - 0.37 * a,
      0.49,
      -0.94,
      0.51 - 0.48 * a,
    );
  }
}
