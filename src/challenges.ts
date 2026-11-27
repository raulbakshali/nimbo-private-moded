import { dayKey, dayTotal, Entry, goalFor, State } from './store';

export type ChallengeId = 'club25' | 'caffeine' | 'sugar';

export type ChallengeDef = {
  id: ChallengeId;
  emoji: string;
  color: string;
  premium: boolean;
  /** drinks that are locked while the challenge runs */
  banned: string[];
};

export const CHALLENGES: ChallengeDef[] = [
  { id: 'club25', emoji: '💧', color: '#2E86E8', premium: false, banned: [] },
  { id: 'caffeine', emoji: '☕', color: '#8B5A3C', premium: true, banned: ['coffee', 'tea', 'greentea', 'soda'] },
  { id: 'sugar', emoji: '🍭', color: '#F06292', premium: true, banned: ['juice', 'smoothie', 'soda'] },
];

export type ActiveChallenge = { id: ChallengeId; start: string; doneAt?: number; failedAt?: number };

export const DAYS = 7;

const addDays = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return dayKey(dt);
};

/** Was this day a success for the challenge? */
export function dayOk(def: ChallengeDef, entries: Entry[] | undefined, s: State, key: string) {
  const list = entries ?? [];
  if (def.id === 'club25') return dayTotal(list) >= 2500;
  // detoxes: something logged, nothing from the banned list
  return list.length > 0 && !list.some((e) => def.banned.includes(e.drink));
}

export type DayState = 'done' | 'missed' | 'today' | 'todayDone' | 'future';

/** 7-day status of the running challenge. */
export function status(s: State) {
  const c = s.challenge;
  if (!c) return null;
  const def = CHALLENGES.find((d) => d.id === c.id)!;
  const today = dayKey();
  const days: { key: string; state: DayState }[] = [];
  let failed = false;
  let okCount = 0;
  for (let i = 0; i < DAYS; i++) {
    const k = addDays(c.start, i);
    const ok = dayOk(def, s.logs[k], s, k);
    let st: DayState;
    if (k < today) {
      st = ok ? 'done' : 'missed';
      if (!ok) failed = true;
    } else if (k === today) st = ok ? 'todayDone' : 'today';
    else st = 'future';
    if (ok && k <= today) okCount++;
    days.push({ key: k, state: st });
  }
  const dayNumber = Math.min(DAYS, days.findIndex((d) => d.key === today) + 1 || DAYS);
  const complete = !failed && okCount === DAYS;
  return { def, days, failed, complete, okCount, dayNumber };
}

export const isBanned = (s: State, drink: string) => {
  const c = s.challenge;
  if (!c || c.doneAt || c.failedAt) return false;
  const def = CHALLENGES.find((d) => d.id === c.id);
  return !!def && def.banned.includes(drink);
};

export { goalFor };
