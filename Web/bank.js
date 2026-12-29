'use strict';
const hall = group(world),
  vault = group(world),
  sides = group(world);
const floorMat = paint(0x597079, 0.46, 0.32, tile);
floorMat.onBeforeCompile = (s) => {
  s.vertexShader =
    'varying vec3 posW;\n' +
    s.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nposW=(modelMatrix*vec4(transformed,1.)).xyz;',
    );
  s.fragmentShader =
    'varying vec3 posW;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 vec2 v=posW.xz;
 float windows=pow(max(0.,cos((v.y-.7)*1.571)),3.)*exp(-abs(v.x+4.)*.52);
 float ceiling=pow(max(0.,cos(v.y*1.45)),4.)*exp(-abs(v.x)*1.65);
 float wall=smoothstep(0.,.95,abs(v.y+6.));float ao=mix(.37,1.,wall);
 ao*=mix(1.,.50,smoothstep(2.3,3.2,abs(v.x))*step(-6.,v.y));
 outgoingLight=outgoingLight*ao+vec3(.11,.26,.41)*windows+vec3(.64,.33,.1)*ceiling;
 #include <opaque_fragment>`,
    );
};
box(hall, floorMat, 0, -0.11, -1.5, 14, 0.22, 23);
const soft = tex(128, 128, (c, w, h) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#000e');
  g.addColorStop(0.6, '#0007');
  g.addColorStop(1, '#0000');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
});
const shade = lit(0x000000, 1, { map: soft, transparent: true, depthWrite: false });
function shadow(p, x, z, w, d, y = 0.012) {
  plane(p, shade, x, y, z, w, d).rotation.x = -PI / 2;
}
let city = tex(1024, 512, (c, w, h) => {
  let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#345579');
  g.addColorStop(0.7, '#9fc9e0');
  g.addColorStop(1, '#437595');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < w; ) {
      let a = 24 + rand() * 114,
        b = 19 + rand() * 230 + j * 76;
      c.fillStyle = ['#477092', '#275475', '#142e47'][j];
      c.fillRect(x, b, a, 512);
      for (let i = x + 5; i < x + a - 6; i += 8)
        for (let y = b + 8; y < 512; y += 12) {
          c.fillStyle = rand() > 0.78 ? (rand() > 0.25 ? '#ffdd98' : '#ffeac5') : '#5686aa';
          c.fillRect(i, y, 4, 6);
        }
      x += a + 1;
    }
  for (let i = 0; i < 2500; i++) {
    c.fillStyle = '#d4f7ff40';
    c.fillRect(rand() * w, rand() * h, 0.75, rand() * 13);
  }
});
const skyline = lit(0xffffff, 1.75, { map: city, side: T.DoubleSide });
box(hall, dark, 0, 5.4, 2, 14, 0.22, 16);
for (let side of [-1, 1]) {
  let x = side * 6.76;
  for (let z of [-4, 0, 4, 8]) {
    let win = group(sides, x, 2.57, z);
    win.rotation.y = (-side * PI) / 2;
    plane(win, skyline, 0, 0, 0, 4, 4.7);
    for (let i = -2; i <= 2; i++) box(win, iron, i, 0, 0.06, i % 2 ? 0.044 : 0.13, 5, 0.12);
    for (let y of [-2.2, -1.5, 0, 1.5, 2.2]) box(win, iron, 0, y, 0.065, 4, 0.064, 0.1);
    for (let y of [0, 4.9]) box(sides, stone, x, y, z, 0.35, 0.88, 4);
  }
  for (let z of [-3.62, 1.65, 6.91]) {
    let x = side * 3.44;
    shadow(hall, x, z, 2.8, 2.4);
    let p = group(hall, x, 0, z);
    box(p, stone, 0, 0.25, 0, 1.02, 0.5, 1.02);
    box(p, brass, 0, 0.5, 0, 1.05, 0.05, 1.05);
    cyl(p, cream, 0, 2.69, 0, 0.415, 4.27, 32, 0.358);
    for (let i = 0; i < 16; i++) {
      let a = (i * PI) / 8;
      cyl(p, cream, 0.387 * sin(a), 2.68, 0.387 * cos(a), 0.034, 4.09, 7);
    }
    for (let y of [0.56, 0.66, 4.7, 4.81, 4.89])
      cyl(p, y === 0.66 || y === 4.81 ? gold : brass, 0, y, 0, 0.5, 0.075);
    box(p, stone, 0, 5.08, 0, 1.06, 0.36, 1.06);
    box(p, warm, 0, 4.94, 0, 1.08, 0.028, 1.08);
  }
  for (let x of [1.97, 2.08, 2.58, 5.83]) box(hall, brass, x * side, 0.004, 2, 0.031, 0.008, 16);
  for (let z of [-1, 4.2]) {
    let p = group(sides, side * 4.05, 0, z);
    p.rotation.y = (-side * PI) / 2;
    box(p, wood, 0, 0.55, 0, 4, 1.1, 1.29);
    box(p, black, 0, 0.1, 0, 4.05, 0.2, 1.35);
    for (let i = -16; i <= 16; i++) box(p, wood, i * 0.117, 0.6, 0.663, 0.085, 0.85, 0.07);
    for (let y of [0.19, 1.04]) box(p, gold, 0, y, 0.71, 4, 0.032, 0.04);
    box(p, stone, 0, 1.15, 0, 4.12, 0.164, 1.55);
    for (let i of [-1, 1]) {
      let g = group(p, i, 1.24, 0.12);
      cyl(g, brass, 0, 0.035, 0, 0.155, 0.07);
      cyl(g, gold, 0, 0.27, 0, 0.022, 0.45);
      box(g, lit(0x238f78), 0, 0.49, 0, 0.43, 0.16, 0.23);
      box(g, warm, 0, 0.404, 0, 0.41, 0.022, 0.21);
      box(g, black, 0.42, 0.064, 0.37, 0.25, 0.12, 0.16);
      box(g, steel, 0.42, 0.13, 0.37, 0.22, 0.02, 0.13);
      cyl(g, gold, i * 0.88, 0.81, 0.47, 0.024, 1.6);
      box(g, brass, 0, 1.6, 0.47, 2, 0.04, 0.045);
    }
    shadow(sides, 4 * side, z, 3.6, 6);
  }
  for (let z of [-2.32, 0, 2.37, 4.77]) {
    let x = side * 2.38;
    cyl(hall, brass, x, 0.49, z, 0.035, 0.9);
    cyl(hall, brass, x, 0.045, z, 0.17, 0.09, 24, 0.11);
    orb(hall, gold, x, 0.965, z, 0.072);
    shadow(hall, x, z, 0.72, 0.58);
    if (z < 4)
      tube(
        hall,
        paintRope(),
        [
          [x, 0.91, z],
          [x, 0.57, z + 1.16],
          [x, 0.91, z + 2.36],
        ],
        0.033,
      );
  }
  for (let i = 0; i < 3; i++)
    box(hall, i === 1 ? warm : brass, side * (2.81 + i * 0.12), 5.16, 2, 0.078, 0.093, 16);
}
function paintRope() {
  return paintRope.m || (paintRope.m = paint(0x70252d, 0.93));
}
for (let z of [-4.3, 0, 4.3, 8.6]) {
  box(hall, cream, 0, 5.18, z, 13.6, 0.24, 0.27);
  let p = group(hall, 0, 4.52, z);
  cyl(p, brass, 0, 0.4, 0, 0.044, 0.82);
  for (let j = 0; j < 2; j++) {
    let r = 1 - j * 0.42,
      y = -j * 0.29;
    cyl(p, brass, 0, y, 0, r, 0.18, 48);
    cyl(p, warm, 0, y - 0.107, 0, r * 0.99, 0.07, 48);
    for (let i = 0; i < 28; i++)
      cyl(p, gold, r * cos((i * TAU) / 28), y - 0.1, r * sin((i * TAU) / 28), 0.018, 0.27, 6);
  }
}
function plant(x, z) {
  let g = group(hall, x, 0, z);
  cyl(g, stone, 0, 0.35, 0, 0.28, 0.69, 24, 0.385);
  cyl(g, brass, 0, 0.69, 0, 0.39, 0.052);
  shadow(hall, x, z, 1.5, 1.26);
  for (let i = 0; i < 34; i++) {
    let a = rand() * TAU,
      r = 0.23 + rand() * 0.56,
      h = 0.8 + rand() * 0.98;
    let leaf = mesh(g, new T.PlaneGeometry(0.19, 1, 3, 9), leafMat);
    let v = leaf.geometry.attributes.position;
    for (let k = 0; k < v.count; k++) {
      let t = v.getY(k) + 0.5;
      v.setXYZ(
        k,
        v.getX(k) * sin(t * PI),
        0.67 + h * t - 0.54 * r * t * t,
        r * t * t + abs(v.getX(k)) * 0.42,
      );
    }
    leaf.geometry.computeVertexNormals();
    leaf.rotation.y = a;
  }
}
const leafMat = paint(0x357056, 0.42, 0.16, { side: T.DoubleSide });
for (let i of [-1, 1]) {
  plant(i * 2.65, -5.35);
  plant(i * 2.53, 8.7);
}
// Round reinforced portal and the swinging mechanism.
for (let i of [-1, 1]) {
  box(hall, stone, 4.2 * i, 2.67, -6.2, 5.6, 5.34, 0.47);
  for (let j = 0; j < 15; j++)
    box(hall, j % 5 === 0 ? gold : brass, i * (2.1 + 0.292 * j), 2.64, -5.93, 0.032, 5.2, 0.092);
  box(hall, cream, i * 5.2, 2.2, -5.89, 2.21, 4.37, 0.19);
  box(hall, stone, i * 5.2, 2.24, -5.76, 1.92, 3.96, 0.15);
  label(hall, i < 0 ? '01' : '02', 1.15, 0.77, i * 5.2, 2.56, -5.67);
  label(hall, i < 0 ? 'PRIVATE' : 'DEPOSITS', 1.4, 0.245, i * 5.2, 1.98, -5.67);
  for (let y of [1, 3.5]) box(hall, warm, i * 5.2, y, -5.65, 1.48, 0.028, 0.082);
}
box(hall, stone, 0, 4.12, -6.2, 3, 2.44, 0.47);
for (let i = 0; i < 2; i++) {
  let s = new T.Shape(),
    k = i ? 1 : -1;
  s.moveTo(-1.47, 1.48 * k);
  s.lineTo(1.47, 1.48 * k);
  s.lineTo(1.47, 0);
  for (let j = 0; j <= 64; j++) s.lineTo(1.47 * cos((j * PI) / 64), k * 1.47 * sin((j * PI) / 64));
  s.closePath();
  mesh(hall, new T.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }), stone, 0, 1.45, -6.4);
}
for (let [r, t, m, z] of [
  [1.66, 0.13, black, -5.95],
  [1.62, 0.066, gold, -5.81],
  [1.51, 0.077, steel, -5.82],
  [1.44, 0.029, warm, -5.82],
  [1.425, 0.067, iron, -6.2],
])
  ring(hall, m, 0, 1.45, z, r, t, 96);
