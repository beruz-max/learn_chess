import { ChessBoard } from './board.js';
import { getEngineMove } from './engine.js';
import { analyzeUserMove, analyzePosition } from './coach.js';
import { playSound } from '../util.js';

function getChessCtor() {
  if (typeof window !== 'undefined' && window.Chess) return window.Chess;
  if (typeof Chess !== 'undefined') return Chess;
  return null;
}

export class ChessGame {
  constructor(boardEl, options = {}) {
    this.opts = {
      playerColor: 'w',
      difficulty: 'intermediate',
      mode: 'computer',
      onUpdate: null,
      onGameOver: null,
      onPromotion: null,
      onRemoteMove: null,
      onCoach: null,
      coachEnabled: true,
      ...options,
    };

    const Ctor = getChessCtor();
    if (!Ctor) {
      throw new Error('chess.js yuklanmadi. Sahifani server orqali oching.');
    }
    this.chess = new Ctor();
    this.thinking = false;
    this.gameOver = false;
    this.result = null;
    this.pendingPromo = null;

    this.board = new ChessBoard(boardEl, {
      interactive: true,
      orientation: this.opts.playerColor === 'b' ? 'black' : 'white',
      onSelect: (s) => this._onSelect(s),
      onMove: ({ from, to }) => this._onMove(from, to),
    });
    this._sync();
  }

