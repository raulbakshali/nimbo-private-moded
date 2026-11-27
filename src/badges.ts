import type { Slot } from './Outfits';
import { dayKey, dayTotal, goalFor, State, streaks } from './store';

export type BadgeId = 'first' | 'goal1' | 'early' | 'glasses' | 'streak3' | 'tea' | 'variety' | 'streak7' | 'hero' | 'ocean';

export type Badge = {
  id: BadgeId;
  emoji: string;
  color: string;
  target: number;
  premium: boolean;
  /** wardrobe item this badge unlocks (also for free users) */
  reward?: { slot: Slot; item: string };
};

export const BADGES: Badge[] = [
  { id: 'first', emoji: '💧', color: '#4DA8FF', target: 1, premium: false },
  { id: 'goal1', emoji: '🎯', color: '#34C38F', target: 1, premium: false },
  { id: 'early', emoji: '🐦', color: '#FFB547', target: 1, premium: false, reward: { slot: 'extra', item: 'sun' } },
  { id: 'glasses', emoji: '🥛', color: '#7CC4FF', target: 8, premium: false, reward: { slot: 'head', item: 'halo' } },
  { id: 'streak3', emoji: '🔥', color: '#FF8A4C', target: 3, premium: false, reward: { slot: 'neck', item: 'medal' } },
  { id: 'tea', emoji: '🫖', color: '#C8641E', target: 5, premium: true },
  { id: 'variety', emoji: '🌈', color: '#B39DFF', target: 5, premium: true },
  { id: 'streak7', emoji: '⚡', color: '#F06292', target: 7, premium: true },
  { id: 'hero', emoji: '🦸', color: '#2E86E8', target: 7, premium: true },
  { id: 'ocean', emoji: '🌊', color: '#1FB5C9', target: 50, premium: true },
];

/** Current progress for every badge, computed from the drink log. */
export function progress(s: State): Record<BadgeId, number> {
  const days = Object.keys(s.logs);
  const all = days.flatMap((k) => s.logs[k] ?? []);
  const last7 = Array.from({ length: 7 }).flatMap((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return s.logs[dayKey(d)] ?? [];
  });
  const maxGlasses = Math.max(0, ...days.map((k) => (s.logs[k] ?? []).filter((e) => e.drink === 'water' && e.ml >= 200).length));
  const { best, goalsHit } = streaks(s);
  const liters = days.reduce((a, k) => a + dayTotal(s.logs[k]), 0) / 1000;
  const p: Record<BadgeId, number> = {
    first: all.length,
    goal1: goalsHit,
    early: all.some((e) => new Date(e.t).getHours() < 9) ? 1 : 0,
    glasses: maxGlasses,
    streak3: best,
    tea: last7.filter((e) => e.drink === 'tea').length,
    variety: new Set(last7.map((e) => e.drink)).size,
    streak7: best,
    hero: goalsHit,
    ocean: Math.floor(liters),
  };
  return p;
}

/** Badges that are complete now but not yet recorded as earned. */
export function newlyEarned(s: State, premium: boolean): BadgeId[] {
  const p = progress(s);
  return BADGES.filter((b) => !s.badges[b.id] && (premium || !b.premium) && p[b.id] >= b.target).map((b) => b.id);
}

export const earnedIds = (s: State) => Object.keys(s.badges ?? {});
export { goalFor };
