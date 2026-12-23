// 챕터 1 — 지형 불러오기, 높이·이동 격자, 길찾기, 하늘·물·나무
(function (G) {
  var THREE = window.THREE;
  var W = G.World = {};
  var F_BLOCK = 1, F_ROAD = 2, F_SIDE = 4, F_OUT = 8, F_BLDG = 16, F_HQ = 32;
  W.F = { BLOCK: F_BLOCK, ROAD: F_ROAD, SIDE: F_SIDE, OUT: F_OUT, BLDG: F_BLDG, HQ: F_HQ };

  function b64bytes(s) {
    var bin = atob(s), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function sanitize(name) { return name.replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, ''); }

  // ------------------------------------------------------------ 격자
  W.setupGrid = function () {
    var m = window.CH1_MAP;
    W.meta = m;
    W.cell = m.cell; W.x0 = m.grid.x0; W.y0 = m.grid.y0; W.nx = m.grid.nx; W.ny = m.grid.ny;
    var n = W.nx * W.ny;
    var h16 = new Int16Array(b64bytes(m.heights).buffer);
    W.flags = b64bytes(m.flags);
    W.H = new Float32Array(n);
    for (var i = 0; i < n; i++) W.H[i] = h16[i] / 100;
    // 전장 바깥 칸의 높이는 가까운 안쪽 칸 값으로 채움 (옛 지도 자료일 때만. 새 자료는 바깥 높이도 들어 있음)
    var known = new Uint8Array(n);
    for (i = 0; i < n; i++) known[i] = (m.outerH || !(W.flags[i] & F_OUT)) ? 1 : 0;
    for (var pass = 0; pass < (m.outerH ? 0 : 6); pass++) {
      var add = [];
      for (var y = 0; y < W.ny; y++) for (var x = 0; x < W.nx; x++) {
        i = y * W.nx + x;
        if (known[i]) continue;
        var s = 0, c = 0;
        if (x > 0 && known[i - 1]) { s += W.H[i - 1]; c++; }
        if (x < W.nx - 1 && known[i + 1]) { s += W.H[i + 1]; c++; }
        if (y > 0 && known[i - W.nx]) { s += W.H[i - W.nx]; c++; }
        if (y < W.ny - 1 && known[i + W.nx]) { s += W.H[i + W.nx]; c++; }
        if (c) add.push(i, s / c);
      }
      for (var k = 0; k < add.length; k += 2) { W.H[add[k]] = add[k + 1]; known[add[k]] = 1; }
    }
    W.goal0 = { x: m.goal[0], z: -m.goal[1] };            // 지도 자료의 지킬 곳 (본부 현관 앞)
    W.door = { x: m.door[0], z: -m.door[1] };
    // 결계 (config.js 의 barrier) · 지켜야 하는 문 (config.js 의 gates)
    W.flags0 = W.flags.slice();
    W.mapPoly = m.poly.map(function (p) { return { x: p[0], z: -p[1] }; });
    W.setBarrier(G.CFG.barrier);
    W.setGates(G.CFG.gates);
    // 적이 나오는 곳: config.js 의 spawns 에 적은 길은 그 자리 [x, z] (게임 좌표), 나머지는 지도 자료의 자리
    W.allSpawns = {};
    var spCfg = G.CFG.spawns || {};
    for (var name in m.spawns) W.allSpawns[name] = spCfg[name] ? { x: spCfg[name][0], z: spCfg[name][1] } : { x: m.spawns[name][0], z: -m.spawns[name][1] };
    for (name in spCfg) if (!W.allSpawns[name] && spCfg[name]) W.allSpawns[name] = { x: spCfg[name][0], z: spCfg[name][1] };   // 편집기에서 추가한 길 (지도 자료에 없는 이름)
    W.applyClosed();
    W.flow = buildFlow(W.gateFronts());
    W.rebuildPaths();
    // 타워 건설 자리
    var src = (G.CFG.pads && G.CFG.pads.length) ? G.CFG.pads : W.autoPads(18);
    W.pads = src.map(function (p, i) { return makePad(i, p[0], p[1]); });
  };

  // 없앤 길 (config.js 의 closed): 그 길은 안 쓰고, 그 길로 오던 적은 남은 길로 골고루 나눠 보냄
  W.applyClosed = function () {
    var closed = G.CFG.closed || [];
    if (!W.wavesOrig) W.wavesOrig = JSON.parse(JSON.stringify(G.CFG.waves));
    W.spawns = {};
    for (var nm in W.allSpawns) if (closed.indexOf(nm) < 0) W.spawns[nm] = W.allSpawns[nm];
    var open = Object.keys(W.spawns), k = 0;
    if (!open.length) { W.spawns = W.allSpawns; return; }   // 길을 다 없앨 수는 없음
    G.CFG.waves = W.wavesOrig.map(function (w) {
      return { groups: w.groups.map(function (g) {
        if (W.spawns[g[3]]) return g;
        var c = g.slice(); c[3] = open[k++ % open.length]; return c;
      }) };
    });
    G.CFG.waves.forEach(function (w, i) { var o = W.wavesOrig[i]; for (var q in o) if (q !== 'groups') w[q] = o[q]; });   // 체력 배율 · 코인 값은 그대로
  };

  // ------------------------------------------------------------ 결계 · 지켜야 하는 문 (config.js 의 barrier · gates)
  function inPoly(poly, x, z) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c;
    }
    return c;
  }
  W.inBarrier = function (x, z) { return inPoly(W.barrierPoly, x, z); };
  // 결계 꼭짓점 [[x, z], …] (게임 좌표). 비우면 지도 자료의 결계. 바꾸면 결계 안쪽만 다닐 수 있게 칸 정보를 다시 만듦
  W.setBarrier = function (list) {
    var edited = !!(list && list.length >= 3);
    W.barrierPoly = edited ? list.map(function (p) { return { x: p[0], z: p[1] }; }) : W.mapPoly.map(function (p) { return { x: p.x, z: p.z }; });
    var f0 = W.flags0, fl = W.flags, n = f0.length;
    if (!edited) { fl.set(f0); return; }
    var boxes = (W.meta.buildings || []).map(function (b) { return b.bbox; });
    if (W.meta.hq && W.meta.hq.bbox) boxes.push(W.meta.hq.bbox);
    for (var i = 0; i < n; i++) {
      var x = W.cellX(i), z = W.cellZ(i);
      if (!inPoly(W.barrierPoly, x, z)) { fl[i] = f0[i] | F_OUT | F_BLOCK; continue; }
      if (!(f0[i] & F_OUT)) { fl[i] = f0[i]; continue; }
      // 원래 결계 바깥이던 땅: 건물 상자 안만 막고 나머지는 풀밭으로 봄
      var y = -z, inB = false;
      for (var k = 0; k < boxes.length && !inB; k++) { var bb = boxes[k]; if (x >= bb[0] && x <= bb[2] && y >= bb[1] && y <= bb[3]) inB = true; }
      fl[i] = inB ? (F_BLOCK | F_BLDG) : 0;
    }
  };
  // 지켜야 하는 문 [[x, z], …] (게임 좌표). 비우면 지도 자료의 한 곳(본부 현관 앞). 적은 가장 가까운 문으로 감
  W.setGates = function (list) {
    W.goals = (list && list.length) ? list.map(function (p) { return { x: p[0], z: p[1] }; }) : [{ x: W.goal0.x, z: W.goal0.z }];
    W.goal = W.goals[0];
  };
  // (x, z) 에서 거리² 가 r2 보다 가까운 문
  // only 를 주면 그 문만 봄 (config.js 의 laneGates 로 문을 정해 둔 길의 적)
  W.gateAt = function (x, z, r2, only) {
    var best = null, bd = r2;
    (only ? [only] : W.goals).forEach(function (g) {
      var d = (g.x - x) * (g.x - x) + (g.z - z) * (g.z - z);
      if (g.nx !== undefined) d = Math.min(d, (g.nx - x) * (g.nx - x) + (g.nz - z) * (g.nz - z));   // 문 앞 칸에 닿아도 들어감
      if (d < bd) { bd = d; best = g; } });
    return best;
  };
  // 문이 벽·건물 칸에 걸쳐 있으면 적이 다닐 수 있는 가장 가까운 칸(3 m 안)을 문 앞으로 삼음
  W.gateFronts = function () {
    return W.goals.map(function (g) {
      var q = W.walkable(g.x, g.z) ? g : W.nearestWalkable(g.x, g.z, 3) || g;
      g.nx = q.x; g.nz = q.z;
      return { x: q.x, z: q.z };
    });
  };
  // 이 길의 적이 들어갈 문 (config.js 의 laneGates: 길 이름 → 문 번호 1, 2, …). 안 정했으면 null = 가장 가까운 문
  W.laneGoal = function (name) {
    var k = (G.CFG.laneGates || {})[name];
    return W.goals.length > 1 && k ? W.goals[k - 1] || null : null;
  };
  // 결계나 문을 바꾼 뒤: 거리 지도와 적의 길을 다시 계산
  W.refreshFlow = function () {
    for (var key in _fields) delete _fields[key];
    W.flow = buildFlow(W.gateFronts());
    W.rebuildPaths();
  };

  // 길마다 거쳐 가는 곳(config.js 의 routes)을 따라 적의 길을 다시 계산 (진지 자리 편집 모드에서도 씀)
  var _fields = {};
  W.rebuildPaths = function () {
    W.plans = {};
    var vias = G.CFG.routes || {}, used = {};
    for (var name in W.spawns) {
      var plan = [];
      (vias[name] || []).forEach(function (v) {
        var q = W.nearestWalkable(v[0], v[1], 8);
        if (!q) return;
        var key = q.x + ',' + q.z;                               // 같은 경유지는 거리 지도를 다시 만들지 않음
        used[key] = _fields[key] = _fields[key] || buildFlow(q.x, q.z);
        plan.push({ x: q.x, z: q.z, field: _fields[key] });
      });
      var gate = W.laneGoal(name), gf = W.flow;
      if (gate) {                                                // 정해 둔 문까지의 거리 지도
        var gk = 'g' + gate.x + ',' + gate.z, s0 = W.nearestWalkable(W.spawns[name].x, W.spawns[name].z, 6);
        used[gk] = _fields[gk] = _fields[gk] || buildFlow(gate.nx, gate.nz);
        if (s0 && _fields[gk][W.cellIndex(s0.x, s0.z)] < Infinity) gf = _fields[gk];
        else gate = null;                                        // 그 문까지 갈 수 없으면 가장 가까운 문으로
      }
      plan.push({ x: (gate || W.goal).nx, z: (gate || W.goal).nz, field: gf, last: true, gate: gate });
      for (var k = plan.length - 1; k >= 0; k--)               // 경유지에서 현관까지 남은 길
        plan[k].rest = plan[k].last ? 0 : plan[k + 1].field[W.cellIndex(plan[k].x, plan[k].z)] + plan[k + 1].rest;
      W.plans[name] = plan;
    }
    for (var key2 in _fields) if (!used[key2]) delete _fields[key2];
    // 길마다 적이 실제로 걸어갈 길 (준비 시간에 화살표로 보여 줌)
    W.lanes = {};
    for (name in W.spawns) W.lanes[name] = tracePath(W.spawns[name], W.plans[name]);
  };

  // 거리 지도를 따라 현관까지 내려가는 칸들 → 부드럽게 다듬은 점 목록
  function tracePath(sp, plan) {
    var nx = W.nx, ny = W.ny, i = W.cellIndex(sp.x, sp.z), cells = [], guard = 0;
    if (i < 0 || W.flow[i] === Infinity) { var q = W.nearestWalkable(sp.x, sp.z, 6); i = q ? W.cellIndex(q.x, q.z) : -1; }
    if (i < 0) return { cells: [], pts: [] };
    cells.push(i);
    for (var leg = 0; leg < plan.length; leg++) {
      var F = plan[leg].field, stop = plan[leg].last ? 0 : W.VIA_R;   // 경유지는 VIA_R m 안에 들면 다음 구간으로
      while (F[i] > stop && guard++ < 6000) {
        var ix = i % nx, iy = (i / nx) | 0, best = -1, bd = F[i];
        for (var d = 0; d < 8; d++) {
          var jx = ix + DX[d], jy = iy + DY[d];
          if (jx < 0 || jy < 0 || jx >= nx || jy >= ny) continue;
          if (d >= 4 && (F[iy * nx + jx] === Infinity || F[jy * nx + ix] === Infinity)) continue;
          var j = jy * nx + jx;
          if (F[j] < bd) { bd = F[j]; best = j; }
        }
        if (best < 0) break;
        i = best; cells.push(i);
      }
    }
    var pts = cells.map(function (c) { return { x: W.cellX(c), z: W.cellZ(c) }; });
    pts[0] = { x: sp.x, z: sp.z };
    for (var pass = 0; pass < 4; pass++) {                 // 계단 모양을 부드럽게
      var out = [pts[0]];
      for (var k = 1; k < pts.length - 1; k++) {
        var a = pts[Math.max(0, k - 2)], b = pts[k - 1], c = pts[k], e = pts[k + 1], f = pts[Math.min(pts.length - 1, k + 2)];
        out.push({ x: (a.x + b.x + c.x + e.x + f.x) / 5, z: (a.z + b.z + c.z + e.z + f.z) / 5 });
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return { cells: cells, pts: pts };
  }

  // 건설 자리를 자동으로 고름 (config.js 의 pads 가 비어 있을 때만 씀)
  W.autoPads = function (count) {
    var nx = W.nx, ny = W.ny, n = nx * ny, w = new Float32Array(n), list = [];
    for (var k in W.lanes) W.lanes[k].cells.forEach(function (c) { w[c] += 1; });
    for (var i = 0; i < n; i++) if (w[i]) list.push(i);
    var pw = list.map(function (c) { return w[c]; });
    var px = list.map(W.cellX), pz = list.map(W.cellZ);
    var cand = [];
    for (i = 0; i < n; i++) {
      var f = W.flags[i];
      if ((f & F_BLOCK) || (f & F_ROAD)) continue;
      var x = W.cellX(i), z = W.cellZ(i), ok = true;
      for (var a = 0; a < 8 && ok; a++) {
        var qx = x + Math.cos(a * 0.785) * 2.2, qz = z + Math.sin(a * 0.785) * 2.2;
        if (!W.walkable(qx, qz) || Math.abs(W.heightAt(qx, qz) - W.heightAt(x, z)) > 0.9) ok = false;
      }
      if (!ok) continue;
      var dmin = 1e9;
      for (var j = 0; j < list.length; j++) { var dd = (px[j] - x) * (px[j] - x) + (pz[j] - z) * (pz[j] - z); if (dd < dmin) dmin = dd; }
      dmin = Math.sqrt(dmin);
      if (dmin < 3.2 || dmin > 7.5) continue;
      if (Math.hypot(x - W.goal.x, z - W.goal.z) < 12) continue;
      var nearSpawn = false;
      for (k in W.spawns) if (Math.hypot(x - W.spawns[k].x, z - W.spawns[k].z) < 14) nearSpawn = true;
      if (nearSpawn) continue;
      cand.push({ x: x, z: z, near: dmin });
    }
    var pads = [], R2 = 17 * 17;
    while (pads.length < count && cand.length) {
      var best = null, bs = 0;
      cand.forEach(function (c) {
        var s = 0;
        for (var j = 0; j < list.length; j++) if ((px[j] - c.x) * (px[j] - c.x) + (pz[j] - c.z) * (pz[j] - c.z) < R2) s += pw[j];
        s *= 1 - (c.near - 3.2) * 0.04;
        if (s > bs) { bs = s; best = c; }
      });
      if (!best || bs < 4) break;
      pads.push([Math.round(best.x * 2) / 2, Math.round(best.z * 2) / 2]);
      for (var j2 = 0; j2 < list.length; j2++) if ((px[j2] - best.x) * (px[j2] - best.x) + (pz[j2] - best.z) * (pz[j2] - best.z) < R2) pw[j2] *= 0.45;
      cand = cand.filter(function (c) { return Math.hypot(c.x - best.x, c.z - best.z) > 10; });
    }
    return pads;
  };

  function makePad(i, x, z) {
    // 가장 가까운 적의 길 위 점 → 길목 지킴이가 서는 곳
    var rally = null, rd = 1e9;
    for (var k in W.lanes) W.lanes[k].pts.forEach(function (p) {
      var d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
      if (d < rd) { rd = d; rally = { x: p.x, z: p.z }; }
    });
    if (rally && Math.sqrt(rd) > 9) {                      // 너무 멀면 자리 쪽으로 당김
      var t = 9 / Math.sqrt(rd);
      rally = { x: x + (rally.x - x) * t, z: z + (rally.z - z) * t };
    }
    if (rally) rally = W.nearestWalkable(rally.x, rally.z, 4) || rally;
    return { i: i, x: x, z: z, y: W.heightAt(x, z), rally: rally, tower: null };
  }
  W.padAt = function (x, z, r, wantFree) {
    var best = null, bd = r * r;
    (W.pads || []).forEach(function (p) {
      if (wantFree && p.tower) return;
      var d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  };

  W.cellIndex = function (x, z) {
    var ix = Math.floor((x - W.x0) / W.cell), iy = Math.floor((-z - W.y0) / W.cell);
    if (ix < 0 || iy < 0 || ix >= W.nx || iy >= W.ny) return -1;
    return iy * W.nx + ix;
  };
  W.cellX = function (i) { return W.x0 + ((i % W.nx) + 0.5) * W.cell; };
  W.cellZ = function (i) { return -(W.y0 + (Math.floor(i / W.nx) + 0.5) * W.cell); };
  W.walkable = function (x, z) {
    var i = W.cellIndex(x, z);
    return i >= 0 && !(W.flags[i] & F_BLOCK);
  };
  W.flagAt = function (x, z) { var i = W.cellIndex(x, z); return i < 0 ? F_OUT | F_BLOCK : W.flags[i]; };
  W.heightAt = function (x, z) {
    var fx = (x - W.x0) / W.cell - 0.5, fy = (-z - W.y0) / W.cell - 0.5;
    var ix = Math.floor(fx), iy = Math.floor(fy);
    var tx = fx - ix, ty = fy - iy;
    if (ix < 0) { ix = 0; tx = 0; } else if (ix >= W.nx - 1) { ix = W.nx - 2; tx = 1; }
    if (iy < 0) { iy = 0; ty = 0; } else if (iy >= W.ny - 1) { iy = W.ny - 2; ty = 1; }
    var i = iy * W.nx + ix, H = W.H;
    return (H[i] * (1 - tx) + H[i + 1] * tx) * (1 - ty) + (H[i + W.nx] * (1 - tx) + H[i + W.nx + 1] * tx) * ty;
  };
  // 벽에 막히면 미끄러지듯 움직임. pos: {x, z}
  W.tryMove = function (pos, dx, dz) {
    var nx = pos.x + dx, nz = pos.z + dz;
    if (W.walkable(nx, nz)) { pos.x = nx; pos.z = nz; return true; }
    if (dx && W.walkable(nx, pos.z)) { pos.x = nx; return true; }
    if (dz && W.walkable(pos.x, nz)) { pos.z = nz; return true; }
    return false;
  };
  W.nearestWalkable = function (x, z, maxR) {
    if (W.walkable(x, z)) return { x: x, z: z };
    var best = null, bd = 1e9, R = maxR || 12;
    var cx = Math.floor((x - W.x0) / W.cell), cy = Math.floor((-z - W.y0) / W.cell);
    for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) {
      var ix = cx + dx, iy = cy + dy;
      if (ix < 0 || iy < 0 || ix >= W.nx || iy >= W.ny) continue;
      var i = iy * W.nx + ix;
      if (W.flags[i] & F_BLOCK) continue;
      var px = W.cellX(i), pz = W.cellZ(i), d = (px - x) * (px - x) + (pz - z) * (pz - z);
      if (d < bd) { bd = d; best = { x: px, z: pz }; }
    }
    return best;
  };
  W.los = function (ax, az, bx, bz) {
    var d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.4);
    for (var i = 1; i < n; i++) {
      var t = i / n;
      if (!W.walkable(ax + (bx - ax) * t, az + (bz - az) * t)) return false;
    }
    return true;
  };

  // ------------------------------------------------------------ 작은 힙
  function Heap() { this.k = []; this.v = []; }
  Heap.prototype.push = function (key, val) {
    var k = this.k, v = this.v, i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      var p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p]; v[i] = v[p]; i = p;
    }
    k[i] = key; v[i] = val;
  };
  Heap.prototype.pop = function () {
    var k = this.k, v = this.v, top = v[0], lk = k.pop(), lv = v.pop(), n = k.length;
    if (n) {
      var i = 0;
      for (;;) {
        var c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= lk) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = lk; v[i] = lv;
    }
    return top;
  };
  var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];

  // ------------------------------------------------------------ 적이 따라가는 길 (목표 지점까지의 거리 지도)
  W.VIA_R = 4;                                              // 경유지에 이만큼 다가가면 다음 구간으로 넘어감 (m)
  function buildFlow(tx, tz) {
    var tg = Array.isArray(tx) ? tx : [{ x: tx, z: tz }];   // 목표가 여러 곳이면 가장 가까운 곳까지의 거리
    var n = W.nx * W.ny, nx = W.nx, ny = W.ny, fl = W.flags;
    var cost = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      if (fl[i] & F_BLOCK) { cost[i] = 0; continue; }
      var c = (fl[i] & (F_ROAD | F_SIDE)) ? 1.0 : 1.7;
      var x = i % nx, y = (i / nx) | 0, near = false;
      for (var d = 0; d < 8 && !near; d++) {
        var jx = x + DX[d], jy = y + DY[d];
        if (jx < 0 || jy < 0 || jx >= nx || jy >= ny || (fl[jy * nx + jx] & F_BLOCK)) near = true;
      }
      cost[i] = near ? c * 1.8 : c;
    }
    var dist = new Float64Array(n).fill(Infinity);          // 64비트여야 함 (32비트는 반올림 때문에 같은 칸을 끝없이 다시 넣음)
    var heap = new Heap();
    tg.forEach(function (t) { var g = W.cellIndex(t.x, t.z); if (g >= 0 && dist[g] > 0) { dist[g] = 0; heap.push(0, g); } });
    while (heap.k.length) {
      var dk = heap.k[0], u = heap.pop();
      if (dk > dist[u]) continue;
      var ux = u % nx, uy = (u / nx) | 0;
      for (d = 0; d < 8; d++) {
        var vx = ux + DX[d], vy = uy + DY[d];
        if (vx < 0 || vy < 0 || vx >= nx || vy >= ny) continue;
        var v = vy * nx + vx;
        if (!cost[v]) continue;
        if (d >= 4 && (!cost[uy * nx + vx] || !cost[vy * nx + ux])) continue;
        var nd = dist[u] + (d >= 4 ? 1.4142 : 1) * (cost[u] + cost[v]) * 0.5;
        if (nd < dist[v]) { dist[v] = nd; heap.push(nd, v); }
      }
    }
    return dist;
  }
  W.flowDist = function (x, z, field) { var i = W.cellIndex(x, z); return i < 0 ? Infinity : (field || W.flow)[i]; };
  // 목표(기본: 현관) 쪽으로 가는 방향 (out: {x, z}). field 를 주면 그 거리 지도를 따름
  W.flowDir = function (x, z, out, field, tx, tz) {
    var F = field || W.flow;
    var nx = W.nx, ny = W.ny, ix = Math.floor((x - W.x0) / W.cell), iy = Math.floor((-z - W.y0) / W.cell);
    if (ix < 0) ix = 0; else if (ix >= nx) ix = nx - 1;
    if (iy < 0) iy = 0; else if (iy >= ny) iy = ny - 1;
    var best = -1, bd = F[iy * nx + ix];
    for (var d = 0; d < 8; d++) {
      var jx = ix + DX[d], jy = iy + DY[d];
      if (jx < 0 || jy < 0 || jx >= nx || jy >= ny) continue;
      var j = jy * nx + jx, dj = F[j];
      if (d >= 4 && (F[iy * nx + jx] === Infinity || F[jy * nx + ix] === Infinity)) continue;
      if (dj < bd) { bd = dj; best = j; }
    }
    if (best < 0) { out.x = (tx === undefined ? W.goal.x : tx) - x; out.z = (tz === undefined ? W.goal.z : tz) - z; }
    else { out.x = W.cellX(best) - x; out.z = W.cellZ(best) - z; }
    var l = Math.hypot(out.x, out.z) || 1;
    out.x /= l; out.z /= l;
    return out;
  };

  // ------------------------------------------------------------ 크눙이 길찾기 (A*)
  var aG = null, aStamp = null, aFrom = null, stamp = 0;
  W.findPath = function (sx, sz, tx, tz) {
    var s = W.nearestWalkable(sx, sz, 6), t = W.nearestWalkable(tx, tz, 14);
    if (!s || !t) return null;
    if (W.los(s.x, s.z, t.x, t.z)) return [{ x: t.x, z: t.z }];
    var nx = W.nx, ny = W.ny, n = nx * ny, fl = W.flags;
    if (!aG) { aG = new Float64Array(n); aStamp = new Uint32Array(n); aFrom = new Int32Array(n); }
    stamp++;
    var si = W.cellIndex(s.x, s.z), ti = W.cellIndex(t.x, t.z);
    var tix = ti % nx, tiy = (ti / nx) | 0;
    var heap = new Heap();
    aG[si] = 0; aStamp[si] = stamp; aFrom[si] = -1;
    heap.push(0, si);
    var found = false, guard = 0;
    while (heap.k.length && guard++ < 200000) {
      var u = heap.pop();
      if (u === ti) { found = true; break; }
      var ux = u % nx, uy = (u / nx) | 0, gu = aG[u];
      for (var d = 0; d < 8; d++) {
        var vx = ux + DX[d], vy = uy + DY[d];
        if (vx < 0 || vy < 0 || vx >= nx || vy >= ny) continue;
        var v = vy * nx + vx;
        if (fl[v] & F_BLOCK) continue;
        if (d >= 4 && ((fl[uy * nx + vx] & F_BLOCK) || (fl[vy * nx + ux] & F_BLOCK))) continue;
        var ng = gu + (d >= 4 ? 1.4142 : 1);
        if (aStamp[v] !== stamp || ng < aG[v]) {
          aStamp[v] = stamp; aG[v] = ng; aFrom[v] = u;
          var hx = Math.abs(vx - tix), hy = Math.abs(vy - tiy);
          heap.push(ng + Math.max(hx, hy) + 0.4142 * Math.min(hx, hy), v);
        }
      }
    }
    if (!found) return null;
    var cells = [];
    for (var c = ti; c !== -1; c = aFrom[c]) cells.push(c);
    cells.reverse();
    var pts = [{ x: s.x, z: s.z }];
    for (var i = 1; i < cells.length - 1; i++) pts.push({ x: W.cellX(cells[i]), z: W.cellZ(cells[i]) });
    pts.push({ x: t.x, z: t.z });
    var out = [], a = 0;                                   // 꺾이는 점만 남김
    while (a < pts.length - 1) {
      var b = pts.length - 1;
      while (b > a + 1 && !W.los(pts[a].x, pts[a].z, pts[b].x, pts[b].z)) b--;
      out.push(pts[b]);
      a = b;
    }
    return out;
  };

  // ------------------------------------------------------------ 화면 → 땅
  var _ray = new THREE.Raycaster(), _v2 = new THREE.Vector2();
  W.pickGround = function (camera, ndcX, ndcY) {
    _v2.set(ndcX, ndcY);
    _ray.setFromCamera(_v2, camera);
    var o = _ray.ray.origin, d = _ray.ray.direction;
    if (d.y >= -0.01) return null;
    var t = Math.max(0, (o.y - 70) / -d.y), prev = t;
    for (var i = 0; i < 600; i++) {
      var x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y <= W.heightAt(x, z)) {
        var lo = prev, hi = t;
        for (var k = 0; k < 12; k++) {
          var mid = (lo + hi) / 2;
          if (o.y + d.y * mid <= W.heightAt(o.x + d.x * mid, o.z + d.z * mid)) hi = mid; else lo = mid;
        }
        return { x: o.x + d.x * hi, y: o.y + d.y * hi, z: o.z + d.z * hi };
      }
      prev = t; t += 0.5;
    }
    return null;
  };

  // ------------------------------------------------------------ 장면 꾸미기
  W.init = function (scene, renderer) {
    W.scene = scene;
    var SKY = new THREE.Color(0x9cc3d6);
    scene.background = new THREE.Color(0x7f8f78);          // 지형 끝 너머 (평소엔 화면에 안 보임)
    scene.fog = new THREE.Fog(SKY, 200, 560);

    // 하늘빛 반사용 환경 (유리가 까맣게 보이지 않게)
    var skyScene = new THREE.Scene();
    var sg = new THREE.SphereGeometry(50, 24, 12);
    var cols = [], pos = sg.attributes.position, c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var t = (pos.getY(i) / 50 + 1) / 2;
      c.setRGB(0.45 + 0.35 * t, 0.55 + 0.33 * t, 0.6 + 0.38 * t);
      if (t < 0.48) c.setRGB(0.32, 0.38, 0.33);
      cols.push(c.r, c.g, c.b);
    }
    sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    skyScene.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    var pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(skyScene, 0.04).texture;
    scene.environmentIntensity = 0.4;
    pm.dispose();

    var hemi = new THREE.HemisphereLight(0xcfe6ff, 0x6f7f5a, 0.55);
    scene.add(hemi);
    var sun = W.sun = new THREE.DirectionalLight(0xfff0d8, 3.4);
    W.sunDir = new THREE.Vector3(0.55, 1.15, 0.6).normalize();
    sun.castShadow = true;
    if (window.KNU_SET && window.KNU_SET.touch) sun.shadow.mapSize.set(1024, 1024); else sun.shadow.mapSize.set(2048, 2048);   // 휴대폰은 그림자를 가볍게
    var sc = sun.shadow.camera;
    sc.left = -85; sc.right = 85; sc.top = 85; sc.bottom = -85; sc.near = 10; sc.far = 420;
    sc.updateProjectionMatrix();
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
    scene.add(sun); scene.add(sun.target);
    if (window.KNU_RED) window.KNU_RED(scene, sun, hemi);   // 은은한 붉은 빛 (../common/red.js)

    return new Promise(function (resolve, reject) {
      var buf = b64bytes(window.CH1_GLB).buffer;
      window.CH1_GLB = null;
      new window.GLTFLoader().parse(buf, '', function (gltf) {
        try { setupMap(gltf.scene); resolve(); } catch (e) { reject(e); }
      }, reject);
    });
  };

  function setupMap(root) {
    var scene = W.scene, meta = W.meta;
    var bmeta = {};
    meta.buildings.forEach(function (b) { bmeta[sanitize(b.name)] = b; });
    var treeAssets = {}, remove = [];
    W.faders = [];
    var hqMats = [];
    root.children.forEach(function (c) {
      var nm = c.name;
      if (/^Tree_\d+$/.test(nm)) {
        var mesh = null;
        c.traverse(function (o) { if (o.isMesh && !mesh) mesh = o; });
        if (mesh) treeAssets[parseInt(nm.slice(5), 10)] = mesh;
        remove.push(c);
        return;
      }
      var isGround = /^(Terrain|Road|Sidewalk)_/.test(nm), isHQ = /^(HQ|임시)/.test(nm), b = bmeta[nm];
      var mats = [];
      c.traverse(function (o) {
        if (!o.isMesh) return;
        o.receiveShadow = true;
        o.castShadow = !isGround;
        if (nm === 'Terrain_Outer') {                       // 결계 바깥 땅: 조금 어둡게 (전장이 눈에 띄게)
          o.material.color.setRGB(0.8, 0.82, 0.86);
          o.material.roughness = 1; o.material.metalness = 0;
          if (o.material.map) o.material.map.anisotropy = 8;
        }
        if (b) {                                            // 건물마다 재질을 따로 둠 (가릴 때 투명하게 하려고)
          o.material = o.material.clone();
          o.material.color.multiply(new THREE.Color(0.8, 0.82, 0.88));   // 젖고 그을린 느낌으로 조금 어둡게
          mats.push(o.material);
        } else if (isHQ) {
          if (hqMats.indexOf(o.material) < 0) hqMats.push(o.material);
        }
        if (o.material.map) o.material.map.anisotropy = 4;
      });
      if (b) {
        W.faders.push({ box: new THREE.Box3(new THREE.Vector3(b.bbox[0], b.base - 1, -b.bbox[3]), new THREE.Vector3(b.bbox[2], b.top, -b.bbox[1])), mats: mats, cur: 1 });
      }
    });
    remove.forEach(function (c) { root.remove(c); });
    var hb = meta.hq.bbox;
    W.hqBox = new THREE.Box3(new THREE.Vector3(hb[0], -2, -hb[3]), new THREE.Vector3(hb[2], meta.hq.top, -hb[1]));
    W.faders.push({ box: W.hqBox, mats: hqMats, cur: 1, min: 0.3 });
    window.KNU_STAGE.faders(W, root);                       // 그 밖의 건물 · 시설물도 가리면 투명해지게 (../common/stage.js)
    scene.add(root);
    W.mapRoot = root;

    // 나무: 길 위·길가의 나무는 빼서 전투가 잘 보이게 함
    var per = {};
    meta.trees.forEach(function (t, idx) {
      var x = t[0], z = -t[1];
      var nearRoad = false;
      for (var a = 0; a < 8 && !nearRoad; a++) {
        var f = W.flagAt(x + Math.cos(a * 0.785) * 3.5, z + Math.sin(a * 0.785) * 3.5);
        if (f & F_ROAD) nearRoad = true;
      }
      var rnd = (Math.sin(idx * 91.7) * 43758.5) % 1; if (rnd < 0) rnd += 1;
      var inner = W.walkable(x, z);
      if (nearRoad || (inner && rnd < 0.45)) return;
      (per[t[3]] = per[t[3]] || []).push(t);
    });
    var dummy = new THREE.Object3D();
    W.treeCount = 0;
    Object.keys(per).forEach(function (k) {
      var src = treeAssets[k], list = per[k];
      if (!src) return;
      var im = new THREE.InstancedMesh(src.geometry, src.material, list.length);
      list.forEach(function (t, i) {
        dummy.position.set(t[0], t[2], -t[1]);
        dummy.rotation.set(0, t[6], 0);
        dummy.scale.set(t[4], t[5], t[4]);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.castShadow = true; im.receiveShadow = true;
      scene.add(im); (W.treeMeshes = W.treeMeshes || []).push(im);   // 가리는 나무를 투명하게 하려고 (../common/stage.js)
      W.treeCount += list.length;
    });

    // 적이 올라오는 물웅덩이
    W.portals = {};                                            // 소환문 모델은 ../common/knung_portal.js
    Object.keys(W.spawns).forEach(function (name) { W.portals[name] = window.KNU_KP.portal(W, name, W.spawns[name]); });
    buildBarrier(scene);
    W.buildGates();
    buildRoutes(scene);
    buildPads(scene);
  }

  // ------------------------------------------------------------ 결계 (전장 둘레의 빛 벽)
  function buildBarrier(scene) {
    (W.barrierMeshes || []).forEach(function (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); });
    var poly = W.barrierPoly;
    var H = 12, pos = [], uv = [], idx = [], per = 0, k = 0;
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 1.5));
      for (var s = 0; s <= n; s++) {
        var t = s / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = W.heightAt(x, z) - 0.6;
        pos.push(x, y, z, x, y + H, z);
        uv.push(per + L * t, 0, per + L * t, 1);
        if (s) idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
        k += 2;
      }
      per += L;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    var sp = [];
    for (var nm in W.spawns) sp.push(new THREE.Vector4(W.spawns[nm].x, W.spawns[nm].z, 0, 0));
    while (sp.length < 8) sp.push(new THREE.Vector4(1e5, 1e5, 0, 0));
    W.barrierU = { uT: { value: 0 }, uP: { value: new THREE.Vector3(1e5, 0, 1e5) }, uS: { value: sp } };
    var mat = new THREE.ShaderMaterial({
      uniforms: W.barrierU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: [
        'uniform float uT; uniform vec3 uP; uniform vec4 uS[8]; varying vec2 vUv; varying vec3 vW;',
        'float hexd(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0,1.732))), p.x); }',
        'void main(){',
        '  float v = vUv.y;',
        '  vec2 p = vec2(vUv.x, v * 12.0) * 0.62;',
        '  vec2 r = vec2(1.0, 1.732), h = r * 0.5;',
        '  vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;',
        '  vec2 g = dot(a,a) < dot(b,b) ? a : b;',
        '  float edge = smoothstep(0.40, 0.49, hexd(g));',
        '  float band = exp(-pow((fract(uT * 0.16 + vUv.x * 0.003) - v) * 8.0, 2.0));',
        '  float foot = exp(-v * 9.0);',
        '  float near = smoothstep(11.0, 2.0, length(vW.xz - uP.xz));',
        '  float al = 0.1 + edge * 0.45 + band * 0.22 + foot * 0.85 + near * (0.15 + edge * 0.45);',
        '  vec3 col = mix(vec3(1.0, 0.72, 0.22), vec3(1.0, 0.93, 0.62), max(edge, foot));',
        '  for (int i = 0; i < 8; i++) {',
        '    float ds = length(vW.xz - uS[i].xy), k = smoothstep(8.0, 2.5, ds) * uS[i].z;',
        '    col = mix(col, vec3(0.35, 0.8, 1.0), k);',
        '    al *= 1.0 - k * (0.55 - 0.45 * sin(ds * 2.6 - uT * 7.0));',
        '  }',
        '  al *= pow(1.0 - v, 1.3);',
        '  gl_FragColor = vec4(col, min(al, 0.9));',
        '}'].join('\n'),
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 5; mesh.frustumCulled = false;
    scene.add(mesh);
    W.barrier = mesh;
    // 결계 안쪽 바닥의 금빛 띠 (위에서 내려다봐도 경계가 보이게)
    var cx = 0, cz = 0;
    poly.forEach(function (q) { cx += q.x / poly.length; cz += q.z / poly.length; });
    var gp = [], gu = [], gi = [], gk = 0, WD = 3.2;
    per = 0;
    for (i = 0; i < poly.length; i++) {
      a = poly[i]; b = poly[(i + 1) % poly.length];
      var L2 = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / L2, nz = (b.x - a.x) / L2, n2 = Math.max(1, Math.ceil(L2 / 1.5));
      if (nx * (cx - a.x) + nz * (cz - a.z) < 0) { nx = -nx; nz = -nz; }
      for (s = 0; s <= n2; s++) {
        var tt = s / n2, x0 = a.x + (b.x - a.x) * tt, z0 = a.z + (b.z - a.z) * tt, x1 = x0 + nx * WD, z1 = z0 + nz * WD;
        gp.push(x0, W.heightAt(x0, z0) + 0.3, z0, x1, W.heightAt(x1, z1) + 0.3, z1);
        gu.push(per + L2 * tt, 0, per + L2 * tt, 1);
        if (s) gi.push(gk - 2, gk, gk - 1, gk - 1, gk, gk + 1);
        gk += 2;
      }
      per += L2;
    }
    var gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    gg.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2));
    gg.setIndex(gi);
    var gm = new THREE.Mesh(gg, new THREE.ShaderMaterial({
      uniforms: W.barrierU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform float uT; varying vec2 vUv;',
        'void main(){',
        '  float v = vUv.y;',
        '  float line = 1.0 - smoothstep(0.0, 0.12, v);',
        '  float dash = step(0.5, fract(vUv.x / 2.4 - uT * 0.25)) * smoothstep(0.5, 0.42, abs(v - 0.55) * 2.0) * 0.35;',
        '  float al = line * 0.75 + (1.0 - v) * 0.22 + dash;',
        '  gl_FragColor = vec4(mix(vec3(1.0, 0.75, 0.25), vec3(1.0, 0.95, 0.7), line), al * (0.85 + 0.15 * sin(uT * 2.0)));',
        '}'].join('\n'),
    }));
    gm.renderOrder = 3; gm.frustumCulled = false;
    scene.add(gm);
    W.barrierMeshes = [mesh, gm];
  }
  W.buildBarrier = function () { buildBarrier(W.scene); W.buildGates(); };

  // ------------------------------------------------------------ 적 동선 화살표
  function buildRoutes(scene) {
    W.routes = {};
    Object.keys(W.lanes).forEach(function (name) {
      var pts = W.lanes[name].pts;
      if (pts.length < 2) return;
      var pos = [], uv = [], idx = [], dist = 0, wd = 1.5;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)];
        var tx = q1.x - q0.x, tz = q1.z - q0.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l * wd, nz = tx / l * wd;
        if (i) dist += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        pos.push(p.x + nx, W.heightAt(p.x + nx, p.z + nz) + 0.45, p.z + nz, p.x - nx, W.heightAt(p.x - nx, p.z - nz) + 0.45, p.z - nz);
        uv.push(dist, 0, dist, 1);
        if (i) { var k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      var u = { uT: { value: 0 }, uA: { value: 0 }, uL: { value: dist }, uC: { value: new THREE.Color(0xff5a36) } };
      var mat = new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: [
          'uniform float uT, uA, uL; uniform vec3 uC; varying vec2 vUv;',
          'void main(){',
          '  float side = abs(vUv.y - 0.5) * 2.0;',
          '  float c = fract((vUv.x + side * 1.1) / 3.2 - uT * 0.9);',
          '  float arrow = smoothstep(0.0, 0.05, c) * (1.0 - smoothstep(0.2, 0.27, c));',
          '  float edge = smoothstep(0.72, 0.9, side) * 0.6;',
          '  float ends = smoothstep(4.0, 8.0, vUv.x) * smoothstep(uL, uL - 7.0, vUv.x);',
          '  float al = (0.16 + arrow * 0.75 + edge) * (1.0 - smoothstep(0.93, 1.0, side)) * ends * uA;',
          '  gl_FragColor = vec4(mix(uC, vec3(1.0, 0.93, 0.8), arrow * 0.55), al);',
          '}'].join('\n'),
      });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.visible = false;
      scene.add(mesh);
      W.routes[name] = { mesh: mesh, u: u, want: 0, len: dist };
    });
  }
  W.showRoutes = function (lanes, a) {
    for (var k in W.routes) W.routes[k].want = lanes.indexOf(k) >= 0 ? (a === undefined ? 1 : a) : 0;
  };

  // ------------------------------------------------------------ 타워 건설 자리
  function buildPads(scene) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 256;
    var g = cv.getContext('2d');
    g.fillStyle = 'rgba(70,64,58,0.82)'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(150,140,126,0.95)'; g.beginPath(); g.arc(128, 128, 100, 0, 6.3); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 9; g.setLineDash([22, 14]);
    g.beginPath(); g.arc(128, 128, 110, 0, 6.3); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(128, 88); g.lineTo(128, 168); g.moveTo(88, 128); g.lineTo(168, 128); g.stroke();
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    W.pads.forEach(function (p) {
      var geo = new THREE.CircleGeometry(2.5, 32), a = geo.attributes.position;
      for (var i = 0; i < a.count; i++) {
        var x = p.x + a.getX(i), z = p.z - a.getY(i);
        a.setXYZ(i, x, W.heightAt(x, z) + 0.14, z);
      }
      geo.computeVertexNormals();
      var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      var m = new THREE.Mesh(geo, mat);
      m.renderOrder = 2; m.frustumCulled = false;
      scene.add(m);
      p.mesh = m; p.mat = mat;
    });
  }

  // 지켜야 하는 문 표시: 본부 현관 앞(지도 자료의 자리)이 아닌 문은 땅에 금빛 원으로 그림
  W.buildGates = function () {
    var scene = W.scene;
    (W.gateMeshes || []).forEach(function (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); });
    W.gateMeshes = [];
    if (!W.gateTex) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 256;
      var g = cv.getContext('2d'), grd = g.createRadialGradient(128, 128, 20, 128, 128, 126);
      grd.addColorStop(0, 'rgba(255,230,140,0.85)'); grd.addColorStop(0.7, 'rgba(255,190,60,0.35)'); grd.addColorStop(1, 'rgba(255,190,60,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,245,200,0.95)'; g.lineWidth = 8;
      g.beginPath(); g.arc(128, 128, 96, 0, 6.3); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 70, 0, 6.3); g.stroke();
      g.font = '900 72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(120,70,0,0.9)'; g.fillText('門', 128, 134);
      W.gateTex = new THREE.CanvasTexture(cv); W.gateTex.colorSpace = THREE.SRGBColorSpace;
    }
    W.goals.forEach(function (q) {
      if (Math.hypot(q.x - W.goal0.x, q.z - W.goal0.z) < 3) return;
      var geo = new THREE.CircleGeometry(4.5, 40), a = geo.attributes.position;
      for (var i = 0; i < a.count; i++) { var x = q.x + a.getX(i), z = q.z - a.getY(i); a.setXYZ(i, x, W.heightAt(x, z) + 0.2, z); }
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: W.gateTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.renderOrder = 3; m.frustumCulled = false;
      scene.add(m); W.gateMeshes.push(m);
    });
  };

  // 반지름 r 인 원을 땅 모양을 따라 그리는 선
  W.makeRing = function (r, color, segments) {
    var n = segments || 72;
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 3), 3));
    var line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.9, depthTest: false }));
    line.renderOrder = 10; line.frustumCulled = false;
    line.userData.r = r; line.userData.n = n;
    return line;
  };
  W.placeRing = function (line, x, z, r) {
    var n = line.userData.n, a = line.geometry.attributes.position;
    if (r !== undefined) line.userData.r = r;
    r = line.userData.r;
    for (var i = 0; i <= n; i++) {
      var t = i / n * Math.PI * 2, px = x + Math.cos(t) * r, pz = z + Math.sin(t) * r;
      a.setXYZ(i, px, W.heightAt(px, pz) + 0.35, pz);
    }
    a.needsUpdate = true;
  };

  var _r = new THREE.Ray(), _t = new THREE.Vector3(), _d = new THREE.Vector3();
  W.update = function (dt, time, camera, focus) {
    // 해 그림자가 화면을 따라다니게
    W.sun.target.position.set(focus.x, focus.y, focus.z - 8);
    W.sun.position.copy(W.sun.target.position).addScaledVector(W.sunDir, 200);
    // 크눙이를 가리는 건물과 시설물만 반투명하게 · 진지 자리의 나무와 잔해 치우기 (../common/stage.js)
    window.KNU_STAGE.fade(W, dt, camera, focus);
    // 결계: 크눙이가 다가가면 밝아지고, 적이 나오는 자리는 파랗게 일렁임
    if (W.barrierU) {
      W.barrierU.uT.value = time;
      if (G.player) W.barrierU.uP.value.set(G.player.pos.x, G.player.pos.y, G.player.pos.z);
      var si = 0;
      for (var nm in W.spawns) { W.barrierU.uS.value[si].z = W.portals[nm] ? Math.min(1, W.portals[nm].active * 1.5) : 0; si++; }
    }
    for (var rk in W.routes) {
      var ro = W.routes[rk], ua = ro.u.uA;
      ua.value += (ro.want - ua.value) * Math.min(1, dt * 4);
      if (Math.abs(ua.value - ro.want) < 0.01) ua.value = ro.want;
      ro.u.uT.value = time;
      ro.mesh.visible = ua.value > 0.01;
    }
    if (W.pads) {
      var pulse = 0.5 + 0.5 * Math.sin(time * 5);
      W.pads.forEach(function (pd) {
        pd.mesh.visible = !pd.tower;
        if (pd.tower) return;
        if (W.padMode) {
          var hov = pd === W.hoverPad;
          pd.mat.color.setRGB(hov ? 1 : 0.55, 1, hov ? 0.7 : 0.6);
          pd.mat.opacity = hov ? 1 : 0.6 + pulse * 0.35;
        } else {
          pd.mat.color.setRGB(1, 1, 1);
          pd.mat.opacity = pd === W.hoverPad ? 0.95 : 0.62;
        }
      });
    }
    for (var name in W.portals) window.KNU_KP.portalUpdate(W.portals[name], dt);
  };
})(window.CH1);
