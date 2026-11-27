import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Lang, STRINGS } from './i18n';

const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android 8+: notifications need a channel. On Android 13+ the permission prompt only appears once a channel exists. */
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Water reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 120, 200],
  });
}

/** Ask for permission. Returns true if notifications are allowed. */
export async function requestPermission(): Promise<boolean> {
  try {
    await ensureChannel(); // must come BEFORE the request on Android 13+
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    const res = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return res.granted;
  } catch {
    return false;
  }
}

export type RemindPlan = {
  on: boolean;
  lang: Lang;
  every: number; // minutes between reminders
  wake: number; // first hour
  sleep: number; // no reminders at/after this hour
  quietToday: boolean; // goal already reached today -> stay silent until tomorrow
  challengeLine?: string; // motivational line while a 7-day challenge runs
};

/** All reminder times for one day, e.g. 9:00, 10:30, 12:00 … before bedtime. */
export function slotsFor(every: number, wake: number, sleep: number) {
  const out: number[] = [];
  for (let m = wake * 60; m < sleep * 60; m += every) out.push(m);
  return out;
}

let lastSig = '';
/**
 * Rolling schedule: one-off notifications for the next few days (iOS allows 64 pending).
 * Re-run on app open, after each drink and on settings changes — so the reminders can go quiet
 * for the rest of a day once the goal is reached (a fixed daily repeat could not do that).
 */
export async function schedule(plan: RemindPlan) {
  const sig = JSON.stringify(plan) + new Date().toDateString() + new Date().getHours();
  if (sig === lastSig) return;
  lastSig = sig;
  try {
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(pending.filter((n) => n.identifier.startsWith('water-')).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    if (!plan.on) return;
    await ensureChannel();
    const lines = STRINGS[plan.lang].reminderLines;
    const slots = slotsFor(plan.every, plan.wake, plan.sleep);
    if (!slots.length) return;
    const daysAhead = Math.max(2, Math.min(7, Math.floor(56 / slots.length)));
    const now = Date.now();
    let n = 0;
    for (let d = 0; d < daysAhead; d++) {
      if (d === 0 && plan.quietToday) continue;
      const base = new Date();
      base.setHours(0, 0, 0, 0);
      base.setDate(base.getDate() + d);
      for (const [i, min] of slots.entries()) {
        const when = new Date(base.getTime() + min * 60000);
        if (when.getTime() <= now + 30000) continue;
        const body = i === 0 && plan.challengeLine ? plan.challengeLine : lines[(n + d) % lines.length];
        await Notifications.scheduleNotificationAsync({
          identifier: `water-${when.getTime()}`,
          content: { title: 'Bulud ☁️', body, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
        });
        n++;
      }
    }
  } catch (e) {
    lastSig = '';
    console.warn('Reminders could not be scheduled', e);
  }
}

/** The next reminder time that is actually queued on the phone (or null). */
export async function nextQueued(): Promise<Date | null> {
  try {
    const pending = (await Notifications.getAllScheduledNotificationsAsync()).filter((n) => n.identifier.startsWith('water-'));
    const times = pending.map((n) => Number(n.identifier.slice(6))).filter((x) => x > Date.now()).sort((a, b) => a - b);
    return times.length ? new Date(times[0]) : null;
  } catch {
    return null;
  }
}

/** How many reminders are actually queued on the phone right now (shown in Settings as proof). */
export async function scheduledCount(): Promise<number> {
  try {
    return (await Notifications.getAllScheduledNotificationsAsync()).filter((n) => n.identifier.startsWith('water-')).length;
  } catch {
    return 0;
  }
}

/** Sends one reminder 5 seconds from now so the user can see it working. */
export async function sendTest(lang: Lang): Promise<boolean> {
  if (!(await requestPermission())) return false;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Bulud ☁️', body: STRINGS[lang].reminderLines[0], sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL },
    });
    return true;
  } catch {
    return false;
  }
}

/** "Your free trial ends in 2 days" — the promise made on the paywall timeline. */
export async function scheduleTrialEnd(trialEndsAt: number, lang: Lang) {
  try {
    await Notifications.cancelScheduledNotificationAsync('trial-end').catch(() => {});
    const when = trialEndsAt - 2 * 86400000;
    if (when <= Date.now() + 60000) return;
    if (!(await requestPermission())) return;
    await Notifications.scheduleNotificationAsync({
      identifier: 'trial-end',
      content: { title: 'Bulud ☁️', body: STRINGS[lang].trialEndPush, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(when), channelId: CHANNEL },
    });
  } catch {}
}
export async function cancelTrialEnd() {
  await Notifications.cancelScheduledNotificationAsync('trial-end').catch(() => {});
}

export const supported = true;
