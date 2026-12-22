/**
 * CHESSVERSE — product layer (startup MVP)
 */
import { getUser, saveUser, toast } from './util.js';

export const PRODUCT = {
  name: 'CHESSVERSE',
  tagline: "O'rgan. O'yla. O'yna. Ustasi bo'l.",
  version: '1.0.0-mvp',
  plans: {
    free: {
      id: 'free',
      name: 'Bepul',
      price: 0,
      features: ['AI o\'yin (3 daraja)', 'Asosiy darslar', 'Kunlik topishmoq', 'Lokal progress'],
    },
    pro: {
      id: 'pro',
      name: 'Pro',
      price: 49000,
      period: 'oy',
      features: ['Barcha AI darajalari', 'To\'liq akademiya', 'Cheksiz topishmoq', 'Tahlil + FEN/PGN', 'Barcha mavzular', 'Yutuqlar va statistika'],
    },
  },
};

export function isFirstVisit() {
  return !localStorage.getItem('cv_onboarded');
}

export function completeOnboarding() {
  localStorage.setItem('cv_onboarded', '1');
  localStorage.setItem('cv_onboarded_at', new Date().toISOString());
}

export function getPlan() {
  const u = getUser();
  return u.plan === 'pro' ? 'pro' : 'free';
}

export function setPlan(plan) {
  const u = getUser();
  u.plan = plan;
  // Demo: Pro ochiladi (to'lov backend yo'q)
  saveUser(u);
  return u;
}

export function canUseDifficulty(diff) {
  if (getPlan() === 'pro') return true;
  return ['beginner', 'easy', 'intermediate'].includes(diff);
}

export function getDailyKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyStatus() {
  const key = getDailyKey();
  const raw = localStorage.getItem('cv_daily');
  let data = { date: key, solved: false, attempts: 0 };
  try {
    if (raw) data = { ...data, ...JSON.parse(raw) };
  } catch (_) {}
  if (data.date !== key) data = { date: key, solved: false, attempts: 0 };
  return data;
}

export function markDailySolved() {
  const data = getDailyStatus();
  data.solved = true;
  data.attempts = (data.attempts || 0) + 1;
  localStorage.setItem('cv_daily', JSON.stringify(data));
  const u = getUser();
  u.xp = (u.xp || 0) + 40;
  u.streak = (u.streak || 0) + 1;
  saveUser(u);
  return u;
}

export function exportUserData() {
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    product: PRODUCT.name,
    version: PRODUCT.version,
    user: getUser(),
    daily: getDailyStatus(),
    lessons: JSON.parse(localStorage.getItem('cv_lessons') || '[]'),
  }, null, 2);
}

export function importUserData(json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;
  if (data.user) saveUser(data.user);
  if (data.lessons) localStorage.setItem('cv_lessons', JSON.stringify(data.lessons));
  if (data.daily) localStorage.setItem('cv_daily', JSON.stringify(data.daily));
  return true;
}

export function track(event, props = {}) {
  // Startup-ready analytics hook (local only for demo)
  try {
    const log = JSON.parse(localStorage.getItem('cv_events') || '[]');
    log.push({ event, props, t: Date.now() });
    if (log.length > 200) log.splice(0, log.length - 200);
    localStorage.setItem('cv_events', JSON.stringify(log));
  } catch (_) {}
}

export function showOnboarding(onDone) {
  if (!isFirstVisit()) {
    onDone?.();
    return;
  }
  const overlay = document.createElement('div');
  overlay.id = 'onboard';
  overlay.innerHTML = `
    <div style="position:fixed;inset:0;z-index:500;background:rgba(0,0,0,.75);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:1.25rem">
      <div style="background:var(--surface);border:1px solid var(--border-2);border-radius:22px;max-width:420px;width:100%;padding:1.75rem;box-shadow:0 24px 64px rgba(0,0,0,.5);text-align:center">
        <div style="width:56px;height:56px;border-radius:14px;background:linear-gradient(145deg,var(--emerald),var(--gold));display:grid;place-items:center;font-size:1.5rem;margin:0 auto 1rem;box-shadow:0 8px 24px var(--emerald-glow)">♛</div>
        <h2 style="font-size:1.35rem;margin-bottom:.5rem">CHESSVERSE ga xush kelibsiz</h2>
        <p style="color:var(--text-2);font-size:.9rem;margin-bottom:1.25rem;line-height:1.6">3 qadamda boshlang: o'rganing, AI ga qarshi o'ynang, kunlik topishmoqni yeching. Progress brauzeringizda saqlanadi.</p>
        <div style="display:flex;flex-direction:column;gap:.55rem;margin-bottom:1.25rem;text-align:left">
          <div style="display:flex;gap:.7rem;align-items:center;padding:.65rem .8rem;background:var(--surface-2);border-radius:10px;font-size:.85rem">
            <span>📚</span><span>Akademiya — asoslardan strategiyagacha</span>
          </div>
          <div style="display:flex;gap:.7rem;align-items:center;padding:.65rem .8rem;background:var(--surface-2);border-radius:10px;font-size:.85rem">
            <span>🤖</span><span>AI raqib — 5 qiyinlik darajasi</span>
          </div>
          <div style="display:flex;gap:.7rem;align-items:center;padding:.65rem .8rem;background:var(--surface-2);border-radius:10px;font-size:.85rem">
            <span>🧩</span><span>Kunlik topishmoq + seriya</span>
          </div>
        </div>
        <button id="obStart" class="btn btn-p" style="width:100%;margin-bottom:.5rem">Boshlash</button>
        <button id="obSkip" class="btn btn-x" style="width:100%">Keyinroq</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const finish = () => {
    completeOnboarding();
    track('onboarding_complete');
    overlay.remove();
    onDone?.();
  };
  overlay.querySelector('#obStart').onclick = finish;
  overlay.querySelector('#obSkip').onclick = finish;
}
