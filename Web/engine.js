'use strict';
const T = THREE,
  V = (...a) => new T.Vector3(...a),
  PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, abs, min, max, pow, sqrt } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  sm = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  q = (t, a, b) => sm((t - a) / (b - a));
let seed = 70391;
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('#game'),
  antialias: false,
  powerPreference: 'high-performance',
  alpha: false,
});
const world = new T.Scene(),
  view = new T.Scene(),
  cam = new T.PerspectiveCamera(62, 2, 0.04, 70),
  eye = new T.PerspectiveCamera(60, 2, 0.008, 4);
const C = (c) => new T.Color(c),
  group = (p, x = 0, y = 0, z = 0) => {
    let g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  };
function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 20, 14),
  flat = new T.PlaneGeometry();
function box(p, m, x, y, z, w, h, d) {
  const o = mesh(p, cube, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function orb(p, m, x, y, z, a, b = a, c = a) {
  let o = mesh(p, ball, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function cyl(p, m, x, y, z, r, h, n = 32, top = r) {
  return mesh(p, new T.CylinderGeometry(top, r, h, n), m, x, y, z);
}
function disk(p, m, x, y, z, r, h, n = 48) {
  let o = cyl(p, m, x, y, z, r, h, n);
  o.rotation.x = PI / 2;
  return o;
}
function ring(p, m, x, y, z, r, t, n = 64) {
  return mesh(p, new T.TorusGeometry(r, t, 10, n), m, x, y, z);
}
function plane(p, m, x, y, z, w, h) {
  let o = mesh(p, flat, m, x, y, z);
  o.scale.set(w, h, 1);
  return o;
}
function tube(p, m, pts, r, n = 20, closed = false) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((a) => V(...a)),
        closed,
      ),
      n,
      r,
      8,
      closed,
    ),
    m,
  );
}
function rounded(p, m, x, y, z, w, h, d, r) {
  const a = w / 2,
    b = h / 2,
    s = new T.Shape();
  r = min(r, a * 0.99, b * 0.99);
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  let f = min(d * 0.35, r * 0.38);
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: d - 2 * f,
      bevelThickness: f,
      bevelSize: f,
      bevelSegments: 3,
      curveSegments: 4,
    }),
    m,
    x,
    y,
    z - d / 2 + f,
  );
}
// Static objects share vertex buffers per material. Moving components stay separate.
function batch(p) {
  p.updateWorldMatrix(true, true);
  let inv = p.matrixWorld.clone().invert(),
    parts = new Map();
  p.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!parts.has(o.material)) parts.set(o.material, []);
    parts.get(o.material).push(g);
  });
  p.clear();
  for (let [m, gs] of parts) {
    let g = new T.BufferGeometry();
    for (let name of ['position', 'normal', 'uv']) {
      let data = new Float32Array(gs.reduce((s, v) => s + v.attributes[name].array.length, 0)),
        k = 0;
      for (let v of gs) {
        data.set(v.attributes[name].array, k);
        k += v.attributes[name].array.length;
      }
      g.setAttribute(name, new T.BufferAttribute(data, name === 'uv' ? 2 : 3));
    }
    mesh(p, g, m);
    for (let v of gs) v.dispose();
  }
  return p;
}
function tex(w, h, fn, linear = false) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  let t = new T.CanvasTexture(c);
  if (!linear) t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function paint(c, r = 0.55, m = 0, opts = {}) {
  return new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...opts });
}
function lit(c, k = 1, opts = {}) {
  return new T.MeshBasicMaterial({ color: C(c).multiplyScalar(k), ...opts });
}
function label(
  p,
  txt,
  w,
  h,
  x,
  y,
  z,
  color = '#ffe7ae',
  bg = '',
  font = 'bold 94px Arial',
  power = 1.2,
) {
  let rw = Math.max(96, Math.round((128 * w) / h)),
    t = tex(rw, 128, (c, W, H) => {
      if (bg) {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = font;
      c.fillStyle = color;
      c.fillText(txt, W / 2, 66, W * 0.96);
    });
  return plane(p, lit(0xffffff, power, { map: t, transparent: !bg, depthWrite: !!bg }), x, y, z, w, h);
}
function surface(type, N, rx, ry) {
  let maps = [],
    noise = [];
  for (let k = 4; k <= N; k *= 2) {
    let a = new Float32Array(k * k);
    for (let i = 0; i < a.length; i++) a[i] = rand() - 0.5;
    noise.push((u, v) => {
      let x = (u + 16) * k,
        y = (v + 16) * k,
        i = Math.floor(x),
        j = Math.floor(y),
        f = sm(x - i),
        g = sm(y - j),
        at = (a, b) => (a % k) + (b % k) * k;
      return mix(mix(a[at(i, j)], a[at(i + 1, j)], f), mix(a[at(i, j + 1)], a[at(i + 1, j + 1)], f), g);
    });
  }
  let a = new Float32Array(N * N),
    b = a.slice(),
    r = a.slice();
  for (let i = 0; i < a.length; i++) {
    let x = i % N,
      y = Math.floor(i / N),
      u = x / N,
      v = y / N,
      d = rand() - 0.5,
      F = 0,
      amp = 1;
    for (let j = 0; j < noise.length; j++) {
      F += noise[j](u, v) * amp;
      amp *= 0.56;
    }
    let vein = pow(1 - abs(sin((u * 2 + v + F * 0.71) * PI)), 10),
      val = 185 + F * 45 + 12 * d + vein * 44;
    a[i] = val;
    b[i] = val * 0.09;
    r[i] = 162 + F * 54 + 25 * d;
    if (type === 'tiles') {
      let edge = min(x % (N / 4), y % (N / 4));
      a[i] = edge < 2 ? 56 : 184 + F * 55 + vein * 30 + d * 8;
      b[i] = edge < 2 ? 45 : 64 + val * 0.018;
      r[i] = 130 + F * 50 + d * 18;
    }
    if (type === 'cloth') {
      let weave = sin((x * PI) / 2) * cos((y * PI) / 2) * 26 + 12 * sin(((x + y) * PI) / 4);
      a[i] = 171 + d * 53 + F * 35 + weave;
      b[i] = a[i] * 0.4;
      r[i] = 216 + 30 * d;
    }
    if (type === 'steel') {
      a[i] = 194 + noise[5](u * 0.04, v) * 40 + d * 15;
      b[i] = a[i] * 0.11;
      r[i] = 164 + d * 50 + F * 55;
    }
    if (type === 'wood') {
      let g = sin((v * 30 + F * 2) * TAU);
      a[i] = 159 + g * 14 + F * 70 + d * 18;
      b[i] = a[i] * 0.08;
      r[i] = 167 + 28 * g;
    }
  }
  for (let j = 0; j < 3; j++)
    maps.push(
      tex(
        N,
        N,
        (c) => {
          let img = c.createImageData(N, N),
            data = img.data;
          for (let i = 0; i < a.length; i++) {
            let k = i * 4;
            data[k] = data[k + 1] = data[k + 2] = j === 0 ? a[i] : r[i];
            if (j === 2) {
              data[k] = 128 + 2 * (b[i] - b[(i + 1) % a.length]);
              data[k + 1] = 128 + 2 * (b[(i + N) % a.length] - b[i]);
              data[k + 2] = 255;
            }
            data[k + 3] = 255;
          }
          c.putImageData(img, 0, 0);
        },
        j > 0,
      ),
    );
  for (let t of maps) t.repeat.set(rx, ry);
  return { map: maps[0], roughnessMap: maps[1], normalMap: maps[2] };
}
const rock = surface('stone', 512, 1, 1),
  tile = surface('tiles', 512, 4, 6),
  weave = surface('cloth', 256, 3, 3),
  metal = surface('steel', 256, 2, 2),
  grain = surface('wood', 256, 2, 2);
const gold = paint(0xf6be71, 0.31, 0.82),
  steel = paint(0xc8d2dd, 0.42, 0.74, metal),
  iron = paint(0x485565, 0.32, 0.7),
  black = paint(0x11181c, 0.5, 0.32),
  brass = paint(0x947048, 0.44, 0.7),
  cream = paint(0xdec7a3, 0.55, 0.09, rock),
  stone = paint(0x325055, 0.51, 0.09, rock),
  wood = paint(0x925139, 0.49, 0.12, grain),
  dark = paint(0x162529, 0.65),
  warm = lit(0xffcc80, 3.4),
  cool = lit(0x9ee4ff, 2.4),
  mint = lit(0x4ffff1, 2.5),
  red = lit(0xff3624, 2.2);
let sky = tex(1024, 512, (c, w, h) => {
  let g = c.createLinearGradient(0, 0, 0, h);
  for (let [y, s] of [
    [0, '#626c78'],
    [0.34, '#889299'],
    [0.48, '#292d39'],
    [0.65, '#51473e'],
    [1, '#181d26'],
  ])
    g.addColorStop(y, s);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) {
    c.fillStyle = i % 2 ? '#ffddaa' : '#e1f7ff';
    c.fillRect(i * 59, 132 + rand() * 47, 8 + rand() * 32, 72);
    c.fillStyle = '#141c27';
    c.fillRect(i * 59 + 43, 120, 12, 200);
  }
  c.fillStyle = '#fff4d7';
  c.fillRect(0, 87, w, 15);
});
sky.mapping = T.EquirectangularReflectionMapping;
world.environment = view.environment = sky;
world.background = C(0x192734);
world.fog = new T.FogExp2(0x254258, 0.032);
function light(p, c, k, x, y, z, dist) {
  let l = dist ? new T.PointLight(c, k, dist, 2) : new T.DirectionalLight(c, k);
  l.position.set(x, y, z);
  p.add(l);
  return l;
}
world.add(new T.HemisphereLight(0xe6f5ff, 0xb99c86, 1.03));
light(world, 0x9ddaff, 1.25, -8, 6, 2);
light(world, 0xffbf79, 34, 0, 3.85, -3.3, 8);
light(world, 0xccf5ff, 37, 0, 3, -9.5, 7);
light(world, 0xffc27a, 46, 0, 4, 5, 10);
const beacon = light(world, 0xff2010, 0, 1, 2.6, -5.2, 6);
view.add(new T.HemisphereLight(0xdfefff, 0xa58a74, 1.4));
light(view, 0xffd59d, 2.6, 3, 4, 1);
light(view, 0x79daff, 3, -4, 2, -4);
let rtOpts = {
  type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
};
let mainRT = new T.WebGLRenderTarget(8, 8, rtOpts),
  smRT = new T.WebGLRenderTarget(8, 8, { ...rtOpts, depthBuffer: false }),
  tmpRT = smRT.clone();
