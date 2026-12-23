// 적 캐릭터(잡몹 15종 + 챕터 보스 7종 + 최종 보스 엄마곰) — 모든 챕터가 같이 쓰는 파일.
// 수치(밸런스)는 아래 F.stats, 챕터별 웨이브는 F.waves 를 고치면 7개 챕터에 모두 반영됩니다.
// 모델: foes_models.js (블렌더 ~/Documents/적캐릭터 의 23종을 GLB 로 넣어 둔 것)
(function () {
  'use strict';
  var F = window.KNU_FOES = {};

  // ------------------------------------------------------------ 수치
  // hp 체력 · speed 속도 · radius 몸 크기 · dmg 공격력 · period 공격 간격 · bounty 처치 코인 · leak 본부 피해
  // bskill: 보스 스킬 (아래 '보스 스킬' 참고) — 차례로 돌아가며 씀. cd 는 그 스킬을 쓴 뒤 다음 스킬까지의 시간(초)
  // vis: [맞는 높이, 체력바 높이] · move: 몸짓 종류 · 그 밖의 값은 특수 능력
  F.stats = {
    drop:     { name: '물방울',      hp: 85,   speed: 4.3, radius: 0.9, dmg: 9,  period: 1.0, bounty: 6,  leak: 1, vis: [1.0, 3.2], move: 'hop',
                info: '금강에서 가장 먼저 올라온 작은 물방울. 약하지만 떼로 몰려와요' },
    fish:     { name: '금강 피라미', hp: 60,   speed: 7.4, radius: 0.8, dmg: 6,  period: 0.8, bounty: 6,  leak: 1, vis: [1.0, 2.6], move: 'swim',
                info: '아주 빠르게 헤엄쳐 와요. 체력은 낮으니 빨리 쏘는 진지로 잡으세요' },
    blob:     { name: '물덩이',      hp: 460,  speed: 2.9, radius: 1.7, dmg: 20, period: 1.2, bounty: 16, leak: 2, vis: [1.3, 3.6], move: 'squash',
                info: '느리지만 크고 튼튼해요. 건물에 닿으면 체력을 2 깎아요' },
    spitter:  { name: '물총이',      hp: 150,  speed: 3.7, radius: 0.9, dmg: 13, period: 1.5, bounty: 11, leak: 1, vis: [1.4, 3.9], move: 'hop', range: 15,
                info: '멀리서 물총을 쏴요. 길을 막는 학우와 크눙이를 먼저 노려요' },
    bubble:   { name: '거품방울',    hp: 140,  speed: 4.0, radius: 1.0, dmg: 8,  period: 1.0, bounty: 8,  leak: 1, vis: [1.1, 3.0], move: 'float', split: 3,
                info: '쓰러지면 작은 거품 3개로 갈라져요' },
    bubblet:  { name: '작은 거품',   hp: 45,   speed: 5.4, radius: 0.6, dmg: 5,  period: 0.9, bounty: 2,  leak: 1, vis: [0.6, 1.8], move: 'float', model: 'bubble', scale: 0.5,
                info: '거품방울이 터지며 나온 작은 거품. 약하지만 빨라요' },
    mist:     { name: '물안개',      hp: 170,  speed: 4.2, radius: 0.9, dmg: 10, period: 1.1, bounty: 10, leak: 1, vis: [1.4, 3.3], move: 'float', stealth: 11,
                info: '진지에서 11m 안으로 들어와야 공격받아요' },
    icicle:   { name: '고드름이',    hp: 380,  speed: 3.2, radius: 0.9, dmg: 16, period: 1.2, bounty: 14, leak: 1, vis: [1.3, 3.6], move: 'walk',
                info: '단단한 얼음 몸이라 물리 공격이 잘 안 통해요 (마법에 약함)' },
    whirl:    { name: '소용돌이',    hp: 200,  speed: 4.6, radius: 1.0, dmg: 12, period: 1.0, bounty: 12, leak: 1, vis: [1.2, 3.4], move: 'spin', dash: [5, 1.2, 2.6],
                info: '이따금 빙글빙글 돌며 빠르게 돌진해요' },
    snail:    { name: '금강 우렁이', hp: 420,  speed: 2.6, radius: 1.1, dmg: 14, period: 1.3, bounty: 14, leak: 1, vis: [1.0, 3.1], move: 'walk', hide: [7, 2, 0],
                info: '가끔 껍데기에 숨어 잠깐 무적이 돼요' },
    frog:     { name: '개구리',      hp: 180,  speed: 4.8, radius: 1.0, dmg: 12, period: 1.0, bounty: 11, leak: 1, vis: [1.0, 2.6], move: 'hop', jump: 4,
                info: '막아선 학우를 폴짝 뛰어넘어요' },
    weed:     { name: '물풀 정령',   hp: 200,  speed: 3.2, radius: 1.0, dmg: 8,  period: 1.2, bounty: 16, leak: 1, vis: [1.2, 3.0], move: 'walk', heal: [8, 0.02],
                info: '근처 다른 적의 체력을 채워 줘요' },
    snake:    { name: '물뱀',        hp: 130,  speed: 5.2, radius: 0.8, dmg: 11, period: 0.9, bounty: 10, leak: 1, vis: [0.9, 2.6], move: 'swim', slowImmune: true,
                info: '느려지게 하는 공격에 안 걸려요' },
    crayfish: { name: '민물가재',    hp: 330,  speed: 3.8, radius: 1.1, dmg: 18, period: 1.1, bounty: 15, leak: 1, vis: [0.9, 2.6], move: 'walk', pinch: 0.6,
                info: '집게로 학우·크눙이를 잠깐 기절시켜요' },
    jelly:    { name: '민물해파리',  hp: 220,  speed: 3.6, radius: 1.0, dmg: 10, period: 1.2, bounty: 13, leak: 1, vis: [1.6, 3.2], move: 'float',
                info: '흐물흐물해서 물리 공격이 잘 안 통해요 (마법에 약함)' },
    ghost:    { name: '물귀신',      hp: 300,  speed: 4.0, radius: 0.9, dmg: 15, period: 1.0, bounty: 16, leak: 1, vis: [1.5, 3.4], move: 'float', revive: 0.5,
                info: '한 번 쓰러져도 다시 일어나요' },

    boss1:    { name: '큰물이',      hp: 3200,  speed: 2.5, radius: 3.0, dmg: 45, period: 1.6, bounty: 160,  leak: 6,  vis: [3.0, 9.6],  move: 'squash', boss: true, splash: 5,
                bskill: [{ id: 'call', name: '물방울 떼', cd: 12, type: 'drop', n: 4 }, { id: 'bind', name: '물벼락', cd: 12, n: 1, time: 3.5 }],
                info: '몸을 흔들어 물방울을 불러내고, 물벼락으로 진지를 잠깐 묶어요' },
    catfish:  { name: '메기왕',      hp: 4200,  speed: 2.6, radius: 2.8, dmg: 50, period: 1.6, bounty: 200,  leak: 8,  vis: [2.0, 6.0],  move: 'swim', boss: true, splash: 4, summon: [10, 'fish', 5],
                bskill: [{ id: 'bind', name: '진흙탕 물보라', cd: 15, n: 2, time: 4 }],
                info: '피라미 떼를 불러내고, 진흙탕을 튀겨 진지를 묶어요' },
    mandarin: { name: '쏘가리 장군', hp: 5000,  speed: 2.8, radius: 2.0, dmg: 60, period: 1.3, bounty: 230,  leak: 8,  vis: [3.0, 7.6],  move: 'walk', boss: true, dash: [8, 1.2, 3.2],
                bskill: [{ id: 'blink', name: '급류 타기', cd: 13, dist: 14 }, { id: 'bind', name: '물창 찌르기', cd: 9, n: 1, time: 4.5 }],
                info: '물창을 앞세우고 돌진하고, 급류를 타고 순간이동해요' },
    turtle:   { name: '자라 대왕',   hp: 6500,  speed: 2.2, radius: 2.8, dmg: 55, period: 1.6, bounty: 260,  leak: 10, vis: [1.8, 6.0],  move: 'walk', boss: true, splash: 4, hide: [10, 3, 0.15],
                bskill: [{ id: 'bind', name: '등껍질 지진', cd: 15, n: 3, time: 4.5 }],
                info: '등껍질에 숨으면 피해를 거의 안 받고, 땅을 울려 진지 여러 곳을 묶어요' },
    jqueen:   { name: '해파리 여왕', hp: 6000,  speed: 2.4, radius: 2.6, dmg: 45, period: 1.5, bounty: 280,  leak: 10, vis: [4.5, 8.0],  move: 'float', boss: true, splash: 4, heal: [13, 0.035],
                bskill: [{ id: 'bind', name: '독침 촉수', cd: 13, n: 3, time: 5 }, { id: 'call', name: '새끼 해파리', cd: 10, type: 'jelly', n: 3 }],
                info: '주변 다른 적을 계속 치료하고, 촉수로 진지를 묶고, 새끼 해파리를 불러요' },
    spout:    { name: '용오름',      hp: 8000,  speed: 2.6, radius: 2.8, dmg: 55, period: 1.4, bounty: 320,  leak: 12, vis: [4.0, 10.8], move: 'spin', boss: true, splash: 5, knock: [6, 10, 40],
                bskill: [{ id: 'toss', name: '회오리 납치', cd: 15, time: 8 }, { id: 'blink', name: '돌풍 이동', cd: 10, dist: 12 }],
                info: '둘레의 학우와 크눙이를 날려 버리고, 가장 강한 진지를 회오리로 들어 올려요' },
    boss2:    { name: '금강 이무기', hp: 8500,  speed: 2.3, radius: 3.2, dmg: 70, period: 1.5, bounty: 400,  leak: 15, vis: [2.6, 7.6],  move: 'swim', boss: true, splash: 6,
                bskill: [{ id: 'swallow', name: '통째로 삼키기', cd: 15, max: 2 }, { id: 'bind', name: '물기둥 포효', cd: 11, n: 3, time: 4.5 }],
                info: '진지를 통째로 삼켜요 — 이무기를 쓰러뜨려야 진지가 돌아옵니다' },
    mombear:  { name: '엄마곰',      hp: 10000, speed: 1.6, radius: 3.6, dmg: 90, period: 1.6, bounty: 1000, leak: 15, vis: [5.0, 12.8], move: 'bear', boss: true, splash: 7, final: true,
                summon: [16, 'mix', 4], enrage: [0.5, 1.25],
                bskill: [{ id: 'bind', name: '천 년의 울음', cd: 12, n: 4, time: 5.5, first: 5 }, { id: 'toss', name: '앞발 내려치기', cd: 12, time: 10, smash: true }],
                info: '물의 무리를 불러내고, 울음으로 진지를 묶고, 앞발로 진지를 무너뜨려요. 체력이 절반 아래면 더 빨라져요' },
  };
  // 방어력(물리 공격을 덜 받는 %) · 마법저항(마법 공격을 덜 받는 %). 음수면 그 공격에 약함.
  var DR = {
    drop: [0, 0], fish: [0, 10], blob: [30, 0], spitter: [0, 30], bubble: [0, 20], bubblet: [0, 0], mist: [45, 0], icicle: [55, -20],
    whirl: [10, 30], snail: [60, 10], frog: [10, 10], weed: [0, 50], snake: [25, 25], crayfish: [55, 0], jelly: [50, -20], ghost: [30, 55],
    boss1: [20, 20], catfish: [35, 10], mandarin: [45, 15], turtle: [60, 25], jqueen: [20, 55], spout: [25, 45], boss2: [45, 40], mombear: [40, 40],
  };
  for (var dk in DR) { F.stats[dk].def = DR[dk][0]; F.stats[dk].res = DR[dk][1]; }
  // 화면에 적는 글: '🛡 방어력 30 · ✨ 마법저항 0'
  F.drText = function (c) { return '🛡 방어력 ' + (c.def || 0) + ' · ✨ 마법저항 ' + (c.res || 0); };
  // 챕터에서 새로 나오는 잡몹 / 중간 보스 / 마지막 웨이브 보스
  F.CHAPTERS = [
    null,
    { pool: ['drop', 'fish', 'blob', 'spitter'], mid: 'boss1', boss: 'boss1' },
    { pool: ['bubble', 'mist'], mid: 'boss1', boss: 'catfish' },
    { pool: ['icicle', 'whirl'], mid: 'catfish', boss: 'mandarin' },
    { pool: ['snail', 'frog'], mid: 'mandarin', boss: 'turtle' },
    { pool: ['weed', 'snake'], mid: 'turtle', boss: 'jqueen' },
    { pool: ['crayfish', 'jelly'], mid: 'jqueen', boss: 'spout' },
    { pool: ['ghost'], mid: 'spout', boss: 'mombear', w9: 'boss2' },
  ];
  F.poolOf = function (ch) { var p = []; for (var i = 1; i <= ch; i++) p = p.concat(F.CHAPTERS[i].pool); return p; };

  // ------------------------------------------------------------ 웨이브와 밸런스 (7개 챕터 공통)
  // 결과 형식: { groups: [[적, 수, 간격(초), 나오는 길, 시작 지연(초), 체력 배율(없으면 웨이브 배율)], ...], mul: 웨이브 체력 배율 }
  // 웨이브 수: 1스테이지 10 · 2스테이지 15 · 나머지 20
  F.NW = [0, 10, 15, 20, 20, 20, 20, 20];
  // 진지를 올릴 수 있는 최고 레벨: 1스테이지 1 · 2스테이지 3 · 3스테이지 4 · 4스테이지부터 5
  F.CAP = [0, 1, 3, 4, 5, 5, 5, 5];
  // 스테이지별 손잡이.
  //   hard  난이도: 코인으로 갖출 수 있는 방어력에 견준 적의 세기 (클수록 어려움). 뒤 스테이지일수록 큼
  //   ramp  [첫 웨이브, 마지막 웨이브] 에서 hard 에 곱하는 값 → 웨이브가 넘어갈수록 어려워짐
  //   win   [첫 웨이브, 마지막 웨이브] 적이 나오는 시간(초) · prep 웨이브 사이 준비 시간(초)
  //   hard  잡몹 세기 · boss 보스 체력 배율 · fin 마지막 웨이브 보스에 더 곱하는 배율 (따로 맞춤: 밸런스점검.js 의 calibrate · level · final)
  //   cap   웨이브 제한 시간(초): 다 못 막아도 이 시간이 지나면 다음 웨이브가 겹쳐서 옴 → 플레이 시간이 목표에 맞음 (1스테이지 10분 · 2스테이지 15분 · 3~6스테이지 20분 · 7스테이지 25분)
  //   mul   [첫 웨이브, 마지막 웨이브] 적 체력 배율 · income 코인을 다 모으면 진지를 얼마나 갖출 수 있나 (1 = 모든 자리 최고 레벨)
  //         2026-12-23: 코인을 빠듯하게 (0.72) — 모든 자리에 진지를 세우고 나머지를 2~3레벨로 두면, 최고 레벨 진지는 맨 끝 웨이브(19~20)에야 절반을 조금 넘음.
  //         어느 진지를 먼저 올릴지 골라야 함. 건설 자리 수가 늘면 수입도 적의 세기도 같이 늘어남 (아래 F.waves 의 full)
  //         hard · boss 는 지원군 · 지원 카드 · 보스 스킬을 넣은 뒤 자동 플레이(밸런스점검.js)로 다시 잼:
  //         자동 플레이가 건물 체력을 하나도 안 잃는 가장 센 값의 0.84(챕터 1) ~ 0.97(챕터 7)배
  F.TUNE = [null,
    { hard: 1.87, boss: 0.43, fin: 1, ramp: [0.50, 1.00], win: [23, 34], prep: 16, cap: 68, mul: [1.0, 1.25], income: 0.78, gold: 350, spd: 1.0 },
    { hard: 1.33, boss: 0.42, fin: 1, ramp: [0.50, 1.00], win: [24, 38], prep: 18, cap: 72, mul: [1.0, 1.6], income: 0.74, gold: 350, spd: 1.0 },
    { hard: 0.89, boss: 0.69, fin: 1, ramp: [0.50, 1.00], win: [18, 31], prep: 14, cap: 61, mul: [1.1, 2.0], income: 0.72, gold: 350, spd: 1.0 },
    { hard: 1.93, boss: 0.44, fin: 1, ramp: [0.50, 1.00], win: [18, 31], prep: 14, cap: 57, mul: [1.2, 2.4], income: 0.72, gold: 350, spd: 1.0 },
    { hard: 1.50, boss: 1.25, fin: 1, ramp: [0.50, 1.00], win: [18, 31], prep: 15, cap: 56, mul: [1.3, 2.7], income: 0.72, gold: 350, spd: 1.0 },
    { hard: 1.24, boss: 0.78, fin: 1, ramp: [0.50, 1.00], win: [17, 30], prep: 14, cap: 59, mul: [1.4, 3.0], income: 0.72, gold: 350, spd: 1.0 },
    { hard: 2.06, boss: 0.34, fin: 1, ramp: [0.50, 1.00], win: [20, 40], prep: 18, cap: 76, mul: [1.5, 3.4], income: 0.72, gold: 350, spd: 1.0 },
  ];
  // 적 빠르기: 스테이지마다 spd 를 곱함 (지도가 넓어도 웨이브가 늘어지지 않게). 보스는 여기에 BOSS_SPD 를 더 곱함
  F.BOSS_SPD = 0.7;                                            // 보스는 느리게 걸어옴 (2026-12-23: 1.0 → 0.7) — 대신 아래 BOSS_HP 로 더 튼튼하게
  F.BOSS_HP = 1.5;                                             // 보스 체력에 더 곱하는 값 (모든 스테이지 공통)
  F.setSpeed = function (f) {
    for (var k in F.stats) { var c = F.stats[k]; if (c.speed0 === undefined) c.speed0 = c.speed; c.speed = Math.round(c.speed0 * f * (c.boss ? F.BOSS_SPD : 1) * 100) / 100; }
  };
  F.KILL = 6.0;                        // 코인 1 로 갖춘 방어가 한 웨이브에 깎는 체력 (자동 플레이로 잰 값에 맞춤)
  var WEIGHT = { drop: 3, fish: 2, blob: 1.2, spitter: 1, bubble: 1.2, mist: 1.1, icicle: 1, whirl: 1.1, snail: 0.9, frog: 1.1, weed: 0.7, snake: 1.2, crayfish: 1, jelly: 1, ghost: 1 };
  // 특수 능력까지 따진 '실제 체력' 배율 (방어력·마법저항은 따로 곱함)
  var ABIL = { bubble: 1.5, mist: 1.3, whirl: 1.3, snail: 1.3, frog: 1.5, weed: 1.6, snake: 1.4, crayfish: 1.3, ghost: 1.5 };
  function eff(t) { var c = F.stats[t]; return (ABIL[t] || 1) / (1 - ((c.def || 0) + (c.res || 0)) / 200); }
  // 중간에 나오는 '약한 보스'
  F.mini = function (k) {
    var key = k + '_mini';
    if (!F.stats[key]) {
      var b = F.stats[k], o = {};
      for (var q in b) o[q] = b[q];
      o.model = b.model || k; o.mini = true; o.bounty = Math.round(b.bounty * 0.6); o.leak = Math.max(3, Math.round(b.leak * 0.4)); o.summon = b.summon && [b.summon[0] * 1.5, b.summon[1], Math.max(2, b.summon[2] - 2)];
      F.stats[key] = o;
    }
    return key;
  };
  // 진지 값: 레벨 1 까지 드는 돈의 평균과, cap 레벨까지 드는 돈의 평균
  function campCost(cap) {
    var T = (window.KNU_CAMPS || {}).towers || {}, n = 0, sum = 0;
    for (var k in T) { n++; for (var i = 0; i < cap; i++) sum += T[k].cost[i]; }
    return n ? sum / n : 114 * cap;
  }
  F.lerp = function (a, t) { return a[0] + (a[1] - a[0]) * t; };
  // pads: 건설 자리 수 (모르면 12)
  F.waves = function (ch, oldWaves, pads, closed) {
    var lanes = F._lanes;                                      // 길 이름은 config.js 에 적힌 원래 웨이브에서 한 번만 읽음
    if (!lanes) {
      lanes = F._lanes = [];
      (oldWaves || []).forEach(function (w) { w.groups.forEach(function (g) { if (lanes.indexOf(g[3]) < 0) lanes.push(g[3]); }); });
    }
    F.chapter = ch;
    if (F.extra && F.extra.length) lanes = lanes.concat(F.extra.filter(function (l) { return lanes.indexOf(l) < 0; }));   // 편집기에서 추가한 길 (config.js 의 spawns 에만 있는 이름)
    if (closed && closed.length) { var open = lanes.filter(function (l) { return closed.indexOf(l) < 0; }); if (open.length) lanes = open; }   // 없앤 길은 안 씀
    var NW = F.NW[ch], T = F.TUNE[ch], C = F.CHAPTERS[ch], fresh = C.pool, old = ch > 1 ? F.poolOf(ch - 1) : [], L = lanes.length;
    pads = pads || 12;
    var full = pads * campCost(F.CAP[ch]);                     // 모든 자리를 최고 레벨로 채우는 값
    var total = Math.max(600, full * T.income - T.gold);       // 웨이브로 버는 코인 합
    // 웨이브별 수입: 뒤로 갈수록 많이 (첫 웨이브의 2.4배까지)
    var inc = [], isum = 0, w, i;
    for (w = 1; w <= NW; w++) { inc.push(1 + 1.4 * (w - 1) / (NW - 1)); isum += inc[w - 1]; }
    for (i = 0; i < NW; i++) inc[i] = inc[i] / isum * total;
    var out = [], have = T.gold;                                // have: 이 웨이브가 오기 전까지 쓸 수 있었던 코인
    for (w = 1; w <= NW; w++) {
      var t = (w - 1) / (NW - 1), last = w === NW;
      var power = F.KILL * T.hard * F.lerp(T.ramp, t) * Math.min(have, full);   // 이번 웨이브 적의 체력 합 (배율 포함)
      var mul = F.lerp(T.mul, t);
      // --- 보스
      var bosses = [];                                          // [종류, 체력 몫]
      if (NW === 10) { if (w === 5) bosses.push([F.mini(C.mid), 0.30]); if (last) bosses.push([C.boss, 0.45]); }
      else if (NW === 15) { if (w === 5) bosses.push([F.mini(C.mid), 0.30]); if (w === 10) bosses.push([C.mid, 0.4]); if (last) bosses.push([C.boss, 0.42], [F.mini(C.mid), 0.14]); }
      else {
        if (w === 5) bosses.push([F.mini(C.mid), 0.30]);
        if (w === 10) bosses.push([C.mid, 0.4]);
        if (w === 15) bosses.push(C.w9 ? [C.w9, 0.42] : [C.mid, 0.3], [F.mini(C.mid), 0.14]);
        if (last) bosses.push([C.boss, 0.42], C.w9 ? [F.mini(C.w9), 0.14] : [C.mid, 0.16]);
      }
      if (T.noBoss) bosses = [];                                // (밸런스점검.js 가 잡몹만 잴 때 씀)
      var bshare = 0; bosses.forEach(function (b) { bshare += b[1]; });
      // --- 잡몹 종류: 새 잡몹은 차례로 선보이고, 옛 잡몹은 돌아가며 섞임
      var types = [];
      fresh.forEach(function (f, k) {
        var at = ch === 1 ? 1 + Math.round(k * NW * 0.65 / fresh.length) : 2 + Math.round(k * NW * 0.3 / fresh.length);
        if (w >= at) types.push(f);
      });
      if (old.length) {
        var ko = Math.min(old.length, 2 + Math.floor(t * 2.5)), s0 = (w * 3 + ch) % old.length;
        for (i = 0; i < ko; i++) { var ot = old[(s0 + i) % old.length]; if (types.indexOf(ot) < 0) types.push(ot); }
      }
      if (ch > 1 && w === 1) types = ['drop', 'fish'];
      var nl = Math.max(Math.min(L, 2), Math.min(L, 1 + Math.floor(t * L * 1.2))), win = F.lerp(T.win, t);
      // 이번 웨이브가 쓰는 길: 길을 '이쪽 · 건너편 · 이쪽 옆 · 건너편 옆 …' 순서로 늘어놓고 웨이브마다 한 칸씩 밀어 가며 nl 개를 씀
      //   → 초반에도 늘 두 방향에서 오지만, 한 웨이브에 새로 열리는 길은 하나뿐 (직전 웨이브의 길 하나는 그대로) 이라 막을 틈이 있음
      var wl = [], perm = [], half = Math.floor(L / 2);
      for (i = 0; perm.length < L; i++) { var pi = ((i % 2 ? half : 0) + (i >> 1)) % L; if (perm.indexOf(pi) < 0) perm.push(pi); }
      for (i = 0; i < nl; i++) wl.push(lanes[perm[(w - 1 + i) % L]]);
      var budget = power * (1 - bshare) / mul, wsum = 0, groups = [], gi = w * 2, gold = 0;
      types.forEach(function (ty) { wsum += WEIGHT[ty]; });
      types.forEach(function (ty, k) {
        var st = F.stats[ty], n = Math.max(1, Math.round(budget * WEIGHT[ty] / wsum / st.hp / eff(ty)));
        if (w === 1) n = Math.min(n, ty === 'drop' ? 12 : 6);
        var parts = Math.min(nl, n >= 14 ? 3 : n >= 6 ? 2 : 1), off = k / types.length * win * 0.35;
        for (var p = 0; p < parts; p++) {
          var m = Math.round(n / parts); if (!m) continue;
          var gap = Math.max(0.3, Math.min(4, (win - off) / m));
          groups.push([ty, m, Math.round(gap * 100) / 100, wl[(gi++) % nl], Math.round((off + p * gap * 0.5) * 10) / 10]);
          gold += m * st.bounty;
        }
      });
      bosses.forEach(function (b, k) {
        var st = F.stats[b[0]], hp = power * b[1] * (T.boss || 1) * (F.BOSS_HP || 1) * (last ? T.fin || 1 : 1) / eff(b[0].replace('_mini', ''));   // T.boss: 보스만 따로 세게/약하게 · T.fin: 마지막 웨이브 보스만 더
        groups.push([b[0], 1, 1, wl[(k * 2) % nl], Math.round(win * (0.12 + 0.3 * k)), Math.max(0.2, Math.round(hp / st.hp * 100) / 100)]);
        gold += st.bounty;
      });
      // 수입의 65% 는 처치 코인(적마다 bmul 을 곱함), 나머지는 웨이브를 막으면 받는 코인
      var bmul = Math.max(0.3, Math.min(2.5, inc[w - 1] * 0.65 / gold)), got = 0;
      groups.forEach(function (g) { got += g[1] * Math.max(1, Math.round(F.stats[g[0]].bounty * bmul)); });
      out.push({ groups: groups, mul: Math.round(mul * 100) / 100, bmul: bmul, bonus: Math.max(20, Math.round((inc[w - 1] - got) / 5) * 5), power: Math.round(power), income: Math.round(inc[w - 1]), cap: last ? 0 : T.cap });
      have += inc[w - 1];
    }
    return out;
  };
  // 챕터 설정(G.CFG)에 공통 밸런스를 입힘 — entities.js 가 FOES.bind(G) 할 때 부름
  F.tune = function (CFG) {
    var ch = F.chapter || 1, T = F.TUNE[ch];
    F.setSpeed(T.spd || 1);
    F.extra = Object.keys(CFG.spawns || {}).filter(function (l) { return (F._lanes || []).indexOf(l) < 0; });   // 추가한 길에도 적이 나뉘어 옴
    CFG.waves = F.waves(ch, null, (CFG.pads || []).length, CFG.closed);
    CFG.prepTime = T.prep; CFG.startGold = T.gold;
    CFG.waveBonus = function (n) { return CFG.waves[n - 1] ? CFG.waves[n - 1].bonus : 50; };
    CFG.maxLevel = F.CAP[ch];
    CFG.bountyOf = function (e, wave) { var w = CFG.waves[wave - 1]; return Math.max(1, Math.round(e.cfg.bounty * (w ? w.bmul : 1))); };
    // 크눙이: 책 던지기 = 물리 + 마법 (mag = 마법 몫)
    CFG.player.damage = 40; CFG.player.mag = 0.35;
  };

  // ------------------------------------------------------------ 모델
  F.models = null;
  F.load = function (THREE, GLTFLoader) {
    var data = window.KNU_FOE_GLB, loader = new GLTFLoader(), out = {}, jobs = [];
    if (!data) return Promise.reject(new Error('../common/foes_models.js 을(를) 읽지 못함'));
    Object.keys(data).forEach(function (k) {
      jobs.push(new Promise(function (res, rej) {
        var bin = atob(data[k]), buf = new Uint8Array(bin.length);
        for (var j = 0; j < bin.length; j++) buf[j] = bin.charCodeAt(j);
        loader.parse(buf.buffer, '', function (gltf) {
          var s = gltf.scene;
          s.traverse(function (o) {
            if (!o.isMesh) return;
            o.castShadow = true;
            var m = o.material;
            if (m && m.transparent) { o.castShadow = false; m.depthWrite = false; }
          });
          out[k] = s; res();
        }, rej);
      }));
    });
    return Promise.all(jobs).then(function () { F.models = out; });
  };
  F.model = function (type) {
    var THREE = window.THREE, c = F.stats[type], src = F.models[c.model || type];
    var g = new THREE.Group(), body = new THREE.Group(), inner = src.clone(true);
    if (c.scale) inner.scale.setScalar(c.scale);
    body.add(inner); g.add(body);
    var parts = null;                                           // 부품으로 나눠 내보낸 모델(엄마곰): 이름이 P_ 로 시작하는 축
    inner.traverse(function (o) { if (o.name.indexOf('P_') === 0) { (parts = parts || {})[o.name.slice(2)] = o; o.userData.p0 = o.position.clone(); } });
    return { group: g, body: body, inner: inner, mat: { emissive: new THREE.Color(0, 0, 0) }, extra: {}, parts: parts };
  };

  // ------------------------------------------------------------ 능력
  var G = null;
  F.bind = function (g) { G = g; F.tune(g.CFG); };
  function d2(a, b) { var x = a.x - b.x, z = a.z - b.z; return x * x + z * z; }
  function say(e, text, color) { G.FX.text(e.pos.x, e.pos.y + e.barY + 0.6, e.pos.z, text, color || '#bfe8ff', 13); }
  function talk(e, key) { var T = window.KNU_TALK; if (T) T.foe(e, key); }      // 말풍선 (../common/talk.js)

  // 다른 적을 내 자리에 불러냄 (갈라짐·부르기)
  F.spawnAt = function (type, from, spread) {
    var mul = from.maxHp / from.cfg.hp, e = new G.Enemy(type, from.lane, from.cfg.boss ? Math.max(1, mul * 0.8) : mul), W = G.World;
    var a = Math.random() * 6.283, r = (spread || 1.5) * Math.random();
    var st = W.nearestWalkable(from.pos.x + Math.cos(a) * r, from.pos.z + Math.sin(a) * r, 4) || from.pos;
    var fv = e.plan[Math.min(from.leg || 0, e.plan.length - 1)].field[W.cellIndex(st.x, st.z)];
    if (!(fv >= 0 && fv < 1e8)) st = from.pos;                   // 길이 끊긴 칸이면 부른 적의 자리에
    e.pos.x = st.x; e.pos.z = st.z; e.pos.y = W.heightAt(st.x, st.z);
    if (from.leg !== undefined) e.leg = from.leg;
    e.h.x = from.h.x; e.h.z = from.h.z; e.rot = from.rot;
    e.group.position.set(e.pos.x, e.pos.y, e.pos.z);
    G.enemies.push(e);
    return e;
  };

  // 맞을 때 피해 조정 (0 이하면 막음)
  // 공격의 마법 몫 (0 = 모두 물리, 1 = 모두 마법)
  F.magOf = function (src) {
    if (!src) return 0;
    if (src.mag !== undefined) return src.mag;
    if (src.cfg && src.cfg.mag !== undefined) return src.cfg.mag;
    if (src.isPlayer || (src.kind === 'book' && !src.onHit)) return G.CFG.player.mag || 0;
    return 0;
  };
  F.hurt = function (e, dmg, src) {
    var c = e.cfg, m = F.magOf(src);
    var df = (c.def || 0) * (1 - ((src && src.pierce) || 0));       // pierce: 방어력을 그만큼 무시 (연필 투석 요새)
    dmg *= (1 - m) * (1 - df / 100) + m * (1 - (c.res || 0) / 100);
    if (c.hide && e.hidT > 0) {
      dmg *= c.hide[2];
      if (dmg < 1) { if (Math.random() < 0.3) say(e, '막음', '#d9d9d9'); return 0; }
    }
    return dmg;
  };
  // 보스를 쓰러뜨리면 싸움터에 남은 잡몹이 흩어져 사라짐 (코인은 그대로 받음). game.js 의 G.onEnemyKilled 가 부르고, 받은 코인을 돌려줌
  //   · 그 웨이브에 보스가 둘이면 둘 다 쓰러뜨려야 함 · 마지막 보스(엄마곰)가 쓰러지면 남은 보스까지 모두 사라짐
  //   · 아직 안 나온 그 웨이브의 잡몹도 나오지 않음 (겹쳐 온 다음 웨이브의 것은 그대로 나옴)
  F.sweep = function (boss) {
    var S = G.state, C = G.CFG, w = boss.wave, fin = !!boss.cfg.final, i, e, gold = 0, n = 0;
    if (!boss.cfg.boss) return 0;
    function bty(q, wave) { return C.bountyOf ? C.bountyOf(q, wave || S.wave) : q.cfg.bounty; }
    if (!fin) {
      for (i = 0; i < G.enemies.length; i++) { e = G.enemies[i]; if (e !== boss && e.alive && e.cfg.boss && e.wave === w) return 0; }
      for (i = 0; i < S.queue.length; i++) if (S.queue[i].wave === w && C.enemies[S.queue[i].type].boss) return 0;
    }
    G.enemies.forEach(function (q) {
      if (q === boss || !q.alive || (q.cfg.boss && !fin)) return;
      gold += bty(q, q.wave); n++;
      q.hp = 0; q.alive = false; q.state = 'dying'; q.t = 0; q.release();
      G.FX.splash(q.pos.x, q.pos.y + q.hitY, q.pos.z, false);
    });
    for (i = S.queue.length - 1; i >= 0; i--) {
      var s = S.queue[i];
      if (!fin && s.wave !== w) continue;
      gold += bty({ cfg: C.enemies[s.type] }, s.wave); n++;
      S.queue.splice(i, 1);
    }
    if (n) { S.gold += gold; S.kills += n; G.FX.ring(boss.pos.x, boss.pos.z, 30, 0xfff2b0, 0.9); G.FX.ring(boss.pos.x, boss.pos.z, 16, 0xffffff, 0.6); }
    return gold;
  };
  // 최종 보스가 쓰러짐: 사라지지 않고 옆으로 털썩 쓰러져 그대로 남음 (엔딩으로 이어짐). true 를 돌려주면 적 목록에서만 빠짐
  // 적이 학우(길막 · 도우미)나 크눙이를 때릴 때의 피해. 보스는 길을 막는 학우를 금방 쓰러뜨림 (한 대에 최대 체력의 25% 이상, 약한 보스는 15%)
  //   → 간보대나 크눙이로 보스를 끝없이 붙잡아 둘 수 없음. 크눙이는 한 대에 12% 이상 (약한 보스 8%)
  F.dmgTo = function (e, u) {
    var c = e.cfg, d = c.dmg;
    if (c.boss && u && u.maxHp) d = Math.max(d, u.maxHp * (u.isPlayer ? (c.mini ? 0.08 : 0.12) : (c.mini ? 0.15 : 0.25)));
    return Math.round(d);
  };
  // 보스는 오래 붙잡히지 않음: 길막 학우나 크눙이에게 4초(약한 보스 6초) 막히면 뿌리치고 5초 동안 그냥 걸어감
  F.shove = function (e, dt) {
    if (e.freeT > 0) { e.freeT -= dt; if (e.blocker) e.release(); return; }
    if (!e.blocker) return;
    e.heldT = (e.heldT || 0) + dt;
    if (e.heldT > (e.cfg.mini ? 6 : 4)) { e.heldT = 0; e.freeT = 5; e.release(); if (G.FX) G.FX.ring(e.pos.x, e.pos.z, e.radius * 2, 0xffd0a0, 0.4); }
  };
  // 끼임 풀기: 걷고 있는데 2.5초 동안 1.2m 도 못 나아갔으면(큰 보스가 진지와 벽 사이에 끼는 일이 있음) 2.5초 동안 밀림을 무시하고 길을 따라감
  F.stuck = function (e, dt) {
    if (e.ghostT > 0) { e.ghostT -= dt; return true; }
    e.stT = (e.stT || 0) + dt;
    if (e.stT >= 2.5) { var r = e.remain(); if (e.stR !== undefined && e.stR - r < 1.2 && e.stR - r > -3) e.ghostT = 2.5; e.stR = r; e.stT = 0; }
    return false;
  };
  F.down = function (e, dt) {
    var b = e.model.body, FX = G.FX, p = e.pos;
    if (!e.downT) {
      e.downT = 0; e.downSide = Math.random() < 0.5 ? 1 : -1;
      G.state.queue.length = 0;                                  // 아직 안 나온 적은 오지 않음
      G.enemies.forEach(function (o) { if (o !== e && o.alive) { o.alive = false; o.state = 'dying'; o.t = 0; if (o.blocker) { o.blocker.blockCount--; o.blocker = null; } } });
      G.banner(F.josa(e.cfg.name, '이', '가') + ' 쓰러졌어요… 저주가 걷히고 있어요', 'good', 5);
      if (G.lookAt) G.lookAt(p.x, p.z);
      b.scale.set(1, 1, 1);
    }
    var t = e.downT += dt;
    if (e.model.parts && F.bear) F.bear(e, dt, t, 0, { walk: 0, step: 0, roar: t < 0.9 ? Math.sin(t / 0.9 * Math.PI) * 0.7 : 0 });   // 마지막으로 한 번 울부짖고 팔다리에 힘이 풀림
    if (t < 0.9) {                                               // 비틀거림
      b.rotation.z = Math.sin(t * 14) * 0.07 * (1 - t / 0.9) + e.downSide * 0.05 * t;
      b.rotation.x = 0.1 * Math.sin(t * 3.5);
    } else {                                                     // 옆으로 쓰러짐 (끝에서 한 번 살짝 튐)
      var k = Math.min(1, (t - 0.9) / 1.1), a = k * k, bounce = t > 2.0 ? Math.max(0, Math.sin((t - 2.0) * 9) * 0.06 * (1 - (t - 2.0) / 0.7)) : 0;
      b.rotation.z = e.downSide * (0.045 + (1.38 - 0.045) * a - bounce);
      b.rotation.x = 0.1 * Math.sin(3.15) * (1 - k);
      b.position.y = Math.sin(Math.abs(b.rotation.z)) * e.radius * 0.62;
      if (!e.downHit && k >= 1) {
        e.downHit = true; G.shake(1.2); G.Sfx.play('big');
        FX.ring(p.x, p.z, e.radius * 2.6, 0xd8c8b8, 0.7);
        FX.burst(p.x, p.y + 0.5, p.z, 46, { sp0: 3, sp1: 11, up0: 1, up1: 5, s0: 1.4, s1: 3.2, color: [0x8a7f78, 0x5a5350, 0xb8aca0], a: 0.55, grav: -2, life0: 0.8, life1: 1.8 });
      }
    }
    e.group.position.set(p.x, p.y, p.z);
    if (t > 3.6) { F.fallen = e; return true; }
    return false;
  };
  F.onDeath = function (e) {
    var c = e.cfg;
    if (c.revive && !e.revived) {
      e.revived = true; e.hp = Math.round(e.maxHp * c.revive); e.state = 'emerge'; e.t = 0;
      if (e.blocker) e.release();
      say(e, '다시 일어남!', '#9fffe0'); talk(e, 'revive');
      G.FX.ring(e.pos.x, e.pos.z, 2.2, 0x9fffe0, 0.5);
      return true;
    }
    if (c.split) for (var i = 0; i < c.split; i++) F.spawnAt('bubblet', e, 1.8);
    return false;
  };
  // 공격이 맞았을 때 (가재 집게)
  F.onStrike = function (e, b) {
    if (e.cfg.pinch && b && b.alive) { b.stunT = Math.max(b.stunT || 0, e.cfg.pinch); G.FX.text(b.pos.x, b.pos.y + 3.6, b.pos.z, '기절!', '#fff27a', 13); }
  };
  // 진지가 이 적을 노릴 수 있나 (물안개 은신)
  F.visible = function (e, from) {
    var s = e.cfg.stealth;
    return !s || d2(e.pos, from) < s * s || e.flash > 0.2;
  };
  // 매 프레임 능력
  F.tick = function (e, dt, time) {
    var c = e.cfg, i, o;
    if (e.state === 'emerge' || e.state === 'dying' || e.state === 'enter') return;
    e.abT = (e.abT || 0) + dt;
    if (c.dash) {                                        // 돌진 [간격, 시간, 배속]
      e.dashT = (e.dashT === undefined ? Math.random() * c.dash[0] : e.dashT) - dt;
      if (e.dashT <= 0 && !e.dashing && !e.blocker) { e.dashing = c.dash[1]; e.baseMul = e.speedMul; e.speedMul *= c.dash[2]; if (c.boss) { G.FX.ring(e.pos.x, e.pos.z, 4, 0xffd36a, 0.4); talk(e, 'dash'); } }
      if (e.dashing) { e.dashing -= dt; if (e.dashing <= 0) { e.dashing = 0; e.speedMul = e.baseMul; e.dashT = c.dash[0]; } }
    }
    if (c.hide) {                                        // 껍데기에 숨기 [간격, 시간, 받는 피해 배율]
      if (e.hidT > 0) { e.hidT -= dt; e.slowT = 0.1; e.slowMul = 0.02; if (e.hidT <= 0) e.hideCd = c.hide[0]; }
      else {
        e.hideCd = (e.hideCd === undefined ? 2 + Math.random() * c.hide[0] : e.hideCd) - dt;
        if (e.hideCd <= 0) { e.hidT = c.hide[1]; say(e, c.boss ? '등껍질 방어!' : '쏙!', '#d9d9d9'); }
      }
    }
    if (c.heal) {                                        // 치료 [범위, 초당 최대 체력 비율]
      var r2 = c.heal[0] * c.heal[0], es = G.enemies;
      for (i = 0; i < es.length; i++) { o = es[i]; if (o !== e && o.alive && o.hp < o.maxHp && d2(o.pos, e.pos) < r2) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * c.heal[1] * dt * (o.cfg.boss ? 0.1 : 1)); }   // 보스는 10%만
      e.healFx = (e.healFx || 0) - dt;
      if (e.healFx <= 0) { e.healFx = 1.5; G.FX.ring(e.pos.x, e.pos.z, c.heal[0], 0x7dffb0, 0.5); }
    }
    if (c.jump && e.blocker) {                           // 개구리: 막아선 학우를 뛰어넘음
      e.jumpCd = (e.jumpCd === undefined ? 0.8 : e.jumpCd) - dt;
      if (e.jumpCd <= 0) {
        var b = e.blocker; e.release(); e.jumpCd = c.jump;
        e.state = 'hop'; e.hopT = 0.9; say(e, '폴짝!', '#c8ffb0');
        G.World.tryMove(e.pos, e.h.x * 4, e.h.z * 4);
      }
    }
    if (e.state === 'hop') { e.hopT -= dt; if (e.hopT <= 0) e.state = 'walk'; }
    if (c.summon) {                                      // 부르기 [간격, 종류, 수]
      e.sumT = (e.sumT === undefined ? c.summon[0] * 0.6 : e.sumT) - dt;
      if (e.sumT <= 0) {
        e.sumT = c.summon[0];
        var pool = c.summon[1] === 'mix' ? F.poolOf(7) : [c.summon[1]];
        for (i = 0; i < c.summon[2]; i++) F.spawnAt(pool[Math.floor(Math.random() * pool.length)], e, c.radius + 3);
        G.FX.ring(e.pos.x, e.pos.z, c.radius + 4, 0x6fc8ff, 0.6);
        if (c.final) G.banner('엄마곰이 금강의 물을 불러냅니다!', 'boss', 2);
        e.roarT = 0; talk(e, 'summon');
      }
    }
    if (c.knock) {                                       // 용오름: 둘레를 날려 버림 [간격, 범위, 피해]
      e.knT = (e.knT === undefined ? 3 : e.knT) - dt;
      if (e.knT <= 0) {
        e.knT = c.knock[0];
        var R = c.knock[1], list = G.blockers.concat([G.player]);
        list.forEach(function (u) {
          if (!u.alive || d2(u.pos, e.pos) > R * R) return;
          var dx = u.pos.x - e.pos.x, dz = u.pos.z - e.pos.z, dl = Math.hypot(dx, dz) || 1;
          u.hurt(c.knock[2]); G.World.tryMove(u.pos, dx / dl * 5, dz / dl * 5); u.stunT = Math.max(u.stunT || 0, 0.6);
        });
        if (e.blocker) e.release();
        G.FX.ring(e.pos.x, e.pos.z, R, 0x9fdcff, 0.6); G.shake(0.4); G.Sfx.play('splash'); talk(e, 'knock');
      }
    }
    if (c.bskill) F.bossSkill(e, dt);
    if (c.enrage && !e.enraged && e.hp < e.maxHp * c.enrage[0]) {
      e.enraged = true; e.speedMul *= c.enrage[1]; c.final && G.banner('엄마곰이 슬픔에 몸부림칩니다! 더 빨라졌어요', 'boss', 3); G.shake(0.8);
      e.roarT = 0; talk(e, 'enrage');
      G.FX.ring(e.pos.x, e.pos.z, c.radius * 4, 0xff4a3a, 0.8); G.FX.ring(e.pos.x, e.pos.z, c.radius * 2.4, 0xffffff, 0.5);
    }
  };

  // ------------------------------------------------------------ 보스 스킬 (F.stats 의 bskill)
  //   bind    가까운 진지 n 곳을 time 초 동안 묶음 — 레벨이 높은 진지부터. 크눙이가 가까이 가면 3배 빨리 풀림 (camps.js 의 P.disable)
  //   toss    가장 강한 진지 하나를 time 초 동안 없앰 (회오리에 날아감 · 앞발에 무너짐)
  //   swallow 가장 강한 진지 하나를 삼킴 — 그 보스를 쓰러뜨려야 돌아옴 (한꺼번에 max 곳까지)
  //   blink   길을 따라 dist m 앞으로 순간이동 (길막 학우도 뿌리침 · 문 가까이에서는 안 씀)
  //   call    둘레에 type 을 n 마리 불러냄
  //   약한 보스(중간 보스)는 묶는 수 −1 · 시간 0.7배 · 삼키는 대신 6초 동안만 없앰
  F.SKILL_R = 30;                      // 이 거리(m) 안의 진지에 스킬을 씀
  F.skillDesc = function (k) {
    switch (k.id) {
      case 'bind': return '가까운 진지 ' + k.n + '곳을 ' + k.time + '초 동안 묶어요 (레벨이 높은 진지부터 · 크눙이가 곁에 가면 빨리 풀림)';
      case 'toss': return '가장 강한 진지 하나를 ' + k.time + '초 동안 ' + (k.smash ? '무너뜨려요' : '날려 버려요');
      case 'swallow': return '가장 강한 진지를 삼켜요 (최대 ' + (k.max || 1) + '곳) — 쓰러뜨려야 돌아옴';
      case 'blink': return '길을 따라 ' + k.dist + 'm 앞으로 순간이동해요';
      case 'call': return F.stats[k.type].name + ' ' + k.n + '마리를 불러내요';
    }
    return '';
  };
  function campsNear(e) {
    var out = [], R2 = F.SKILL_R * F.SKILL_R;
    G.towers.forEach(function (t) { var d = d2(t.pos, e.pos); if (d < R2 && typeof t.disable === 'function' && !(t.offT > 0)) out.push({ t: t, d: d }); });
    out.sort(function (a, b) { return (b.t.level - a.t.level) || (a.d - b.d); });    // 레벨이 높은 진지부터, 같으면 가까운 것부터
    return out.map(function (o) { return o.t; });
  }
  function streak(e, t, col) {                                 // 보스에서 진지까지 물줄기
    var FX = G.FX, a = e.pos, b = t.pos, ay = a.y + e.hitY, by = b.y + 3;
    for (var i = 0; i <= 14; i++) { var k = i / 14; FX.emit({ x: a.x + (b.x - a.x) * k, y: ay + (by - ay) * k + Math.sin(k * Math.PI) * 5, z: a.z + (b.z - a.z) * k, life: 0.35 + k * 0.3, s0: 0.9, s1: 0, color: col, a: 0.9 }); }
  }
  // 받침이 있으면 a, 없으면 b 를 붙임 (이무기를 · 엄마곰을). '큰물이 (약한 모습)' 처럼 괄호가 붙은 이름은 괄호 앞 글자를 봄
  F.josa = function (s, a, b) {
    var t = String(s).replace(/\s*\([^)]*\)\s*$/, '').replace(/[^가-힣]+$/, ''), c = t.charCodeAt(t.length - 1);
    return s + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b);
  };
  function eul(s) { return F.josa(s, '을', '를'); }
  function castBoss(e, k) {
    var c = e.cfg, FX = G.FX, mini = !!c.mini, list, i, n, time, who = c.name + '의 「' + k.name + '」!';
    if (k.id === 'bind') {
      list = campsNear(e); n = Math.max(1, k.n - (mini ? 1 : 0)); time = k.time * (mini ? 0.7 : 1);
      list = list.slice(0, n); if (!list.length) return false;
      list.forEach(function (t) { t.disable('bind', time, e); streak(e, t, 0x4aa8ff); });
      G.banner('⚠ ' + who + ' 진지 ' + list.length + '곳이 묶였어요 — 크눙이가 곁에 가면 빨리 풀려요', 'boss', 3.4);
      FX.ring(e.pos.x, e.pos.z, c.radius * 3, 0x4aa8ff, 0.6);
    } else if (k.id === 'toss' || k.id === 'swallow') {
      var sw = k.id === 'swallow' && !mini;
      if (sw) { n = 0; G.towers.forEach(function (t) { if (t.offKind === 'swallow' && t.offBy === e) n++; }); if (n >= (k.max || 1)) return false; }
      list = campsNear(e); if (!list.length) return false;
      time = sw ? 1e9 : (k.time || 6) * (mini ? 0.7 : 1);
      if (!list[0].disable(sw ? 'swallow' : 'gone', time, e)) return false;
      streak(e, list[0], sw ? 0x0f8fa8 : 0xffffff);
      G.banner('⚠ ' + who + (sw ? ' 진지를 삼켰어요 — ' + eul(c.name) + ' 쓰러뜨려야 돌아옵니다' : ' 진지 하나가 ' + Math.round(time) + '초 동안 ' + (k.smash ? '무너졌어요' : k.id === 'swallow' ? '삼켜졌어요' : '날아갔어요')), 'boss', 3.6);
      G.shake(k.smash ? 1.1 : 0.7); if (k.smash) e.slamT = 0;
    } else if (k.id === 'blink') {
      if (e.remain() < k.dist + 22) return false;               // 문 바로 앞에서는 안 씀
      var W = G.World, p = e.pos, tmp = { x: 0, z: 0 }, left = k.dist * (mini ? 0.7 : 1), from = { x: p.x, y: p.y, z: p.z };
      if (e.blocker) e.release();
      for (i = 0; i < 80 && left > 0; i++) {
        var lg = e.plan[e.leg];
        while (!lg.last && (lg.field[W.cellIndex(p.x, p.z)] <= W.VIA_R || d2(p, lg) < W.VIA_R * W.VIA_R)) lg = e.plan[++e.leg];
        W.flowDir(p.x, p.z, tmp, lg.field, lg.x, lg.z);
        if (!W.tryMove(p, tmp.x * 0.6, tmp.z * 0.6)) break;
        left -= 0.6;
      }
      p.y = W.heightAt(p.x, p.z); e.h.x = tmp.x; e.h.z = tmp.z; e.freeT = Math.max(e.freeT || 0, 1.5);
      e.group.position.set(p.x, p.y, p.z);
      FX.splash(from.x, from.y + e.hitY, from.z, true); FX.ring(from.x, from.z, c.radius * 2, 0x9fdcff, 0.5);
      FX.splash(p.x, p.y + e.hitY, p.z, true); FX.ring(p.x, p.z, c.radius * 2.6, 0xffffff, 0.5);
      for (i = 0; i <= 12; i++) FX.emit({ x: from.x + (p.x - from.x) * i / 12, y: from.y + 1.5, z: from.z + (p.z - from.z) * i / 12, vy: 3, life: 0.6, s0: 1.4, s1: 0, color: 0x9fdcff, a: 0.8 });
      G.banner('⚠ ' + who + ' 앞으로 순간이동했어요', 'boss', 2.6);
    } else if (k.id === 'call') {
      n = Math.max(2, k.n - (mini ? 1 : 0));
      for (i = 0; i < n; i++) F.spawnAt(k.type, e, c.radius + 3);
      FX.ring(e.pos.x, e.pos.z, c.radius + 4, 0x6fc8ff, 0.6);
      G.banner('⚠ ' + who + ' ' + F.stats[k.type].name + ' ' + n + '마리가 나타났어요', 'boss', 2.6);
    } else return false;
    say(e, '💢 ' + k.name + '!', '#ff9f8f');
    e.roarT = 0; talk(e, k.id);
    if (G.Sfx) G.Sfx.play('horn');
    return true;
  }
  F.bossSkill = function (e, dt) {
    var list = e.cfg.bskill;
    if (e.bsT === undefined) { e.bsT = list[0].first || 7; e.bsI = 0; }
    e.bsT -= dt;
    if (e.bsT > 0 || e.stun > 0) return;
    var k = list[e.bsI % list.length];
    e.bsI++;
    e.bsT = castBoss(e, k) ? k.cd * (e.cfg.mini ? 1.25 : 1) : 2.5;   // 쓸 곳이 없으면 조금 뒤에 다음 스킬을 써 봄
  };

  // ------------------------------------------------------------ 엄마곰: 긴 팔로 땅을 짚으며 무겁게 걸어옴
  // 축: body(엉덩이 가운데) · head · jaw · armL · armR · legL · legR.  모델의 앞 = +Z, 위 = +Y.  팔다리: rotation.x 가 − 면 앞으로, + 면 뒤로
  //   o.pose: 연출(등장 컷)이 직접 움직일 때 { walk: 0~1, roar: 0~1 } 을 넘김.  평소에는 발이 나아간 거리만큼 걸음이 나아감
  var STRIDE = 3.4;                    // 한 걸음 주기(두 발)에 나아가는 거리 (m)
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  F.bear = function (e, dt, time, moving, pose) {
    var P = e.model.parts, p = e.pos;
    if (!P || !P.body) return;
    // 걸음: 실제로 움직인 거리로 박자를 셈 (느려지면 걸음도 느려지고, 화나면 빨라짐)
    var d = e._bx === undefined ? 0 : Math.hypot(p.x - e._bx, p.z - e._bz);
    e._bx = p.x; e._bz = p.z;
    if (pose && pose.step !== undefined) d = pose.step;
    e.gait = (e.gait || 0) + Math.min(d, 2) / STRIDE * 6.2832;
    var want = pose && pose.walk !== undefined ? pose.walk : (moving && dt > 0 && d / dt > 0.15 ? 1 : 0);
    e.bearMv = (e.bearMv === undefined ? 0 : e.bearMv) + (want - (e.bearMv || 0)) * Math.min(1, dt * 4);
    var m = e.bearMv, g = e.gait, sn = Math.sin(g), cs = Math.cos(g), rage = e.enraged ? 1.3 : 1;
    // 울부짖음 (불러낼 때 · 화날 때 · 등장): 고개를 들고 입을 벌리며 팔을 벌림
    var roar = 0;
    if (e.roarT !== undefined) { e.roarT += dt; var rt = e.roarT; roar = rt < 0.35 ? ease(rt / 0.35) : rt < 1.5 ? 1 : 1 - ease((rt - 1.5) / 0.6); if (rt > 2.1) e.roarT = undefined; }
    if (pose && pose.roar !== undefined) roar = pose.roar;
    // 내리치기 (공격): 두 팔을 들었다가 내리꽂음
    if (e.lunge > (e._lg || 0) + 0.5) e.slamT = 0;
    e._lg = e.lunge;
    var slam = 0, slamB = 0;
    if (e.slamT !== undefined) {
      e.slamT += dt; var t = e.slamT;
      slam = t < 0.16 ? -1.9 * ease(t / 0.16) : t < 0.28 ? -1.9 + 2.3 * ease((t - 0.16) / 0.12) : 0.4 * (1 - ease((t - 0.28) / 0.45));
      slamB = t < 0.16 ? -0.22 * ease(t / 0.16) : t < 0.28 ? -0.22 + 0.5 * ease((t - 0.16) / 0.12) : 0.28 * (1 - ease((t - 0.28) / 0.45));
      if (t > 0.73) e.slamT = undefined;
    }
    var br = Math.sin(time * 1.5), tremble = roar * Math.sin(time * 47) * 0.02;                 // 숨 · 울부짖을 때의 떨림
    var A = 0.25 * rage, lag = 0.5;
    // 다리: 번갈아 앞뒤로, 앞으로 나갈 때 살짝 들림
    P.legL.rotation.x = -sn * A * m; P.legR.rotation.x = sn * A * m;
    P.legL.position.y = P.legL.userData.p0.y + Math.max(0, cs) * 0.34 * m;
    P.legR.position.y = P.legR.userData.p0.y + Math.max(0, -cs) * 0.34 * m;
    // 몸: 발을 디딜 때 내려앉고, 디딘 발 쪽으로 기울고, 어깨가 팔을 따라 돌아감
    var b = P.body, b0 = b.userData.p0;
    b.position.y = b0.y + (Math.cos(g * 2) * 0.17 - 0.1) * m + br * 0.05 + roar * 0.35;
    b.rotation.z = -cs * 0.075 * m * rage + tremble;
    b.rotation.y = sn * 0.11 * m;
    b.rotation.x = 0.03 + Math.cos(g * 2 + 0.7) * 0.03 * m + br * 0.012 - roar * 0.3 + slamB;
    // 팔: 맞은편 다리와 함께 (네 발 짐승처럼), 조금 늦게 따라옴 — 무거운 팔이 끌려오는 느낌
    var sa = Math.sin(g - lag), ca = Math.cos(g - lag), spread = roar * 0.55;
    P.armL.rotation.x = sa * 0.2 * m * rage - roar * 0.5 + slam + br * 0.015;
    P.armR.rotation.x = -sa * 0.2 * m * rage - roar * 0.5 + slam - br * 0.015;
    P.armL.rotation.z = -spread - Math.max(0, -ca) * 0.06 * m;
    P.armR.rotation.z = spread + Math.max(0, ca) * 0.06 * m;
    P.armL.position.y = P.armL.userData.p0.y + Math.max(0, -ca) * 0.3 * m;
    P.armR.position.y = P.armR.userData.p0.y + Math.max(0, ca) * 0.3 * m;
    // 머리: 몸이 흔들려도 앞(크눙이 쪽)을 보려고 반대로 버팀 + 천천히 두리번
    var h = P.head;
    h.rotation.y = -sn * 0.09 * m + Math.sin(time * 0.6 + e.phase) * 0.14 * (1 - roar);
    h.rotation.z = cs * 0.05 * m - tremble * 2;
    h.rotation.x = Math.cos(g * 2 + 1.4) * 0.05 * m + br * 0.02 - roar * 0.55 - slamB * 0.5;
    if (P.jaw) P.jaw.rotation.x = 0.05 + (Math.sin(time * 1.5 + 1) * 0.5 + 0.5) * 0.07 + roar * 0.62 + (slam < -0.5 ? 0.3 : 0);
  };

  // ------------------------------------------------------------ 몸짓
  F.anim = function (e, dt, time, moving) {
    var c = e.cfg, b = e.model.body, ph = e.phase, inner = e.model.inner;
    b.position.y = 0; b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1);
    switch (c.move) {
      case 'hop':
        var hop = Math.abs(Math.sin(ph));
        b.position.y = moving ? hop * 0.55 : 0;
        b.scale.set(1 - (hop - 0.5) * 0.14, 1 + (hop - 0.5) * 0.28, 1 - (hop - 0.5) * 0.14);
        break;
      case 'swim':
        b.rotation.y = Math.sin(ph * 1.2) * (c.boss ? 0.12 : 0.3);
        b.position.y = c.boss ? 0 : Math.abs(Math.sin(ph * 0.6)) * 0.3;
        break;
      case 'squash':
        var sq = Math.sin(ph * 0.7) * 0.07;
        b.scale.set(1 + sq, 1 - sq * 1.3, 1 + sq);
        break;
      case 'float':
        b.position.y = 0.35 + Math.sin(time * 2.2 + e.phase * 0.2) * 0.3;
        b.rotation.z = Math.sin(time * 1.6 + e.phase) * 0.06;
        break;
      case 'bear':
        F.bear(e, dt, time, moving ? 1 : 0);
        break;
      case 'spin':
        inner.rotation.y += dt * (e.dashing ? 16 : 6);
        b.scale.set(1, 1 + Math.sin(time * 4) * 0.04, 1);
        break;
      default:
        b.position.y = moving ? Math.abs(Math.sin(ph)) * 0.12 : 0;
        b.rotation.z = moving ? Math.sin(ph) * 0.06 : 0;
    }
    if (e.state === 'hop') { var k = 1 - e.hopT / 0.9; b.position.y += Math.sin(k * Math.PI) * 3.2; }
    if (c.hide && e.hidT > 0) b.scale.y *= 0.7;
    if (e.flash > 0) { var f = 1 + e.flash * 0.12; b.scale.multiplyScalar(f); }
  };
})();