for (let i = 0; i < 36; i++) {
  let a = (i * TAU) / 36;
  disk(hall, brass, 1.735 * sin(a), 1.45 + 1.735 * cos(a), -5.85, 0.045, 0.12, 8);
}
box(hall, black, 0, 3.97, -5.77, 5.94, 1.28, 0.24);
for (let y of [3.35, 4.59]) box(hall, gold, 0, y, -5.64, 5.98, 0.046, 0.07);
label(hall, 'M E R I D I A N', 4.3, 0.68, 0, 4.12, -5.63, '#ffdf99', '', '500 112px Georgia', 2.3);
label(hall, 'P R I V A T E    B A N K', 2.51, 0.24, 0, 3.62, -5.63, '#ffdc9b');
const hinge = group(world, 1.52, 1.45, -5.61),
  door = group(hinge, -1.52),
  wheel = group(hinge, -1.52, 0, 0.34);
for (let [r, h, m, z] of [
  [1.401, 0.43, iron, -0.16],
  [1.36, 0.14, steel, 0.073],
  [1.21, 0.055, black, 0.15],
  [1.15, 0.035, steel, 0.18],
  [0.89, 0.05, iron, 0.2],
  [0.854, 0.054, steel, 0.21],
  [0.47, 0.07, brass, 0.23],
  [0.39, 0.11, black, 0.27],
])
  disk(door, m, 0, 0, z, r, h, 96);
