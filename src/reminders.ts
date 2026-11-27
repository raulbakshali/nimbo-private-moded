// Web / fallback: notifications are only available in the phone app.
import { Lang } from './i18n';

export type RemindPlan = { on: boolean; lang: Lang; every: number; wake: number; sleep: number; quietToday: boolean; challengeLine?: string };
export function slotsFor(every: number, wake: number, sleep: number) {
  const out: number[] = [];
  for (let m = wake * 60; m < sleep * 60; m += every) out.push(m);
  return out;
}
export async function requestPermission(): Promise<boolean> {
  return true;
}
export async function schedule(_plan: RemindPlan) {}
export async function nextQueued(): Promise<Date | null> {
  return null;
}
export async function scheduledCount(): Promise<number> {
  return 0;
}
export async function sendTest(_lang: Lang): Promise<boolean> {
  return false;
}
export async function scheduleTrialEnd(_at: number, _lang: Lang) {}
export async function cancelTrialEnd() {}
export const supported = false;
