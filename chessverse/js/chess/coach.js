/**
 * CHESSVERSE Coach — detect mistakes and explain better moves
 */
import { getBestMove } from './engine.js';

const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

function scorePosition(chess) {
  if (chess.in_checkmate()) return chess.turn() === 'w' ? -100000 : 100000;
  if (chess.in_draw() || chess.in_stalemate()) return 0;
  let s = 0;
  const b = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = b[r][f];
      if (!p) continue;
      const v = VAL[p.type] || 0;
      s += p.color === 'w' ? v : -v;
    }
  }
  // mobility nudge
  const moves = chess.moves().length;
  s += chess.turn() === 'w' ? moves * 2 : -moves * 2;
  return s;
}

/** Evaluate after a move from the player's perspective (positive = good for player) */
function evalForPlayer(chess, playerColor) {
  const raw = scorePosition(chess);
  return playerColor === 'w' ? raw : -raw;
}

/**
 * Analyze the move the user just played.
 * Returns null if the move is fine, or a coaching object if weak/blunder.
 */
export function analyzeUserMove(chess, playerColor, playedUci, difficulty = 'intermediate') {
  // chess is ALREADY after the user's move
  // Undo to compare alternatives, then redo
  const afterScore = evalForPlayer(chess, playerColor);
  const undone = chess.undo();
  if (!undone) return null;

  const bestUci = getBestMove(chess, difficulty === 'beginner' ? 'easy' : difficulty);
  let bestScore = afterScore;
  let bestSan = null;

  if (bestUci && bestUci.length >= 4) {
    const from = bestUci.slice(0, 2);
    const to = bestUci.slice(2, 4);
    const promo = bestUci[4];
    const m = chess.move({ from, to, promotion: promo });
    if (m) {
      bestScore = evalForPlayer(chess, playerColor);
      bestSan = m.san;
      chess.undo();
    }
  }

  // Replay user move
  const replay = chess.move({
    from: playedUci.slice(0, 2),
    to: playedUci.slice(2, 4),
    promotion: playedUci[4] || undefined,
  });
  if (!replay) return null;

  const drop = bestScore - afterScore; // how much worse than best
  // thresholds in centipawns-ish
  let severity = null;
  if (drop >= 300) severity = 'blunder';
  else if (drop >= 150) severity = 'mistake';
  else if (drop >= 80) severity = 'inaccuracy';
  else return null; // fine move

  const playedSan = replay.san;
  return {
    severity,
    drop: Math.round(drop),
    played: playedSan,
    playedUci,
    best: bestSan,
    bestUci,
    afterScore,
    bestScore,
    tips: buildTips(severity, drop, playedSan, bestSan, chess, playerColor),
  };
}

function buildTips(severity, drop, played, best, chess, playerColor) {
  const tips = [];
  const lang = (typeof localStorage !== 'undefined' && localStorage.getItem('cv_lang')) || 'uz';

  const pack = {
    uz: {
      blunder: 'Katta xato (blunder)',
      mistake: 'Xato yurish',
      inaccuracy: 'Aniqsiz yurish',
      better: 'Yaxshiroq yurish',
      lost: (n) => `Taxminan ${n} ball yo'qotildi`,
      check: 'Shax ostidasiz — himoya qiling',
      hang: 'Figura himoyasiz qolishi mumkin',
      suggest: (a, b) => `"${a}" o'rniga "${b}" ni ko'rib chiqing`,
      practice: 'Yana o\'ylab, orqaga qaytib urinib ko\'ring',
    },
    en: {
      blunder: 'Blunder',
      mistake: 'Mistake',
      inaccuracy: 'Inaccuracy',
      better: 'Better move',
      lost: (n) => `About ${n} points lost`,
      check: 'You are in check — defend',
      hang: 'A piece may be hanging',
      suggest: (a, b) => `Instead of "${a}", consider "${b}"`,
      practice: 'Undo and try a stronger idea',
    },
    ru: {
      blunder: 'Грубая ошибка',
      mistake: 'Ошибка',
      inaccuracy: 'Неточность',
      better: 'Лучший ход',
      lost: (n) => `Потеряно около ${n} очков`,
      check: 'Вы под шахом — защищайтесь',
      hang: 'Фигура может быть незащищена',
      suggest: (a, b) => `Вместо «${a}» рассмотрите «${b}»`,
      practice: 'Отмените ход и попробуйте сильнее',
    },
  };
  const L = pack[lang] || pack.uz;

  tips.push({
    type: 'title',
    text: severity === 'blunder' ? L.blunder : severity === 'mistake' ? L.mistake : L.inaccuracy,
  });
  tips.push({ type: 'meta', text: L.lost(Math.min(drop, 999)) });
  if (best && played) tips.push({ type: 'suggest', text: L.suggest(played, best) });
  if (chess.in_check()) tips.push({ type: 'warn', text: L.check });
  tips.push({ type: 'hint', text: L.practice });
  if (best) tips.push({ type: 'best', text: `${L.better}: ${best}` });
  return tips;
}

/**
 * Light analysis of current position for the Lab / side panel
 */
export function analyzePosition(chess, playerColor = 'w', difficulty = 'advanced') {
  const score = evalForPlayer(chess, playerColor);
  const bestUci = getBestMove(chess, difficulty);
  let bestSan = null;
  if (bestUci && bestUci.length >= 4) {
    const m = chess.move({
      from: bestUci.slice(0, 2),
      to: bestUci.slice(2, 4),
      promotion: bestUci[4],
    });
    if (m) {
      bestSan = m.san;
      chess.undo();
    }
  }
  const moves = chess.moves({ verbose: true });
  return {
    score,
    scoreLabel: score > 80 ? 'advantage' : score < -80 ? 'disadvantage' : 'equal',
    bestUci,
    bestSan,
    moveCount: moves.length,
    inCheck: chess.in_check(),
  };
}

export function severityColor(sev) {
  return sev === 'blunder' ? '#ff5c5c' : sev === 'mistake' ? '#f0b429' : '#e8c56a';
}
