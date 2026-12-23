/* 공니버스 메인 페이지 */
(async function () {
  'use strict';
  const { esc, ICON } = GV;

  let data;
  try {
    data = await GV.load();
  } catch (err) {
    GV.fail(document.getElementById('games'), err);
    return;
  }
  const { site, games } = data;

  // games.json에서 "hidden": true 인 게임은 메인에 안 보임
  const list = GV.sortGames(games.filter((g) => !g.hidden));
  const allSoon = list.every((g) => g.status === '개발 중');
  document.getElementById('games-title').innerHTML =
    allSoon ? 'Coming soon <span class="script">출시 예정 게임</span>' : 'Worlds <span class="script">공니버스의 게임</span>';
  document.getElementById('count').textContent = `${list.length} games`;

  // 게임 한 줄씩: 사진 카드 + 설명 (PC에서는 좌우가 번갈아 바뀜)
  document.getElementById('rows').innerHTML = list.map((g) => {
    const playable = GV.isPlayable(g);
    return `<article class="row">
      <a class="photo" href="${GV.gameLink(g)}" aria-label="${esc(g.title)} 자세히 보기">
        ${GV.thumb(g, games.indexOf(g))}
        <span class="photo-bar">
          <span>${esc(g.title)}</span>
          <span class="mini-heart" aria-hidden="true">♥</span>
        </span>
      </a>
      <div class="row-text">
        <h3>${esc(g.title)}</h3>
        <p class="row-desc">${esc(g.description)}</p>
        <div class="info-box">
          <p>${GV.badge(g)} <span class="muted">${esc(g.tags.map((t) => '#' + t).join(' '))}</span></p>
          <p class="info-line"><span>⏱ ${esc(g.playTime || '미정')}</span><span>📱 모바일 OK</span><span>🌐 설치 없음</span></p>
        </div>
        <div class="btn-row">
          <a class="pill pill--line" href="${GV.gameLink(g)}">자세히 보기</a>
          ${playable
            ? `<a class="pill pill--red" href="${GV.gameLink(g, '&play=1')}">▶ 지금 플레이</a>`
            : `<a class="pill pill--red" data-insta-link href="#" target="_blank" rel="noopener">♥ 출시 알림 받기</a>`}
        </div>
      </div>
    </article>`;
  }).join('');


  GV.applySite(site);
})();
