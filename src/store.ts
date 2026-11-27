import AsyncStorage from '@react-native-async-storage/async-storage';
import { detectLang, Lang } from './i18n';
import { Look, NO_LOOK } from './Outfits';

export type DrinkId = 'water' | 'tea' | 'coffee' | 'juice' | 'milk' | 'ayran' | 'greentea' | 'sparkling' | 'smoothie' | 'soda';
export type Unit = 'ml' | 'oz';

/** drink = built-in DrinkId or a custom drink id ("c_..."); h = hydration factor saved at log time */
export type Entry = { id: string; drink: string; ml: number; t: number; h?: number };

export type CustomDrink = { id: string; name: string; color: string; hydration: number; size: number; shape?: string; topping?: string; emoji?: string; hidden?: boolean };

/** How many custom drinks a free user may create. */
export const FREE_CUSTOM_DRINKS = 1;

export type Profile = {
  lang: Lang;
  unit: Unit;
  weightKg: number;
  activity: 0 | 1 | 2;
  hot: boolean;
  goalMl: number;
  reminders: boolean;
  remindEvery: number; // minutes
  wakeHour: number;
  sleepHour: number;
  quietAfterGoal: boolean;
  onboarded: boolean;
  look: Look;
};

export type State = {
  profile: Profile;
  logs: Record<string, Entry[]>;
  goals: Record<string, number>; // goal that applied on each day
  customDrinks: CustomDrink[];
  badges: Record<string, number>; // badge id -> when it was earned
  promoHiddenAt?: number; // when the user closed the Premium banner on Home
  challenge?: { id: 'club25' | 'caffeine' | 'sugar'; start: string; doneAt?: number; failedAt?: number };
  challengesDone?: string[]; // ids of finished 7-day challenges
};

const KEY = 'bulud:v1';

export const defaultState = (): State => ({
  profile: {
    lang: detectLang(),
    unit: 'ml',
    weightKg: 70,
    activity: 1,
    hot: false,
    goalMl: 2300,
    reminders: false,
    remindEvery: 120,
    wakeHour: 9,
    sleepHour: 21,
    quietAfterGoal: true,
    onboarded: false,
    look: NO_LOOK,
  },
  logs: {},
  goals: {},
  customDrinks: [],
  badges: {},
});

export async function load(): Promise<State> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    const d = defaultState();
    const profile = { ...d.profile, ...s.profile };
    // v1.1 had a single "outfit" — move it into the new head/face/neck look
    if (s.profile?.outfit && !s.profile?.look) {
      const o = s.profile.outfit;
      profile.look = {
        head: o === 'papaq' ? 'papaq' : o === 'party' ? 'party' : o === 'crown' ? 'flowers' : 'none',
        face: o === 'shades' ? 'shades' : 'none',
        neck: o === 'bow' ? 'bow' : 'none',
      };
      delete (profile as any).outfit;
    }
    profile.look = { ...NO_LOOK, ...(profile.look ?? {}) };
    if (!['en', 'az', 'ru', 'tr', 'es', 'pt', 'de', 'fr', 'hi', 'id', 'ja', 'zh', 'ko'].includes(profile.lang)) profile.lang = 'en';
    return { ...d, ...s, profile };
  } catch {
    return defaultState();
  }
}

export async function save(s: State) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export async function wipe() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {}
}

/** Daily goal: ~33 ml per kg, more for activity and hot climate, rounded to 50 ml. */
export function calcGoal(weightKg: number, activity: number, hot: boolean) {
  const base = weightKg * 33 + [0, 350, 700][activity] + (hot ? 400 : 0);
  return Math.round(Math.min(Math.max(base, 1200), 5000) / 50) * 50;
}

export function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

export const HYDRATION: Record<DrinkId, number> = {
  water: 1,
  tea: 0.9,
  coffee: 0.8,
  juice: 0.85,
  milk: 0.9,
  ayran: 0.9,
  greentea: 0.95,
  sparkling: 1,
  smoothie: 0.8,
  soda: 0.7,
};

export function dayTotal(entries: Entry[] = []) {
  return Math.round(entries.reduce((a, e) => a + e.ml * (e.h ?? HYDRATION[e.drink as DrinkId] ?? 1), 0));
}

export function goalFor(s: State, key: string) {
  return s.goals[key] ?? s.profile.goalMl;
}

export function streaks(s: State) {
  const hit = (k: string) => dayTotal(s.logs[k]) >= goalFor(s, k);
  // current streak: today counts if hit; otherwise start from yesterday
  let cur = 0;
  const d = new Date();
  if (!hit(dayKey(d))) d.setDate(d.getDate() - 1);
  while (hit(dayKey(d))) {
    cur++;
    d.setDate(d.getDate() - 1);
  }
  // best streak across all logged days
  const keys = Object.keys(s.logs).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of keys) {
    const [y, m, dd] = k.split('-').map(Number);
    const date = new Date(y, m - 1, dd);
    if (!hit(k)) {
      run = 0;
      prev = date;
      continue;
    }
    const consecutive = prev && Math.round((+date - +prev) / 86400000) === 1;
    run = consecutive && run > 0 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  const goalsHit = keys.filter(hit).length;
  return { cur, best: Math.max(best, cur), goalsHit };
}

export const toUnit = (ml: number, u: Unit) => (u === 'ml' ? Math.round(ml) : Math.round((ml / 29.5735) * 10) / 10);
export const fmt = (ml: number, u: Unit) => `${toUnit(ml, u).toLocaleString('en-US')} ${u}`;
