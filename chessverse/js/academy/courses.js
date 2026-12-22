/**
 * CHESSVERSE Academy Courses & Lessons
 * Real instructional content
 */

export const COURSES = [
  {
    id: 'beginner',
    title: 'Beginner Course',
    level: 'Beginner',
    description: 'Learn how the pieces move, special rules, and the goal of the game.',
    lessons: [
      {
        id: 'b01',
        title: 'The Chessboard',
        duration: '5 min',
        content: `
          <p>The chessboard is an 8×8 grid of alternating light and dark squares. Files are the vertical columns labeled <strong>a–h</strong> from White’s left. Ranks are the horizontal rows numbered <strong>1–8</strong> from White’s side.</p>
          <p>Each player starts with 16 pieces: one king, one queen, two rooks, two bishops, two knights, and eight pawns. White always moves first.</p>
          <p><strong>Key idea:</strong> Control the center (e4, d4, e5, d5) early — pieces gain more mobility from central squares.</p>
        `,
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      },
      {
        id: 'b02',
        title: 'How the King Moves',
        duration: '4 min',
        content: `
          <p>The <strong>king</strong> moves one square in any direction: horizontally, vertically, or diagonally.</p>
          <p>The king can never move into check (a square attacked by an enemy piece). If your king is attacked, you must get out of check immediately — by moving the king, capturing the attacker, or blocking the check.</p>
          <p>Protecting the king (usually by castling) is one of the first priorities in the opening.</p>
        `,
        fen: '8/8/8/8/8/8/4K3/8 w - - 0 1',
      },
      {
        id: 'b03',
        title: 'How the Queen Moves',
        duration: '4 min',
        content: `
          <p>The <strong>queen</strong> is the most powerful piece. She combines the moves of the rook and the bishop: any number of squares horizontally, vertically, or diagonally.</p>
          <p>Because she is so valuable, avoid bringing the queen out too early where she can be harassed by weaker pieces.</p>
        `,
        fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1',
      },
      {
        id: 'b04',
        title: 'Rooks, Bishops & Knights',
        duration: '8 min',
        content: `
          <p><strong>Rook:</strong> Any number of squares horizontally or vertically. Rooks love open files.</p>
          <p><strong>Bishop:</strong> Any number of squares diagonally. Each bishop stays on one color for the whole game.</p>
          <p><strong>Knight:</strong> Moves in an “L” shape: two squares in one direction and then one perpendicular (or one and then two). Knights can jump over pieces — unique among chess pieces.</p>
        `,
        fen: '8/8/8/3N4/8/8/8/R3B3 w - - 0 1',
      },
      {
        id: 'b05',
        title: 'Pawns & Promotion',
        duration: '6 min',
        content: `
          <p>Pawns move forward one square (or two from their starting rank). They capture one square diagonally forward.</p>
          <p>When a pawn reaches the last rank, it must be <strong>promoted</strong> — usually to a queen, but you may choose rook, bishop, or knight.</p>
          <p><strong>En passant:</strong> If an enemy pawn jumps two squares and lands beside yours, you may capture it “in passing” on the next move only, as if it had moved one square.</p>
        `,
        fen: '8/4P3/8/8/8/8/8/8 w - - 0 1',
      },
      {
        id: 'b06',
        title: 'Castling',
        duration: '5 min',
        content: `
          <p>Castling is a special king-and-rook move that helps the king to safety and activates the rook.</p>
          <p><strong>Conditions:</strong></p>
          <ul>
            <li>Neither the king nor the chosen rook has moved yet</li>
            <li>No pieces between them</li>
            <li>The king is not in check</li>
            <li>The king does not pass through or land on an attacked square</li>
          </ul>
          <p>Kingside castling (O-O) is shorter; queenside (O-O-O) is longer.</p>
        `,
        fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
      },
      {
        id: 'b07',
        title: 'Check, Checkmate & Stalemate',
        duration: '7 min',
        content: `
          <p><strong>Check:</strong> The king is under attack. You must resolve it on the next move.</p>
          <p><strong>Checkmate:</strong> The king is in check and there is no legal way to escape. The game ends; the side delivering mate wins.</p>
          <p><strong>Stalemate:</strong> The player to move has no legal moves, but the king is <em>not</em> in check. The game is a draw.</p>
          <p>Other draws: threefold repetition, fifty-move rule, insufficient material, mutual agreement.</p>
        `,
        fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
      },
    ],
  },
  {
    id: 'intermediate',
    title: 'Intermediate Course',
    level: 'Intermediate',
    description: 'Openings, tactics, basic strategy, and common endgames.',
    lessons: [
      {
        id: 'i01',
        title: 'Opening Principles',
        duration: '8 min',
        content: `
          <p>Three golden rules of the opening:</p>
          <ol>
            <li><strong>Control the center</strong> with pawns and pieces</li>
            <li><strong>Develop pieces</strong> toward the center (knights before bishops is a useful guideline)</li>
            <li><strong>Castle early</strong> to safeguard the king</li>
          </ol>
          <p>Avoid moving the same piece twice in the opening without a concrete reason, and don’t bring the queen out too early.</p>
        `,
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
      },
      {
        id: 'i02',
        title: 'Tactical Motifs: Forks',
        duration: '6 min',
        content: `
          <p>A <strong>fork</strong> attacks two or more pieces at once. Knights are famous for forks; queens and pawns also fork frequently.</p>
          <p>Look for unprotected pieces and pieces of equal or higher value that can be attacked from the same square.</p>
        `,
        fen: '8/8/8/3n4/8/8/8/4K3 b - - 0 1',
      },
      {
        id: 'i03',
        title: 'Pins & Skewers',
        duration: '6 min',
        content: `
          <p>A <strong>pin</strong> attacks a piece that cannot move without exposing a more valuable piece behind it (absolute pin vs the king; relative pin otherwise).</p>
          <p>A <strong>skewer</strong> is the reverse: the more valuable piece is in front and must move, exposing the piece behind.</p>
        `,
        fen: '4k3/8/8/8/8/8/8/R3K3 w Q - 0 1',
      },
      {
        id: 'i04',
        title: 'Basic Endgames: King & Pawn',
        duration: '10 min',
        content: `
          <p>In king and pawn vs king endings, the key concepts are <strong>opposition</strong> and the <strong>square of the pawn</strong>.</p>
          <p>If the defending king can step into the square of a passed pawn, it can catch it; otherwise the pawn promotes.</p>
          <p>With the kings in opposition (facing each other with one square between), the side not to move is often at a disadvantage.</p>
        `,
        fen: '8/8/8/3k4/8/3K4/3P4/8 w - - 0 1',
      },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced Course',
    level: 'Advanced',
    description: 'Deep strategy, complex endgames, and advanced tactics.',
    lessons: [
      {
        id: 'a01',
        title: 'Pawn Structures',
        duration: '12 min',
        content: `
          <p>Isolated, doubled, backward, and hanging pawns define plans for both sides. An isolated queen’s pawn (IQP) gives activity but can become a long-term weakness.</p>
          <p>Study typical structures: Carlsbad, Hedgehog, Sicilian Scheveningen, and King’s Indian formations.</p>
        `,
        fen: 'rnbqkb1r/pp3ppp/2p1pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 0 5',
      },
      {
        id: 'a02',
        title: 'Prophylaxis & Planning',
        duration: '10 min',
        content: `
          <p>Prophylaxis means preventing the opponent’s ideas before they become dangerous. Ask: “What does my opponent want?” then hinder it while improving your own position.</p>
          <p>Good plans are rooted in the pawn structure and piece activity, not random attacks.</p>
        `,
        fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 0 9',
      },
    ],
  },
];

export function getCourse(id) {
  return COURSES.find(c => c.id === id);
}

export function getLesson(courseId, lessonId) {
  const course = getCourse(courseId);
  return course?.lessons.find(l => l.id === lessonId);
}

export function getAllLessons() {
  return COURSES.flatMap(c => c.lessons.map(l => ({ ...l, courseId: c.id, courseTitle: c.title })));
}