const screen = new T.Scene(),
  scam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function pass(src) {
  return new T.ShaderMaterial({
    uniforms: {
      pic: { value: mainRT.texture },
      glow: { value: smRT.texture },
      axis: { value: new T.Vector2() },
      vign: { value: 0 },
      pain: { value: 0 },
      time: { value: 0 },
      grade: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader:
      'varying vec2 v;uniform sampler2D pic,glow;uniform vec2 axis;uniform float vign,pain,time,grade;' +
      src,
  });
}
const bloom = pass(`
 vec3 tap(float t){vec3 c=texture2D(pic,v+axis*t).rgb;return axis.x>0.?max(vec3(0.),min(vec3(5.),c)-.70):c;}
 void main(){gl_FragColor=vec4(.24*tap(0.)+.24*(tap(1.4)+tap(-1.4))+.105*(tap(3.3)+tap(-3.3))+.035*(tap(5.5)+tap(-5.5)),1.);}`);
const grade = pass(`
 void main(){
 vec3 c=texture2D(pic,v).rgb+.41*texture2D(glow,v).rgb;
 c*=vec3(1.05,1.025,.985)*grade;
 c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 c=pow(c,vec3(.49));c=mix(vec3(dot(c,vec3(.23,.64,.13))),c,1.07);
 vec2 d=(v-.5)*2.;float edge=dot(d,d);
 c*=1.-.19*edge;c+=vec3(-.012,.022,.043)*(1.-c.r);
 c+=pain*edge*vec3(.33,-.04,-.02);
 vec2 lens=vec2(abs(d.x)-.45,d.y);float a=length(lens*vec2(1.12,.86));
 c*=1.-smoothstep(.715,.958,a)*vign*.95;
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(time),vec2(12.9898,78.233)))*43758.5)-.5)*.011;
 gl_FragColor=vec4(c,1.);}`);
const quad = plane(screen, grade, 0, 0, 0, 2, 2);
let quality = 1;
function resize() {
  let w = innerWidth,
    h = innerHeight,
    ratio = min(devicePixelRatio || 1, sqrt((quality ? 1220000 : 560000) / (w * h)));
  w = Math.round(w * ratio);
  h = Math.round(h * ratio);
  renderer.setSize(w, h, false);
  mainRT.setSize(w, h);
  smRT.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
  tmpRT.setSize(smRT.width, smRT.height);
  for (let c of [cam, eye]) {
    c.aspect = w / h;
    c.updateProjectionMatrix();
  }
}
addEventListener('resize', resize);
resize();
function draw(t, firstPerson) {
  renderer.autoClear = true;
  renderer.setRenderTarget(mainRT);
  renderer.render(world, cam);
  if (firstPerson) {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(view, eye);
    renderer.autoClear = true;
  }
  quad.material = bloom;
  bloom.uniforms.pic.value = mainRT.texture;
  bloom.uniforms.axis.value.set(1 / smRT.width, 0);
  renderer.setRenderTarget(tmpRT);
  renderer.render(screen, scam);
  bloom.uniforms.pic.value = tmpRT.texture;
  bloom.uniforms.axis.value.set(0, 1 / smRT.height);
  renderer.setRenderTarget(smRT);
  renderer.render(screen, scam);
  quad.material = grade;
  grade.uniforms.time.value = t;
  renderer.setRenderTarget(null);
  renderer.render(screen, scam);
}
