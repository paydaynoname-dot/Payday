'use strict';
const $ = (id) => document.getElementById(id),
  set = (id, v) => {
    if ($(id).textContent !== v) $(id).textContent = v;
  };
let prefs = { sound: true, fps: false, level: 0, quality: 1, best: [0, 0, 0] };
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('nightfall-1') || '{}'));
} catch (e) {}
function save() {
  try {
    localStorage.setItem('nightfall-1', JSON.stringify(prefs));
  } catch (e) {}
}
let run = new Mission(),
  state = 'menu',
  clock = 0,
  sway = 0,
  xAxis = 0,
  yAxis = 0,
  jId = null,
  lId = null,
  aId = null,
  hold = 0,
  turning = 0,
  prevX = 0,
  prevY = 0,
  msgTime = 0,
  fpsTime = 0,
  frames = 0,
  steps = 0,
  keys = {},
  held = false;
const money = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
  modes = ['Базовый', 'Риск', 'Эксперт'];
let ctx,
  noiseBuffer,
  turnAngle = PI,
  shock = 0;
function soundOn() {
  if (!prefs.sound) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      let data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch (e) {}
}
function fx(hz, end, duration, volume, noise = false, delay = 0) {
  if (!ctx || !prefs.sound) return;
  let t = ctx.currentTime + delay,
    g = ctx.createGain(),
    src = noise ? ctx.createBufferSource() : ctx.createOscillator();
  if (noise) {
    src.buffer = noiseBuffer;
    let f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(end, t + duration);
    src.connect(f);
    f.connect(g);
  } else {
    src.frequency.setValueAtTime(hz, t);
    src.frequency.exponentialRampToValueAtTime(end, t + duration);
    src.connect(g);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  g.connect(ctx.destination);
  src.start(t);
  src.stop(t + duration);
}
function toast(s, time = 1.2) {
  set('toast', s);
  msgTime = time;
}
function eventFX(e) {
  if (e === 'mask' || e === 'bag' || e === 'cash') {
    fx(1050, 360, 0.44, 0.39, true);
    fx(3100, 640, 0.41, 0.23, true, 0.48);
    fx(170, 55, 0.26, 0.23, false, 0.83);
  }
  if (e === 'trip') {
    shock = 1;
    fx(210, 51, 0.5, 0.29);
    toast('Луч задет  /  −3 сек.', 1);
  }
  if (e === 'slip') {
    fx(580, 920, 0.18, 0.07);
    toast('Преграда пройдена', 0.85);
  }
  if (e === 'ok') {
    fx(1090, 1120, 0.16, 0.09);
    fx(320, 99, 0.09, 0.16);
  }
  if (e === 'miss') {
    fx(176, 74, 0.34, 0.25);
    toast('Промах  /  Осталось ' + run.remaining + ' сек.', 0.9);
  }
  if (e === 'open') {
    fx(98, 32, 1.96, 0.44);
    fx(1700, 120, 0.88, 0.37, true);
    fx(370, 910, 1.35, 0.21, true, 0.59);
    fx(160, 33, 0.59, 0.43, false, 1.99);
  }
  if (e === 'alarm') {
    fx(430, 820, 1, 0.09);
    toast('Тревога  /  Время пошло', 1.4);
  }
  if (e === 'stow') {
    toast('+ $25 000', 0.75);
    fx(830, 160, 0.18, 0.22, true);
  }
  if (e === 'clear' || e === 'late') {
    fx(240, e === 'clear' ? 900 : 49, 0.64, 0.14);
    finish();
  }
}
function settings() {
  let m = new Mission(prefs.level);
  [...$('modes').children].forEach((b, i) => b.classList.toggle('on', i === prefs.level));
  if (state === 'menu')
    set(
      'stats',
      m.required +
        ' из 6 стопок     ·     ' +
        m.remaining +
        ' сек.     ·     ' +
        (m.mode ? 'Лазеры ×' + m.gates.length : 'До $150 000') +
        (prefs.best[prefs.level] ? '   /   Рекорд ' + money(prefs.best[prefs.level]) : ''),
    );
  set('audio', 'Звук ' + (prefs.sound ? 'вкл.' : 'выкл.'));
  set('meter', 'FPS ' + (prefs.fps ? 'вкл.' : 'выкл.'));
  set('gfx', 'Графика ' + (prefs.quality ? 'высокая' : 'экономная'));
  if (!prefs.fps) set('fps', '');
  if (quality !== prefs.quality) {
    quality = prefs.quality;
    resize();
  }
  save();
}
[...$('modes').children].forEach(
  (btn, i) =>
    (btn.onclick = () => {
      prefs.level = i;
      settings();
    }),
);
$('audio').onclick = () => {
  prefs.sound = !prefs.sound;
  settings();
  if (!prefs.sound && ctx) ctx.suspend();
  else {
    soundOn();
    fx(840, 780, 0.12, 0.08);
  }
};
$('gfx').onclick = () => {
  prefs.quality = 1 - prefs.quality;
  settings();
};
$('meter').onclick = () => {
  prefs.fps = !prefs.fps;
  settings();
};
for (let i = 0; i < 6; i++) $('bars').appendChild(document.createElement('i'));
function clearInput() {
  xAxis = yAxis = hold = 0;
  jId = lId = aId = null;
  keys = {};
  held = run.ducking = false;
  $('stick').firstElementChild.style.transform = 'none';
}
function overlay(page) {
  state = page;
  clearInput();
  $('hud').hidden = page !== 'play';
  $('front').hidden = page === 'play';
  $('back').hidden = $('modes').hidden = false;
  if (page === 'play') return;
  $('back').hidden = page === 'menu';
  $('modes').hidden = page !== 'menu';
  $('title').className = page === 'menu' ? '' : 'ru';
  if (page === 'menu') {
    $('title').innerHTML = 'NIGHT<span>FALL</span>';
    set('description', 'Забери деньги из хранилища и успей к выходу.');
    set('eyebrow', 'Операция  01   /   Меридиан');
    settings();
  } else {
    let ok = run.end === 'clear';
    set('title', page === 'pause' ? 'Пауза' : ok ? 'Ушёл чисто' : 'Время вышло');
    set('eyebrow', 'Меридиан   /   ' + modes[prefs.level]);
    set(
      'description',
      page === 'pause'
        ? 'Слева — движение. Проведи справа, чтобы осмотреться.'
        : ok
          ? 'Ты вынес ' + money(run.total) + ' и скрылся до блокировки.'
          : 'Выход заблокирован. Возвращайся сразу после сбора минимума.',
    );
    set(
      'stats',
      'Сумка   ' +
        run.count +
        '/6   ·   ' +
        Math.ceil(run.remaining) +
        ' сек. в запасе   ·   Промахи   ' +
        run.penalty,
    );
  }
  $('start').firstElementChild.textContent =
    page === 'menu' ? 'Начать дело' : page === 'pause' ? 'Продолжить' : 'Ещё раз';
}
function pause() {
  if (state === 'play') overlay('pause');
}
function finish() {
  if (run.end === 'clear') {
    prefs.best[prefs.level] = max(prefs.best[prefs.level], run.total);
    save();
  }
  overlay('end');
}
function start() {
  soundOn();
  fx(380, 120, 0.15, 0.11);
  if (state !== 'pause') {
    run = new Mission(prefs.level);
    run.callback = eventFX;
    shock = turning = sway = steps = msgTime = 0;
    set('toast', '');
  }
  overlay('play');
  updateHUD();
}
$('back').onclick = () => {
  run = new Mission(prefs.level);
  overlay('menu');
};
$('start').onclick = start;
$('pause').onclick = pause;
$('turn').onclick = () => {
  if (!turning) turning = turnAngle;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
addEventListener('blur', pause);
addEventListener('resize', () => {
  if (innerHeight > innerWidth) pause();
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
function joystick(e) {
  let rect = $('stick').getBoundingClientRect(),
    r = rect.width * 0.41,
    x = (e.clientX - rect.left - rect.width / 2) / r,
    y = (e.clientY - rect.top - rect.height / 2) / r;
  let d = max(1, Math.hypot(x, y));
  xAxis = x / d;
  yAxis = -y / d;
  $('stick').firstElementChild.style.transform =
    'translate(' + xAxis * r * 0.77 + 'px,' + -yAxis * r * 0.77 + 'px)';
}
function look(dx, dy) {
  let scale = 2.57 / innerHeight;
  run.yaw -= dx * scale;
  run.pitch = clamp(run.pitch - dy * scale, -1.31, 1.1);
  sway = clamp(sway + dx * 0.00041, -0.026, 0.026);
}
function engage() {
  if (held || state !== 'play') return;
  soundOn();
  held = true;
  hold = 0;
  let a = run.available(spots);
  if (a === 'panel' || a === 'exit' || a === 'cash') run.act(spots);
}
addEventListener('pointerdown', (e) => {
  if (state !== 'play' || e.target.closest('button:not(#action)')) return;
  let id = e.pointerId;
  if (e.target.closest('#action') || e.button === 2) {
    if (aId == null) {
      aId = id;
      engage();
    }
  } else if (
    jId == null &&
    (e.target.closest('#stick') ||
      (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.38 && e.clientY > innerHeight * 0.39))
  ) {
    jId = id;
    joystick(e);
  } else if (lId == null) {
    lId = id;
    prevX = e.clientX;
    prevY = e.clientY;
  }
  try {
    e.target.setPointerCapture(id);
  } catch (err) {}
});
addEventListener('pointermove', (e) => {
  if (state !== 'play') return;
  if (e.pointerId === jId) joystick(e);
  if (e.pointerId === lId) {
    look(e.clientX - prevX, e.clientY - prevY);
    prevX = e.clientX;
    prevY = e.clientY;
  }
});
function release(e) {
  if (jId === e.pointerId) {
    jId = null;
    xAxis = yAxis = 0;
    $('stick').firstElementChild.style.transform = 'none';
  }
  if (lId === e.pointerId) lId = null;
  if (aId === e.pointerId) {
    held = false;
    aId = null;
    hold = 0;
  }
}
for (let e of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(e, release);
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (state === 'pause') start();
    else pause();
    return;
  }
  if (state !== 'play') return;
  keys[e.code] = 1;
  if (e.code === 'KeyE' || e.code === 'KeyG') engage();
  if (e.code === 'KeyR' && !turning) turning = PI;
});
addEventListener('keyup', (e) => {
  keys[e.code] = 0;
  if (e.code === 'KeyE' || e.code === 'KeyG') {
    held = false;
    hold = 0;
  }
});
function marker(x, y, z) {
  const v = V(x, y, z),
    d = v.distanceTo(cam.position);
  v.project(cam);
  let away = v.z > 1 || v.z < -1;
  let diff = Math.atan2(run.x - x, run.z - z) - run.yaw;
  turnAngle = Math.atan2(sin(diff), cos(diff));
  $('guide').hidden = away || abs(v.x) > 1.12 || abs(v.y) > 1.24;
  $('guide').style.left = clamp(50 + v.x * 50, 11, 89) + '%';
  $('guide').style.top = clamp(50 - v.y * 50, 27, 72) + '%';
  $('guide').lastElementChild.textContent = Math.ceil(d) + ' м';
  $('dir').hidden = (!away && abs(v.x) < 1.15) || !!turning || (run.z > -3.65 && !!run.gate);
}
function updateHUD() {
  let a = run.available(spots),
    g = '',
    h = '',
    phase = '01   /   Подготовка',
    panel = run.bag && run.unlock < 3 && run.near;
  $('dial').hidden = !panel;
  $('dot').hidden = panel || !!run.action;
  $('dir').hidden = $('guide').hidden = true;
  if (!run.mask) {
    g = 'Надень маску';
    h = 'Удерживай кнопку справа';
  } else if (!run.bag) {
    g = 'Надень сумку';
    h = 'Удерживай кнопку справа';
  } else if (run.unlock < 3) {
    phase = '02   /   Хранилище';
    g = panel ? 'Синхронизируй замок' : 'Подойди к двери';
    h = panel ? 'Совпадения   ' + run.unlock + ' / 3' : 'Левый стик — идти, свайп справа — обзор';
    if (panel) {
      $('zone').style.left = (run.target - run.zone) * 100 + '%';
      $('zone').style.width = 200 * run.zone + '%';
      $('cursor').style.left = run.pulse * 100 + '%';
      set('dialtip', 'Нажми, когда линия в зелёной зоне');
    } else marker(-1.3, 1.7, -5.32);
  } else if (!run.live) {
    phase = '02   /   Хранилище';
    g = 'Дверь открывается';
    h = 'Дождись открытия';
  } else if (run.count < run.required) {
    phase = '03   /   Добыча';
    g = 'Собери деньги   ' + run.count + ' / ' + run.required;
    h = 'Подойди к стопке и нажми на пачку';
    let i = run.nearest(spots, true);
    if (i < 0) i = run.nearest(spots, false);
    if (i >= 0) {
      let [x, z] = spots[i];
      if (run.z > -5.4) marker(0, 1.5, -6.6);
      else marker(x, 1.45, z);
    }
  } else {
    phase = '04   /   Отход';
    g = run.exit ? 'Уходи с добычей' : 'Вернись ко входу';
    h = run.exit
      ? 'Нажми на выход'
      : run.count === 6
        ? 'Сумка заполнена'
        : 'Можешь забрать ещё или уйти сейчас';
    if (!run.exit) {
      if (run.z < -6.6) marker(0, 1.46, -5.7);
      else marker(0, 1.51, 9.62);
    }
  }
  if (run.gate && run.z > -3.65) {
    g = 'Пройди под лучами';
    h = 'Удерживай приседание и двигайся вперёд';
    marker(0, 1.04, run.gate.z);
    if (abs(run.gate.z - run.z) < 1.1) $('guide').hidden = true;
  }
  if (run.action) {
    $('guide').hidden = true;
    $('dir').hidden = true;
  }
  set('goal', g);
  set('help', h);
  set('phase', phase);
  set('balance', money(run.total));
  [...$('bars').children].forEach((b, i) => b.classList.toggle('got', i < run.count));
  $('alarm').hidden = !run.live;
  let t = Math.ceil(run.remaining);
  set('alarm', '0' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'));
  $('actionWrap').classList.toggle('off', !(a || run.action));
  let act = run.action || a;
  if (act) {
    $('icon').setAttribute('href', '#i-' + act);
    let word = {
      mask: 'Держи',
      bag: 'Держи',
      panel: 'Импульс',
      cash: 'Забрать',
      exit: 'Уйти',
      duck: run.ducking ? 'Ниже' : 'Присядь',
    }[act];
    set('verb', run.action ? '' : word);
    $('action').style.setProperty('--deg', 360 * (run.action ? run.time : hold / 0.42) + 'deg');
  }
}
function simulate(dt) {
  let a = run.available(spots);
  if (held && (a === 'mask' || a === 'bag')) {
    hold += dt;
    if (hold >= 0.42) {
      held = false;
      hold = 0;
      run.act(spots);
    }
  }
  let turn = Math.sign(turning) * min(abs(turning), dt * 6.4);
  turning -= turn;
  run.yaw += turn;
  if (turn) run.pitch *= 0.91;
  run.ducking = !!(a === 'duck' && (held || keys.KeyC));
  shock = max(0, shock - dt * 2.5);
  run.yaw += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * dt * 2.5;
  let before = Math.ceil(run.remaining);
  run.step(dt, yAxis + (keys.KeyW || 0) - (keys.KeyS || 0), xAxis + (keys.KeyD || 0) - (keys.KeyA || 0));
  if (run.door > 0 && run.door < 1) {
    run.x = mix(run.x, -1.47 * (1 - q(run.door, 0.6, 0.9)), 1 - Math.exp(-dt * 8));
    run.z = mix(run.z, -2.31, 1 - Math.exp(-dt * 8));
  }
  if (run.live && before !== Math.ceil(run.remaining) && before <= 11) fx(890, 780, 0.13, 0.11);
  if ((steps += dt * run.speed) > 0.43) {
    steps = 0;
    fx(270, 55, 0.22, 0.37, true);
    fx(102, 47, 0.18, 0.085);
  }
  if ((msgTime -= dt) < 0) set('toast', '');
  sway *= Math.exp(-dt * 9);
}
function frameScene() {
  let m = state === 'menu',
    s = run.elapsed,
    t = run.time,
    b = run.speed;
  cam.rotation.order = 'YXZ';
  if (m) {
    cam.position.set(
      -1.57 + 0.12 * sin(clock * 0.32),
      1.31 + 0.06 * sin(clock * 0.41),
      -2.06 + 0.13 * cos(clock * 0.27),
    );
    cam.lookAt(-1.62, 2.03, -6);
  } else {
    let duck = run.action === 'cash' ? sin(PI * t) : 0;
    cam.position.set(
      run.x,
      1.64 - 0.709 * run.crouch + 0.026 * b * sin(s * 12) + 0.008 * sin(s * 2.7) - 0.19 * duck,
      run.z,
    );
    cam.rotation.set(
      run.pitch - 0.118 * duck + 0.0035 * b * cos(12 * s),
      run.yaw,
      0.01 * b * sin(s * 6) + sway * 0.23,
      'YXZ',
    );
    animateGear(run.action, t, run.count, s, b, sway);
  }
  cam.updateMatrixWorld();
  hinge.rotation.y = 1.67 * q(run.door, 0.28, 1);
  wheel.rotation.z = -4.3 * q(run.door, 0, 0.44);
  for (let i = 0; i < 6; i++)
    loot[i].visible = !run.picked.has(i) && !(run.action === 'cash' && i === run.item && t > 0.22);
  for (let i = 0; i < obstacles.length; i++) {
    let ramp = obstacles[i],
      gate = run.gates[i];
    ramp.body.visible = !!(gate && run.escaping);
    if (gate) {
      ramp.body.position.z = gate.z;
      ramp.beams.visible = !gate.passed;
    }
  }
  let pulse = run.live ? pow(0.5 + 0.5 * sin(s * 6), 4) : 0;
  beacon.intensity = 24 * pulse;
  dust.material.uniforms.tick.value = m ? clock : s;
  for (let r of rays) r.material.uniforms.tick.value = m ? clock : s;
  grade.uniforms.vign.value = run.mask ? 0.82 : 0;
  grade.uniforms.pain.value = shock * 0.69 + pulse * (run.remaining < 11 ? 0.68 : 0.2);
  $('veil').style.opacity = run.action === 'mask' ? q(t, 0.685, 0.79) * (1 - q(t, 0.9, 1)) : 0;
  if (state === 'play') updateHUD();
  draw(clock, !m);
}
let last = performance.now();
function frame(now) {
  let dt = clamp((now - last) / 1000, 0, 0.25);
  last = now;
  clock += dt;
  if (state === 'play') {
    let n = Math.ceil(dt / 0.0167);
    for (let i = 0; i < n; i++) simulate(dt / n);
  }
  frameScene();
  frames++;
  fpsTime += dt;
  if (fpsTime > 0.63) {
    if (prefs.fps) set('fps', Math.round(frames / fpsTime) + ' FPS');
    frames = fpsTime = 0;
  }
  requestAnimationFrame(frame);
}
$('game').addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  pause();
});
$('game').addEventListener('webglcontextrestored', () => location.reload());
overlay('menu');
frameScene();
$('boot').hidden = true;
requestAnimationFrame(frame);
