import { makePiece, FILES, sq } from './pieces.js';

export class ChessBoard {
  constructor(el, opts = {}) {
    this.root = typeof el === 'string' ? document.querySelector(el) : el;
    if (!this.root) throw new Error('Board container topilmadi');
    this.opts = {
      interactive: true,
      orientation: 'white',
      onMove: null,
      onSelect: null,
      ...opts,
    };
    this.pos = {};
    this.selected = null;
    this.legal = [];
    this.last = null;
    this.checkSq = null;
    this.flipped = this.opts.orientation === 'black';
    this._build();
    if (this.opts.interactive) this._events();
  }

  _build() {
    this.root.innerHTML = '';
    this.root.classList.add('board-wrap');
    const outer = document.createElement('div');
    outer.className = 'board-3d';
    this.board = document.createElement('div');
    this.board.className = 'chess-board';
    this.board.setAttribute('role', 'grid');
    this.cells = {};
    for (let r = 7; r >= 0; r--) {
      for (let f = 0; f < 8; f++) {
        const s = sq(f, r);
        const cell = document.createElement('div');
        cell.className = 'sq ' + ((f + r) % 2 === 0 ? 'dark' : 'light');
        cell.dataset.sq = s;
        if (r === 0) {
          const c = document.createElement('span');
          c.className = 'coord coord-f';
          c.textContent = FILES[f];
          cell.appendChild(c);
        }
        if (f === 0) {
          const c = document.createElement('span');
          c.className = 'coord coord-r';
          c.textContent = String(r + 1);
          cell.appendChild(c);
        }
        this.cells[s] = cell;
        this.board.appendChild(cell);
      }
    }
    outer.appendChild(this.board);
    this.root.appendChild(outer);
    this._orient();
  }

  _orient() {
    const order = [];
    if (this.flipped) {
      for (let r = 0; r < 8; r++) for (let f = 7; f >= 0; f--) order.push(sq(f, r));
    } else {
      for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) order.push(sq(f, r));
    }
    order.forEach(s => this.board.appendChild(this.cells[s]));
  }

  setFen(fen) {
    this.pos = {};
    Object.values(this.cells).forEach(c => {
      c.querySelectorAll('.piece').forEach(p => p.remove());
    });
    const ranks = String(fen || '').split(' ')[0].split('/');
    if (ranks.length !== 8) return;
    for (let r = 0; r < 8; r++) {
      let f = 0;
      for (const ch of ranks[r]) {
        if (/\d/.test(ch)) f += +ch;
        else {
          const code = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
          const s = sq(f, 7 - r);
          this.pos[s] = code;
          if (this.cells[s]) this.cells[s].appendChild(makePiece(code));
          f++;
        }
      }
    }
    this._paint();
  }

  flip() {
    this.flipped = !this.flipped;
    this.opts.orientation = this.flipped ? 'black' : 'white';
    this._orient();
  }

  setOrientation(side) {
    this.flipped = side === 'black';
    this.opts.orientation = side;
    this._orient();
  }

  select(s) {
    this.selected = s;
    this._paint();
    if (typeof this.opts.onSelect === 'function') this.opts.onSelect(s);
  }

  clearSelect() {
    this.selected = null;
    this.legal = [];
    this._paint();
  }

  setLegal(moves) {
    this.legal = (moves || []).map(m => (typeof m === 'string' ? m : m.to));
    this._paint();
  }

  setLast(from, to) {
    this.last = from && to ? { from, to } : null;
    this._paint();
  }

  setCheck(s) {
    this.checkSq = s || null;
    this._paint();
  }

  _paint() {
    Object.values(this.cells).forEach(c => {
      c.classList.remove('selected', 'last', 'check', 'legal', 'capture');
    });
    if (this.last) {
      this.cells[this.last.from]?.classList.add('last');
      this.cells[this.last.to]?.classList.add('last');
    }
    if (this.checkSq) this.cells[this.checkSq]?.classList.add('check');
    if (this.selected) this.cells[this.selected]?.classList.add('selected');
    for (const to of this.legal) {
      if (!this.cells[to]) continue;
      this.cells[to].classList.add(this.pos[to] ? 'capture' : 'legal');
    }
  }

  _handleClick(s) {
    if (!s) return;
    // Click destination of selected piece
    if (this.selected && this.legal.includes(s)) {
      const from = this.selected;
      if (typeof this.opts.onMove === 'function') {
        this.opts.onMove({ from, to: s });
      }
      return;
    }
    // Select own piece if present
    if (this.pos[s]) {
      this.select(s);
      return;
    }
    this.clearSelect();
  }

  _events() {
    // Click
    this.board.addEventListener('click', (e) => {
      const cell = e.target.closest('.sq');
      if (!cell || !this.board.contains(cell)) return;
      this._handleClick(cell.dataset.sq);
    });
    // Touch-friendly
    this.board.addEventListener('touchend', (e) => {
      const touch = e.changedTouches?.[0];
      if (!touch) return;
      const el = document.elementFromPoint(touch.clientX, touch.clientY);
      const cell = el?.closest?.('.sq');
      if (!cell || !this.board.contains(cell)) return;
      e.preventDefault();
      this._handleClick(cell.dataset.sq);
    }, { passive: false });
  }
}

export function miniBoard(el, fen) {
  if (!el) return null;
  const b = new ChessBoard(el, { interactive: false });
  b.setFen(fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  return b;
}

export default ChessBoard;
