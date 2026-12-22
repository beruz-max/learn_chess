/** CHESSVERSE — visual delight engine */

export function runIntro(ms = 1700) {
  if (sessionStorage.getItem('cv_intro')) return Promise.resolve();
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'intro-overlay';
    el.innerHTML = `
      <div>
        <div class="intro-mark">♛</div>
        <div class="intro-text">CHESSVERSE</div>
        <div class="intro-sub">Learn · Think · Play</div>
      </div>`;
    document.body.appendChild(el);
    setTimeout(() => {
      el.classList.add('hide');
      sessionStorage.setItem('cv_intro', '1');
      setTimeout(() => { el.remove(); resolve(); }, 850);
    }, ms);
  });
}

export function confetti(duration = 2400) {
  let canvas = document.getElementById('confetti');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'confetti';
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#00e0a8', '#e8c56a', '#ffffff', '#5eead4', '#fbbf24', '#34d399', '#a78bfa'];
  const parts = Array.from({ length: 110 }, () => ({
    x: Math.random() * w,
    y: -30 - Math.random() * 100,
    r: 2.5 + Math.random() * 5.5,
    c: colors[(Math.random() * colors.length) | 0],
    vx: -2.5 + Math.random() * 5,
    vy: 2 + Math.random() * 5,
    rot: Math.random() * Math.PI,
    vr: -0.2 + Math.random() * 0.4,
    shape: Math.random() > 0.5 ? 'rect' : 'circle',
  }));

  const start = performance.now();
  function frame(t) {
    const elapsed = t - start;
    const alpha = Math.max(0, 1 - elapsed / duration);
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.07;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = alpha;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      }
      ctx.restore();
    }
    if (elapsed < duration) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, w, h);
  }
  requestAnimationFrame(frame);
}

export function celebrateWin() {
  confetti(2800);
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = f;
      o.type = 'sine';
      g.gain.value = 0.06;
      o.start(ctx.currentTime + i * 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.55);
      o.stop(ctx.currentTime + i * 0.1 + 0.6);
    });
  } catch (_) {}
}

export function typewriter(el, text, speed = 36) {
  if (!el) return;
  el.textContent = '';
  const caret = document.createElement('span');
  caret.className = 'caret';
  let i = 0;
  const tick = () => {
    if (i <= text.length) {
      el.textContent = text.slice(0, i);
      el.appendChild(caret);
      i++;
      setTimeout(tick, speed + Math.random() * 18);
    } else setTimeout(() => caret.remove(), 2000);
  };
  tick();
}

export function flashSquare(boardRoot, square) {
  const cell = boardRoot?.querySelector?.(`[data-sq="${square}"]`);
  if (!cell) return;
  cell.classList.add('flash', 'ripple');
  setTimeout(() => cell.classList.remove('flash', 'ripple'), 500);
}

export function injectOrbs(container) {
  if (!container) return;
  const cs = getComputedStyle(container);
  if (cs.position === 'static') container.style.position = 'relative';
  ['a', 'b', 'c'].forEach(c => {
    if (container.querySelector('.wow-orb.' + c)) return;
    const o = document.createElement('div');
    o.className = 'wow-orb ' + c;
    container.appendChild(o);
  });
}

export function injectParticles(container, count = 18) {
  if (!container) return;
  let box = container.querySelector('.particles');
  if (!box) {
    box = document.createElement('div');
    box.className = 'particles';
    container.appendChild(box);
  }
  box.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = Math.random() * 30 + '%';
    p.style.animationDuration = 4 + Math.random() * 6 + 's';
    p.style.animationDelay = Math.random() * 5 + 's';
    p.style.background = Math.random() > 0.5 ? 'var(--emerald)' : 'var(--gold)';
    p.style.width = p.style.height = 2 + Math.random() * 3 + 'px';
    box.appendChild(p);
  }
}

export function enableCardTilt(selector = '.ec, .card-tilt') {
  document.querySelectorAll(selector).forEach(card => {
    card.classList.add('card-tilt');
  });
}

/** Soft screen flash (check / capture) */
export function screenFlash(color = 'rgba(0,224,168,0.12)') {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;inset:0;z-index:350;pointer-events:none;background:${color};
    animation:fadeFlash .4s var(--ease) forwards`;
  if (!document.getElementById('flash-style')) {
    const s = document.createElement('style');
    s.id = 'flash-style';
    s.textContent = `@keyframes fadeFlash{from{opacity:1}to{opacity:0}}`;
    document.head.appendChild(s);
  }
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 420);
}

export function showVictoryCinematic(title = 'G’alaba') {
  confetti(3200);
  celebrateWin();
  const old = document.querySelector('.victory-cinematic');
  old?.remove();
  const el = document.createElement('div');
  el.className = 'victory-cinematic';
  el.innerHTML = `
    <div class="cinematic-rays"></div>
    <div class="cinematic-crown">♛</div>
    <div class="cinematic-kicker">CHESSVERSE MASTERPLAY</div>
    <h2>${title}</h2>
    <div class="cinematic-line"></div>
    <p>Shahmat donoligi — tarixga aylandi</p>
    <button type="button">Davom etish</button>`;
  document.body.appendChild(el);
  el.querySelector('button').addEventListener('click', () => el.classList.add('leave'));
  setTimeout(() => el.classList.add('leave'), 6500);
  setTimeout(() => el.remove(), 7200);
}
