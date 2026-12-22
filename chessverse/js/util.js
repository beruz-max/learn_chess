export function toast(msg, type = 'info') {
  let box = document.getElementById('toastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastBox';
    box.className = 'toast-box';
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2800);
}

export function getUser() {
  try {
    return Object.assign({
      name: 'Mehmon', xp: 0, wins: 0, losses: 0, draws: 0, games: 0,
      streak: 0, puzzleRating: 1000, rating: 1200, theme: 'classic',
      sound: true, lessons: [],
    }, JSON.parse(localStorage.getItem('cv_user') || '{}'));
  } catch { return { name: 'Mehmon', xp: 0, wins: 0, losses: 0, draws: 0, games: 0, streak: 0, puzzleRating: 1000, rating: 1200, theme: 'classic', sound: true, lessons: [] }; }
}

export function saveUser(u) {
  localStorage.setItem('cv_user', JSON.stringify(u));
}

export function addXP(amount) {
  const u = getUser();
  u.xp = (u.xp || 0) + amount;
  saveUser(u);
  return u;
}

export function recordGame(result, playerColor) {
  const u = getUser();
  u.games = (u.games || 0) + 1;
  if (result === '1-0') {
    if (playerColor === 'w') { u.wins++; u.xp += 35; u.rating = Math.min(2800, (u.rating || 1200) + 14); }
    else { u.losses++; u.xp += 10; u.rating = Math.max(400, (u.rating || 1200) - 10); }
  } else if (result === '0-1') {
    if (playerColor === 'b') { u.wins++; u.xp += 35; u.rating = Math.min(2800, (u.rating || 1200) + 14); }
    else { u.losses++; u.xp += 10; u.rating = Math.max(400, (u.rating || 1200) - 10); }
  } else {
    u.draws = (u.draws || 0) + 1;
    u.xp += 18;
    u.rating = (u.rating || 1200) + 2;
  }
  saveUser(u);
  return u;
}

export function applyTheme() {
  const u = getUser();
  document.documentElement.setAttribute('data-board', u.theme || 'classic');
}

export function setupNav() {
  document.getElementById('menuBtn')?.addEventListener('click', () => {
    document.getElementById('mobileNav')?.classList.toggle('open');
  });
  applyTheme();
}

// Simple move sound via Web Audio
let audioCtx = null;
export function playSound(type) {
  const u = getUser();
  if (u.sound === false) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    if (type === 'move') { o.frequency.value = 320; g.gain.value = 0.06; }
    else if (type === 'capture') { o.frequency.value = 180; g.gain.value = 0.08; }
    else if (type === 'check') { o.frequency.value = 520; g.gain.value = 0.09; }
    else if (type === 'win') { o.frequency.value = 660; g.gain.value = 0.1; }
    else { o.frequency.value = 280; g.gain.value = 0.05; }
    o.type = 'sine';
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
    o.stop(audioCtx.currentTime + 0.13);
  } catch (_) {}
}
