/**
 * CHESSVERSE User Profile & Progress
 */

import { lsGet, lsSet } from '../storage.js';

const DEFAULT_USER = {
  id: 'guest_' + Math.random().toString(36).slice(2, 9),
  username: 'Guest Player',
  avatar: '♛',
  rating: 1200,
  puzzleRating: 1000,
  xp: 0,
  level: 1,
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  puzzlesSolved: 0,
  puzzleStreak: 0,
  lastPuzzleDate: null,
  lessonsCompleted: [],
  currentLesson: null,
  achievements: [],
  boardTheme: 'classic',
  pieceTheme: 'staunton',
  soundEnabled: true,
  preferredSide: 'white',
  difficulty: 'intermediate',
  dailyGoals: {
    puzzles: 5,
    lessons: 1,
    games: 1,
  },
  dailyProgress: {
    puzzles: 0,
    lessons: 0,
    games: 0,
    date: null,
  },
  createdAt: new Date().toISOString(),
};

function xpForLevel(level) {
  return Math.floor(100 * Math.pow(1.4, level - 1));
}

export function getUser() {
  const stored = lsGet('user');
  if (!stored) {
    lsSet('user', DEFAULT_USER);
    return { ...DEFAULT_USER };
  }
  return { ...DEFAULT_USER, ...stored };
}

export function saveUser(user) {
  lsSet('user', user);
  return user;
}

export function updateUser(partial) {
  const user = getUser();
  const updated = { ...user, ...partial };
  // Recalculate level from XP
  let level = 1;
  while (updated.xp >= xpForLevel(level + 1)) level++;
  updated.level = level;
  return saveUser(updated);
}

export function addXP(amount, reason = '') {
  const user = getUser();
  const newXP = user.xp + amount;
  let level = user.level;
  let leveledUp = false;
  while (newXP >= xpForLevel(level + 1)) {
    level++;
    leveledUp = true;
  }
  const updated = updateUser({ xp: newXP, level });
  return { user: updated, leveledUp, amount, reason };
}

export function recordGameResult(result) {
  // result: 'win' | 'loss' | 'draw'
  const user = getUser();
  const updates = {
    gamesPlayed: user.gamesPlayed + 1,
  };
  if (result === 'win') {
    updates.wins = user.wins + 1;
    updates.rating = Math.min(3000, user.rating + 12);
  } else if (result === 'loss') {
    updates.losses = user.losses + 1;
    updates.rating = Math.max(400, user.rating - 10);
  } else {
    updates.draws = user.draws + 1;
    updates.rating = user.rating + 2;
  }

  // Daily progress
  const today = new Date().toISOString().slice(0, 10);
  const daily = { ...user.dailyProgress };
  if (daily.date !== today) {
    daily.date = today;
    daily.puzzles = 0;
    daily.lessons = 0;
    daily.games = 0;
  }
  daily.games = (daily.games || 0) + 1;
  updates.dailyProgress = daily;

  const updated = updateUser(updates);
  addXP(result === 'win' ? 30 : result === 'draw' ? 15 : 8, 'game');
  checkAchievements();
  return updated;
}

export function recordPuzzleSolved(correct = true) {
  const user = getUser();
  const today = new Date().toISOString().slice(0, 10);
  let streak = user.puzzleStreak || 0;
  if (correct) {
    if (user.lastPuzzleDate === today) {
      // already counted today for streak continuity
    } else if (user.lastPuzzleDate) {
      const last = new Date(user.lastPuzzleDate);
      const diff = (new Date(today) - last) / 86400000;
      streak = diff === 1 ? streak + 1 : 1;
    } else {
      streak = 1;
    }
  }

  const daily = { ...user.dailyProgress };
  if (daily.date !== today) {
    daily.date = today;
    daily.puzzles = 0;
    daily.lessons = 0;
    daily.games = 0;
  }
  if (correct) daily.puzzles = (daily.puzzles || 0) + 1;

  const updates = {
    puzzlesSolved: correct ? user.puzzlesSolved + 1 : user.puzzlesSolved,
    puzzleStreak: streak,
    lastPuzzleDate: correct ? today : user.lastPuzzleDate,
    puzzleRating: correct
      ? Math.min(3000, user.puzzleRating + 8)
      : Math.max(400, user.puzzleRating - 5),
    dailyProgress: daily,
  };

  updateUser(updates);
  if (correct) addXP(15, 'puzzle');
  checkAchievements();
}

export function completeLesson(lessonId) {
  const user = getUser();
  if (user.lessonsCompleted.includes(lessonId)) return user;
  const completed = [...user.lessonsCompleted, lessonId];
  const today = new Date().toISOString().slice(0, 10);
  const daily = { ...user.dailyProgress };
  if (daily.date !== today) {
    daily.date = today;
    daily.puzzles = 0;
    daily.lessons = 0;
    daily.games = 0;
  }
  daily.lessons = (daily.lessons || 0) + 1;

  updateUser({ lessonsCompleted: completed, dailyProgress: daily });
  addXP(25, 'lesson');
  checkAchievements();
  return getUser();
}

export function checkAchievements() {
  const user = getUser();
  const unlocked = new Set(user.achievements || []);
  const defs = [
    { id: 'first_move', test: (u) => u.gamesPlayed >= 1 },
    { id: 'first_win', test: (u) => u.wins >= 1 },
    { id: 'puzzle_10', test: (u) => u.puzzlesSolved >= 10 },
    { id: 'puzzle_50', test: (u) => u.puzzlesSolved >= 50 },
    { id: 'streak_7', test: (u) => u.puzzleStreak >= 7 },
    { id: 'wins_10', test: (u) => u.wins >= 10 },
    { id: 'wins_25', test: (u) => u.wins >= 25 },
    { id: 'lessons_5', test: (u) => u.lessonsCompleted.length >= 5 },
    { id: 'level_5', test: (u) => u.level >= 5 },
    { id: 'rating_1500', test: (u) => u.rating >= 1500 },
  ];

  let changed = false;
  for (const def of defs) {
    if (!unlocked.has(def.id) && def.test(user)) {
      unlocked.add(def.id);
      changed = true;
      addXP(50, 'achievement');
    }
  }
  if (changed) {
    updateUser({ achievements: [...unlocked] });
  }
  return [...unlocked];
}

export function getLevelProgress() {
  const user = getUser();
  const current = xpForLevel(user.level);
  const next = xpForLevel(user.level + 1);
  const progress = ((user.xp - current) / (next - current)) * 100;
  return {
    level: user.level,
    xp: user.xp,
    currentLevelXP: current,
    nextLevelXP: next,
    progress: Math.min(100, Math.max(0, progress)),
  };
}

export function resetUser() {
  lsSet('user', { ...DEFAULT_USER, id: 'guest_' + Math.random().toString(36).slice(2, 9) });
  return getUser();
}
