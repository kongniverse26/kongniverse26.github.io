// 챕터 1 — 캐릭터·타워 모양 (코드로 직접 빚음. 나중에 GLB 모델로 바꿔 끼울 수 있음)
(function (G) {
  var THREE = window.THREE;
  var M = G.Models = {};
  var cache = {};
  function mat(color, opts) {
    var key = color + '|' + (opts ? JSON.stringify(opts) : '');
    if (!cache[key]) {
      var o = { color: color, roughness: 0.85, metalness: 0 };
      if (opts) for (var k in opts) o[k] = opts[k];
      cache[key] = new THREE.MeshStandardMaterial(o);
    }
    return cache[key];
  }
  M.mat = mat;
  var GEO = M.GEO = {
    sphere: new THREE.SphereGeometry(1, 18, 14),
    lowSphere: new THREE.SphereGeometry(1, 10, 8),
    dome: new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    band: new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.45),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
    cone: new THREE.ConeGeometry(1, 1, 14),
    torus: new THREE.TorusGeometry(1, 0.12, 8, 24),
    cap: new THREE.CapsuleGeometry(1, 1, 4, 10),
  };
  function add(parent, geo, material, px, py, pz, sx, sy, sz, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    m.position.set(px || 0, py || 0, pz || 0);
    m.scale.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true;
    parent.add(m);
    return m;
  }
  function pivot(parent, x, y, z) { var g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  function label(text, color, bg) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 128, 128); }
    g.fillStyle = color; g.font = '900 100px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 64, 70);
    var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // 책 한 권 (가로 1 × 세로 1.3 × 두께 0.3 기준)
  M.book = function (color, scale) {
    var g = new THREE.Group();
    add(g, GEO.box, mat(color, { roughness: 0.6 }), 0, 0, 0, 1, 1.3, 0.3);
    add(g, GEO.box, mat(0xfaf6ea), 0.04, 0, 0, 0.98, 1.2, 0.22);
    g.scale.setScalar(scale || 0.6);
    return g;
  };
  var BOOK_COLORS = M.BOOK_COLORS = [0xc0392b, 0x2e6fd8, 0x27ae60, 0xe2a400, 0x8e44ad, 0xe67e22];

  // ------------------------------------------------------------ 크눙이 (공주대 곰돌이 학생)
  // 모델: 블렌더 ~/Documents/디펜스건물/크눙이 (../common/knung_portal.js) — 1.12 = entities.js 에서 크눙이에게 주는 배율
  M.knung = function () { return window.KNU_KP.knung(1.12, M.book(0xc0392b, 1), 0.62); };

  // ------------------------------------------------------------ 학우 / 교수님
  var JACKETS = [0x1d3f8f, 0xb8312f, 0x1e8449, 0x34495e, 0x7d3c98, 0xd68910], HAIRS = [0x1b1b1f, 0x3b2a1e, 0x5a3b22, 0x2b2b33];
  var SKIN = [0xf6d2b0, 0xeec39a, 0xf9dcc4];
  M.student = function (seed, opts) {
    opts = opts || {};
    var r = function (n) { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
    var g = new THREE.Group(), root = pivot(g, 0, 0, 0);
    var jacket = mat(opts.jacket || JACKETS[r(JACKETS.length)], { roughness: 0.75 }), hair = mat(opts.hair || HAIRS[r(HAIRS.length)]),
      skin = mat(SKIN[r(SKIN.length)]), pants = mat(opts.pants || [0x2c3e50, 0x3d3d48, 0x5b6b82][r(3)]), white = mat(0xf4f4f4), black = mat(0x18181c);
    var legL = pivot(root, -0.2, 0.7, 0), legR = pivot(root, 0.2, 0.7, 0);
    [legL, legR].forEach(function (l) {
      add(l, GEO.cyl, pants, 0, -0.32, 0, 0.17, 0.66, 0.17);
      add(l, GEO.box, white, 0, -0.64, 0.06, 0.26, 0.14, 0.42);
    });
    var torso = pivot(root, 0, 1.18, 0);
    add(torso, GEO.cyl, jacket, 0, 0, 0, 0.46, 0.95, 0.38);
    add(torso, GEO.sphere, jacket, 0, 0.42, 0, 0.47, 0.25, 0.39);
    if (opts.prof) {
      add(torso, GEO.box, white, 0, 0.12, 0.33, 0.24, 0.6, 0.1);
      add(torso, GEO.box, mat(0xb8312f), 0, 0.08, 0.38, 0.09, 0.5, 0.04);
    } else {
      add(torso, GEO.torus, white, 0, -0.42, 0, 0.42, 0.36, 0.5, Math.PI / 2);
    }
    var head = pivot(root, 0, 2.18, 0);
    add(head, GEO.sphere, skin, 0, 0, 0, 0.5, 0.5, 0.48);
    add(head, GEO.dome, hair, 0, 0.05, -0.03, 0.54, 0.54, 0.53);
    if (!opts.prof && r(2)) add(head, GEO.sphere, hair, 0, -0.1, -0.3, 0.42, 0.5, 0.3);       // 긴 머리
    add(head, GEO.sphere, black, -0.18, 0, 0.44, 0.055, 0.075, 0.04);
    add(head, GEO.sphere, black, 0.18, 0, 0.44, 0.055, 0.075, 0.04);
    if (opts.prof) {
      add(head, GEO.torus, black, -0.19, 0, 0.45, 0.12, 0.12, 0.12);
      add(head, GEO.torus, black, 0.19, 0, 0.45, 0.12, 0.12, 0.12);
      add(head, GEO.box, black, 0, 0.01, 0.47, 0.14, 0.03, 0.02);
      add(head, GEO.sphere, hair, 0, -0.3, 0.36, 0.2, 0.12, 0.12);                             // 콧수염
    }
    var armL = pivot(root, -0.52, 1.56, 0), armR = pivot(root, 0.52, 1.56, 0);
    add(armL, GEO.cap, jacket, -0.04, -0.3, 0, 0.13, 0.24, 0.13, 0, 0, -0.12);
    add(armL, GEO.sphere, skin, -0.08, -0.68, 0, 0.14);
    add(armR, GEO.cap, jacket, 0.04, -0.3, 0, 0.13, 0.24, 0.13, 0, 0, 0.12);
    add(armR, GEO.sphere, skin, 0.08, -0.68, 0, 0.14);
    var book = M.book(BOOK_COLORS[r(BOOK_COLORS.length)], opts.prof ? 0.6 : 0.42);
    book.position.set(0.1, -0.78, 0.18); book.rotation.set(0.3, 0, 0.2);
    armR.add(book);
    if (opts.prof) g.scale.setScalar(1.18);
    return { group: g, root: root, torso: torso, head: head, legL: legL, legR: legR, armL: armL, armR: armR, book: book };
  };
  M.professor = function (seed) {
    return M.student(seed, { prof: true, jacket: [0x6e4b2a, 0x3a4a5e, 0x4a3f55][seed % 3], hair: [0xb9b9c0, 0xd8d8dc, 0x8a8a92][seed % 3], pants: 0x33333b });
  };

  // 두 발 캐릭터 움직임. walk: 걷는 박자(라디안), moving: 0~1, swing: 던지는 동작 0~1 (0 이면 안 함)
  M.animBiped = function (rig, walk, moving, swing, time) {
    var s = Math.sin(walk) * 0.8 * moving;
    rig.legL.rotation.x = s; rig.legR.rotation.x = -s;
    rig.armL.rotation.x = -s * 0.8;
    rig.root.position.y = Math.abs(Math.sin(walk)) * 0.14 * moving + Math.sin(time * 2.2) * 0.02;
    rig.torso.rotation.x = 0.1 * moving;
    if (swing > 0) {
      var a = swing < 0.45 ? -2.6 * (swing / 0.45) : -2.6 + 3.9 * ((swing - 0.45) / 0.55);    // 뒤로 젖혔다가 앞으로 휘두름
      rig.armR.rotation.x = a;
      rig.torso.rotation.y = swing < 0.45 ? -0.35 * (swing / 0.45) : -0.35 + 0.6 * ((swing - 0.45) / 0.55);
      rig.book.visible = swing < 0.5;
    } else {
      rig.armR.rotation.x = s * 0.8;
      rig.torso.rotation.y *= 0.8;
      rig.book.visible = true;
    }
  };

  // ------------------------------------------------------------ 물속성 적
  function waterMat(color, opacity) {
    var c = new THREE.Color(color);
    return new THREE.MeshStandardMaterial({ color: color, transparent: true, opacity: opacity || 0.86, roughness: 0.12, metalness: 0, emissive: c.clone().multiplyScalar(0.28), envMapIntensity: 1.6 });
  }
  function eyes(parent, x, y, z, s, angry) {
    var white = mat(0xffffff, { roughness: 0.3 }), black = mat(0x0b1020, { roughness: 0.3 });
    [-1, 1].forEach(function (sd) {
      add(parent, GEO.sphere, white, sd * x, y, z, s, s * 1.15, s * 0.6).castShadow = false;
      add(parent, GEO.sphere, black, sd * x * 0.97, y - s * 0.1, z + s * 0.42, s * 0.5, s * 0.6, s * 0.3).castShadow = false;
      if (angry) add(parent, GEO.box, black, sd * x, y + s * 1.15, z + s * 0.3, s * 1.7, s * 0.3, s * 0.3, 0, 0, sd * -0.45).castShadow = false;
    });
  }
  M.enemy = function (type) {
    var g = new THREE.Group(), body = pivot(g, 0, 0, 0), m, extra = {};
    if (type === 'drop') {
      m = waterMat(0x3aa8ff);
      add(body, GEO.sphere, m, 0, 0.85, 0, 0.9, 0.82, 0.9);
      add(body, GEO.cone, m, 0, 1.75, 0, 0.56, 1.0, 0.56);
      add(body, GEO.sphere, mat(0xdff4ff, { transparent: true, opacity: 0.7 }), -0.35, 1.2, 0.55, 0.16, 0.24, 0.1).castShadow = false;
      eyes(body, 0.32, 0.95, 0.76, 0.2);
    } else if (type === 'fish') {
      m = waterMat(0x6fe3ff, 0.95);
      var fb = pivot(body, 0, 1.0, 0);
      add(fb, GEO.sphere, m, 0, 0, 0, 0.5, 0.62, 1.15);
      add(fb, GEO.cone, m, 0, 0, -1.4, 0.55, 0.8, 0.12, -Math.PI / 2);
      add(fb, GEO.cone, m, 0, 0.6, -0.1, 0.1, 0.5, 0.45);
      add(fb, GEO.sphere, mat(0xf2fbff), 0, -0.18, 0.2, 0.4, 0.42, 0.9);
      eyes(fb, 0.36, 0.15, 0.75, 0.15);
      add(body, GEO.torus, mat(0xbfeaff, { transparent: true, opacity: 0.6 }), 0, 0.15, 0, 0.8, 0.8, 0.8, Math.PI / 2).castShadow = false;
      extra.fish = fb;
    } else if (type === 'blob') {
      m = waterMat(0x1f63c8, 0.9);
      add(body, GEO.sphere, m, 0, 1.25, 0, 1.75, 1.3, 1.75);
      add(body, GEO.sphere, m, 0, 0.5, 0, 1.9, 0.55, 1.9);
      var bub = mat(0x9fd8ff, { transparent: true, opacity: 0.55 });
      add(body, GEO.lowSphere, bub, -0.8, 1.9, 0.9, 0.3).castShadow = false;
      add(body, GEO.lowSphere, bub, 0.9, 1.4, 1.2, 0.22).castShadow = false;
      add(body, GEO.lowSphere, bub, 0.3, 2.3, 0.7, 0.18).castShadow = false;
      eyes(body, 0.6, 1.55, 1.5, 0.3, true);
    } else if (type === 'spitter') {
      m = waterMat(0x2fd3bd);
      add(body, GEO.cap, m, 0, 1.3, 0, 0.62, 0.9, 0.62);
      add(body, GEO.cyl, m, 0, 1.45, 0.75, 0.24, 0.8, 0.24, Math.PI / 2);
      add(body, GEO.torus, mat(0xe9fffb), 0, 1.45, 1.15, 0.26, 0.26, 0.26);
      eyes(body, 0.3, 2.05, 0.42, 0.19);
      add(body, GEO.cone, m, 0, 2.75, 0, 0.3, 0.7, 0.3);
    } else if (type === 'boss1') {
      m = waterMat(0x2277e6, 0.9);
      add(body, GEO.sphere, m, 0, 2.7, 0, 2.9, 2.6, 2.9);
      add(body, GEO.cone, m, 0, 5.6, 0, 1.8, 3.0, 1.8);
      add(body, GEO.sphere, mat(0xdff4ff, { transparent: true, opacity: 0.6 }), -1.2, 4.0, 1.9, 0.5, 0.8, 0.3).castShadow = false;
      eyes(body, 1.0, 3.2, 2.45, 0.6, true);
      add(body, GEO.box, mat(0x0b1020), 0, 1.9, 2.6, 1.5, 0.22, 0.3);
      var gold = mat(0xf5c531, { roughness: 0.35, metalness: 0.5, emissive: 0x3a2800 });
      var crown = pivot(body, 0, 7.1, 0);
      add(crown, GEO.cyl, gold, 0, 0, 0, 0.95, 0.5, 0.95);
      for (var i = 0; i < 6; i++) add(crown, GEO.cone, gold, Math.cos(i * 1.047) * 0.82, 0.55, Math.sin(i * 1.047) * 0.82, 0.22, 0.6, 0.22);
      extra.crown = crown;
    } else if (type === 'boss2') {
      m = waterMat(0x0f8fa8, 0.95);
      var hd = pivot(body, 0, 2.6, 0);
      add(hd, GEO.sphere, m, 0, 0, 0, 1.9, 1.7, 2.2);
      add(hd, GEO.sphere, m, 0, -0.35, 2.1, 1.25, 0.9, 1.5);
      add(hd, GEO.box, mat(0x06222b), 0, -0.75, 2.5, 1.7, 0.16, 1.5);
      var horn = mat(0xf3e7b3, { roughness: 0.4 });
      add(hd, GEO.cone, horn, -0.9, 1.9, -0.6, 0.28, 2.0, 0.28, -0.5, 0, 0.3);
      add(hd, GEO.cone, horn, 0.9, 1.9, -0.6, 0.28, 2.0, 0.28, -0.5, 0, -0.3);
      var glow = mat(0xffe14a, { emissive: 0xffc400, emissiveIntensity: 1.6 });
      add(hd, GEO.sphere, glow, -0.95, 0.55, 1.75, 0.34, 0.26, 0.2).castShadow = false;
      add(hd, GEO.sphere, glow, 0.95, 0.55, 1.75, 0.34, 0.26, 0.2).castShadow = false;
      var wh = mat(0xbff4ff);
      add(hd, GEO.cyl, wh, -1.5, -0.3, 3.0, 0.06, 2.2, 0.06, 0.9, 0, 0.9);
      add(hd, GEO.cyl, wh, 1.5, -0.3, 3.0, 0.06, 2.2, 0.06, 0.9, 0, -0.9);
      for (var f = 0; f < 4; f++) add(hd, GEO.cone, mat(0x3ff0ff, { emissive: 0x0a5a6a }), 0, 1.75 - f * 0.1, 0.6 - f * 0.75, 0.16, 1.0, 0.5);
      extra.head = hd;
      extra.segs = [];
      for (var s = 0; s < 11; s++) {
        var seg = new THREE.Group(), rr = 1.75 * (1 - s / 14);
        add(seg, GEO.sphere, m, 0, 0, 0, rr, rr * 0.95, rr * 1.15);
        add(seg, GEO.cone, mat(0x3ff0ff, { emissive: 0x0a5a6a }), 0, rr * 0.95, 0, 0.16, 0.9, 0.5);
        extra.segs.push(seg);
      }
    }
    m.userData.own = true;
    return { group: g, body: body, mat: m, extra: extra };
  };

  // ------------------------------------------------------------ 타워
  // 단과대 임시 진지 (블렌더 모델, ../common/camps.js) — level 0~4 마다 모양이 다름
  M.tower = function (type, seed, level) { return window.KNU_CAMPS.model(type, level || 0); };
  function chalkTex() {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 170;
    var c = cv.getContext('2d');
    c.strokeStyle = c.fillStyle = 'rgba(240,240,230,0.9)'; c.lineWidth = 3; c.font = 'bold 34px Georgia, serif';
    c.fillText('E = mc²', 18, 46); c.fillText('∫ f(x)dx', 110, 100); c.font = 'bold 40px Arial'; c.fillStyle = '#ff8a7a'; c.fillText('과제!', 20, 140);
    c.beginPath(); c.moveTo(150, 130); c.lineTo(230, 130); c.lineTo(230, 150); c.stroke();
    var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // 교수님이 던지는 과제 뭉치
  M.homework = function () {
    var g = new THREE.Group();
    add(g, GEO.box, mat(0xfffdf4, { emissive: 0x554433 }), 0, 0, 0, 1.0, 0.7, 1.3);
    add(g, GEO.box, mat(0xd63031, { emissive: 0x7a0d0d }), 0, 0.37, 0, 0.6, 0.04, 0.8);
    return g;
  };
  M.waterBall = function () {
    var m = new THREE.Mesh(GEO.lowSphere, new THREE.MeshStandardMaterial({ color: 0x53c7ff, emissive: 0x1a6a9a, transparent: true, opacity: 0.9, roughness: 0.1 }));
    m.scale.setScalar(0.4);
    return m;
  };
})(window.CH1);
