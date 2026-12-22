/** Professional minimax AI with positional evaluation */
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PST = {
  p: [[0,0,0,0,0,0,0,0],[50,50,50,50,50,50,50,50],[10,10,20,30,30,20,10,10],[5,5,10,25,25,10,5,5],[0,0,0,20,20,0,0,0],[5,-5,-10,0,0,-10,-5,5],[5,10,10,-20,-20,10,10,5],[0,0,0,0,0,0,0,0]],
  n: [[-50,-40,-30,-30,-30,-30,-40,-50],[-40,-20,0,0,0,0,-20,-40],[-30,0,10,15,15,10,0,-30],[-30,5,15,20,20,15,5,-30],[-30,0,15,20,20,15,0,-30],[-30,5,10,15,15,10,5,-30],[-40,-20,0,5,5,0,-20,-40],[-50,-40,-30,-30,-30,-30,-40,-50]],
  b: [[-20,-10,-10,-10,-10,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,10,10,5,0,-10],[-10,5,5,10,10,5,5,-10],[-10,0,10,10,10,10,0,-10],[-10,10,10,10,10,10,10,-10],[-10,5,0,0,0,0,5,-10],[-20,-10,-10,-10,-10,-10,-10,-20]],
  r: [[0,0,0,0,0,0,0,0],[5,10,10,10,10,10,10,5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[0,0,0,5,5,0,0,0]],
  q: [[-20,-10,-10,-5,-5,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,5,5,5,0,-10],[-5,0,5,5,5,5,0,-5],[0,0,5,5,5,5,0,-5],[-10,5,5,5,5,5,0,-10],[-10,0,5,0,0,0,0,-10],[-20,-10,-10,-5,-5,-10,-10,-20]],
  k: [[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-20,-30,-30,-40,-40,-30,-30,-20],[-10,-20,-20,-20,-20,-20,-20,-10],[20,20,0,0,0,0,20,20],[20,30,10,0,0,10,30,20]],
};
const DEPTH = { beginner: 1, easy: 2, intermediate: 3, advanced: 3, expert: 4 };

function evalPos(chess) {
  if (chess.in_checkmate()) return chess.turn() === 'w' ? -100000 : 100000;
  if (chess.in_draw() || chess.in_stalemate() || chess.in_threefold_repetition()) return 0;
  let s = 0;
  const b = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = b[r][f];
      if (!p) continue;
      const v = VAL[p.type] || 0;
      const table = PST[p.type];
      const pr = p.color === 'w' ? r : 7 - r;
      const pst = table ? table[pr][f] : 0;
      s += p.color === 'w' ? v + pst : -(v + pst);
    }
  }
  // mobility
  const moves = chess.moves().length;
  s += chess.turn() === 'w' ? moves * 2 : -moves * 2;
  return s;
}

function mm(chess, depth, alpha, beta, max) {
  if (depth === 0 || chess.game_over()) return evalPos(chess);
  let moves = chess.moves({ verbose: true });
  moves.sort((a, b) => {
    let sa = (a.captured ? (VAL[a.captured] || 0) * 10 : 0) + (a.san.includes('+') ? 50 : 0) + (a.promotion ? 800 : 0);
    let sb = (b.captured ? (VAL[b.captured] || 0) * 10 : 0) + (b.san.includes('+') ? 50 : 0) + (b.promotion ? 800 : 0);
    return sb - sa;
  });
  if (max) {
    let best = -Infinity;
    for (const m of moves) {
      chess.move(m);
      best = Math.max(best, mm(chess, depth - 1, alpha, beta, false));
      chess.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    chess.move(m);
    best = Math.min(best, mm(chess, depth - 1, alpha, beta, true));
    chess.undo();
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

export function getBestMove(chess, difficulty = 'intermediate') {
  const depth = DEPTH[difficulty] || 2;
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;
  if (difficulty === 'beginner') {
    // prefer non-blunders lightly
    const safe = moves.filter(m => !m.san.includes('#'));
    const pool = safe.length ? safe : moves;
    const m = pool[Math.floor(Math.random() * pool.length)];
    return m.from + m.to + (m.promotion || '');
  }
  const max = chess.turn() === 'w';
  let bestScore = max ? -Infinity : Infinity;
  let best = [];
  moves.sort((a, b) => ((b.captured ? VAL[b.captured] || 0 : 0) - (a.captured ? VAL[a.captured] || 0 : 0)));
  for (const m of moves) {
    chess.move(m);
    const score = mm(chess, depth - 1, -Infinity, Infinity, !max);
    chess.undo();
    if (max ? score > bestScore : score < bestScore) {
      bestScore = score;
      best = [m];
    } else if (score === bestScore) best.push(m);
  }
  const pick = best[Math.floor(Math.random() * best.length)] || moves[0];
  return pick.from + pick.to + (pick.promotion || '');
}

export async function getEngineMove(chess, difficulty) {
  const delay = { beginner: 200, easy: 350, intermediate: 150, advanced: 80, expert: 40 }[difficulty] || 150;
  return new Promise(r => setTimeout(() => r(getBestMove(chess, difficulty)), delay));
}
