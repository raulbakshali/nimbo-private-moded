/**
 * Privacy Policy and Terms of Use for Nimbo.
 * The same text is shown inside the app (Legal screen) and on the public web pages.
 * Block types: h = heading, p = paragraph, li = bullet point.
 */
export type LegalBlock = { h: string } | { p: string } | { li: string };
export type LegalDoc = { title: string; updated: string; blocks: LegalBlock[] };

export const DEVELOPER = 'Nimbo Cloud';
export const UPDATED = 'December 11, 2026';

export function privacyPolicy(email: string): LegalDoc {
  const contact = email
    ? `If you have any questions about this Privacy Policy, write to us at ${email}.`
    : 'If you have any questions about this Privacy Policy, contact us through the developer email shown on the Nimbo page in Google Play.';
  return {
    title: 'Privacy Policy',
    updated: UPDATED,
    blocks: [
      { p: `Nimbo ("the app") is a water tracker made by ${DEVELOPER}, an independent developer ("we", "us"). This policy explains what information the app uses and how it is handled.` },
      { h: 'The short version' },
      { li: 'No account or sign-up is needed.' },
      { li: 'Everything you enter stays on your phone. We do not have servers that receive it.' },
      { li: 'No ads, no advertising IDs and no analytics or tracking tools.' },
      { li: 'Payments are handled by Google Play or the App Store. We never see your card details.' },
      { h: 'Information you enter' },
      { p: 'To work, the app stores the following on your device only: your weight, activity level, climate setting, daily goal, units and language; your wake-up and sleep times and reminder settings; the drinks you log, custom drinks you create, your stats, badges, challenges and the outfits you choose for Nimbo.' },
      { p: 'This information is saved in the app’s private storage on your phone. It is not sent to us or to anyone else, and it is not sold or shared.' },
      { h: 'Device backups' },
      { p: 'Your phone may include app data in its own backup (for example, Android backup to your Google account), depending on your device settings. These backups are made and stored by Google or Apple under their privacy policies, not by us.' },
      { h: 'Reminders' },
      { p: 'Drink reminders are scheduled locally on your phone. We do not use a push-notification server. You can turn reminders off in the app or in your phone settings at any time.' },
      { h: 'Purchases and subscriptions' },
      { p: 'Nimbo Premium is sold through Google Play (Android) or the App Store (iPhone). The payment is processed entirely by Google or Apple; we never receive your payment card or billing details.' },
      { p: 'To check whether your subscription is active, the app uses RevenueCat, a subscription service. RevenueCat receives an anonymous app user ID, your purchase and subscription status, the store receipt and basic device information (such as the operating system and app version). It does not receive your name, email or the data you log in the app. RevenueCat’s own privacy policy is available at revenuecat.com/privacy.' },
      { h: 'Sharing' },
      { p: 'When you tap Share, the app creates an image of your card on your phone and opens your phone’s share menu. Nothing is sent unless you choose an app or contact to share with.' },
      { h: 'Children' },
      { p: 'Nimbo is not directed at children under 13, and we do not knowingly collect personal information from children.' },
      { h: 'Deleting your data' },
      { li: 'Open Settings in the app and tap "Reset all data" to erase everything stored by Nimbo on your phone.' },
      { li: 'Uninstalling the app also removes its data from your phone.' },
      { li: 'Subscriptions are managed and cancelled in Google Play or in your Apple ID settings.' },
      { h: 'Health information' },
      { p: 'Nimbo is not a medical app. The daily goal is an estimate based on what you enter and is not medical advice. Ask a doctor about your own needs, especially if you have a health condition.' },
      { h: 'Changes to this policy' },
      { p: 'If we change this policy, we will update it here and change the date at the top. Important changes will also be mentioned in the app update notes.' },
      { h: 'Contact' },
      { p: contact },
    ],
  };
}

export function termsOfUse(email: string): LegalDoc {
  const contact = email
    ? `Questions about these Terms? Write to us at ${email}.`
    : 'Questions about these Terms? Contact us through the developer email shown on the Nimbo page in Google Play.';
  return {
    title: 'Terms of Use',
    updated: UPDATED,
    blocks: [
      { p: `These Terms of Use apply to the Nimbo app made by ${DEVELOPER} ("we", "us"). By downloading or using Nimbo you agree to these Terms. If you do not agree, please do not use the app.` },
      { h: 'Using Nimbo' },
      { p: 'We give you a personal, non-exclusive, non-transferable right to use Nimbo on devices you own or control, for your own non-commercial use. Please do not copy, sell, reverse-engineer or misuse the app, and do not use it in a way that breaks the law.' },
      { h: 'Not medical advice' },
      { p: 'Nimbo helps you build a habit of drinking water. It is not a medical device and does not give medical advice, diagnosis or treatment. Daily goals and reminders are general estimates. Always talk to a doctor about your own health and how much you should drink, especially if you are pregnant, have a medical condition or take medication.' },
      { h: 'Nimbo Premium' },
      { li: 'Premium is an optional auto-renewing subscription (monthly or yearly). The price and billing period are shown in the app before you buy.' },
      { li: 'Payment is charged to your Google Play account (or Apple ID) when you confirm the purchase, or when the free trial ends if you started one.' },
      { li: 'The subscription renews automatically unless you cancel it at least 24 hours before the end of the current period.' },
      { li: 'You can manage or cancel the subscription at any time in Google Play (Payments & subscriptions) or in your Apple ID settings. Uninstalling the app does not cancel it.' },
      { li: 'If you cancel during a free trial, you will not be charged.' },
      { li: 'Refunds are handled by Google Play or Apple according to their refund policies.' },
      { li: 'We may change prices or Premium features in the future. Price changes are confirmed by the store before they apply to you.' },
      { h: 'Your data' },
      { p: 'The information you enter is stored on your device. Our Privacy Policy explains how it is handled. You are responsible for your device and its backups; we cannot recover data that was deleted from your phone.' },
      { h: 'Our content' },
      { p: 'The Nimbo character, artwork, texts and app design belong to us. You may share cards and screenshots made with the app for personal, non-commercial use.' },
      { h: 'No warranty' },
      { p: 'Nimbo is provided "as is". We work hard to keep it reliable, but we cannot promise that it will always be available, error-free, or that every reminder will be delivered (for example, if your phone limits notifications or is switched off).' },
      { h: 'Limitation of liability' },
      { p: 'To the extent allowed by law, we are not responsible for any indirect or consequential damages arising from your use of the app. Nothing in these Terms limits rights you have under consumer protection laws that cannot be waived.' },
      { h: 'Changes' },
      { p: 'We may update these Terms from time to time. If we do, we will change the date at the top. By continuing to use Nimbo after an update, you accept the new Terms.' },
      { h: 'Contact' },
      { p: contact },
    ],
  };
}