for (let r of [1.355, 1.24, 0.94, 0.67]) ring(door, gold, 0, 0, 0.207, r, 0.02);
for (let i = 0; i < 24; i++) {
  let a = (TAU * i) / 24;
  disk(door, iron, sin(a) * 1.295, cos(a) * 1.295, 0.18, 0.046, 0.066, 6);
  if (i % 3 === 0) {
    let g = group(door);
    g.rotation.z = a;
    box(g, black, 0, 0.825, 0.246, 0.14, 0.69, 0.112);
    box(g, steel, 0, 0.82, 0.309, 0.102, 0.77, 0.085);
    box(g, gold, 0, 1.06, 0.355, 0.15, 0.085, 0.045);
    let f = group(wheel);
    f.rotation.z = a;
    box(f, brass, 0, 0.33, 0.175, 0.048, 0.48, 0.065);
  }
}
disk(wheel, steel, 0, 0, 0.12, 0.18, 0.25);
disk(wheel, gold, 0, 0, 0.26, 0.125, 0.044, 8);
ring(wheel, brass, 0, 0, 0.18, 0.566, 0.055);
for (let i of [-1, 1]) {
  cyl(hall, iron, 1.54, 1.45 + i * 0.65, -5.59, 0.13, 0.57);
  box(door, steel, 1.32, 0.65 * i, 0.17, 0.55, 0.2, 0.21);
}
// The inner side of the door is visible from the cash tables.
disk(door, steel, 0, 0, -0.38, 1.28, 0.046, 72);
for (let r of [0.35, 0.66, 1.06, 1.21]) ring(door, iron, 0, 0, -0.417, r, 0.031);
disk(door, brass, 0, 0, -0.445, 0.232, 0.097, 12);
for (let i = 0; i < 12; i++) {
  let arm = group(door);
  arm.rotation.z = (TAU * i) / 12;
  box(arm, iron, 0, 0.703, -0.444, 0.125, 0.826, 0.082);
  box(arm, brass, 0, 0.703, -0.49, 0.032, 0.785, 0.01);
  disk(arm, black, 0, 1.145, -0.46, 0.043, 0.12, 6);
}
batch(door);
batch(wheel);
box(hall, black, -1.93, 1.47, -5.67, 0.43, 0.69, 0.47);
box(hall, iron, -1.93, 1.47, -5.413, 0.4, 0.66, 0.051);
box(hall, mint, -1.93, 1.64, -5.38, 0.316, 0.14, 0.018);
for (let i = 0; i < 12; i++)
  box(hall, black, -2.03 + (i % 3) * 0.102, 1.47 - Math.floor(i / 3) * 0.075, -5.38, 0.075, 0.052, 0.03);
