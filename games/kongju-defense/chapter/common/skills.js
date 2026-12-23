// 크눙이 스킬 5종 — 홈화면에서 2개를 골라 게임의 Q · W 로 씁니다. (홈화면과 모든 챕터가 같이 쓰는 파일)
// 수치를 바꾸려면 아래 S.defs 만 고치면 됩니다.
(function () {
  'use strict';
  var S = window.KNU_SKILLS = {};
  S.KEY = 'kongju_demo_skills';
  S.order = ['help', 'cram', 'snack', 'books', 'notice'];
  // cd 재사용(초) · mag 마법 몫 (0 = 물리공격, 1 = 마법공격)
  S.defs = {
    help:   { name: '학우들아, 도와줘!', short: '도와줘!', icon: '🙋', kind: '소환', cd: 24, count: 3, time: 20, hp: 260, damage: 22, period: 0.8, engage: 9 },
    cram:   { name: '벼락치기', short: '벼락치기', icon: '⚡', kind: '마법 범위 공격', cd: 12, radius: 14, damage: 200, stun: 0.8, mag: 1 },
    snack:  { name: '간식 타임', short: '간식 타임', icon: '🍙', kind: '회복 · 강화', cd: 26, heal: 0.5, ally: 0.6, radius: 16, haste: 2.2, time: 8 },
    books:  { name: '전공책 폭탄', short: '전공책 폭탄', icon: '📚', kind: '물리 범위 공격', cd: 16, range: 26, radius: 8, damage: 320, stun: 0.3, mag: 0 },
    notice: { name: '휴강 공지', short: '휴강 공지', icon: '📢', kind: '전체 방해', cd: 30, slow: 0.4, time: 6 },
  };
  // 설명 글: [무엇을 하나, 수치]
  S.text = function (id) {
    var s = S.defs[id];
    switch (id) {
      case 'help': return ['도움을 요청해 마우스가 가리키는 곳(크눙이 근처)으로 학우 ' + s.count + '명을 부릅니다. ' + s.time + '초 동안 길을 막고 함께 싸워요.',
        '학우 체력 ' + s.hp + ' · ⚔️ 물리공격 ' + s.damage + ' · 재사용 ' + s.cd + '초'];
      case 'cram': return ['시험 전날의 힘! 크눙이 둘레의 모든 적에게 벼락을 내려 큰 피해를 주고 잠깐 기절시킵니다.',
        '✨ 마법공격 ' + s.damage + ' · 범위 ' + s.radius + ' · 기절 ' + s.stun + '초 · 재사용 ' + s.cd + '초'];
      case 'snack': return ['간식을 나눠 먹고 힘을 냅니다. 크눙이 체력을 채우고 둘레 학우들도 치료해요. ' + s.time + '초 동안 책을 훨씬 빨리 던집니다.',
        '크눙이 회복 ' + Math.round(s.heal * 100) + '% · 학우 회복 ' + Math.round(s.ally * 100) + '% · 공격 속도 약 1.7배 · 재사용 ' + s.cd + '초'];
      case 'books': return ['두꺼운 전공책 무더기를 마우스가 가리키는 곳에 던집니다 (버튼을 누르면 가장 튼튼한 적에게). 떨어진 곳 둘레에 큰 피해를 줘요.',
        '⚔️ 물리공격 ' + s.damage + ' · 폭발 범위 ' + s.radius + ' · 사거리 ' + s.range + ' · 재사용 ' + s.cd + '초'];
      default: return ['"오늘 휴강!" 소식에 캠퍼스의 모든 적이 맥이 풀려 ' + s.time + '초 동안 크게 느려집니다. (보스는 절반만)',
        '모든 적 느려짐 ' + Math.round((1 - s.slow) * 100) + '% (' + s.time + '초) · 재사용 ' + s.cd + '초'];
    }
  };
  // 고른 스킬 2개 (없거나 잘못돼 있으면 기본: 도와줘 + 벼락치기)
  S.load = function () {
    var a = null;
    try { a = JSON.parse(localStorage.getItem(S.KEY) || 'null'); } catch (e) {}
    if (!Array.isArray(a)) a = [];
    a = a.filter(function (k, i) { return S.defs[k] && a.indexOf(k) === i; }).slice(0, 2);
    S.order.forEach(function (k) { if (a.length < 2 && a.indexOf(k) < 0) a.push(k); });
    return a;
  };
  S.save = function (a) { try { localStorage.setItem(S.KEY, JSON.stringify(a.slice(0, 2))); } catch (e) {} };
})();
