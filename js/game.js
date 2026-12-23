/* 공니버스 게임 상세 페이지 (game.html?id=게임id) */
(async function () {
  'use strict';
  const { ICON, esc } = GV;
  const root = document.getElementById('detail');

  let data;
  try {
    data = await GV.load();
  } catch (err) {
    GV.fail(root, err);
    return;
  }
  const { site, games } = data;
  const params = new URLSearchParams(location.search);
  const g = games.find((x) => x.id === params.get('id'));

  if (!g) {
    root.innerHTML = `<div class="box empty"><strong>게임을 찾을 수 없어요 🛰</strong>
      <p>주소가 바뀌었거나 아직 없는 게임이에요.</p>
      <a class="btn btn--yellow" href="./#games">게임 목록으로</a></div>`;
    GV.applySite(site);
    return;
  }

  const index = games.indexOf(g);
  const playable = GV.isPlayable(g);

  // 페이지 제목 / 메타 (검색엔진용. 카톡·인스타 미리보기는 /g/ 페이지가 담당)
  document.title = `${g.title} | 공니버스`;
  document.querySelector('meta[name="description"]').content = `${g.title} — ${g.description} | 공니버스`;
  document.querySelector('meta[property="og:title"]').content = `${g.title} | 공니버스`;
  document.querySelector('meta[property="og:description"]').content = g.description;

  const released = GV.formatDate(g.releasedAt);
  const controls = Array.isArray(g.controls) && g.controls.length
    ? `<section class="box panel"><h2>🎮 조작법</h2><ul class="controls">${g.controls.map((c) => {
        const [k, ...rest] = String(c).split(':');
        return rest.length
          ? `<li><span>${esc(k.trim())}</span><kbd>${esc(rest.join(':').trim())}</kbd></li>`
          : `<li><span>${esc(c)}</span></li>`;
      }).join('')}</ul></section>`
    : '';
  const shots = Array.isArray(g.screenshots) && g.screenshots.length
    ? `<section class="box panel panel--wide"><h2>📸 스크린샷</h2><div class="shots">${g.screenshots.map((s, i) =>
        `<img src="${esc(s)}" alt="${esc(g.title)} 스크린샷 ${i + 1}" loading="lazy">`).join('')}</div></section>`
    : '';

  root.innerHTML = `
    <a class="back" href="./#games">← 게임 목록</a>
    <div class="detail-head">
      <div>
        <div class="detail-badges">${GV.badge(g)}${g.tags.map((t) => `<span class="badge">#${esc(t)}</span>`).join('')}</div>
        <h1 class="detail-title">${esc(g.title)}</h1>
        <p class="detail-desc">${esc(g.description)}</p>
      </div>
      <span class="serial">${GV.worldNo(index)}</span>
    </div>

    <div class="window" id="player-box">
      <div class="titlebar">
        <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
        <strong>${esc(g.title)}</strong>
        ${playable ? `<button type="button" class="btn btn--white btn--xs" id="fs-btn">⛶ 전체화면</button>
          <a class="btn btn--white btn--xs hide-sm" href="${esc(g.playUrl)}" target="_blank" rel="noopener">새 탭 ↗</a>` : ''}
      </div>
      <div class="player" id="player" style="--ar:${esc(g.aspect || '16 / 9')}">
        ${GV.thumb(g, index)}
        ${playable
          ? `<button type="button" class="play-big" id="play-big"><span class="play-ico">${ICON.play}</span><span>플레이 시작</span></button>`
          : `<div class="soon-cover"><span class="badge badge--dev">개발 중</span><p>지금 열심히 만들고 있어요!</p></div>`}
        <button type="button" class="fs-close" id="fs-close" aria-label="전체화면 닫기">✕</button>
      </div>
    </div>

    <div class="panels">
      <section class="box panel">
        <h2>📋 게임 정보</h2>
        <dl class="info">
          <div><dt>상태</dt><dd>${esc(g.status)}</dd></div>
          <div><dt>플레이 시간</dt><dd>${esc(g.playTime || '미정')}</dd></div>
          <div><dt>${playable ? '출시일' : '출시 예정'}</dt><dd>${released || '미정'}</dd></div>
          <div><dt>플랫폼</dt><dd>웹 브라우저 · 모바일</dd></div>
        </dl>
      </section>
      ${controls}
      ${playable ? '' : `<section class="box panel panel--yellow">
        <h2>📣 출시 소식은 인스타에서</h2>
        <p>출시 소식과 개발 비하인드를 인스타그램에 가장 먼저 올려요.</p>
        <a class="btn btn--coral" href="${GV.instaUrl(site)}" target="_blank" rel="noopener">${ICON.insta} @${esc(site.instagram)} 팔로우</a>
      </section>`}
      <section class="box panel">
        <h2>💌 친구에게 알리기</h2>
        <p>링크를 인스타 DM이나 카톡에 보내 보세요.</p>
        <div class="btn-row">
          <button type="button" class="btn btn--white" id="copy-btn">🔗 링크 복사</button>
          <button type="button" class="btn btn--mint" id="share-btn">📤 공유하기</button>
        </div>
      </section>
      ${shots}
    </div>`;
  GV.applySite(site);

  // ---------- 공유 ----------
  const url = GV.shareUrl(g);
  const shareText = playable
    ? `공니버스에서 「${g.title}」 플레이해 보기 🎮`
    : `공니버스 새 게임 「${g.title}」 출시 예정 ♥`;

  document.getElementById('copy-btn').addEventListener('click', async () => {
    GV.toast((await GV.copyText(url)) ? '링크를 복사했어요!' : '복사에 실패했어요');
  });
  document.getElementById('share-btn').addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: `${g.title} | 공니버스`, text: shareText, url }); } catch { /* 취소 */ }
    } else {
      GV.toast((await GV.copyText(`${shareText}\n${url}`)) ? '공유 문구와 링크를 복사했어요!' : '복사에 실패했어요');
    }
  });

  if (!playable) return;

  // ---------- 플레이어 ----------
  const player = document.getElementById('player');
  let started = false;

  function start() {
    if (started) return;
    started = true;
    player.querySelector('.thumb')?.remove();
    document.getElementById('play-big')?.remove();
    const frame = document.createElement('iframe');
    frame.src = g.playUrl;
    frame.title = `${g.title} 게임 화면`;
    frame.allow = 'fullscreen; autoplay; gamepad; accelerometer; gyroscope; clipboard-write';
    frame.allowFullscreen = true;
    player.prepend(frame);
    frame.focus();
  }

  async function enterFullscreen() {
    start();
    const req = player.requestFullscreen || player.webkitRequestFullscreen;
    if (req) {
      try { await req.call(player); return; } catch { /* 아래 방식으로 */ }
    }
    // iPhone Safari는 요소 전체화면을 지원하지 않아 화면을 꽉 채우는 방식으로 대신한다
    player.classList.add('is-pseudo-fs');
    document.body.classList.add('no-scroll');
  }

  function exitFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
    player.classList.remove('is-pseudo-fs');
    document.body.classList.remove('no-scroll');
  }

  document.getElementById('play-big').addEventListener('click', start);
  document.getElementById('fs-btn').addEventListener('click', enterFullscreen);
  document.getElementById('fs-close').addEventListener('click', exitFullscreen);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') exitFullscreen(); });

  // 메인에서 "지금 플레이"로 들어온 경우 바로 시작
  if (params.get('play') === '1') {
    start();
    document.getElementById('player-box').scrollIntoView({ block: 'center' });
  }
})();