for (let i of [-1, 1]) {
  box(vault, dark, i * 3.47, 1.93, -9.65, 0.37, 3.88, 7.2);
  box(vault, brass, i * 3, 3.6, -9.65, 0.12, 0.18, 7.2);
  box(vault, cool, i * 2.9, 3.6, -9.65, 0.08, 0.09, 7.2);
}
box(vault, dark, 0, 3.89, -9.58, 7, 0.27, 7);
box(vault, iron, 0, 1.89, -13, 7, 3.83, 0.18);
for (let i of [-1, 0, 1]) {
  let p = group(vault, i * 3.18, 0, i === 0 ? -12.76 : -9.66);
  p.rotation.y = (-i * PI) / 2;
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 8; k++) {
      let x = (j - 4) * 0.68,
        y = k * 0.39 + 0.35;
      box(p, j % 2 ? iron : steel, x, y, 0, 0.649, 0.359, 0.24);
      box(p, black, x, y, 0.127, 0.18, 0.052, 0.037);
      disk(p, gold, x + 0.21, y, 0.14, 0.036, 0.03, 10);
    }
}
for (let z of [-8.15, -10.9]) {
  box(vault, cool, 0, 3.7, z, 3.6, 0.065, 0.2);
  for (let x of [-1.37, 1.37]) {
    box(vault, iron, x, 0.49, z, 1.47, 0.98, 0.9);
    box(vault, steel, x, 1, z, 1.62, 0.095, 1.04);
    box(vault, dark, x, 1.056, z, 1.54, 0.025, 0.98);
    shadow(vault, x, z, 2.84, 2.4);
    for (let k = 0; k < 3; k++) box(vault, brass, x, 0.27 + k * 0.24, z + 0.471, 1.29, 0.034, 0.055);
  }
}
label(vault, 'RESERVE    /    01', 3.12, 0.395, 0, 3.36, -12.54);
box(hall, stone, 0, 2.64, 10.1, 14, 5.28, 0.34);
for (let i of [-1, 1]) {
  box(hall, iron, i * 0.9, 1.55, 9.82, 1.78, 3.1, 0.1);
  plane(hall, skyline, i * 0.9, 1.58, 9.75, 1.62, 2.88).rotation.y = PI;
  box(hall, gold, i * 0.2, 1.47, 9.65, 0.061, 0.96, 0.11);
}
label(
  hall,
  'E X I T',
  1.65,
  0.44,
  0,
  3.42,
  9.72,
  '#70ffca',
  '#10342e',
  'bold 94px Arial',
  2,
).rotation.y = PI;
for (let x of [-1.85, 1.85]) box(hall, mint, x, 1.55, 9.72, 0.06, 3.1, 0.1);
batch(hall);
batch(sides);
batch(vault);
// The fragment shader integrates light density through the length of each beam.
let rays = [];
for (let z of [-3, 1, 5]) {
  let mat = new T.ShaderMaterial({
    uniforms: { tick: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.FrontSide,
    vertexShader: `
 varying vec3 local;varying vec3 origin;
 void main(){local=position;origin=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec3 local;varying vec3 origin;uniform float tick;
 void main(){vec3 d=normalize(local-origin);float lum=0.;
 for(int i=0;i<14;i++){vec3 p=local+d*(float(i)+.5)*.21;
 float cone=1.-smoothstep(.28,.97,length(p.xz)/max(.05,1.21-p.y*.155));
 lum+=cone*smoothstep(-4.6,-1.2,p.y)*(1.-smoothstep(3.6,4.3,p.y))*(.78+.22*cos(p.z*9.+tick*.3));}
 gl_FragColor=vec4(.39,.72,1.,lum*.012);}`,
  });
  let ray = mesh(world, new T.CylinderGeometry(0.64, 2.04, 9.5, 36), mat, -3.33, 2.32, z);
  ray.rotation.z = 1.01;
  rays.push(ray);
}
const dustGeo = new T.BufferGeometry(),
  ds = [];
for (let i = 0; i < 950; i++) ds.push(rand() * 12 - 6, rand() * 5, rand() * 21 - 12);
dustGeo.setAttribute('position', new T.Float32BufferAttribute(ds, 3));
const dust = new T.Points(
  dustGeo,
  new T.ShaderMaterial({
    uniforms: { tick: { value: 0 } },
    vertexShader: `
 uniform float tick; varying float alpha;void main(){
 vec3 p=position;p.y=mod(p.y+.052*tick,5.);p.x+=.17*sin(tick*.45+p.z);p.z+=.11*cos(tick*.25+p.x);
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(7./-v.z,.8,4.);
 alpha=(.36+.18*sin(p.y*7.+tick))*smoothstep(.2,2.,-v.z);}`,
    fragmentShader:
      'varying float alpha;void main(){gl_FragColor=vec4(1.,.87,.65,alpha*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}',
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  }),
);
world.add(dust);

// The beams are visible from the escape route only after the objective is met.
function lightGate() {
  const body = group(world),
    parts = group(body),
    beams = group(body);
  const haze = lit(0xff180a, 1.5, {
    transparent: true,
    opacity: 0.11,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  for (let s of [-1, 1]) {
    box(parts, iron, 2.33 * s, 1.03, 0, 0.16, 2.06, 0.22);
    box(parts, black, 2.33 * s, 1.69, 0, 0.23, 0.89, 0.286);
    for (let y of [1.31, 1.54, 1.77, 2]) orb(parts, red, 2.207 * s, y, 0, 0.052);
    shadow(parts, 2.32 * s, 0, 0.82, 0.93);
  }
  for (let y of [1.31, 1.54, 1.77, 2]) {
    box(beams, red, 0, y, 0, 4.5, 0.012, 0.012);
    box(beams, haze, 0, y, 0, 4.51, 0.066, 0.064);
  }
  plane(beams, haze, 0, 0.015, 0, 4.54, 0.61).rotation.x = -PI / 2;
  batch(parts);
  batch(beams);
  body.visible = false;
  return { body, beams };
}
const obstacles = [lightGate(), lightGate()];
