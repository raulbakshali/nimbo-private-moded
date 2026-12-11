import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PACKAGE_TYPE } from 'react-native-purchases';
import { ENTITLEMENT_ID, REVENUECAT_ANDROID_KEY, REVENUECAT_IOS_KEY } from './config';
import type { Plan, Sub } from './billing';

const key = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;
const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
let configured = false;

/**
 * The built-in test store is allowed ONLY while developing (Expo Go or a debug build).
 * A release build from the Play Store / App Store never gives Premium away for free.
 */
export const testAllowed = () => __DEV__ || inExpoGo;

/** Real billing only in a dev/production build with a RevenueCat key. */
export function available() {
  if (!key || inExpoGo) return false;
  if (!configured) {
    Purchases.configure({ apiKey: key });
    configured = true;
  }
  return true;
}

function toSub(info: CustomerInfo): Sub {
  const e = info.entitlements.active[ENTITLEMENT_ID];
  if (!e) return { active: false, plan: null, source: null };
  return {
    active: true,
    plan: /year|annual/i.test(e.productIdentifier) ? 'yearly' : 'monthly',
    since: e.latestPurchaseDateMillis ?? undefined,
    renewsAt: e.expirationDateMillis ?? undefined,
    willRenew: e.willRenew,
    trial: e.periodType === 'TRIAL',
    source: 'store',
  };
}

export async function customerSub() {
  try {
    return toSub(await Purchases.getCustomerInfo());
  } catch {
    return null;
  }
}

export async function purchase(plan: Plan): Promise<Sub> {
  const offerings = await Purchases.getOfferings();
  const pkgs = offerings.current?.availablePackages ?? [];
  const want = plan === 'monthly' ? PACKAGE_TYPE.MONTHLY : PACKAGE_TYPE.ANNUAL;
  const pkg = pkgs.find((p) => p.packageType === want);
  if (!pkg) throw new Error('No package for ' + plan + ' in the current RevenueCat offering.');
  const { customerInfo } = await Purchases.purchasePackage(pkg); // throws { userCancelled: true } if cancelled
  return toSub(customerInfo);
}

export async function restore() {
  try {
    return toSub(await Purchases.restorePurchases());
  } catch {
    return null;
  }
}

/** Called whenever Google/Apple report a change (renewal, cancellation, refund, expiry). */
export function listen(cb: (s: Sub) => void) {
  if (!configured) return () => {};
  const l = (info: CustomerInfo) => cb(toSub(info));
  Purchases.addCustomerInfoUpdateListener(l);
  return () => Purchases.removeCustomerInfoUpdateListener(l);
}

/** Localized prices from Google Play / App Store, e.g. "₼6.79" — shown instead of the USD fallback. */
export async function prices(): Promise<{ monthly?: string; yearly?: string }> {
  try {
    const pkgs = (await Purchases.getOfferings()).current?.availablePackages ?? [];
    const by = (t: PACKAGE_TYPE) => pkgs.find((p) => p.packageType === t)?.product.priceString;
    return { monthly: by(PACKAGE_TYPE.MONTHLY), yearly: by(PACKAGE_TYPE.ANNUAL) };
  } catch {
    return {};
  }
}
