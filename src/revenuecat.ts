// Web / fallback: no store billing — the built-in test store is used.
import type { Plan, Sub } from './billing';

export const available = () => false;
export const customerSub = async (): Promise<Sub | null> => null;
export const purchase = async (_plan: Plan): Promise<Sub> => {
  throw new Error('Store billing is not available here.');
};
export const restore = async (): Promise<Sub | null> => null;
export const testAllowed = () => true; // web preview only
export const listen = (_cb: (s: Sub) => void) => () => {};
export const prices = async (): Promise<{ monthly?: string; yearly?: string }> => ({});
