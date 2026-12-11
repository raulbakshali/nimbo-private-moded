/**
 * Payments config.
 *
 * TEST MODE (default): leave the keys empty. Purchases run through Nimbo's built-in
 * test store — same flow and screens, no money is charged. Works in Expo Go and web.
 *
 * SAFETY: release builds never use the test store. Without keys, Premium can't be bought there.
 *
 * REAL MODE: paste your RevenueCat public SDK keys below and run a development
 * or production build (not Expo Go). The app then uses Apple / Google billing.
 * In RevenueCat create an entitlement called "premium" and an offering with
 * a monthly ($3.99) and an annual ($19.99, 7-day trial) package.
 */
export const REVENUECAT_IOS_KEY = '';
export const REVENUECAT_ANDROID_KEY = '';
export const ENTITLEMENT_ID = 'premium';

export const PRICES = {
  monthly: { label: '$3.99', period: 'mo', days: 30 },
  yearly: { label: '$19.99', period: 'yr', days: 365, trialDays: 7 },
};

/** Public web page with the privacy policy (shown in Settings and on the paywall). */
export const PRIVACY_URL = '';
