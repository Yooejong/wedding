// 배경음악: 휴대폰은 소리 자동재생을 막기 때문에, 화면을 처음 터치할 때 재생을 시작한다.
(() => {
  const me = document.currentScript, d = me.dataset;
  const audio = new Audio(d.src);
  audio.loop = true; audio.preload = 'none'; audio.volume = .6;

  const css = document.createElement('style');
  css.textContent = `.bgm{position:fixed;z-index:40;${d.pos === "bottom" ? "bottom:calc(16px + env(safe-area-inset-bottom))" : "top:calc(12px + env(safe-area-inset-top))"};right:max(12px,calc(50% - 228px));width:46px;height:46px;border-radius:50%;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.88);color:${d.color};display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.14);padding:0}
.bgm svg{width:23px;height:23px}.bgm .on,.bgm.playing .off{display:none}.bgm.playing .on{display:block}`;
  document.head.append(css);

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'bgm';
  const icon = (c, p) => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${p}</svg>`;
  btn.innerHTML = icon('on', '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>') + icon('off', '<path d="m16 9.5 5 5m0-5-5 5"/>');
  document.body.append(btn);

  const sync = () => {
    btn.classList.toggle('playing', !audio.paused);
    btn.setAttribute('aria-label', audio.paused ? '배경음악 켜기' : '배경음악 끄기');
  };
  audio.addEventListener('play', sync); audio.addEventListener('pause', sync); sync();

  const events = ['touchend', 'click', 'keydown'];
  const disarm = () => events.forEach(e => document.removeEventListener(e, first, true));
  function first(e) {
    if (btn.contains(e.target)) return;           // 버튼은 아래 클릭 처리에서 담당
    audio.play().then(disarm, () => {});          // 막히면 다음 터치에서 다시 시도
  }
  events.forEach(e => document.addEventListener(e, first, true));
  btn.addEventListener('click', () => { disarm(); audio.paused ? audio.play().catch(() => {}) : audio.pause(); });

  // 다른 앱으로 나가거나 화면을 끄면 멈추고, 돌아오면 이어서 재생
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resume = !audio.paused; audio.pause(); }
    else if (resume) { resume = false; audio.play().catch(() => {}); }
  });
})();
