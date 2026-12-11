import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { PRICES } from './config';
import * as RC from './revenuecat';

export type Plan = 'monthly' | 'yearly';

export type Sub = {
  active: boolean;
  plan: Plan | null;
  since?: number;
  renewsAt?: number; // also the expiry date when willRenew is false
  willRenew?: boolean;
  trial?: boolean;
  source: 'test' | 'store' | null;
};

export const FREE: Sub = { active: false, plan: null, source: null };

const DAY = 86400000;
/** The test store's "Apple account": survives Reset all data, so Restore works like the real thing. */
const RECEIPT_KEY = 'bulud:testStoreReceipt';

/**
 * store = real Google Play / App Store billing via RevenueCat
 * test  = built-in test store (Expo Go, debug builds, web preview)
 * off   = release build without store keys: Premium cannot be bought (and is never free)
 */
export const mode: 'test' | 'store' | 'off' = RC.available() ? 'store' : RC.testAllowed() ? 'test' : 'off';

export class StoreUnavailable extends Error {}

/** Subscribe to live subscription changes pushed by the store. */
export const listen = (cb: (s: Sub) => void) => (mode === 'store' ? RC.listen(cb) : () => {});

async function readReceipt(): Promise<Sub | null> {
  try {
    const r = await AsyncStorage.getItem(RECEIPT_KEY);
    return r ? JSON.parse(r) : null;
  } catch {
    return null;
  }
}
async function writeReceipt(s: Sub | null) {
  try {
    if (s) await AsyncStorage.setItem(RECEIPT_KEY, JSON.stringify(s));
    else await AsyncStorage.removeItem(RECEIPT_KEY);
  } catch {}
}

/** Roll a test subscription forward in time: renew it, or let it lapse if cancelled. */
function settle(s: Sub | null, now = Date.now()): Sub {
  if (!s || !s.plan || !s.renewsAt) return FREE;
  let cur = { ...s };
  while (cur.renewsAt! <= now) {
    if (!cur.willRenew) return { ...cur, active: false };
    cur = { ...cur, renewsAt: cur.renewsAt! + PRICES[cur.plan!].days * DAY, trial: false };
  }
  return { ...cur, active: true };
}

/** Called on app start: returns the current subscription. */
export async function refresh(): Promise<Sub> {
  if (mode === 'off') return FREE;
  if (mode === 'store') return (await RC.customerSub()) ?? FREE;
  const r = settle(await readReceipt());
  await writeReceipt(r.plan ? r : null);
  return r;
}

export async function purchase(plan: Plan): Promise<Sub> {
  if (mode === 'off') throw new StoreUnavailable();
  if (mode === 'store') return RC.purchase(plan);
  const now = Date.now();
  const p = PRICES[plan];
  const trial = plan === 'yearly' && 'trialDays' in p;
  const s: Sub = {
    active: true,
    plan,
    since: now,
    renewsAt: now + (trial ? (p as any).trialDays : p.days) * DAY,
    willRenew: true,
    trial,
    source: 'test',
  };
  await writeReceipt(s);
  return s;
}

export async function restore(): Promise<Sub> {
  if (mode === 'off') return FREE;
  if (mode === 'store') return (await RC.restore()) ?? FREE;
  return refresh();
}

/** Opens the store's subscription page (real) or toggles auto-renew (test). */
export async function manage(current: Sub): Promise<Sub> {
  if (mode !== 'test') {
    const url = Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions';
    await Linking.openURL(url).catch(() => {});
    return (await RC.customerSub()) ?? current;
  }
  const s = { ...current, willRenew: !current.willRenew };
  await writeReceipt(s);
  return s;
}

/** Test-only: jump to the end of the billing period. */
export async function testFastForward(current: Sub): Promise<Sub> {
  if (mode !== 'test' || !current.renewsAt) return current;
  let s = settle(current, current.renewsAt + 1000);
  // simulated time passed: a lapsed subscription now lies in the past, so Restore can't revive it
  if (!s.active) s = { ...s, renewsAt: Date.now() - 1000 };
  await writeReceipt(s.plan ? s : null);
  return s;
}

/** Where the money is charged, for the legal line on the paywall. */
export const storeName = Platform.OS === 'ios' ? 'Apple ID' : 'Google Play';

let labels = { monthly: PRICES.monthly.label, yearly: PRICES.yearly.label };
/** Price labels: the store's own localized prices in real mode, the USD test prices otherwise. */
export function usePrices() {
  const [l, setL] = useState(labels);
  useEffect(() => {
    if (mode !== 'store') return;
    let alive = true;
    RC.prices().then((p) => {
      labels = { monthly: p.monthly ?? labels.monthly, yearly: p.yearly ?? labels.yearly };
      if (alive) setL(labels);
    });
    return () => {
      alive = false;
    };
  }, []);
  return l;
}
