// 크눙이 모델과 소환문(저주받은 소용돌이 샘) — 모든 챕터가 같이 쓰는 파일.
// 모델: knung_portal_models.js (블렌더 ~/Documents/디펜스건물/크눙이 · 소환문 을 GLB 로 넣어 둔 것, export_knung_portal.js 로 만듦)
(function () {
  'use strict';
  var K = window.KNU_KP = {};
  var SCALE = 2.3;                      // 크눙이: 블렌더 1m → 게임 크기 (단과대 진지와 같은 축척). 소환문은 게임 크기 그대로 만듦
  var THREE, hero = null, gate = null;

  function parse(loader, b64) {
    var bin = atob(b64), buf = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Promise(function (res, rej) { loader.parse(buf.buffer, '', function (g) { res(g.scene); }, rej); });
  }
  K.load = function (three, GLTFLoader) {
    THREE = three;
    var d = window.KNU_KP_GLB, loader = new GLTFLoader();
    if (!d) return Promise.reject(new Error('../common/knung_portal_models.js 을(를) 읽지 못함'));
    return Promise.all([parse(loader, d.knung), parse(loader, d.portal)]).then(function (r) {
      hero = r[0];
      hero.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      gate = r[1];
      window.KNU_KP_GLB = null;                              // 다 읽었으니 메모리를 비움
    });
  };

  // ------------------------------------------------------------ 크눙이: 게임이 쓰는 뼈대(rig) 모양으로 돌려줌
  K.knung = function (groupScale, book, bookScale) {
    var g = new THREE.Group(), root = new THREE.Group(), body = hero.clone(true), k = SCALE / groupScale, by = {};
    g.add(root); root.add(body); body.scale.setScalar(k);
    body.traverse(function (o) { by[o.name] = o; });
    book.scale.setScalar(bookScale / k);                     // 책은 예전과 같은 크기로 손에 쥠
    book.rotation.set(0.3, 0, 0.2);
    by.hand.add(book);
    return { group: g, root: root, torso: by.torso, head: by.head, legL: by.legL, legR: by.legR, armL: by.armL, armR: by.armR, book: book };
  };

  // ------------------------------------------------------------ 소환문
  var VS = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  // uA: 0 = 이번엔 안 나옴, 0.35 = 다음 웨이브에 나옴, 1 = 지금 나오는 중
  var POOL = [
    'uniform float uT, uA; varying vec3 vP;',
    'void main(){',
    '  float r = length(vP.xz) / 4.0, a = atan(vP.z, vP.x);',
    '  float sw = a + 3.4 * pow(r, 0.7) + uT;',                       // 소용돌이
    '  float w = sin(sw * 5.0) * 0.5 + 0.5, w2 = sin(sw * 13.0 + sin(r * 17.0 - uT * 2.0) * 1.3) * 0.5 + 0.5;',
    '  vec3 c = mix(vec3(0.0, 0.012, 0.045), vec3(0.01, 0.17, 0.36), smoothstep(0.08, 0.8, r));',   // 가운데는 깊은 어둠
    '  c += vec3(0.03, 0.32, 0.48) * pow(w, 3.0) * smoothstep(0.12, 0.7, r) * 0.7;',
    '  c += vec3(0.25, 0.6, 0.7) * smoothstep(0.86, 1.0, w2) * smoothstep(0.15, 0.6, r) * 0.45;',
    '  c += vec3(0.35, 0.7, 0.8) * smoothstep(0.88, 0.99, r + 0.03 * sin(a * 9.0 + uT * 3.0)) * 0.6;',   // 가장자리 거품
    '  c *= 0.45 + 0.75 * uA;',
    '  gl_FragColor = vec4(c, 1.0);',
    '  #include <colorspace_fragment>',
    '}'].join('\n');
  var SPOUT = [
    'uniform float uT, uA; varying vec2 vUv;',
    'void main(){',
    '  float s = sin((vUv.x * 3.0 + vUv.y * 1.6 - uT * 0.9) * 6.2832) * 0.5 + 0.5;',
    '  float f = sin((vUv.x * 8.0 + vUv.y * 5.0 - uT * 2.1) * 6.2832) * 0.5 + 0.5;',
    '  float al = (0.16 + 0.34 * pow(s, 2.0) + 0.4 * smoothstep(0.8, 1.0, f)) * (1.0 - smoothstep(0.45, 1.0, vUv.y)) * uA;',
    '  gl_FragColor = vec4(mix(vec3(0.02, 0.28, 0.6), vec3(0.6, 0.9, 1.0), 0.25 + 0.75 * f * s), al);',
    '  #include <colorspace_fragment>',
    '}'].join('\n');
  // 땅 기울기에 맞춰 눕힘
  function tilt(W, x, z, out) {
    var d = 4.5, gx = (W.heightAt(x + d, z) - W.heightAt(x - d, z)) / (2 * d), gz = (W.heightAt(x, z + d) - W.heightAt(x, z - d)) / (2 * d);
    gx = Math.max(-0.3, Math.min(0.3, gx)); gz = Math.max(-0.3, Math.min(0.3, gz));   // 담·계단 옆에서도 너무 눕지 않게
    return out.set(-gx, 1, -gz).normalize();
  }
  // 9 m 안에 붙어 있는 나오는 곳들은 가운데에 샘 하나를 같이 씀
  var NEAR = 9;
  // 소환문 하나: 앞(발톱이 없는 쪽)이 적이 걸어 나가는 쪽을 봄
  K.portal = function (W, name, sp0) {
    for (var k in W.portals) {
      var h = W.portals[k];
      if (h.host || Math.hypot(h.pos.x - sp0.x, h.pos.z - sp0.z) >= NEAR) continue;
      return h.share[name] = { mesh: new THREE.Group(), active: 0, pos: sp0, host: h };
    }
    var near = Object.keys(W.spawns).map(function (n) { return W.spawns[n]; }).filter(function (q) { return Math.hypot(q.x - sp0.x, q.z - sp0.z) < NEAR; });
    var sp = { x: 0, z: 0 }, big = near.length > 1 ? 1.25 : 1;
    near.forEach(function (q) { sp.x += q.x / near.length; sp.z += q.z / near.length; });
    var g = new THREE.Group(), body = gate.clone(true), by = {}, u = { uT: { value: Math.random() * 9 }, uA: { value: 0 } };
    var pts = W.lanes && W.lanes[name] ? W.lanes[name].pts : [], q = pts[Math.min(pts.length - 1, 6)], n = new THREE.Vector3();
    body.traverse(function (o) { by[o.name] = o; });
    g.add(body); g.scale.setScalar(big);
    if (q) body.rotation.y = Math.atan2(q.x - sp.x, q.z - sp.z);
    g.position.set(sp.x, W.heightAt(sp.x, sp.z) + 0.05, sp.z);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tilt(W, sp.x, sp.z, n));
    var up = 0, v = new THREE.Vector3();                      // 울퉁불퉁한 땅이 물 위로 비집고 나오면 그만큼 올림
    g.updateMatrixWorld(true);
    for (var r = 0; r <= 4; r++) for (var j = 0; j < 16; j++) {
      g.localToWorld(v.set(Math.cos(j * 0.3927) * r, 0.1 + 0.2 * Math.pow(r / 4, 1.5), Math.sin(j * 0.3927) * r));
      up = Math.max(up, W.heightAt(v.x, v.z) - v.y + 0.05);
    }
    g.position.y += Math.min(0.4, up);
    var glow = new THREE.MeshBasicMaterial({ color: 0x35d6ff, side: THREE.DoubleSide }), foam = new THREE.MeshBasicMaterial({ color: 0xbff0ff, transparent: true, opacity: 0.7, depthWrite: false });
    var floats = [];
    body.traverse(function (o) {
      if (!o.isMesh) return;
      var part = o; while (part.parent && part.parent !== body) part = part.parent;
      if (part.name === 'Base') { o.castShadow = o.receiveShadow = true; }
      else if (part.name === 'Glow') o.material = glow;
      else if (part.name === 'Foam') { o.material = foam; o.renderOrder = 3; }
      else if (part.name === 'Pool') o.material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: POOL });
      else if (part.name === 'Spout') { o.material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: SPOUT, transparent: true, depthWrite: false, side: THREE.DoubleSide }); o.renderOrder = 4; }
      else if (part.name.indexOf('Float') === 0) { o.castShadow = true; if (o.material.name === '저주빛') o.material = glow; }
    });
    for (var i = 0; by['Float_' + i]; i++) floats.push({ o: by['Float_' + i], y: by['Float_' + i].position.y, a: i * 1.047 });
    W.scene.add(g);
    return { mesh: g, active: 0, pos: sp0, share: {}, cur: 0, up: 0, t: 0, u: u, glow: glow, foamMat: foam, foam: by.Foam, spout: by.Spout, floats: floats };
  };
  var OFF = null, ON = null;
  // 매 프레임: 켜진 정도(active)를 부드럽게 따라가며 물·빛·조각을 움직임
  K.portalUpdate = function (p, dt) {
    if (!OFF) { OFF = new THREE.Color(0x0b2c3c); ON = new THREE.Color(0x4fe0ff); }
    if (p.host) return;
    var act = p.active;
    for (var k in p.share) act = Math.max(act, p.share[k].active);
    p.cur += (act - p.cur) * Math.min(1, dt * 2.5);
    p.up += ((act >= 1 ? 1 : act > 0 ? 0.42 : 0) - p.up) * Math.min(1, dt * 2);
    p.t += dt * (0.4 + p.cur * 1.8);
    p.u.uT.value += dt * (0.5 + p.cur * 2.0); p.u.uA.value = p.cur;
    p.foam.rotation.y = p.u.uT.value; p.foamMat.opacity = 0.2 + 0.6 * p.cur;   // 셰이더 물살(sw + uT)과 같은 쪽으로 돎
    p.glow.color.copy(OFF).lerp(ON, Math.min(1, p.cur * 1.6) * (0.82 + 0.18 * Math.sin(p.t * 3)));
    p.spout.visible = p.up > 0.02;
    p.spout.scale.set(0.6 + 0.4 * p.up, Math.max(0.01, p.up), 0.6 + 0.4 * p.up);
    p.floats.forEach(function (f) {
      var a = f.a - p.t * 0.6, lift = Math.min(1, p.cur * 2.2);
      f.o.visible = lift > 0.05;
      f.o.position.set(Math.cos(a) * 3.1, 0.2 + (f.y - 0.2) * lift + Math.sin(p.t * 1.7 + f.a * 2) * 0.18, Math.sin(a) * 3.1);
      f.o.rotation.set(p.t * 0.7 + f.a, p.t * 0.9, 0);
    });
  };
})();