  _sync() {
    this.board.setFen(this.chess.fen());
    const hist = this.chess.history({ verbose: true });
    if (hist.length) {
      const last = hist[hist.length - 1];
      this.board.setLast(last.from, last.to);
    } else {
      this.board.setLast(null, null);
    }

    if (this.chess.in_check()) {
      const turn = this.chess.turn();
      const b = this.chess.board();
      let found = null;
      outer: for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
          const p = b[r][f];
          if (p && p.type === 'k' && p.color === turn) {
            found = String.fromCharCode(97 + f) + (8 - r);
            break outer;
          }
        }
      }
      this.board.setCheck(found);
    } else {
      this.board.setCheck(null);
    }

    this.board.clearSelect();
    this._emit();
  }

  getCaptured() {
    const start = { w: { p: 8, n: 2, b: 2, r: 2, q: 1 }, b: { p: 8, n: 2, b: 2, r: 2, q: 1 } };
    const board = this.chess.board();
    const cur = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    for (const row of board) {
      for (const p of row) {
        if (p && p.type !== 'k') cur[p.color][p.type]++;
      }
    }
    const out = { w: [], b: [] };
    for (const c of ['w', 'b']) {
      for (const t of ['q', 'r', 'b', 'n', 'p']) {
        const n = start[c][t] - cur[c][t];
        for (let i = 0; i < n; i++) out[c === 'w' ? 'b' : 'w'].push(c + t.toUpperCase());
      }
    }
    return out;
  }

  _onSelect(s) {
    if (this.gameOver || this.thinking || this.pendingPromo) return;
    if (this.opts.mode === 'computer' && this.chess.turn() !== this.opts.playerColor) return;
    if (this.opts.mode === 'remote' && this.chess.turn() !== this.opts.playerColor) return;

    // Only allow selecting pieces of the side to move
    const piece = this.chess.get(s);
    if (!piece || piece.color !== this.chess.turn()) {
      this.board.clearSelect();
      return;
    }

    const moves = this.chess.moves({ square: s, verbose: true }) || [];
    this.board.setLegal(moves);
  }

  _onMove(from, to) {
    if (this.gameOver || this.thinking) return false;
    if (this.opts.mode === 'computer' && this.chess.turn() !== this.opts.playerColor) return false;
    if (this.opts.mode === 'remote' && this.chess.turn() !== this.opts.playerColor) return false;

    const piece = this.chess.get(from);
    if (!piece) return false;

    const needsPromo =
      piece.type === 'p' &&
      ((piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1'));

    if (needsPromo && typeof this.opts.onPromotion === 'function') {
      this.pendingPromo = { from, to, color: piece.color };
      this.opts.onPromotion(piece.color, (promo) => {
        this.pendingPromo = null;
        const moved = this._doMove(from, to, promo || 'q');
        if (moved && this.opts.mode === 'remote' && typeof this.opts.onRemoteMove === 'function') {
          this.opts.onRemoteMove({ from, to, promotion: promo || 'q', fen: this.chess.fen() });
        }
      });
      return true;
    }
    const moved = this._doMove(from, to, needsPromo ? 'q' : undefined);
    if (moved && this.opts.mode === 'remote' && typeof this.opts.onRemoteMove === 'function') {
      this.opts.onRemoteMove({ from, to, promotion: needsPromo ? 'q' : '', fen: this.chess.fen() });
    }
    return moved;
  }

  _doMove(from, to, promotion, isPlayer = true) {
    const move = this.chess.move({ from, to, promotion });
    if (!move) {
      console.warn('Illegal move', from, to, promotion);
      return false;
    }
    try {
      if (move.captured) playSound('capture');
      else playSound('move');
      if (this.chess.in_check()) playSound('check');
    } catch (_) {}

    // Coach: only after player's move in computer mode
    if (isPlayer && this.opts.coachEnabled && this.opts.mode === 'computer') {
      try {
        const uci = from + to + (promotion || '');
        const report = analyzeUserMove(this.chess, this.opts.playerColor, uci, this.opts.difficulty);
        if (report && typeof this.opts.onCoach === 'function') {
          this.opts.onCoach(report);
        } else if (!report && typeof this.opts.onCoach === 'function') {
          this.opts.onCoach(null); // clear / good move
        }
      } catch (e) {
        console.warn('coach', e);
      }
    }

    this._sync();
    this._checkEnd();
    if (!this.gameOver && this.opts.mode === 'computer' && isPlayer) {
      this._aiMove();
    }
    return true;
  }

  async _aiMove() {
    this.thinking = true;
    this._emit();
    try {
      // Clone fen so minimax doesn't desync if something goes wrong
      const best = await getEngineMove(this.chess, this.opts.difficulty);
      if (best && best.length >= 4) {
        const from = best.slice(0, 2);
        const to = best.slice(2, 4);
        const promo = best[4] || undefined;
        const move = this.chess.move({ from, to, promotion: promo });
        if (move) {
          try {
            if (move.captured) playSound('capture');
            else playSound('move');
            if (this.chess.in_check()) playSound('check');
          } catch (_) {}
        } else {
          this._randomMove();
        }
        this._sync();
        this._checkEnd();
      } else {
        this._randomMove();
        this._sync();
        this._checkEnd();
      }
    } catch (e) {
      console.warn('AI error', e);
      this._randomMove();
      this._sync();
      this._checkEnd();
    }
    this.thinking = false;
    this._emit();
  }

  _randomMove() {
    const moves = this.chess.moves({ verbose: true });
    if (!moves.length) return;
    this.chess.move(moves[Math.floor(Math.random() * moves.length)]);
  }

  _checkEnd() {
    if (!this.chess.game_over()) return;
    this.gameOver = true;
    this.result = this.chess.in_checkmate()
      ? this.chess.turn() === 'w'
        ? '0-1'
        : '1-0'
      : '1/2-1/2';
    try {
      if (this.result !== '1/2-1/2') playSound('win');
    } catch (_) {}
    if (typeof this.opts.onGameOver === 'function') {
      this.opts.onGameOver({
        result: this.result,
        reason: this.chess.in_checkmate()
          ? 'checkmate'
          : this.chess.in_stalemate()
            ? 'stalemate'
            : this.chess.in_threefold_repetition?.()
              ? 'repetition'
              : this.chess.insufficient_material?.()
                ? 'material'
                : 'draw',
      });
    }
  }

  undo() {
    if (this.opts.mode === 'computer') {
      this.chess.undo();
      this.chess.undo();
    } else {
      this.chess.undo();
    }
    this.gameOver = false;
    this.result = null;
    this._sync();
  }

  reset() {
    this.chess.reset();
    this.gameOver = false;
    this.result = null;
    this.thinking = false;
    this.pendingPromo = null;
    this._sync();
    if (this.opts.mode === 'computer' && this.opts.playerColor === 'b') {
      this._aiMove();
    }
  }

  setDifficulty(d) {
    this.opts.difficulty = d;
  }

  setPlayerColor(c) {
    this.opts.playerColor = c;
    this.board.setOrientation(c === 'b' ? 'black' : 'white');
  }

  getFen() {
    return this.chess.fen();
  }

  getHistory() {
    return this.chess.history({ verbose: true });
  }

  getPGN() {
    return this.chess.pgn();
  }

  getTurn() {
    return this.chess.turn();
  }

  analyzeNow() {
    try {
      return analyzePosition(this.chess, this.opts.playerColor, 'advanced');
    } catch (e) {
      console.warn(e);
      return null;
    }
  }

  _emit() {
    if (typeof this.opts.onUpdate !== 'function') return;
    this.opts.onUpdate({
      fen: this.chess.fen(),
      turn: this.chess.turn(),
      history: this.getHistory(),
      gameOver: this.gameOver,
      result: this.result,
      thinking: this.thinking,
      inCheck: this.chess.in_check(),
      captured: this.getCaptured(),
      pgn: this.getPGN(),
    });
  }

  applyRemoteMove(from, to, promotion) {
    if (this.gameOver || this.pendingPromo) return false;
    return this._doMove(from, to, promotion, false);
  }
}

export default ChessGame;
