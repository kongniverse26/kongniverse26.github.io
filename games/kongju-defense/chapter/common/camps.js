// 단과대 임시 진지(디펜스) 5종 × 5레벨, 4레벨부터 A·B 두 갈래 — 모든 챕터가 같이 쓰는 파일.
// 수치(밸런스)는 아래 K.towers(1~5레벨 기본)와 K.branches(갈래별 4·5레벨) 만 고치면 7개 챕터에 모두 반영됩니다.
// 모델: camps_models.js (블렌더 ~/Documents/디펜스건물 의 35개 진지를 GLB 로 넣어 둔 것)
(function () {
  'use strict';
  var K = window.KNU_CAMPS = {};
  K.TYPES = ['edu', 'hum', 'sci', 'art', 'nurse'];
  K.SCALE = 2.3;                        // 블렌더 1m → 게임 크기 (진지 학생 ≈ 게임 학우 크기)
  K.COLORS = { edu: '#5fd08a', hum: '#8fa8ff', sci: '#5ff0ff', art: '#ff8ad8', nurse: '#ffb3c6' };

  // ------------------------------------------------------------ 수치 (레벨 1~5 → 배열 0~4)
  // mag: 공격력 가운데 마법공격의 몫 (0 = 모두 물리공격, 1 = 모두 마법공격). 적의 방어력은 물리를, 마법저항은 마법을 줄임.
  //      어느 진지도 한쪽에만 몰지 않음 — 물리 진지도 마법이 2쯤, 마법 진지도 물리가 2쯤 섞임 (갈래마다 조금씩 다름)
  K.towers = {
    edu: {
      name: '사범대 분필 투척 진지', short: '사범대', icon: '🖍️', kind: 'arrow', mag: 0.2,
      desc: '책상 바리케이드 뒤에서 분필을 화살처럼 빠르게 던집니다. 멀리 있는 적 하나를 정확히 맞혀요 (물리 8 : 마법 2).',
      cost: [120, 100, 140, 190, 260], range: [28, 29.5, 31, 33, 35], damage: [20, 29, 41, 57, 78],
      period: [0.6, 0.56, 0.52, 0.48, 0.44],
    },
    hum: {
      name: '인사대 외국어 토론 진지', short: '인사대', icon: '📢', kind: 'bolt', mag: 0.8,
      desc: '여러 나라 말에 담긴 힘을 마법 구슬로 쏘아 보냅니다. 느리지만 한 방이 세요 (마법 8 : 물리 2) — 방어력이 높은 적에게 잘 통해요.',
      cost: [110, 100, 140, 180, 240], range: [23, 24, 25.5, 27, 29], damage: [56, 82, 116, 160, 220],
      slow: [1, 1, 1, 1, 1], slowTime: 1.6, period: [1.7, 1.6, 1.5, 1.4, 1.3],
    },
    sci: {
      name: '자과대 테슬라 실험 진지', short: '자과대', icon: '⚡', kind: 'chain', mag: 0.8,
      desc: '양동이로 만든 테슬라 코일이 번개를 쏩니다. 번개는 뒤따르는 적에게 옮겨 붙어요 (마법 8 : 물리 2).',
      cost: [140, 120, 160, 210, 280], range: [22, 23.5, 25, 27, 29], damage: [30, 44, 62, 86, 118],
      chains: [2, 3, 3, 4, 5], jump: 9, falloff: 0.8, period: [1.2, 1.1, 1.0, 0.9, 0.8],
    },
    art: {
      name: '예대 작업실 물감 진지', short: '예대', icon: '🎨', kind: 'puddle', mag: 0.3,
      desc: '새총으로 물감통을 던집니다. 터진 자리에 물감 웅덩이가 남아, 그 위의 적들이 계속 피해를 입고 느려져요. 넓은 곳을 맡아요 (물리 7 : 마법 3).',
      cost: [90, 80, 120, 160, 220], range: [24, 25.5, 27, 29, 31], damage: [16, 23, 33, 46, 62], radius: [4.6, 5, 5.4, 5.8, 6.3],
      dot: [7, 10, 14, 20, 27], dotTime: 3.2, slow: [0.8, 0.77, 0.74, 0.7, 0.66], slowTime: 0.8, period: [2.0, 1.9, 1.8, 1.7, 1.6],
    },
    nurse: {
      name: '간보대 구급 바리케이드', short: '간보대', icon: '🩹', kind: 'block', mag: 0.2,
      desc: '간호·보건 학우들이 길을 막고 싸웁니다 (물리 8 : 마법 2). 진지 근처의 크눙이와 학우들을 1초마다 치료해요.',
      cost: [110, 100, 140, 180, 240], count: [2, 3, 3, 4, 4], hp: [170, 250, 340, 450, 600], damage: [12, 18, 26, 36, 48],
      period: 0.8, respawn: 7, engage: 6.5, heal: [6, 9, 13, 18, 25], healRange: [12, 13, 14, 15, 17],
    },
  };
  // ------------------------------------------------------------ 갈래 (4레벨에서 A·B 중 하나를 고름)
  // 두 칸짜리 배열은 [4레벨, 5레벨] 값. 적지 않은 값은 위의 기본 수치를 그대로 씀.
  K.branches = {
    edu: {
      A: { skill: { id: 'pencilRain', name: '연필 소나기', cd: [17, 13], desc: '하늘에서 연필이 쏟아져 여러 적을 한꺼번에 맞힘' }, name: '연필 투석 요새', icon: '✏️', dept: '사범대', desc: '굵은 연필을 아주 멀리, 세게 날려 한 적에게 큰 피해 — 적의 방어력을 절반 무시', shot: 'pencil', mag: 0.15, pierce: 0.5, damage: [150, 215], range: [36, 40], period: [1.1, 1.0] },
      B: { skill: { id: 'bellStorm', name: '수업 끝! 종 세 번', cd: [18, 14], desc: '종을 세 번 크게 울려 넓은 둘레의 적을 거듭 기절시킴' }, name: '종소리 교실', icon: '🔔', dept: '사범대', desc: '종이 울리면 둘레의 모든 적이 피해를 입고 기절', kind: 'bell', mag: 0.35, damage: [62, 90], range: [17, 20], stun: [0.7, 1.0], period: [2.6, 2.4] },
    },
    hum: {
      A: { skill: { id: 'verdict', name: '최종 판결', cd: [18, 14], desc: '가장 튼튼한 적에게 빛의 판결 — 아주 큰 피해와 기절' }, name: '모의법정', icon: '⚖️', dept: '법학과', desc: '거대한 의사봉의 판결! 한 적에게 아주 큰 마법 피해, 그 둘레의 적에게도 절반 피해', shot: 'gavel', mag: 0.8, damage: [300, 420], splashR: [5, 5.5], period: [2.1, 2.0] },
      B: { skill: { id: 'roar', name: '진묘수의 포효', cd: [18, 14], desc: '넓은 둘레의 적이 큰 피해를 입고 거의 멈춰 섬' }, name: '백제 답사단', icon: '🏺', dept: '사학과·지리학과', desc: '진묘수의 기운으로 둘레의 모든 적에게 마법 피해를 주고 아주 느리게', kind: 'pulse', mag: 0.85, damage: [34, 46], range: [20, 23], slow: [0.45, 0.36], slowTime: 2.2, period: [1.3, 1.2] },
    },
    sci: {
      A: { skill: { id: 'overload', name: '과부하 방전', cd: [17, 13], desc: '사거리 안의 모든 적에게 한꺼번에 번개' }, name: '번개 발전소', icon: '🌩️', dept: '자과대', desc: '번개가 더 멀리, 더 많은 적에게 옮겨 붙음', mag: 0.85, damage: [98, 138], chains: [5, 7], range: [29, 32], jump: 10 },
      B: { skill: { id: 'bigBang', name: '대폭발 실험', cd: [18, 14], desc: '약품 세 병을 한꺼번에 던져 넓은 독구름을 만듦' }, name: '화학 연구소', icon: '🧪', dept: '자과대', desc: '약품을 던져 마법 피해를 주고, 남은 독구름이 계속 피해', kind: 'acid', mag: 0.7, damage: [70, 100], radius: [5.5, 6.5], range: [26, 28], period: [1.7, 1.5], dot: [16, 24], dotTime: 4 },
    },
    art: {
      A: { skill: { id: 'action', name: '레디, 액션!', cd: [17, 13], desc: '필름 통 여섯 개를 숨 쉴 틈 없이 연달아 던짐' }, name: '영화 촬영장', icon: '🎬', dept: '영상학과', desc: '필름 통을 빠르게 던져 넓은 곳에 큰 피해 (웅덩이는 짧고 느려짐 없음)', shot: 'reel', damage: [58, 80], radius: [5.4, 6], range: [31, 34], period: [1.1, 1.0], dot: [14, 20], dotTime: 2, slow: [1, 1] },
      B: { skill: { id: 'mudWave', name: '진흙 해일', cd: [19, 15], desc: '아주 넓은 진흙 늪을 만들어 적을 크게 느리게' }, name: '도자 공방', icon: '🏺', dept: '도자문화융합디자인학과', desc: '진흙 웅덩이가 오래 남아 그 위의 적을 크게 느리게', shot: 'clay', mag: 0.35, damage: [44, 60], radius: [6.4, 7.2], period: [1.9, 1.7], dot: [24, 33], dotTime: 5.5, slow: [0.52, 0.44], slowTime: 1.0 },
    },
    nurse: {
      A: { skill: { id: 'firstAid', name: '긴급 처치', cd: [20, 16], desc: '쓰러진 학우를 바로 일으키고 모두 치료, 잠깐 피해를 덜 받음' }, name: '철벽 구급대', icon: '🛡️', dept: '간호학과', desc: '큰 방패를 든 튼튼한 학우들이 버티고, 치료도 더 강함', count: [4, 5], hp: [620, 880], damage: [28, 36], heal: [26, 38], healRange: [16, 19] },
      B: { skill: { id: 'charge', name: '돌격 명령', cd: [20, 16], desc: '학우들이 7초 동안 두 배로 세게 때림' }, name: '돌격 응급팀', icon: '🚑', dept: '응급구조학과', desc: '구급대원들이 더 멀리 달려 나가 세게 때림', count: [4, 5], hp: [430, 580], damage: [58, 84], engage: 10, heal: [12, 16] },
    },
  };
  // 기본 수치에 갈래 수치를 덮어쓴 설정 (b 가 없으면 기본)
  K.config = function (type, b) {
    var base = K.towers[type], ov = b && K.branches[type][b], c = {}, k;
    if (!ov) return base;
    for (k in base) c[k] = base[k];
    for (k in ov) {
      if (Array.isArray(ov[k])) {
        var a = Array.isArray(base[k]) ? base[k].slice() : [base[k] || 0, base[k] || 0, base[k] || 0];
        a[3] = ov[k][0]; a[4] = ov[k][1]; c[k] = a;
      } else c[k] = ov[k];
    }
    return c;
  };
  // 화면 정면: 카메라가 서 있는 쪽 (config.js 의 camYaw, 도). 진지 모델의 앞은 +Z
  K.frontYaw = function (CFG) { return ((CFG && CFG.camYaw) || 0) * Math.PI / 180; };
  K.RALLY = 17;                         // 간보대 학우 자리를 진지에서 이만큼(m)까지 옮길 수 있음
  K.FREE_R = 9;                         // 보스에게 묶인 진지: 크눙이가 이만큼(m) 가까이 가면 3배 빨리 풀림
  K.BRANCH_AT = 2;                      // 레벨 3(값 2)에서 4로 올릴 때 갈라짐
  K.SKILL_AT = 3;                       // 레벨 4(값 3)부터 가끔 스킬을 씀
  function per(c, l) { return Array.isArray(c.period) ? c.period[l] : c.period; }
  // '⚔️ 물리 28 + ✨ 마법 12'
  K.atkText = function (dmg, mag) {
    mag = mag || 0;
    var m = Math.round(dmg * mag), p = Math.round(dmg) - m;
    return '⚔️ 물리 ' + p + ' + ✨ 마법 ' + m;
  };
  // 4레벨부터 쓰는 스킬 글: ' · 💥 스킬 「이름」 — 설명 (17초마다)'
  K.skillText = function (c, l) {
    var k = c.skill;
    return k && l >= K.SKILL_AT ? '\n💥 스킬 「' + k.name + '」 — ' + k.desc + ' (' + k.cd[Math.min(1, l - K.SKILL_AT)] + '초마다)' : '';
  };
  K.statText = function (c, l) { return K.statText0(c, l) + K.skillText(c, l); };
  K.statText0 = function (c, l) {
    var a = K.atkText(c.damage[l], c.mag);
    switch (c.kind) {
      case 'arrow': return a + ' (한 적) · 초당 ' + (1 / per(c, l)).toFixed(1) + '회' + (c.pierce ? ' · 방어력 ' + Math.round(c.pierce * 100) + '% 무시' : '') + ' · 사거리 ' + c.range[l];
      case 'bolt': return a + ' (한 적' + (c.splashR ? ' + 둘레 ' + c.splashR[l] : '') + ') · ' + per(c, l) + '초마다 · 사거리 ' + c.range[l];
      case 'puddle': return a + ' · 웅덩이 초당 ' + c.dot[l] + ' (' + c.dotTime + '초)' + (c.slow[l] < 1 ? ' · 느려짐 ' + Math.round((1 - c.slow[l]) * 100) + '%' : '') + ' · 범위 ' + c.radius[l] + ' · 사거리 ' + c.range[l];
      case 'pulse': return a + ' (둘레 공격) · 범위 ' + c.range[l] + ' · 느려짐 ' + Math.round((1 - c.slow[l]) * 100) + '%';
      case 'bell': return a + ' (둘레 공격) · 범위 ' + c.range[l] + ' · 기절 ' + c.stun[l] + '초 · ' + per(c, l) + '초마다';
      case 'acid': return a + ' · 독구름 초당 ' + c.dot[l] + ' (' + c.dotTime + '초) · 범위 ' + c.radius[l] + ' · 사거리 ' + c.range[l];
      case 'chain': return a + ' (번개) · 옮겨 붙기 ' + c.chains[l] + '번 · 사거리 ' + c.range[l];
      default: return '학우 ' + c.count[l] + '명 · 체력 ' + c.hp[l] + ' · ' + a + ' · 치료 초당 ' + c.heal[l];
    }
  };
  // 이 스테이지에서 올릴 수 있는 최고 레벨 (1~5). 1스테이지 1 · 2스테이지 3 · 3스테이지 4 · 4스테이지부터 5
  K.cap = function () { var F = window.KNU_FOES; return (F && F.CAP && F.CAP[F.chapter]) || 5; };

  // ------------------------------------------------------------ 모델 (GLB 35개 + 길목에 나가는 간보대 학우 읽기)
  K.models = null;
  K.ANIM = null;
  K.load = function (THREE, GLTFLoader) {
    K.ANIM = window.KNU_CAMP_ANIM || {};
    var data = window.KNU_CAMP_GLB, loader = new GLTFLoader(), out = {}, jobs = [];
    if (!data) return Promise.reject(new Error('../common/camps_models.js 을(를) 읽지 못함'));
    var sets = { fighter: window.KNU_FIGHTER_GLB || [] };
    K.TYPES.forEach(function (k) { sets[k] = data[k]; });
    Object.keys(sets).forEach(function (k) {
      out[k] = [];
      sets[k].forEach(function (b64, i) {
        jobs.push(new Promise(function (res, rej) {
          var bin = atob(b64), buf = new Uint8Array(bin.length);
          for (var j = 0; j < bin.length; j++) buf[j] = bin.charCodeAt(j);
          loader.parse(buf.buffer, '', function (gltf) {
            var s = gltf.scene;
            s.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
            var box = new THREE.Box3().setFromObject(s);
            out[k][i] = { scene: s, top: box.max.y, r: Math.max(box.max.x, -box.min.x, box.max.z, -box.min.z) };
            res();
          }, rej);
        }));
      });
    });
    return Promise.all(jobs).then(function () { K.models = out; window.KNU_CAMP_GLB = window.KNU_FIGHTER_GLB = null; });   // 다 읽은 글자 자료는 메모리에서 비움
  };
  // 모델 차례: 1, 2, 3, 4A, 5A, 4B, 5B
  K.vidx = function (level, branch) { level = Math.min(4, level || 0); return level < 3 ? level : level + (branch === 'B' ? 2 : 0); };
  K.model = function (type, level, branch) {
    var THREE = window.THREE, lv = K.vidx(level, branch), src = K.models[type][lv];
    var g = new THREE.Group(), c = src.scene.clone(true);
    c.scale.setScalar(K.SCALE); g.add(c);
    var info = (K.ANIM[type] || [])[lv] || {}, rig = { students: [], weapons: [], byName: {} };
    function v3(a) { return a ? new THREE.Vector3(a[0], a[1], a[2]) : null; }
    c.traverse(function (o) {
      if (info[o.name]) { o.userData.base = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }; rig.byName[o.name] = o; }
    });
    Object.keys(info).forEach(function (name, i) {
      var a = info[name], o = rig.byName[name];
      if (!o) return;
      if (a.kind === 'student') {
        rig.students.push({ body: o, armL: rig.byName[name + '_l'], armR: rig.byName[name + '_r'], role: a.role, axis: v3(a.axis).normalize(),
          hand: v3((info[name + '_r'] || {}).hand) || new THREE.Vector3(0, -0.3, 0), t: 99, phase: i * 1.7, yaw: 0, yaw0: 0 });
        var sx = rig.students[rig.students.length - 1]; sx.yaw0 = Math.atan2(-sx.axis.z, sx.axis.x);   // 몸을 숙이는 축에서 '앞'을 구함
      } else if (a.kind === 'weapon') {
        rig.weapons.push({ node: o, act: a.act, axis: a.axis ? v3(a.axis).normalize() : null, dir: v3(a.dir), size: a.size || 1,
          muzzle: v3(a.muzzle), ammo: rig.byName[name + '_ammo'] || null, t: 99 });
      }
    });
    return { group: g, figs: [], top: src.top * K.SCALE, r: src.r * K.SCALE, rig: rig };
  };

  // 길목에 나가 싸우는 간보대 학우 (진지에 서 있는 학생과 같은 모습)
  K.fighter = function (level, branch, idx) {
    var THREE = window.THREE, src = K.models.fighter[K.vidx(level, branch)], n = 0, g = new THREE.Group();
    while (src.scene.getObjectByName('f' + n)) n++;
    var nm = 'f' + (idx % n), body = src.scene.getObjectByName(nm).clone(true), r = { group: g, body: body };
    body.position.set(0, 0, 0);
    var hold = new THREE.Group(); hold.scale.setScalar(K.SCALE); hold.add(body); g.add(hold);
    [['armL', '_l'], ['armR', '_r'], ['legL', '_legL'], ['legR', '_legR']].forEach(function (p) { r[p[0]] = body.getObjectByName(nm + p[1]); });
    return r;
  };

  // ------------------------------------------------------------ 공격 모션 (키프레임: [초, 값] — 사이는 부드럽게 이음)
  function curve(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        var a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]);
        u = u * u * (3 - 2 * u);
        return a[1] + (b[1] - a[1]) * u;
      }
    }
    return keys[keys.length - 1][1];
  }
  // 팔: + 는 뒤로, - 는 앞/위로.  몸: + 는 앞으로 숙임.  hop: 위로 뜀(m)
  // twist: 몸을 옆으로 비틂(+ 는 왼쪽으로)
  var ROLE = {
    throw: { R: 0.3, armR: [[0, 0], [0.1, 1.4], [0.2, 3.0], [0.3, -2.3], [0.42, -1.0], [0.56, -1.5], [0.9, 0]], armL: [[0, 0], [0.2, -1.5], [0.3, 1.0], [0.5, 0.4], [0.85, 0]],
      body: [[0, 0], [0.2, -0.46], [0.3, 0.6], [0.44, 0.28], [0.9, 0]], hop: [[0, 0], [0.2, 0], [0.3, 0.3], [0.46, 0]], twist: [[0, 0], [0.2, -0.55], [0.32, 0.45], [0.9, 0]] },
    lever: { R: 0.22, armR: [[0, 0], [0.1, -1.6], [0.22, 1.1], [0.34, 0.5], [0.8, 0]], armL: [[0, 0], [0.1, -1.6], [0.22, 1.1], [0.34, 0.5], [0.8, 0]],
      body: [[0, 0], [0.1, 0.42], [0.22, -0.4], [0.36, -0.12], [0.8, 0]], hop: [[0, 0], [0.14, 0], [0.24, 0.22], [0.38, 0]] },
    shout: { R: 0.18, armR: [[0, 0], [0.1, -0.7], [0.5, -0.6], [0.85, 0]], armL: [[0, 0], [0.12, -2.8], [0.3, -2.3], [0.5, -2.7], [0.9, 0]],
      body: [[0, 0], [0.08, -0.3], [0.18, 0.5], [0.5, 0.38], [0.9, 0]], hop: [[0, 0], [0.1, 0], [0.2, 0.2], [0.34, 0]] },
    pump: { R: 0.15, armR: [[0, 0], [0.12, 0.9], [0.25, -0.6], [0.4, 0.9], [0.55, -0.6], [0.85, 0]], armL: [[0, 0], [0.15, -2.9], [0.6, -2.6], [0.95, 0]],
      hop: [[0, 0], [0.12, 0.26], [0.25, 0], [0.4, 0.26], [0.55, 0], [0.68, 0.12], [0.8, 0]] },
    zap: { R: 0.12, armR: [[0, 0], [0.1, -1.4], [0.35, -1.2], [0.8, 0]], armL: [[0, 0], [0.1, 0.9], [0.8, 0]], body: [[0, 0], [0.06, -0.2], [0.12, 0.42], [0.35, 0.28], [0.8, 0]], shake: 0.45 },
    pull: { R: 0.23, armR: [[0, 0], [0.16, 1.4], [0.23, -1.0], [0.36, -0.3], [0.7, 0]], armL: [[0, 0], [0.16, 1.4], [0.23, -1.0], [0.36, -0.3], [0.7, 0]],
      body: [[0, 0], [0.16, -0.44], [0.23, 0.34], [0.4, 0.1], [0.7, 0]], hop: [[0, 0], [0.2, 0], [0.28, 0.18], [0.4, 0]] },
    toss: { R: 0.3, armR: [[0, 0], [0.18, 1.7], [0.3, -2.4], [0.44, -1.2], [0.8, 0]], armL: [[0, 0], [0.18, 0.5], [0.3, -0.8], [0.8, 0]],
      body: [[0, 0], [0.18, -0.3], [0.3, 0.44], [0.46, 0.2], [0.8, 0]], hop: [[0, 0], [0.22, 0], [0.32, 0.26], [0.46, 0]] },
    cheer: { R: 0.15, armR: [[0, 0], [0.15, -3.0], [0.3, -2.2], [0.45, -3.0], [0.6, -2.2], [0.9, 0]], armL: [[0, 0], [0.15, -3.0], [0.3, -2.2], [0.45, -3.0], [0.6, -2.2], [0.9, 0]],
      hop: [[0, 0], [0.15, 0.32], [0.3, 0], [0.45, 0.32], [0.6, 0], [0.72, 0.14], [0.84, 0]] },
  };
  // 방패로 밀치기 / 주먹·망치로 때리기 (진지 안 학생과 길목에 나간 학우가 같이 씀)
  ROLE.guard = { R: 0.2, armR: [[0, 0], [0.14, -1.7], [0.28, 0.9], [0.42, 0.3], [0.7, 0]], armL: [[0, 0], [0.1, 0.6], [0.2, -0.6], [0.65, 0]], body: [[0, 0], [0.1, -0.24], [0.2, 0.44], [0.36, 0.16], [0.7, 0]] };
  ROLE.smash = { R: 0.2, armR: [[0, 0], [0.12, 1.3], [0.22, -1.1], [0.42, 0]], armL: [[0, 0], [0.24, 0], [0.34, 1.3], [0.44, -1.1], [0.72, 0]], body: [[0, 0], [0.12, -0.24], [0.22, 0.4], [0.34, 0.1], [0.44, 0.4], [0.78, 0]] };
  var WEAP = {
    gavel: { R: 0.32, rot: [[0, 0], [0.2, -0.8], [0.32, 0.95], [0.38, 0.74], [0.48, 0.9], [0.6, 0.8], [1.1, 0]] },    // 의사봉: 높이 들었다가 내리치고 한 번 더 튐
    horn: { R: 0.15, scale: [[0, 1], [0.1, 1.5], [0.2, 0.95], [0.3, 1.2], [0.45, 1]] },
    catapult: { R: 0.24, rot: [[0, 0], [0.16, -1.5], [0.24, 0.5], [0.33, -0.12], [0.42, 0.18], [0.52, -0.05], [0.65, 0]] },   // 뒤로 한껏 당겼다가 튕기고 떨림
    sling: { R: 0.23, move: [[0, 0], [0.18, 0.5], [0.23, -0.24], [0.32, 0.1], [0.4, -0.05], [0.55, 0]] },
    pulse: { R: 0.15, scale: [[0, 1], [0.1, 1.75], [0.2, 0.9], [0.3, 1.2], [0.45, 1]] },
    tesla: { R: 0.1, scale: [[0, 1], [0.08, 2.4], [0.18, 0.9], [0.28, 1.4], [0.45, 1]] },
    recoil: { R: 0.06, move: [[0, 0], [0.06, 0.3], [0.2, -0.05], [0.45, 0]] },
  };
  K.ROLE = ROLE; K.WEAP = WEAP;
  var _q = null, _v = null, _q2 = null, _up = null;
  function wrapA(a) { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; }
  // look: 지금 노리는 적의 자리(월드 좌표) — 진지 안 학우들이 그쪽으로 몸을 돌림. 없으면 제자리(앞)로 돌아옴
  K.animate = function (rig, dt, time, look) {
    var THREE = window.THREE;
    if (!_q) { _q = new THREE.Quaternion(); _v = new THREE.Vector3(); _q2 = new THREE.Quaternion(); _up = new THREE.Vector3(0, 1, 0); }
    rig.students.forEach(function (s) {
      s.t += dt;
      var want = 0;
      if (look && s.body.parent) {
        _v.set(look.x, look.y || 0, look.z); s.body.parent.worldToLocal(_v);
        var bp = s.body.userData.base.p, lx = _v.x - bp.x, lz = _v.z - bp.z;
        if (lx * lx + lz * lz > 0.0001) want = wrapA(Math.atan2(lx, lz) - s.yaw0);
      }
      s.yaw += wrapA(want - s.yaw) * Math.min(1, dt * 7);
      var r = ROLE[s.role] || ROLE.cheer, act = s.t < 1.2, t = s.t, b = s.body.userData.base;
      var idle = Math.sin(time * 2.4 + s.phase);
      var bodyA = act && r.body ? curve(r.body, t) : 0, hop = act && r.hop ? curve(r.hop, t) : 0, tw = act && r.twist ? curve(r.twist, t) : 0;
      if (act && r.shake && t < r.shake) bodyA += Math.sin(t * 90) * 0.05;
      s.body.quaternion.copy(b.q).premultiply(_q.setFromAxisAngle(s.axis, bodyA)).premultiply(_q2.setFromAxisAngle(_up, s.yaw + tw));
      s.body.position.copy(b.p); s.body.position.y += hop + idle * 0.012;
      [['armR', 1], ['armL', -1]].forEach(function (k) {
        var arm = s[k[0]]; if (!arm) return;
        var a = act && r[k[0]] ? curve(r[k[0]], t) : idle * 0.05 * k[1];
        arm.quaternion.copy(arm.userData.base.q).premultiply(_q.setFromAxisAngle(s.axis, a));
      });
    });
    rig.weapons.forEach(function (w) {
      w.t += dt;
      if (w.act === 'spin') { w.node.quaternion.copy(w.node.userData.base.q).premultiply(_q.setFromAxisAngle(_v.set(0, 1, 0), time * 0.8)); return; }   // 지구본·물레·고리
      var d = WEAP[w.act], t = w.t, b = w.node.userData.base, act = t < 1.4;
      if (!d) return;
      if (d.rot && w.axis) w.node.quaternion.copy(b.q).premultiply(_q.setFromAxisAngle(w.axis, act ? curve(d.rot, t) : 0));
      if (d.move && w.dir) w.node.position.copy(b.p).addScaledVector(w.dir, (act ? curve(d.move, t) : 0) * w.size);
      if (d.scale) { var sc = act ? curve(d.scale, t) : 1; w.node.scale.copy(b.s).multiplyScalar(sc); }
      if (w.act === 'tesla') w.node.rotation.y = time * 1.5;      // 꼭대기 번개 팔이 천천히 돎
      if (w.ammo) w.ammo.visible = !(t > d.R && t < 1.0);
    });
  };
  // 날아가는 것 모양
  K.PAINTS = [0xe8604a, 0x3fa7a0, 0xe0a83a, 0x6a6fd0];      // 물감 색 (산호 · 청록 · 겨자 · 남보라) — 차례로 돌려 씀
  K.mesh = function (kind, col) {
    var THREE = window.THREE, g = new THREE.Group();
    function put(geo, opt, x, y, z) { var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(opt)); m.material.userData.own = true; m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    if (kind === 'chalk') {                                   // 분필 한 자루 (앞 = +Z)
      put(new THREE.CylinderGeometry(0.16, 0.2, 1.5, 8), { color: 0xffffff, emissive: 0x777777 }).rotation.x = Math.PI / 2;
      g.userData.color = 0xffffff;
    } else if (kind === 'pencil') {                           // 굵은 연필 (앞 = +Z)
      put(new THREE.CylinderGeometry(0.26, 0.26, 2.6, 6), { color: 0xf2c230, roughness: 0.5 }).rotation.x = Math.PI / 2;
      put(new THREE.ConeGeometry(0.26, 0.6, 6), { color: 0xe9c9a0 }, 0, 0, 1.6).rotation.x = Math.PI / 2;
      put(new THREE.ConeGeometry(0.1, 0.24, 6), { color: 0x2a2a2a }, 0, 0, 1.82).rotation.x = Math.PI / 2;
      put(new THREE.CylinderGeometry(0.27, 0.27, 0.3, 6), { color: 0xe88a9a }, 0, 0, -1.4).rotation.x = Math.PI / 2;
      g.userData.color = 0xf2c230;
    } else if (kind === 'orb' || kind === 'gavel') {          // 말의 힘이 담긴 마법 구슬 / 판결의 빛
      var oc = kind === 'gavel' ? 0xffd75a : 0xa58cff;
      put(new THREE.SphereGeometry(kind === 'gavel' ? 0.75 : 0.55, 14, 10), { color: 0xffffff, emissive: oc, emissiveIntensity: 1.4, roughness: 0.2 });
      put(new THREE.SphereGeometry(kind === 'gavel' ? 1.15 : 0.9, 12, 8), { color: oc, emissive: oc, emissiveIntensity: 0.6, transparent: true, opacity: 0.35, depthWrite: false });
      g.userData.color = oc;
    } else if (kind === 'reel') {                             // 영화 필름 통
      put(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 18), { color: 0xc9ced6, metalness: 0.4, roughness: 0.35 });
      put(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 18), { color: 0x17181d, roughness: 0.6 });
      put(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10), { color: 0xffc83a });
    } else if (kind === 'clay') {                             // 진흙 덩이
      var c = put(new THREE.SphereGeometry(0.5, 10, 8), { color: 0x9c6a48, roughness: 0.9 }); c.scale.set(1.1, 0.9, 1);
      put(new THREE.SphereGeometry(0.28, 8, 6), { color: 0x7d5238, roughness: 0.9 }, 0.35, 0.2, 0.1);
    } else if (kind === 'flask') {                            // 약품 플라스크
      put(new THREE.SphereGeometry(0.5, 14, 10), { color: 0x8dff5a, emissive: 0x3f9a1e, roughness: 0.15, transparent: true, opacity: 0.88 });
      put(new THREE.CylinderGeometry(0.15, 0.18, 0.55, 10), { color: 0xe8fff0, roughness: 0.15, transparent: true, opacity: 0.7 }, 0, 0.62, 0);
      put(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 10), { color: 0x8a5a33 }, 0, 0.92, 0);
    } else {                                                  // 물감통
      col = col || K.PAINTS[0];
      put(new THREE.CylinderGeometry(0.42, 0.38, 0.7, 12), { color: 0xd9dde3, metalness: 0.5, roughness: 0.35 });
      put(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 12), { color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.25 }, 0, 0.36, 0);
      put(new THREE.SphereGeometry(0.2, 8, 6), { color: col, roughness: 0.25 }, 0.3, 0.1, 0.25);
      g.userData.color = col;
    }
    if (kind === 'reel') g.userData.color = 0x3a3d48;          // 웅덩이 색: 필름 조각 / 진흙
    if (kind === 'clay') g.userData.color = 0x8a5c3e;
    return g;
  };
  K.slow = function (e, mul, t) {
    if (!e.alive || e.cfg.slowImmune) return;   // 물뱀은 안 느려짐
    if (e.cfg.boss) mul = 1 - (1 - mul) * 0.5;
    e.slowMul = e.slowT > 0 ? Math.min(e.slowMul, mul) : mul;
    e.slowT = Math.max(e.slowT || 0, t);
  };

  // ------------------------------------------------------------ 타워(진지) — 각 챕터 entities.js 에서 K.makeTower(G, Blocker) 로 만듦
  function magOf(c, pj) { pj.mag = c.mag || 0; return pj; }      // 발사체에 마법 몫을 적어 둠
  K.makeTower = function (G, Blocker) {
    var THREE = window.THREE, W = G.World, FX = G.FX, CFG = G.CFG, M = G.Models, U = G.util;
    var seedN = 1;
    function bolt(a, b, lv) {
      lv = lv || 0;
      var pts = [], n = 8;
      for (var i = 0; i <= n; i++) {
        var t = i / n, j = (i === 0 || i === n) ? 0 : 1.1 + lv * 0.12;
        pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t + (Math.random() - 0.5) * j, a.y + (b.y - a.y) * t + (Math.random() - 0.5) * j, a.z + (b.z - a.z) * t + (Math.random() - 0.5) * j));
      }
      // 굵은 빛줄기(레벨이 오를수록 굵어짐) + 가는 흰 심
      var geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 16, 0.09 + lv * 0.055, 5, false);
      var mat = new THREE.MeshBasicMaterial({ color: lv >= 3 ? 0xd8fbff : 0x9ff4ff, transparent: true, depthWrite: false, toneMapped: false });
      var line = new THREE.Mesh(geo, mat); line.renderOrder = 6;
      G.scene.add(line);
      pts.forEach(function (p, k) {
        FX.emit({ x: p.x, y: p.y, z: p.z, life: 0.25 + lv * 0.03, s0: 0.7 + lv * 0.22, s1: 0, color: 0x7ff4ff, a: 0.9 });
        if (lv >= 2 && k % 2) FX.emit({ x: p.x, y: p.y, z: p.z, vy: 3, life: 0.35, s0: 0.3, s1: 0, color: 0xffffff, a: 0.9 });
      });
      if (lv >= 3) FX.burst(b.x, b.y, b.z, 5 + lv, { sp0: 2, sp1: 7, up0: 0, up1: 4, s0: 0.35, s1: 0, color: [0xffffff, 0x7ff4ff, 0xfff27a], a: 0.9, grav: -2, life0: 0.15, life1: 0.4 });
      G.projectiles.push({
        dead: false, t: 0.2,
        update: function (dt) { this.t -= dt; mat.opacity = Math.max(0, this.t / 0.2) * (Math.random() < 0.3 ? 0.5 : 1); if (this.t <= 0) this.kill(); },
        kill: function () { if (this.dead) return; this.dead = true; G.scene.remove(line); geo.dispose(); mat.dispose(); },
      });
    }

    // 땅에 남는 것: 화학 연구소의 독구름 / 예대의 물감 웅덩이. o = { color, opacity, puff(피어오르는 색), slow, slowTime, key(같은 종류끼리는 겹쳐도 피해가 한 번만) }
    function pool(tower, x, y, z, r, dps, time, o) {
      o = o || {};
      var geo = new THREE.CircleGeometry(r, 28), a = geo.attributes.position, wob = o.blob ? Math.random() * 6 : 0;
      for (var i = 0; i < a.count; i++) {
        var gx = a.getX(i), gy = a.getY(i), k = 1;
        if (o.blob && i > 0) { var an = Math.atan2(gy, gx); k = 0.86 + 0.1 * Math.sin(an * 3 + wob) + 0.07 * Math.sin(an * 7 + wob * 2); }   // 가장자리가 울퉁불퉁한 웅덩이
        var px = x + gx * k, pz = z - gy * k; a.setXYZ(i, px, W.heightAt(px, pz) + 0.18, pz);
      }
      var op = o.opacity || 0.3;
      var mat = new THREE.MeshBasicMaterial({ color: o.color || 0x7be04a, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      var m = new THREE.Mesh(geo, mat); m.renderOrder = 2; m.frustumCulled = false; G.scene.add(m);
      G.projectiles.push({
        dead: false, t: time, tick: 0.25, puff: 0,
        update: function (dt) {
          this.t -= dt; this.tick -= dt; this.puff -= dt;
          mat.opacity = op * Math.min(1, Math.max(0, this.t));
          if (this.puff <= 0 && o.puff) {
            this.puff = 0.1; var q = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r * 0.9;
            FX.emit({ x: x + Math.cos(q) * d, y: y + 0.4, z: z + Math.sin(q) * d, vy: 1.6, life: 0.9, s0: 0.9, s1: 0.2, color: o.puff, a: 0.5 });
          }
          if (this.tick <= 0) {
            this.tick += 0.5;
            var now = G.state.time;
            G.enemies.slice().forEach(function (e) {
              var rr = r + e.radius * 0.5;
              if (!e.alive || e.state === 'emerge' || U.d2(e.pos, { x: x, z: z }) > rr * rr) return;
              if (o.slow && o.slow < 1) K.slow(e, o.slow, o.slowTime || 0.8);
              if (o.key) { if (now - (e[o.key] === undefined ? -9 : e[o.key]) < 0.45) return; e[o.key] = now; }
              e.hurt(dps * 0.5, tower);
            });
          }
          if (this.t <= 0) this.kill();
        },
        kill: function () { if (this.dead) return; this.dead = true; G.scene.remove(m); geo.dispose(); mat.dispose(); },
      });
    }
    // 적을 곧장 쫓아가는 것: 분필·연필(화살처럼) / 마법 구슬. o = { speed, trail(꼬리 색), point(날아가는 쪽을 봄), spin, src(피해 종류), dmg, onHit }
    function homing(from, tg, mesh, o) {
      G.scene.add(mesh); mesh.position.copy(from);
      var x = from.x, y = from.y, z = from.z, tx = tg.pos.x, ty = tg.pos.y + (tg.hitY || 1.2), tz = tg.pos.z, tr = 0;
      if (o.point) mesh.lookAt(tx, ty, tz);
      G.projectiles.push({
        dead: false,
        update: function (dt) {
          if (tg.alive) { tx = tg.pos.x; ty = tg.pos.y + (tg.hitY || 1.2); tz = tg.pos.z; }
          var dx = tx - x, dy = ty - y, dz = tz - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), step = o.speed * dt;
          if (d <= step + 0.6) {
            if (tg.alive) { tg.hurt(o.dmg, o.src); if (o.onHit) o.onHit(tg, tx, ty, tz); }
            else if (o.onMiss) o.onMiss(tx, ty, tz);
            this.kill(); return;
          }
          x += dx / d * step; y += dy / d * step; z += dz / d * step;
          mesh.position.set(x, y, z);
          if (o.point) mesh.lookAt(tx, ty, tz); else if (o.spin) { mesh.rotation.y += dt * o.spin; mesh.rotation.x += dt * o.spin * 0.7; }
          tr -= dt;
          if (o.sparkle && Math.random() < o.sparkle) FX.emit({ x: x + FX.rnd(-0.7, 0.7), y: y + FX.rnd(-0.7, 0.7), z: z + FX.rnd(-0.7, 0.7), life: 0.3, s0: 0.28, s1: 0, color: o.sparkCol || 0xffffff, a: 0.95 });
          if (o.trail !== undefined && tr <= 0) { tr = 0.035; FX.emit({ x: x, y: y, z: z, life: o.trailLife || 0.22, s0: o.trailSize || 0.3, s1: 0, color: o.trail, a: 0.75 }); }
        },
        kill: function () {
          if (this.dead) return; this.dead = true; G.scene.remove(mesh);
          mesh.traverse(function (q) { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } });
        },
      });
    }

    // 간보대 학우: 챕터의 길막 학우와 똑같이 싸우되, 모습·수치는 진지 레벨과 갈래를 따름
    function Medic(tower, idx) { Blocker.call(this, tower, idx); this.radius = 1.0; this.hitY = 2.6; this.barY = 6.4; }
    Medic.prototype = Object.create(Blocker.prototype);
    Medic.prototype.applyLevel = function (full) {
      var t = this.tower, c = t.cfg, l = t.level, ratio = full ? 1 : this.hp / this.maxHp, key = K.vidx(l, t.branch);
      this.cfg = c; this.maxHp = c.hp[l]; this.hp = this.maxHp * ratio; this.dmg = this.dmg0 = c.damage[l];
      if (this.bodyKey === key) return;
      this.bodyKey = key;
      var old = this.group, f = K.fighter(l, t.branch, this.idx), piv = function () { return { rotation: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 } }; };
      G.scene.remove(old);
      f.group.position.copy(old.position); f.group.rotation.y = old.rotation.y; f.group.visible = old.visible;
      this.group = f.group; this.fig = f; G.scene.add(this.group);
      this.rig = { group: f.group, root: piv(), torso: piv(), head: piv(), legL: piv(), legR: piv(), armL: piv(), armR: piv(), book: {} };   // 책 던지는 기본 동작은 쓰지 않음
      this.hitT = 9; this.role = ROLE[l >= 3 && t.branch === 'A' ? 'guard' : 'smash'];
    };
    Medic.prototype.setHome = function () {
      // 건설 자리에 딸린 길목(적의 길 위)에 나가, 적이 오는 쪽을 보고 줄지어 섬
      var t = this.tower, b = t.rally || { x: t.pos.x, z: t.pos.z }, f = W.flowDir(b.x, b.z, { x: 0, z: 0 }), n = t.cfg.count[t.level];
      var ux = -f.x, uz = -f.z, off = (this.idx - (n - 1) / 2) * 2.6, fwd = (t.rally ? 0.8 : 2.2) + (n > 3 && this.idx % 2 ? 1.6 : 0);
      this.home = W.nearestWalkable(b.x + ux * fwd - uz * off, b.z + uz * fwd + ux * off, 4) || { x: b.x, z: b.z };
      this.face = Math.atan2(ux, uz);
    };
    Medic.prototype.hurt = function (dmg) {
      if (!this.alive) return;
      if (this.shieldT > 0) dmg *= 0.35;                      // 긴급 처치 (철벽 구급대 스킬)
      this.hp -= dmg;
      FX.text(this.pos.x, this.pos.y + 6, this.pos.z, '-' + Math.round(dmg), '#ff9f9f', 12);
      if (this.hp <= 0) {
        this.alive = false; this.respawnT = this.cfg.respawn; this.target = null; this.group.visible = false;
        FX.burst(this.pos.x, this.pos.y + 2, this.pos.z, 14, { sp0: 1, sp1: 4, up0: 1, up1: 4, s0: 0.6, s1: 0.1, color: [0xffffff, 0xffb3c6], a: 0.8, grav: -3, life0: 0.3, life1: 0.7 });
      }
    };
    Medic.prototype.update = function (dt, time) {
      var sw = this.swing;
      if (this.shieldT > 0) { this.shieldT -= dt; if (this.alive && Math.random() < dt * 8) FX.emit({ x: this.pos.x + FX.rnd(-1, 1), y: this.pos.y + FX.rnd(0.5, 5), z: this.pos.z + FX.rnd(-1, 1), vy: 2, life: 0.5, s0: 0.35, s1: 0, color: 0x7dffb0, a: 0.8 }); }
      if (this.rageT > 0) { this.rageT -= dt; if (this.alive && Math.random() < dt * 10) FX.emit({ x: this.pos.x + FX.rnd(-0.8, 0.8), y: this.pos.y + FX.rnd(1, 5.5), z: this.pos.z + FX.rnd(-0.8, 0.8), vy: 3.5, life: 0.4, s0: 0.4, s1: 0, color: Math.random() < 0.5 ? 0xff8a5a : 0xffd75a, a: 0.9 }); }
      this.dmg = this.dmg0 * (this.rageT > 0 ? 2 : 1);        // 돌격 명령 (돌격 응급팀 스킬)
      Blocker.prototype.update.call(this, dt, time);
      if (!this.alive) return;
      if (this.swing > 0 && (sw <= 0 || this.swing < sw)) this.hitT = 0; else this.hitT += dt;     // 새로 때리기 시작
      var f = this.fig, r = this.role, t = this.hitT, on = t < 0.75, mv = this.moving, s = Math.sin(this.walk) * mv, idle = Math.sin(time * 2.4 + this.idx * 1.7);
      f.legL.rotation.x = s * 0.75; f.legR.rotation.x = -s * 0.75;
      f.armL.rotation.x = -s * 0.3 + idle * 0.04 + (on ? curve(r.armL, t) : 0);
      f.armR.rotation.x = s * 0.3 - idle * 0.04 + (on ? curve(r.armR, t) : 0);
      f.body.rotation.x = mv * 0.08 + (on ? curve(r.body, t) : 0);
      f.body.position.y = Math.abs(Math.sin(this.walk)) * 0.07 * mv;
    };

    function Tower(type, x, z, pad) {
      this.type = type; this.cfg = CFG.towers[type]; this.level = 0; this.branch = null; this.seed = seedN++;
      this.pad = pad || null; this.rally = pad ? pad.rally : null;
      this.pos = { x: x, y: W.heightAt(x, z), z: z };
      this.spent = this.cfg.cost[0]; this.cd = 0.3; this.units = []; this.healT = 1;
      this.group = new THREE.Group();
      this.group.position.set(x, this.pos.y, z);
      this.group.rotation.y = K.frontYaw(CFG);              // 진지 앞쪽이 화면 정면(카메라 쪽)을 봄 — 안의 학우들은 적 쪽으로 몸을 돌림
      this.setModel();
      G.scene.add(this.group);
      this.build = 0;
      if (this.cfg.kind === 'block') this.syncUnits();
      FX.ring(x, z, 3.5, 0xffffff, 0.45);
      FX.burst(x, this.pos.y + 0.5, z, 18, { sp0: 1, sp1: 5, up0: 1, up1: 4, s0: 0.6, s1: 1.4, color: [0xd8cdb8, 0xb9ad9a], a: 0.5, grav: -1, drag: 3 });
    }
    var P = Tower.prototype;
    P.setModel = function () {
      if (this.model) this.group.remove(this.model.group);
      this.model = K.model(this.type, this.level, this.branch);
      this.group.add(this.model.group);
      this.figs = this.model.figs;
      this.rig = this.model.rig || { students: [], weapons: [] };
      this.pend = []; this.turn = 0;
    };
    // 누가 쏠지: 투석기/새총과 던지는 학생이 번갈아 가며
    P.shooters = function () {
      var r = this.rig, out = [], role = this.cfg.kind === 'acid' ? 'toss' : 'throw';
      r.weapons.forEach(function (w) { if (w.act === 'catapult' || w.act === 'sling' || (w.act === 'recoil' && w.muzzle)) out.push({ w: w }); });
      r.students.forEach(function (s) { if (s.role === role) out.push({ s: s }); });
      return out;
    };
    P.worldOf = function (o, local) {
      this.group.updateMatrixWorld(true);
      var v = local ? local.clone() : new THREE.Vector3();
      return local ? o.localToWorld(v) : o.getWorldPosition(v);
    };
    P.later = function (t, fn) { this.pend.push({ t: t, fn: fn }); };
    // 진지 전체의 움찔: R 초 동안 웅크렸다가 쏘는 순간 위로 튕기고 출렁이며 가라앉음. power: 세기 (스킬은 크게)
    P.kick = function (R, power) { this.kickT = 0; this.kickR = Math.max(0.05, R); this.kickP = power || 1; };
    P.kickUpdate = function (dt) {
      var g = this.model.group;
      if (this.kickT === undefined) return;
      var t = this.kickT += dt, R = this.kickR, p = this.kickP * (0.75 + this.level * 0.08), sy = 1;
      if (t < R) sy = 1 - 0.09 * p * (t / R);                                        // 웅크림
      else { var u = t - R; sy = 1 + 0.13 * p * Math.exp(-u * 9) * Math.cos(u * 26) - 0.09 * p * Math.exp(-u * 30); }
      if (t > R + 0.7) { this.kickT = undefined; sy = 1; }
      g.scale.set(1 + (1 - sy) * 0.6, sy, 1 + (1 - sy) * 0.6);
    };
    // 기 모으기: 진지 둘레에서 빛이 모여듦 (R 초 동안)
    P.charge = function (R, col, n) {
      var x = this.pos.x, y = this.pos.y, z = this.pos.z, top = this.model.top;
      for (var i = 0; i < (n || 8); i++) {
        var a = Math.random() * 6.283, r = 3.2 + Math.random() * 2.2, T = Math.max(0.12, R) * (0.8 + Math.random() * 0.4);
        FX.emit({ x: x + Math.cos(a) * r, y: y + 0.6 + Math.random() * top * 0.7, z: z + Math.sin(a) * r, vx: -Math.cos(a) * r / T, vy: 1.5, vz: -Math.sin(a) * r / T, life: T, s0: 0.28, s1: 0.55, color: col, a: 0.9 });
      }
    };
    // 공격 동작 시작 → 손에서 놓는 순간(R초 뒤)에 실제로 발사. 발사 위치를 돌려줌
    P.motion = function () {
      var r = this.rig, c = this.cfg, self = this, R = 0.12, from = null, k;
      var helpers = { lever: 1, pull: 1, shout: 1, pump: 1, zap: 1, toss: 1, cheer: 1, guard: 1, smash: 1 };
      if (c.kind === 'arrow' || c.kind === 'puddle' || c.kind === 'acid') {
        r.weapons.forEach(function (w) { if (w.act === 'pulse') w.t = 0; });       // 가마 위 항아리·플라스크
        var sh = this.shooters();
        if (sh.length) {
          k = sh[this.turn++ % sh.length];
          if (k.w) {
            k.w.t = 0; R = WEAP[k.w.act].R;
            r.students.forEach(function (s) { if (s.role !== 'throw' && s.t > 0.9) s.t = 0; });
            from = function () { return k.w.muzzle ? self.worldOf(k.w.node, k.w.muzzle) : self.worldOf(k.w.ammo || k.w.node); };
          } else {
            k.s.t = 0; R = ROLE[k.s.role].R;
            from = function () { return self.worldOf(k.s.armR, k.s.hand); };
          }
        }
      } else {
        r.students.forEach(function (s) { if (helpers[s.role]) s.t = 0; });
        r.weapons.forEach(function (w) { w.t = 0; });
        var tes = r.weapons.filter(function (w) { return w.act === 'tesla'; })[0];
        var gun = r.weapons.filter(function (w) { return w.act === 'recoil'; })[0];
        var zap = r.students.filter(function (s) { return s.role === 'zap' || s.role === 'toss'; })[0];
        if (c.kind === 'chain') {
          R = 0.12;
          if (tes) from = function () { return self.worldOf(tes.node); };
          else if (zap) from = function () { return self.worldOf(zap.armR, zap.hand.clone().multiplyScalar(2.0)); };
        } else if (c.kind === 'block') {
          R = gun ? 0.06 : ROLE.toss.R;
          if (gun) from = function () { return self.worldOf(gun.node, gun.muzzle); };
          else if (zap) from = function () { return self.worldOf(zap.armR, zap.hand); };
        } else R = r.weapons.some(function (w) { return w.act === 'gavel'; }) ? WEAP.gavel.R : 0.18;
      }
      return { R: R, from: from };
    };
    function flyFx(from, tg, mesh, T, arc, onArrive) {
      G.scene.add(mesh); mesh.position.copy(from);
      var sx = from.x, sy = from.y, sz = from.z;
      G.projectiles.push({
        dead: false, t: 0,
        update: function (dt) {
          this.t += dt; var u = Math.min(1, this.t / T);
          var ex = tg.pos.x, ey = tg.pos.y + (tg.hitY || 1.2), ez = tg.pos.z;
          mesh.position.set(sx + (ex - sx) * u, sy + (ey - sy) * u + Math.sin(u * Math.PI) * arc, sz + (ez - sz) * u);
          mesh.rotation.x += dt * 8;
          if (u >= 1) { if (onArrive) onArrive(); this.kill(); }
        },
        kill: function () { if (this.dead) return; this.dead = true; G.scene.remove(mesh); },
      });
    }
    P.avoidR = function () { return 2.4 + this.level * 0.3; };   // 적이 진지를 살짝 비켜 감 (너무 크면 길에서 밀려남)
    P.range = function () { return this.cfg.kind === 'block' ? this.cfg.engage : this.cfg.range[this.level]; };
    P.syncUnits = function () {
      var n = this.cfg.count[this.level];
      while (this.units.length < n) this.units.push(new Medic(this, this.units.length));
      this.units.forEach(function (u) { u.applyLevel(false); u.setHome(); });
    };
    // 간보대: 학우들이 서 있는 자리를 옮김 (진지에서 RALLY m 안의 걸을 수 있는 곳). 옮겼으면 true
    P.setRally = function (x, z) {
      if (this.cfg.kind !== 'block') return false;
      var t = W.nearestWalkable(x, z, 4);
      if (!t || U.d2(t, this.pos) > (K.RALLY + 1.5) * (K.RALLY + 1.5)) return false;
      this.rally = { x: t.x, z: t.z };
      this.units.forEach(function (u) { u.setHome(); });
      return true;
    };
    P.maxLevel = function () { return Math.min(this.cfg.cost.length, K.cap()) - 1; };
    P.capped = function () { return this.level >= this.maxLevel() && this.maxLevel() < this.cfg.cost.length - 1; };   // 스테이지 상한에 걸림
    P.upgradeCost = function () { return this.level < this.maxLevel() ? this.cfg.cost[this.level + 1] : null; };
    P.needBranch = function () { return this.level === K.BRANCH_AT && !this.branch && this.level < this.maxLevel(); };
    P.upgrade = function (branch) {
      if (this.needBranch()) { this.branch = branch === 'B' ? 'B' : 'A'; this.cfg = K.config(this.type, this.branch); }
      this.spent += this.cfg.cost[this.level + 1]; this.level++;
      this.setModel(); this.build = 0.45;                    // 새 레벨 모양으로 바꾸고 톡 튀어 오르게
      if (this.cfg.kind === 'block') { this.syncUnits(); this.units.forEach(function (u) { u.hp = u.maxHp; }); }
      FX.ring(this.pos.x, this.pos.z, 4 + this.level, 0xffd75a, 0.5);
      FX.burst(this.pos.x, this.pos.y + 3, this.pos.z, 20 + this.level * 6, { sp0: 1, sp1: 4, up0: 2, up1: 7, s0: 0.35, color: [0xffd75a, 0xfff2b0], life0: 0.5, life1: 1.0 });
    };
    P.sellValue = function () { return Math.round(this.spent * CFG.sellRate); };
    P.destroy = function () {
      this.units.slice().forEach(function (u) { u.destroy(); });
      G.scene.remove(this.group);
    };
    P.pick = function () {
      var r = this.range(), r2, best = null, bd = Infinity, es = G.enemies;
      for (var i = 0; i < es.length; i++) {
        var e = es[i];
        if (!e.alive || e.state === 'emerge' || (window.KNU_FOES && !window.KNU_FOES.visible(e, this.pos))) continue;   // 물안개는 가까이 와야 보임
        r2 = (r + e.radius * 0.5) * (r + e.radius * 0.5);
        if (U.d2(e.pos, this.pos) > r2) continue;
        var fd = typeof e.remain === 'function' ? e.remain() : W.flowDist(e.pos.x, e.pos.z);
        if (fd < bd) { bd = fd; best = e; }
      }
      return best;
    };
    // ---------------- 보스 스킬에 당한 진지 (../common/foes.js 의 bskill)
    //   bind 묶임: 물에 갇혀 못 움직임 — 크눙이가 K.FREE_R m 안에 오면 3배 빨리 풀림
    //   gone 날아감 · 무너짐: time 초 동안 사라졌다가 돌아옴 · swallow 삼켜짐: 삼킨 보스(by)가 쓰러져야 돌아옴
    P.disable = function (kind, time, by) {
      if (this.offT > 0 && this.offKind !== 'bind') return false;       // 이미 사라진 진지
      if (this.offT > 0 && kind === 'bind' && this.offT >= time) return false;
      var p = this.pos, top = this.model.top || 6;
      if (kind !== 'swallow' && G.buff && G.buff.resist) time *= G.buff.resist;      // 지원 카드 '방수 부적'
      this.offKind = kind; this.offT = this.offMax = time; this.offBy = by || null; this.offTick = 0;
      this.pend.length = 0; this.look = null;
      if (kind === 'bind') {
        if (!this.offMesh) {
          this.offMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, emissive: 0x0a3a7a, transparent: true, opacity: 0.4, roughness: 0.1, depthWrite: false }));
          this.offMesh.renderOrder = 4; this.group.add(this.offMesh);
        }
        this.offMesh.visible = true; this.offMesh.position.set(0, top * 0.42, 0); this.offMesh.scale.set(4.6, Math.max(3.6, top * 0.6), 4.6);
        this.units.forEach(function (u) { if (u.alive) u.stunT = Math.max(u.stunT || 0, time); });
      } else {
        this.group.visible = false;
        this.units.forEach(function (u) { if (u.target && u.target.blocker === u) u.target.release(); u.target = null; u.alive = false; u.respawnT = 1e9; u.group.visible = false; });
        FX.burst(p.x, p.y + 2, p.z, 34, { sp0: 3, sp1: 12, up0: 4, up1: 15, s0: 0.9, s1: 0.1, color: kind === 'swallow' ? [0x0f8fa8, 0x6fe3ff, 0xffffff] : [0xd8cdb8, 0x9fdcff, 0xffffff], a: 0.85, grav: -10, life0: 0.5, life1: 1.2 });
      }
      FX.ring(p.x, p.z, 6, kind === 'bind' ? 0x4aa8ff : 0xff6a5a, 0.6);
      return true;
    };
    P.restore = function () {
      var p = this.pos, was = this.offKind;
      this.offT = 0; this.offKind = null; this.offBy = null;
      if (this.offMesh) this.offMesh.visible = false;
      this.group.visible = true; this.cd = 0.3;
      if (was !== 'bind') this.build = 0;                           // 돌아올 때 톡 튀어 오름
      this.units.forEach(function (u) { u.stunT = 0; if (!u.alive) u.respawnT = Math.min(u.respawnT, 0.4); });
      FX.ring(p.x, p.z, 5.5, 0x7dffb0, 0.5);
      FX.text(p.x, p.y + (this.model.top || 6) + 2, p.z, was === 'bind' ? '풀렸다!' : '돌아왔다!', '#7dffb0', 16);
    };
    P.offUpdate = function (dt, time) {
      var p = this.pos, top = this.model.top || 6, pl = G.player, k = this.offKind;
      var near = k === 'bind' && pl && pl.alive && U.d2(pl.pos, p) < K.FREE_R * K.FREE_R;
      if (k === 'swallow') { if (!this.offBy || !this.offBy.alive) this.offT = 0; }
      else this.offT -= dt * (near ? 3 : 1);
      if (this.offT <= 0) { this.restore(); return; }
      if (k === 'bind') {
        var w = 1 + Math.sin((time || 0) * 5 + this.seed) * 0.04;
        this.offMesh.scale.x = this.offMesh.scale.z = 4.6 * w;
        if (Math.random() < dt * 9) FX.emit({ x: p.x + FX.rnd(-3.5, 3.5), y: p.y + FX.rnd(0.5, top), z: p.z + FX.rnd(-3.5, 3.5), vy: -3, life: 0.6, s0: 0.4, s1: 0, color: near ? 0x7dffb0 : 0x9fdcff, a: 0.85 });
      }
      this.offTick -= dt;
      if (this.offTick <= 0) {                                      // 1초마다 남은 시간을 머리 위에
        this.offTick = 1;
        FX.text(p.x, p.y + top + 1.5, p.z, k === 'bind' ? (near ? '🐻 푸는 중 ' : '⛓ 묶임 ') + Math.ceil(this.offT / (near ? 3 : 1)) : k === 'swallow' ? '삼켜짐 — 보스를 쓰러뜨리세요' : '🌪 ' + Math.ceil(this.offT) + '초 뒤 돌아옴', k === 'bind' ? (near ? '#7dffb0' : '#9fd8ff') : '#ffb0a0', 14);
      }
    };
    P.update = function (dt, time) {
      try {
        if (this.offT > 0) { this.offUpdate(dt, time); if (this.offT > 0) return; }
        var lk = this.look;
        if (lk && (!lk.alive || lk.removed)) lk = this.look = null;
        this.lookT = (this.lookT || 0) - dt;
        if (this.lookT <= 0) {                                 // 0.3초마다 누구를 볼지 다시 고름 (공격하면 그 적으로 바로 바뀜)
          this.lookT = 0.3;
          if (this.cfg.kind === 'block') { lk = null; for (var u = 0; u < this.units.length; u++) if (this.units[u].alive && this.units[u].target) { lk = this.units[u].target; break; } }
          else lk = this.pick();
          this.look = lk;
        }
        K.animate(this.rig, dt, time || 0, lk ? lk.pos : (this.cfg.kind === 'block' && this.rally ? this.rally : null));
        this.kickUpdate(dt);
        this.skillUpdate(dt);
        for (var i = this.pend.length - 1; i >= 0; i--) {
          var p = this.pend[i]; p.t -= dt;
          if (p.t <= 0) { this.pend.splice(i, 1); p.fn(); }
        }
        this._update(dt, time);
      } catch (err) {                                        // 진지 하나가 잘못돼도 게임은 멈추지 않게
        if (!this._errShown) { this._errShown = true; console.error('[진지 오류]', this.type, err); }
        this.cd = Math.max(this.cd || 0, 0.5);
      }
    };
    P._update = function (dt, time) {
      var l = this.level, c = this.cfg, self = this;
      if (this.build < 1) {
        this.build = Math.min(1, this.build + dt * 4);
        var b = this.build, s = b < 0.7 ? b / 0.7 * 1.12 : 1.12 - 0.12 * (b - 0.7) / 0.3;
        this.group.scale.set(s, s, s);
      }
      if (c.kind === 'block') {                               // 간보대: 치료
        this.healT -= dt;
        if (this.healT <= 0) {
          this.healT = 1;
          var h = c.heal[l], R = c.healRange[l], p = G.player, aim = null;
          if (p && p.alive && p.hp < p.maxHp && U.d2(p.pos, this.pos) < R * R) {
            p.hp = Math.min(p.maxHp, p.hp + h); aim = p;
            FX.text(p.pos.x, p.pos.y + 3.6, p.pos.z, '+' + h, '#7dffb0', 12);
            FX.emit({ x: p.pos.x, y: p.pos.y + 2, z: p.pos.z, life: 0.6, s0: 1.2, s1: 0, color: 0x7dffb0, a: 0.6 });
          }
          this.units.forEach(function (u) {
            if (!u.alive) return;
            if (u.target) aim = u;                               // 싸우는 학우 쪽으로 지원
            if (u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + h); if (!aim) aim = u; }
          });
          if (aim) {                                             // 공격(지원) 모션: 구급상자 던지기 / 물대포 수액
            var mo = this.motion();
            this.kick(mo.R, 0.7);
            this.later(mo.R, function () {
              if (!aim.alive && aim !== G.player) return;
              var from = mo.from ? mo.from() : new THREE.Vector3(self.pos.x, self.pos.y + 2, self.pos.z);
              var ball = new THREE.Mesh(new THREE.SphereGeometry(0.35 + l * 0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0x7dffb0, emissive: 0x2a9d6a, transparent: true, opacity: 0.85 }));
              flyFx(from, aim, ball, 0.45, 2.5, function () {
                FX.burst(aim.pos.x, aim.pos.y + 1.6, aim.pos.z, 10, { sp0: 1, sp1: 4, up0: 1, up1: 3, s0: 0.5, s1: 0.1, color: [0x7dffb0, 0xffffff], a: 0.8, grav: -4, life0: 0.3, life1: 0.6 });
                ball.geometry.dispose(); ball.material.dispose();
              });
              FX.burst(from.x, from.y, from.z, 6, { sp0: 1, sp1: 3, up0: 0.5, up1: 2, s0: 0.4, s1: 0.1, color: [0x7dffb0], a: 0.8, grav: -3, life0: 0.2, life1: 0.4 });
            });
          }
        }
        return;
      }
      this.cd -= dt * ((G.buff && G.buff.haste) || 1);        // 격려 방송 등 (../common/event.js)
      if (this.cd > 0) return;
      var tg = this.pick();
      if (!tg) { this.cd = 0.1; return; }
      this.cd = per(c, l);
      var mo = this.motion(), col = parseInt(K.COLORS[this.type].slice(1), 16);
      this.look = tg; this.lookT = 0.5;
      this.kick(mo.R, per(c, l) > 1 ? 1 : 0.6);              // 느리게 쏘는 진지일수록 크게 움찔
      if (per(c, l) > 0.9) this.charge(mo.R, col, 5 + l * 2);
      this.later(mo.R, function () {
        self.fire(tg, mo.from);
        var o = mo.from ? mo.from() : null;                   // 쏘는 순간: 손끝·포구에서 번쩍
        if (o) { FX.emit({ x: o.x, y: o.y, z: o.z, life: 0.14, s0: 1.5 + l * 0.35, s1: 0.2, color: 0xffffff, a: 0.95 }); FX.emit({ x: o.x, y: o.y, z: o.z, life: 0.24, s0: 2.2 + l * 0.5, s1: 0, color: col, a: 0.6 }); }
        if (per(c, l) > 1.2) FX.ring(self.pos.x, self.pos.z, 3 + l * 0.5, col, 0.28);
      });
    };
    // 예대: 물감통(필름 통 · 진흙 덩이)을 던짐. x 는 스킬이 쓸 때의 배율 { rad, dmg, dot, time, slow(느려짐 값을 바꿈), size, pool: false(웅덩이 없음), shake }
    P.lobPaint = function (tg, ox, oy, oz, x) {
      x = x || {};
      var l = this.level, c = this.cfg, self = this, slow = x.slow || c.slow[l];
      var pd = U.dist(tg.pos, { x: ox, z: oz }), PT = 0.55 + pd / 45, pl = (tg.state === 'walk' && !tg.blocker && tg.stun <= 0 && tg.h) ? tg.cfg.speed * PT * 0.85 : 0;
      var pm = K.mesh(c.shot || 'paint', K.PAINTS[(this.shots = (this.shots || 0) + 1) % K.PAINTS.length]), pcol = pm.userData.color;
      var pp = new G.Projectile({ kind: 'lob', x: ox, y: oy, z: oz, ex: tg.pos.x + (pl ? tg.h.x * pl : 0), ez: tg.pos.z + (pl ? tg.h.z * pl : 0), T: PT, arc: 6 + pd * 0.17,
        dmg: c.damage[l] * (x.dmg || 1), radius: c.radius[l] * (x.rad || 1), mesh: pm, spin: 4 });
      pp.mag = c.mag || 0;
      pm.scale.setScalar((1 + l * 0.22) * (x.size || 1));
      var pup = pp.update;
      pp.update = function (dt) {                             // 물감이 줄줄 새는 꼬리
        pup.call(this, dt);
        if (!this.dead && Math.random() < 0.5 + l * 0.1) FX.emit({ x: this.x, y: this.y, z: this.z, vy: -2, life: 0.45, s0: (0.4 + l * 0.12) * (x.size || 1), s1: 0, color: l >= 2 && Math.random() < 0.4 ? K.PAINTS[(Math.random() * 4) | 0] : pcol, a: 0.9 });
      };
      pp.explode = function () {
        var p = this;
        G.enemies.slice().forEach(function (q) {
          var rr = p.radius + q.radius * 0.6;
          if (q.alive && q.state !== 'emerge' && U.d2(q.pos, { x: p.ex, z: p.ez }) <= rr * rr) { q.hurt(p.dmg, p); if (slow < 1) K.slow(q, slow, c.slowTime); }
        });
        FX.ring(p.ex, p.ez, p.radius, pcol, 0.4);
        FX.burst(p.ex, p.ey + 0.5, p.ez, Math.round((16 + l * 9) * (x.size || 1)), { sp0: 2, sp1: (8 + l * 1.5) * (x.rad || 1), up0: 1, up1: 6 + l * 1.2, s0: 0.6 + l * 0.1, s1: 0.15, color: l >= 2 && !c.shot ? [pcol, pcol, K.PAINTS[(self.shots + 1) % 4], K.PAINTS[(self.shots + 2) % 4]] : [pcol], a: 0.9, grav: -7, life0: 0.3, life1: 0.8 });
        if (l >= 2) FX.ring(p.ex, p.ez, p.radius * 0.55, 0xffffff, 0.25);
        if (x.shake) { G.shake(x.shake); FX.ring(p.ex, p.ez, p.radius * 1.2, 0xffffff, 0.7); } else if (l >= 4) G.shake(0.12);
        G.Sfx.play(x.shake ? 'big' : 'splash');
        if (x.pool !== false) pool(self, p.ex, p.ey, p.ez, p.radius, c.dot[l] * (x.dot || 1), c.dotTime * (x.time || 1), { color: pcol, opacity: 0.6, blob: true, slow: slow, slowTime: c.slowTime, key: '_pud' });
      };
      G.projectiles.push(pp); G.Sfx.play('throw');
    };
    // 화학 연구소: 약품 플라스크를 던짐 — 터지며 마법 피해, 독구름이 남음
    P.lobAcid = function (tg, ox, oy, oz, x) {
      x = x || {};
      var l = this.level, c = this.cfg, self = this, k = x.size || 1;
      var ad = U.dist(tg.pos, { x: ox, z: oz }), AT = 0.55 + ad / 45, al = (tg.state === 'walk' && !tg.blocker && tg.stun <= 0 && tg.h) ? tg.cfg.speed * AT * 0.85 : 0;
      var pj = new G.Projectile({ kind: 'lob', x: ox, y: oy, z: oz, ex: tg.pos.x + (al ? tg.h.x * al : 0) + (x.off || 0), ez: tg.pos.z + (al ? tg.h.z * al : 0) + (x.off || 0) * 0.6, T: AT, arc: 6 + ad * 0.16,
        dmg: c.damage[l] * (x.dmg || 1), radius: c.radius[l] * (x.rad || 1), mesh: K.mesh('flask'), spin: 5 });
      pj.mag = c.mag || 0; pj.mesh.scale.setScalar((1.3 + (l - 3) * 0.35) * k);
      var jup = pj.update;
      pj.update = function (dt) { jup.call(this, dt); if (!this.dead && Math.random() < 0.7) FX.emit({ x: this.x, y: this.y, z: this.z, life: 0.5, s0: (0.6 + (l - 3) * 0.25) * k, s1: 0, color: Math.random() < 0.3 ? 0xffffff : 0x8dff5a, a: 0.85 }); };
      pj.explode = function () {
        var p = this;
        G.enemies.slice().forEach(function (q) {
          var rr = p.radius + q.radius * 0.6;
          if (q.alive && U.d2(q.pos, { x: p.ex, z: p.ez }) <= rr * rr) q.hurt(p.dmg, p);
        });
        FX.ring(p.ex, p.ez, p.radius, 0x8dff5a, 0.4);
        FX.burst(p.ex, p.ey + 0.5, p.ez, Math.round((22 + l * 4) * k), { sp0: 2, sp1: 9 * (x.rad || 1), up0: 1, up1: 8 * k, s0: 0.8, s1: 0.2, color: [0x8dff5a, 0xd8ffb0, 0xffffff], a: 0.85, grav: -5, life0: 0.3, life1: 0.8 });
        if (k > 1) { G.shake(0.35); FX.ring(p.ex, p.ez, p.radius * 1.3, 0xd8ffb0, 0.7); }
        G.Sfx.play(k > 1 ? 'big' : 'splash');
        pool(self, p.ex, p.ey, p.ez, p.radius, c.dot[l] * (x.dot || 1), c.dotTime, { puff: 0x9dff6a });
      };
      G.projectiles.push(pj); G.Sfx.play('throw');
    };

    // ============================================================ 4레벨부터 가끔 쓰는 스킬 (K.branches 의 skill)
    function inRange(self, mulR) {                              // 사거리 × mulR 안의 적 (현관에 가까운 순)
      var r = self.range() * (mulR || 1), out = [];
      G.enemies.forEach(function (e) {
        var rr = r + e.radius * 0.5;
        if (e.alive && e.state !== 'emerge' && U.d2(e.pos, self.pos) <= rr * rr) out.push(e);
      });
      out.sort(function (a, b) { return a.remain() - b.remain(); });
      return out;
    }
    function stunE(e, t) { if (e.alive) e.stun = Math.max(e.stun, e.cfg.boss ? t * 0.4 : t); }
    // 하늘로 솟는 빛기둥
    function pillar(x, y, z, col, h, n) {
      for (var i = 0; i < (n || 12); i++) FX.emit({ x: x + FX.rnd(-0.5, 0.5), y: y + i / (n || 12) * h, z: z + FX.rnd(-0.5, 0.5), vy: 5, life: 0.5 + i * 0.02, s0: 1.7 - i / (n || 12) * 0.9, s1: 0, color: i % 3 ? col : 0xffffff, a: 0.85 });
    }
    P.skillUpdate = function (dt) {
      var c = this.cfg, k = c.skill, l = this.level;
      if (!k || l < K.SKILL_AT) return;
      var cd = k.cd[Math.min(1, l - K.SKILL_AT)];
      if (this.skT === undefined || this.skL !== l) { this.skT = cd * 0.45; this.skL = l; }    // 4·5레벨이 되면 조금 뒤에 처음 씀
      this.skT -= dt;
      var col = parseInt(K.COLORS[this.type].slice(1), 16);
      if (this.skT < 1.4 && this.skT > 0 && Math.random() < dt * 14) FX.emit({ x: this.pos.x + FX.rnd(-2.4, 2.4), y: this.pos.y + 0.4, z: this.pos.z + FX.rnd(-2.4, 2.4), vy: FX.rnd(4, 8), life: 0.7, s0: 0.4, s1: 0, color: col, a: 0.9 });   // 곧 쓴다는 낌새
      if (this.skT > 0) return;
      var ready = c.kind === 'block' ? this.units.some(function (u) { return (u.alive && u.target) || (k.id === 'firstAid' && (!u.alive || u.hp < u.maxHp * 0.5)); }) : inRange(this, 1).length > 0;
      if (!ready) { this.skT = 0.4; return; }
      this.skT = cd;
      this.castSkill(k, col);
    };
    // 스킬 알림: 이름이 진지 위로 떠오르고, 학우들이 모두 함께 움직임
    P.castSkill = function (k, col) {
      var self = this, l = this.level, c = this.cfg, p = this.pos, top = p.y + this.model.top * this.group.scale.x, lv = l - K.SKILL_AT;   // lv: 0 = 4레벨, 1 = 5레벨
      var T = 0.55;                                             // 기 모으는 시간
      this.rig.students.forEach(function (s) { s.t = 0; });
      this.rig.weapons.forEach(function (w) { w.t = 0; });
      this.kick(T, 2.2); this.charge(T, col, 26); this.charge(T, 0xffffff, 10);
      FX.text(p.x, top + 3.2, p.z, '💥 ' + k.name + '!', K.COLORS[this.type], 19);
      FX.ring(p.x, p.z, 5, col, 0.55); FX.ring(p.x, p.z, 3, 0xffffff, 0.4);
      G.Sfx.play('horn');
      if (window.KNU_TALK) window.KNU_TALK.camp(this, k);
      this.later(T, function () {
        FX.ring(p.x, p.z, 7, 0xffffff, 0.35); pillar(p.x, top, p.z, col, 9, 10);
        try { SK[k.id](self, k, lv, col); } catch (err) { console.error('[진지 스킬 오류]', k.id, err); }
      });
    };
    var SK = {
      // 사범대 A — 하늘에서 연필이 쏟아짐
      pencilRain: function (t, k, lv) {
        var c = t.cfg, l = t.level, es = inRange(t, 1.15), n = 7 + lv * 3, src = { mag: c.mag || 0, pierce: c.pierce || 0 };
        if (!es.length) return;
        for (var i = 0; i < n; i++) (function (i) {
          t.later(i * 0.09, function () {
            var e = es[i % es.length]; if (!e.alive) { e = t.pick(); if (!e) return; }
            var m = K.mesh('pencil'); m.scale.setScalar(1.5 + lv * 0.3);
            homing(new THREE.Vector3(e.pos.x + FX.rnd(-5, 5), e.pos.y + 30, e.pos.z + FX.rnd(-5, 5)), e, m, { speed: 95, point: true, trail: 0xffe9a0, trailSize: 0.7, trailLife: 0.45, sparkle: 0.6, sparkCol: 0xfff2b0,
              dmg: c.damage[l] * 0.7, src: src, onHit: function (q, hx, hy, hz) {
                FX.burst(hx, hy, hz, 18, { sp0: 2, sp1: 10, up0: 1, up1: 6, s0: 0.6, s1: 0.05, color: [0xf2c230, 0xffffff, 0xffe9a0], a: 0.9, grav: -5, life0: 0.25, life1: 0.6 });
                FX.ring(q.pos.x, q.pos.z, 3.2, 0xffe9a0, 0.3); G.Sfx.play('hit');
              } });
          });
        })(i);
        G.shake(0.25);
      },
      // 사범대 B — 종 세 번
      bellStorm: function (t, k, lv) {
        var c = t.cfg, l = t.level, R = c.range[l] * 1.45, p = t.pos;
        for (var i = 0; i < 3; i++) (function (i) {
          t.later(i * 0.42, function () {
            G.enemies.slice().forEach(function (q) {
              var rr = R + q.radius * 0.5;
              if (!q.alive || q.state === 'emerge' || U.d2(q.pos, p) > rr * rr) return;
              q.hurt(c.damage[l] * 0.75, t); stunE(q, c.stun[l] * (i === 2 ? 1.6 : 0.8));
            });
            FX.ring(p.x, p.z, R, i === 2 ? 0xffffff : 0xffd75a, 0.6); FX.ring(p.x, p.z, R * 0.66, 0x9fffd0, 0.5); FX.ring(p.x, p.z, R * 0.33, 0xffd75a, 0.4);
            for (var b = 0; b < 26; b++) { var a = b / 26 * 6.283; FX.emit({ x: p.x + Math.cos(a) * 2, y: p.y + 2.4, z: p.z + Math.sin(a) * 2, vx: Math.cos(a) * 26, vz: Math.sin(a) * 26, life: 0.55, s0: 1.0, s1: 0, color: b % 2 ? 0xffd75a : 0xffffff, a: 0.9 }); }
            t.rig.weapons.forEach(function (w) { w.t = 0; });
            G.Sfx.play(i === 2 ? 'big' : 'dash'); G.shake(i === 2 ? 0.5 : 0.25);
          });
        })(i);
      },
      // 인사대 A — 가장 튼튼한 적에게 빛의 판결
      verdict: function (t, k, lv, col) {
        var c = t.cfg, l = t.level, es = inRange(t, 1.25), tg = null, src = { mag: c.mag === undefined ? 1 : c.mag };
        es.forEach(function (e) { if (!tg || e.hp > tg.hp) tg = e; });
        if (!tg) return;
        var x = tg.pos.x, z = tg.pos.z, y = tg.pos.y, R = 8 + lv * 1.5;
        FX.ring(x, z, R, 0xffd75a, 0.7, 0.9);                    // 떨어질 자리를 먼저 보여 줌
        t.later(0.45, function () {
          if (tg.alive) { x = tg.pos.x; z = tg.pos.z; y = tg.pos.y; }
          G.enemies.slice().forEach(function (q) {
            var rr = R + q.radius * 0.5;
            if (!q.alive || q.state === 'emerge' || U.d2(q.pos, { x: x, z: z }) > rr * rr) return;
            q.hurt(c.damage[l] * (q === tg ? 2.4 : 0.9), src); stunE(q, q === tg ? 1.6 : 0.7);
          });
          for (var i = 0; i < 30; i++) FX.emit({ x: x + FX.rnd(-1, 1), y: y + i * 1.1, z: z + FX.rnd(-1, 1), vy: -30, life: 0.45, s0: 3.2 - i * 0.06, s1: 0.4, color: i % 3 ? 0xffd75a : 0xffffff, a: 0.9 });   // 하늘에서 내리꽂는 빛
          FX.ring(x, z, R, 0xffd75a, 0.6); FX.ring(x, z, R * 0.6, 0xffffff, 0.45); FX.ring(x, z, R * 1.5, 0xfff2b0, 0.9);
          FX.burst(x, y + 1, z, 46, { sp0: 3, sp1: 15, up0: 2, up1: 12, s0: 0.8, s1: 0, color: [0xffd75a, 0xffffff, 0xfff2b0], a: 0.9, grav: -6, life0: 0.4, life1: 0.9 });
          FX.text(x, y + (tg.barY || 4) + 2, z, '⚖️ 유죄!', '#ffd75a', 22);
          G.Sfx.play('big'); G.shake(0.7);
        });
      },
      // 인사대 B — 진묘수의 포효: 넓은 둘레가 거의 멈춤
      roar: function (t, k, lv) {
        var c = t.cfg, l = t.level, R = c.range[l] * 1.35, p = t.pos;
        G.enemies.slice().forEach(function (q) {
          var rr = R + q.radius * 0.5;
          if (!q.alive || q.state === 'emerge' || U.d2(q.pos, p) > rr * rr) return;
          q.hurt(c.damage[l] * 2.6, t); K.slow(q, 0.14, 3.2 + lv * 0.8);
          FX.text(q.pos.x, q.pos.y + q.barY + 0.6, q.pos.z, '얼어붙음', '#c9d6ff', 13);
        });
        [1, 0.75, 0.5, 0.25].forEach(function (f, i) { FX.ring(p.x, p.z, R * f, i % 2 ? 0xffe9a0 : 0x9fb8ff, 0.5 + i * 0.12); });
        for (var h = 0; h < 40; h++) { var a = h / 40 * 6.283; FX.emit({ x: p.x + Math.cos(a) * 2, y: p.y + 2.5, z: p.z + Math.sin(a) * 2, vx: Math.cos(a) * 24, vz: Math.sin(a) * 24, vy: 1, life: 0.6, s0: 1.2, s1: 0, color: h % 2 ? 0x9fb8ff : 0xffe9a0, a: 0.9 }); }
        G.Sfx.play('big'); G.shake(0.55);
      },
      // 자과대 A — 사거리 안의 모든 적에게 번개
      overload: function (t, k, lv) {
        var c = t.cfg, l = t.level, es = inRange(t, 1.2).slice(0, 12 + lv * 4), sc = t.group.scale.x;
        var tes = t.rig.weapons.filter(function (w) { return w.act === 'tesla'; })[0];
        var o = tes ? t.worldOf(tes.node) : new THREE.Vector3(t.pos.x, t.pos.y + t.model.top * sc * 0.9, t.pos.z), from = { x: o.x, y: o.y, z: o.z };
        FX.burst(from.x, from.y, from.z, 40, { sp0: 3, sp1: 14, up0: 0, up1: 8, s0: 0.8, s1: 0, color: [0x7ff4ff, 0xffffff, 0xfff27a], a: 0.95, grav: 0, life0: 0.2, life1: 0.5 });
        es.forEach(function (e, i) {
          t.later(i * 0.045, function () {
            if (!e.alive) return;
            bolt(from, { x: e.pos.x, y: e.pos.y + (e.hitY || 1.2), z: e.pos.z }, 4);
            e.hurt(c.damage[l] * 1.7, t); stunE(e, 0.5);
            FX.ring(e.pos.x, e.pos.z, 2.4, 0x7ff4ff, 0.3);
            if (i % 3 === 0) G.Sfx.play('hit');
          });
        });
        FX.ring(t.pos.x, t.pos.z, t.range() * 1.2, 0x7ff4ff, 0.6);
        G.Sfx.play('big'); G.shake(0.45);
      },
      // 자과대 B — 약품 세 병
      bigBang: function (t, k, lv) {
        var es = inRange(t, 1.1), sc = t.group.scale.x, oy = t.pos.y + t.model.top * sc * 0.7;
        if (!es.length) return;
        for (var i = 0; i < 3; i++) (function (i) {
          t.later(i * 0.16, function () {
            var e = es[Math.min(es.length - 1, Math.floor(i * es.length / 3))];
            if (!e.alive) e = t.pick(); if (!e) return;
            t.lobAcid(e, t.pos.x, oy, t.pos.z, { rad: 1.35, dmg: 1.3, dot: 1.5, size: 1.5, off: es.length < 3 ? i * 4 - 4 : 0 });
          });
        })(i);
      },
      // 예대 A — 필름 통 여섯 개 연사
      action: function (t, k, lv) {
        var es = inRange(t, 1.1), sc = t.group.scale.x, oy = t.pos.y + t.model.top * sc * 0.7, n = 6 + lv * 2;
        if (!es.length) return;
        for (var i = 0; i < n; i++) (function (i) {
          t.later(i * 0.13, function () {
            var e = es[i % es.length]; if (!e.alive) e = t.pick(); if (!e) return;
            t.lobPaint(e, t.pos.x + FX.rnd(-1, 1), oy, t.pos.z + FX.rnd(-1, 1), { dmg: 0.9, pool: false });
            t.kick(0.02, 0.5);
          });
        })(i);
      },
      // 예대 B — 아주 넓은 진흙 늪
      mudWave: function (t, k, lv) {
        var es = inRange(t, 1.1), sc = t.group.scale.x;
        if (!es.length) return;
        t.lobPaint(es[0], t.pos.x, t.pos.y + t.model.top * sc * 0.7, t.pos.z, { rad: 1.9 + lv * 0.2, dmg: 2.2, dot: 1.4, time: 1.4, slow: 0.3, size: 2.4, shake: 0.5 });
      },
      // 간보대 A — 쓰러진 학우를 일으키고 모두 치료, 잠깐 피해를 덜 받음
      firstAid: function (t, k, lv) {
        var c = t.cfg, l = t.level, R = c.healRange[l] * 1.5, p = G.player;
        t.units.forEach(function (u) {
          if (!u.alive) { u.alive = true; u.respawnT = 0; u.pos.x = u.home.x; u.pos.z = u.home.z; u.pos.y = W.heightAt(u.pos.x, u.pos.z); u.group.visible = true; }
          u.hp = u.maxHp; u.shieldT = 6 + lv * 2;
          pillar(u.pos.x, u.pos.y, u.pos.z, 0x7dffb0, 7, 8); FX.ring(u.pos.x, u.pos.z, 2.6, 0x7dffb0, 0.5);
          FX.text(u.pos.x, u.pos.y + 6.5, u.pos.z, '🛡 회복!', '#7dffb0', 14);
        });
        if (p && p.alive && U.d2(p.pos, t.pos) < R * R) { var add = Math.round(p.maxHp * 0.4); p.hp = Math.min(p.maxHp, p.hp + add); FX.text(p.pos.x, p.pos.y + 5, p.pos.z, '+' + add, '#7dffb0', 17); pillar(p.pos.x, p.pos.y, p.pos.z, 0x7dffb0, 7, 8); }
        FX.ring(t.pos.x, t.pos.z, R, 0x7dffb0, 0.7); G.Sfx.play('coin');
      },
      // 간보대 B — 7초 동안 두 배로 세게
      charge: function (t, k, lv) {
        t.units.forEach(function (u) {
          if (!u.alive) return;
          u.rageT = 7 + lv * 2; u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.5);
          FX.ring(u.pos.x, u.pos.z, 2.6, 0xff8a5a, 0.5); FX.text(u.pos.x, u.pos.y + 6.5, u.pos.z, '🔥 돌격!', '#ffb08a', 14);
          FX.burst(u.pos.x, u.pos.y + 2, u.pos.z, 14, { sp0: 1, sp1: 5, up0: 2, up1: 7, s0: 0.5, s1: 0, color: [0xff8a5a, 0xffd75a], a: 0.9, grav: -3, life0: 0.3, life1: 0.7 });
        });
        FX.ring(t.pos.x, t.pos.z, 8, 0xff8a5a, 0.6); G.Sfx.play('horn');
      },
    };

    // 손/투석기/새총/테슬라에서 실제로 날아감
    P.fire = function (tg, fromFn) {
      var l = this.level, c = this.cfg, self = this;
      if (!tg || !tg.alive) { tg = this.pick(); if (!tg && c.kind !== 'pulse' && c.kind !== 'bell') return; }
      var sc = this.group.scale.x, o = fromFn ? fromFn() : null;
      var ox = o ? o.x : this.pos.x, oy = o ? o.y : this.pos.y + this.model.top * sc * 0.6, oz = o ? o.z : this.pos.z;
      if (c.kind === 'arrow') {                               // 사범대: 분필·연필을 화살처럼 — 한 적에게 물리 피해
        var heavy = c.shot === 'pencil', am = K.mesh(c.shot || 'chalk'), ak = heavy ? 1.15 + (l - 3) * 0.35 : 1 + l * 0.2, extra = heavy ? 0 : Math.floor(l / 2);
        am.scale.setScalar(ak);
        FX.burst(ox, oy, oz, 4 + l * 2, { sp0: 1, sp1: 3 + l, up0: 0.5, up1: 2, s0: 0.3 + l * 0.05, s1: 0.05, color: [0xffffff, 0xe8e8e8], a: 0.7, grav: -3, life0: 0.15, life1: 0.35 });
        function chalkHit(e, hx, hy, hz) {
          FX.burst(hx, hy, hz, heavy ? 16 + l * 2 : 6 + l * 2, { sp0: 1, sp1: heavy ? 9 : 4 + l * 0.6, up0: 0.5, up1: 3 + l * 0.4, s0: (heavy ? 0.55 : 0.35) + l * 0.04, s1: 0.05, color: heavy ? [0xf2c230, 0xffffff, 0xffe9a0] : [0xffffff, 0xeeeeee], a: 0.85, grav: -4, life0: 0.2, life1: 0.5 });
          if (heavy) { FX.ring(e.pos.x, e.pos.z, 2.2 + (l - 3) * 0.8, 0xffe9a0, 0.3); if (l >= 4) G.shake(0.15); }
          G.Sfx.play('hit');
        }
        homing(new THREE.Vector3(ox, oy, oz), tg, am, { speed: heavy ? 82 : 66, point: true, trail: heavy ? 0xffe9a0 : 0xffffff, trailSize: (heavy ? 0.5 : 0.24) * ak, trailLife: heavy ? 0.4 : 0.22,
          sparkle: heavy ? 0.5 : l >= 3 ? 0.25 : 0, sparkCol: heavy ? 0xfff2b0 : 0xffffff, dmg: c.damage[l], src: { mag: c.mag || 0, pierce: c.pierce || 0 }, onHit: chalkHit });
        for (var ax = 0; ax < extra; ax++) (function (n) {       // 레벨이 오르면 분필이 여러 자루 (보기용 — 피해는 첫 자루에 다 들어 있음)
          self.later(0.06 * n, function () {
            if (!tg.alive) return;
            var m2 = K.mesh('chalk'); m2.scale.setScalar(ak * 0.9);
            homing(new THREE.Vector3(ox + FX.rnd(-1.2, 1.2), oy + FX.rnd(-0.3, 0.8), oz + FX.rnd(-1.2, 1.2)), tg, m2, { speed: 62 + n * 3, point: true, trail: 0xffffff, trailSize: 0.22 * ak, dmg: 0, src: null,
              onHit: function (e, hx, hy, hz) { FX.burst(hx, hy, hz, 5, { sp0: 1, sp1: 4, up0: 0.5, up1: 3, s0: 0.3, s1: 0.05, color: [0xffffff], a: 0.8, grav: -4, life0: 0.15, life1: 0.4 }); } });
          });
        })(ax + 1);
        G.Sfx.play('throw');
      } else if (c.kind === 'bolt') {                          // 인사대: 마법 구슬 — 한 적에게 큰 마법 피해 (모의법정은 둘레에도 절반)
        var gav = c.shot === 'gavel', bm = K.mesh(gav ? 'gavel' : 'orb'), bcol = bm.userData.color, bsr = c.splashR ? c.splashR[l] : 0, bd = c.damage[l], bsrc = { mag: c.mag === undefined ? 1 : c.mag };
        if (!o) oy = this.pos.y + this.model.top * sc * 0.85;
        var bk = gav ? 1.2 + (l - 3) * 0.35 : 1 + l * 0.22; bm.scale.setScalar(bk);
        FX.burst(ox, oy, oz, 8 + l * 4, { sp0: 1, sp1: 4 + l, up0: 0, up1: 3 + l, s0: 0.5 + l * 0.08, s1: 0, color: [bcol, 0xffffff], a: 0.9, grav: 0, life0: 0.15, life1: 0.4 });
        FX.ring(this.pos.x, this.pos.z, 2.5 + l * 0.6, bcol, 0.3);
        homing(new THREE.Vector3(ox, oy, oz), tg, bm, { speed: gav ? 40 : 36, trail: bcol, trailSize: (gav ? 0.75 : 0.5) * bk, trailLife: 0.35 + l * 0.04, sparkle: 0.15 + l * 0.15, sparkCol: gav ? 0xfff2b0 : 0xe6dcff, dmg: bd, src: bsrc,
          onHit: function (e, hx, hy, hz) {
            if (bsr) {
              G.enemies.slice().forEach(function (q) {
                var rr = bsr + q.radius * 0.5;
                if (q === e || !q.alive || q.state === 'emerge' || U.d2(q.pos, e.pos) > rr * rr) return;
                q.hurt(bd * 0.5, bsrc);
              });
              FX.ring(e.pos.x, e.pos.z, bsr, bcol, 0.45); G.shake(0.18);
            }
            FX.ring(e.pos.x, e.pos.z, (gav ? 2.6 : 1.8) + l * 0.4, bcol, 0.3);
            if (l >= 2) FX.ring(e.pos.x, e.pos.z, 1 + l * 0.25, 0xffffff, 0.22);
            FX.burst(hx, hy, hz, (gav ? 22 : 10) + l * 5, { sp0: 2, sp1: (gav ? 10 : 6) + l, up0: 1, up1: 5 + l, s0: 0.55 + l * 0.06, s1: 0, color: [bcol, 0xffffff], a: 0.9, grav: -2, life0: 0.25, life1: 0.6 });
            if (l >= 3) for (var sk = 0; sk < 5; sk++) FX.emit({ x: hx, y: hy + sk * 1.6, z: hz, vy: 6, life: 0.4, s0: 1.1 - sk * 0.15, s1: 0, color: sk % 2 ? 0xffffff : bcol, a: 0.85 });   // 위로 솟는 빛기둥
            G.Sfx.play(gav ? 'big' : 'hit');
          } });
        G.Sfx.play('dash');
      } else if (c.kind === 'puddle') {                        // 예대: 물감통을 던짐 — 터지며 둘레에 물리 피해, 웅덩이가 남아 계속 피해 + 느려짐
        this.lobPaint(tg, ox, oy, oz);
      } else if (c.kind === 'acid') {
        this.lobAcid(tg, ox, oy, oz);
      } else if (c.kind === 'bell') {
        var br = c.range[l], bs = c.stun[l];
        G.enemies.slice().forEach(function (q) {
          var rr = br + q.radius * 0.5;
          if (!q.alive || q.state === 'emerge' || U.d2(q.pos, self.pos) > rr * rr) return;
          q.hurt(c.damage[l], self);
          if (q.alive) q.stun = Math.max(q.stun, q.cfg.boss ? bs * 0.4 : bs);
        });
        FX.ring(this.pos.x, this.pos.z, br, 0xffd75a, 0.5); FX.ring(this.pos.x, this.pos.z, br * 0.6, 0x9fffd0, 0.4); FX.ring(this.pos.x, this.pos.z, br * 0.3, 0xffffff, 0.3);
        for (var bq = 0; bq < 14 + l * 3; bq++) { var ba = bq / (14 + l * 3) * 6.283; FX.emit({ x: this.pos.x + Math.cos(ba) * br * 0.5, y: this.pos.y + 2, z: this.pos.z + Math.sin(ba) * br * 0.5, vx: Math.cos(ba) * 14, vz: Math.sin(ba) * 14, life: 0.45, s0: 0.7, s1: 0, color: bq % 2 ? 0xffd75a : 0xffffff, a: 0.9 }); }
        G.Sfx.play('dash');
      } else if (c.kind === 'pulse') {
        var r = c.range[l], es = G.enemies, n = 0;
        for (var i = 0; i < es.length; i++) {
          var e = es[i];
          if (!e.alive || e.state === 'emerge') continue;
          var rr = r + e.radius * 0.5;
          if (U.d2(e.pos, this.pos) > rr * rr) continue;
          e.hurt(c.damage[l], this); K.slow(e, c.slow[l], c.slowTime); n++;
        }
        FX.ring(this.pos.x, this.pos.z, r, 0x9fb8ff, 0.45);
        FX.ring(this.pos.x, this.pos.z, r * 0.6, 0xd9e2ff, 0.35); FX.ring(this.pos.x, this.pos.z, r * 0.3, 0xffffff, 0.28);
        for (var hq = 0; hq < 18; hq++) { var ha = hq / 18 * 6.283; FX.emit({ x: this.pos.x + Math.cos(ha) * r * 0.4, y: this.pos.y + 2.5, z: this.pos.z + Math.sin(ha) * r * 0.4, vx: Math.cos(ha) * 12, vz: Math.sin(ha) * 12, life: 0.5, s0: 0.75, s1: 0, color: hq % 2 ? 0x9fb8ff : 0xffe9a0, a: 0.9 }); }
        G.Sfx.play('dash');
      } else if (c.kind === 'chain') {
        var hit = [tg], cur = tg, dmg = c.damage[l], from = o ? { x: o.x, y: o.y, z: o.z } : { x: this.pos.x, y: this.pos.y + this.model.top * sc * 0.9, z: this.pos.z };
        FX.burst(from.x, from.y, from.z, 8 + l * 4, { sp0: 1, sp1: 4 + l, up0: 0, up1: 2 + l * 0.5, s0: 0.5 + l * 0.1, s1: 0, color: [0x7ff4ff, 0xffffff], a: 0.9, grav: 0, life0: 0.15, life1: 0.3 });
        for (var k = 0; k <= c.chains[l]; k++) {
          bolt(from, { x: cur.pos.x, y: cur.pos.y + (cur.hitY || 1.2), z: cur.pos.z }, l);
          cur.hurt(Math.round(dmg), this);
          if (k === c.chains[l]) break;
          from = { x: cur.pos.x, y: cur.pos.y + (cur.hitY || 1.2), z: cur.pos.z };
          var nb = null, nd = c.jump * c.jump, list = G.enemies;
          for (var q = 0; q < list.length; q++) {
            var ob = list[q];
            if (!ob.alive || hit.indexOf(ob) >= 0 || ob.state === 'emerge') continue;
            var od = U.d2(ob.pos, cur.pos);
            if (od < nd) { nd = od; nb = ob; }
          }
          if (!nb) break;
          hit.push(nb); cur = nb; dmg *= c.falloff;
        }
        G.Sfx.play('hit');
      }
    };
    Tower.Blocker = Blocker;                                  // 이벤트로 나오는 학우(../common/event.js)가 같은 틀을 씀
    return Tower;
  };

  // ------------------------------------------------------------ 4레벨 갈래 고르기 (진지 창 안의 카드 두 장)
  K.branchPanel = function (t, gold, pick) {
    var host = document.getElementById('tp-branch'), up = document.getElementById('tp-up');
    if (!host) {
      var st = document.createElement('style');
      st.textContent = '#tp-branch { display: none; flex-direction: column; gap: 6px; margin-top: 10px; } #tower-panel.pad #tp-branch { display: none !important; }' +
        '#tower-panel #tp-branch button { display: block; width: 100%; text-align: left; padding: 8px 10px; color: #fff; border: 2px solid rgba(255,255,255,0.22); background: linear-gradient(#24427f, #142a57); font-size: 12px; line-height: 1.4; }' +
        '#tp-branch b { font-size: 13.5px; } #tp-branch .cost { float: right; color: var(--gold); } #tp-branch small { display: block; font-weight: 500; opacity: 0.85; margin-top: 2px; } #tp-branch .st { color: #a9d4ff; opacity: 1; }' +
        '#tp-branch button:disabled { filter: grayscale(0.8) brightness(0.65); cursor: default; } #tp-branch button:not(:disabled):hover { filter: brightness(1.2); border-color: var(--gold); }';
      document.head.appendChild(st);
      host = document.createElement('div'); host.id = 'tp-branch';
      var stats = document.getElementById('tp-stats'); stats.parentNode.insertBefore(host, stats.nextSibling);
    }
    var on = !!t && t.needBranch();
    host.style.display = on ? 'flex' : 'none'; up.style.display = on ? 'none' : '';
    if (!on) { host.dataset.type = ''; return; }
    if (host.dataset.type !== t.type) {
      host.dataset.type = t.type; host.innerHTML = '';
      ['A', 'B'].forEach(function (b) {
        var o = K.branches[t.type][b], el = document.createElement('button');
        el.innerHTML = '<span class="cost">💰 ' + t.upgradeCost() + '</span><b>' + b + '. ' + o.icon + ' ' + o.name + '</b><small>' + o.dept + ' — ' + o.desc + '</small><small class="st">' + K.statText(K.config(t.type, b), 3) + '</small>';
        el.addEventListener('click', function () { K.branchPick(b); });
        host.appendChild(el);
      });
    }
    K.branchPick = pick;
    for (var i = 0; i < host.children.length; i++) host.children[i].disabled = gold < t.upgradeCost();
  };
})();
