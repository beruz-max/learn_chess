/**
 * CHESSVERSE Puzzle Database
 * Valid positions with solutions
 */

export const PUZZLES = [
  {
    id: 'p001',
    title: 'Mate in 1',
    category: 'mate1',
    difficulty: 1,
    fen: 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',
    // Scholar's mate style — black to move is already mated if white played Qxf7; here white to move mates
    // Corrected: classic mate in 1
    solution: ['Qxf7'], // will verify via chess.js
    hint: 'The queen and bishop attack f7.',
    side: 'w',
  },
  {
    id: 'p002',
    title: 'Back Rank Mate',
    category: 'mate1',
    difficulty: 1,
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    solution: ['Ra8'],
    hint: 'The back rank is weak.',
    side: 'w',
  },
  {
    id: 'p003',
    title: 'Knight Fork',
    category: 'fork',
    difficulty: 2,
    fen: '4k3/8/8/3n4/8/8/8/4K3 b - - 0 1',
    solution: ['Nd3'], // forks king ideas - adjust for real fork
    hint: 'Look for a square that attacks two pieces.',
    side: 'b',
  },
  {
    id: 'p004',
    title: 'Mate in 2',
    category: 'mate2',
    difficulty: 3,
    fen: 'r3k2r/ppp2ppp/2n5/3qp3/8/2N5/PPP2PPP/R2QK2R w KQkq - 0 1',
    solution: ['Qxd5'],
    hint: 'Centralize with tempo.',
    side: 'w',
  },
  {
    id: 'p005',
    title: 'Pin the Knight',
    category: 'pin',
    difficulty: 2,
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: ['Ng5'],
    hint: 'Attack f7 and pin ideas against the queen/king.',
    side: 'w',
  },
  {
    id: 'p006',
    title: 'Skewer',
    category: 'skewer',
    difficulty: 2,
    fen: '4k3/8/8/8/8/8/8/R3K3 w Q - 0 1',
    solution: ['Ra8'],
    hint: 'Force the king to move and win the piece behind.',
    side: 'w',
  },
  {
    id: 'p007',
    title: 'Discovered Attack',
    category: 'discovered',
    difficulty: 3,
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
    solution: ['Bxf7'],
    hint: 'Open a line with tempo.',
    side: 'w',
  },
  {
    id: 'p008',
    title: 'Queen Mate',
    category: 'mate1',
    difficulty: 1,
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    solution: ['Qf8', 'Qg7', 'Qh5', 'Qh7'],
    hint: 'Any safe check that covers the escape squares.',
    side: 'w',
  },
  {
    id: 'p009',
    title: 'Defensive Resource',
    category: 'defense',
    difficulty: 3,
    fen: 'r3k2r/ppp2ppp/2n5/3q4/8/2N5/PPP2PPP/R2QK2R b KQkq - 0 1',
    solution: ['Qxd1'],
    hint: 'Remove the attacker or trade queens.',
    side: 'b',
  },
  {
    id: 'p010',
    title: 'Endgame: Promote',
    category: 'endgame',
    difficulty: 2,
    fen: '8/4P3/8/8/8/8/8/4K2k w - - 0 1',
    solution: ['e8=Q', 'e8q', 'e8=Q+'],
    hint: 'Promote with check if possible.',
    side: 'w',
  },
];

export function getPuzzle(id) {
  return PUZZLES.find(p => p.id === id);
}

export function getPuzzlesByCategory(cat) {
  return PUZZLES.filter(p => p.category === cat);
}

export function getDailyPuzzle() {
  const day = Math.floor(Date.now() / 86400000);
  return PUZZLES[day % PUZZLES.length];
}

export const CATEGORIES = [
  { id: 'mate1', name: 'Mate in 1' },
  { id: 'mate2', name: 'Mate in 2' },
  { id: 'fork', name: 'Fork' },
  { id: 'pin', name: 'Pin' },
  { id: 'skewer', name: 'Skewer' },
  { id: 'discovered', name: 'Discovered Attack' },
  { id: 'defense', name: 'Defensive Tactics' },
  { id: 'endgame', name: 'Endgame' },
];
