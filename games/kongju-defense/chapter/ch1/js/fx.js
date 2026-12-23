// 챕터 1 — 효과: 입자(물보라·연기·종이), 퍼지는 고리, 떠오르는 숫자
(function (G) {
  var THREE = window.THREE;
  var FX = G.FX = {};
  var MAX = 3500, head = 0;
  var P = { x: new Float32Array(MAX), y: new Float32Array(MAX), z: new Float32Array(MAX), vx: new Float32Array(MAX), vy: new Float32Array(MAX), vz: new Float32Array(MAX),
    life: new Float32Array(MAX), max: new Float32Array(MAX), s0: new Float32Array(MAX), s1: new Float32Array(MAX), grav: new Float32Array(MAX), drag: new Float32Array(MAX),
    r: new Float32Array(MAX), g: new Float32Array(MAX), b: new Float32Array(MAX), a: new Float32Array(MAX) };
  var geo, pos, col, size, points, rings = [], scene;
  FX.floaters = [];

  FX.init = function (sc) {
    scene = sc;
    geo = new THREE.BufferGeometry();
    pos = new THREE.BufferAttribute(new Float32Array(MAX * 3), 3);
    col = new THREE.BufferAttribute(new Float32Array(MAX * 4), 4);
    size = new THREE.BufferAttribute(new Float32Array(MAX), 1);
    geo.setAttribute('position', pos); geo.setAttribute('aColor', col); geo.setAttribute('aSize', size);
    points = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 } },
      vertexShader: 'attribute vec4 aColor; attribute float aSize; uniform float uScale; varying vec4 vC; void main(){ vC = aColor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.25, d) * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); \n#include <colorspace_fragment>\n }',
      transparent: true, depthWrite: false,
    }));
    points.frustumCulled = false; points.renderOrder = 5;
    scene.add(points);
  };
  FX.setScale = function (h, fovDeg) { points.material.uniforms.uScale.value = h / (2 * Math.tan(fovDeg * Math.PI / 360)); };

  // o: {x,y,z, vx,vy,vz, life, s0,s1, color(hex), a, grav, drag}
  var _c = new THREE.Color();
  FX.emit = function (o) {
    var i = head; head = (head + 1) % MAX;
    P.x[i] = o.x; P.y[i] = o.y; P.z[i] = o.z; P.vx[i] = o.vx || 0; P.vy[i] = o.vy || 0; P.vz[i] = o.vz || 0;
    P.life[i] = P.max[i] = o.life || 0.6; P.s0[i] = o.s0 || 0.5; P.s1[i] = o.s1 === undefined ? P.s0[i] : o.s1;
    P.grav[i] = o.grav === undefined ? 0 : o.grav; P.drag[i] = o.drag || 0;
    _c.set(o.color === undefined ? 0xffffff : o.color);
    P.r[i] = _c.r; P.g[i] = _c.g; P.b[i] = _c.b; P.a[i] = o.a === undefined ? 1 : o.a;
  };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  FX.rnd = rnd;
  FX.burst = function (x, y, z, n, o) {
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * 6.283, sp = rnd(o.sp0 || 1, o.sp1 || 4);
      FX.emit({ x: x + rnd(-0.2, 0.2), y: y + rnd(-0.1, 0.3), z: z + rnd(-0.2, 0.2), vx: Math.cos(ang) * sp, vy: rnd(o.up0 || 1, o.up1 || 5), vz: Math.sin(ang) * sp,
        life: rnd(o.life0 || 0.3, o.life1 || 0.7), s0: rnd(o.s0 || 0.3, (o.s0 || 0.3) * 1.6), s1: o.s1 === undefined ? 0 : o.s1,
        color: Array.isArray(o.color) ? o.color[(Math.random() * o.color.length) | 0] : o.color, a: o.a, grav: o.grav === undefined ? -14 : o.grav, drag: o.drag || 0 });
    }
  };
  FX.splash = function (x, y, z, big) {
    FX.burst(x, y, z, big ? 46 : 14, { sp0: 1, sp1: big ? 9 : 4.5, up0: 2, up1: big ? 11 : 6, s0: big ? 0.5 : 0.32, color: [0x6fc8ff, 0xc9efff, 0x2f8fe0], a: 0.9, life0: 0.35, life1: big ? 1.0 : 0.65 });
  };
  FX.pages = function (x, y, z, n) {
    FX.burst(x, y, z, n || 6, { sp0: 1, sp1: 4, up0: 1, up1: 4, s0: 0.26, s1: 0.2, color: [0xffffff, 0xfff3c4, 0xf0e6d0], grav: -6, drag: 2, life0: 0.4, life1: 0.8 });
  };
  FX.ring = function (x, z, r, color, dur, width) {
    var m = null;
    for (var i = 0; i < rings.length; i++) if (!rings[i].visible) { m = rings[i]; break; }
    if (!m) {
      m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, depthTest: false }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 6;
      scene.add(m); rings.push(m);
    }
    m.visible = true; m.material.color.set(color); m.position.set(x, G.World.heightAt(x, z) + 0.3, z);
    m.userData = { t: 0, dur: dur || 0.4, r: r, from: width || 0.2 };
    m.scale.setScalar(0.01);
  };
  FX.text = function (x, y, z, text, color, size) {
    FX.floaters.push({ x: x, y: y, z: z, text: text, color: color || '#fff', size: size || 15, t: 0, dur: 0.9 });
    if (FX.floaters.length > 80) FX.floaters.shift();
  };

  FX.update = function (dt) {
    var pa = pos.array, ca = col.array, sa = size.array;
    for (var i = 0; i < MAX; i++) {
      if (P.life[i] <= 0) { if (sa[i] !== 0) sa[i] = 0; continue; }
      P.life[i] -= dt;
      var d = Math.max(0, 1 - P.drag[i] * dt);
      P.vx[i] *= d; P.vz[i] *= d; P.vy[i] = P.vy[i] * d + P.grav[i] * dt;
      P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.z[i] += P.vz[i] * dt;
      var t = 1 - Math.max(0, P.life[i]) / P.max[i];
      pa[i * 3] = P.x[i]; pa[i * 3 + 1] = P.y[i]; pa[i * 3 + 2] = P.z[i];
      ca[i * 4] = P.r[i]; ca[i * 4 + 1] = P.g[i]; ca[i * 4 + 2] = P.b[i]; ca[i * 4 + 3] = P.a[i] * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
      sa[i] = P.life[i] > 0 ? P.s0[i] + (P.s1[i] - P.s0[i]) * t : 0;
    }
    pos.needsUpdate = col.needsUpdate = size.needsUpdate = true;
    for (i = 0; i < rings.length; i++) {
      var m = rings[i];
      if (!m.visible) continue;
      var u = m.userData; u.t += dt;
      var k = u.t / u.dur;
      if (k >= 1) { m.visible = false; continue; }
      var e = 1 - (1 - k) * (1 - k);
      m.scale.setScalar(u.r * (u.from + (1 - u.from) * e));
      m.material.opacity = (1 - k) * 0.85;
    }
    for (i = FX.floaters.length - 1; i >= 0; i--) {
      var f = FX.floaters[i]; f.t += dt; f.y += dt * 2.2;
      if (f.t >= f.dur) FX.floaters.splice(i, 1);
    }
  };
})(window.CH1);
