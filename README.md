# ☁️ Bulud — Water Tracker

A Waterllama-style water tracker with our own character: **Bulud**, a chubby cloud who fills with water as you drink and rains a rainbow when you hit your goal.

**13 languages:** English, Azərbaycanca, Русский, Türkçe, Español, Português, Deutsch, Français, हिन्दी, Bahasa Indonesia, 日本語, 简体中文, 한국어. The phone's language is picked automatically on first launch. Translations live in `src/locales/` — any missing line falls back to English.

Built with Expo (React Native) — one codebase for iPhone and Android.

## Run it on your iPhone (Expo Go)

1. Install **Node.js** (LTS) on your computer: https://nodejs.org
2. Install **Expo Go** on your iPhone from the App Store.
3. Unzip this folder, open a terminal inside it and run:
   ```
   npm install
   npx expo start
   ```
4. Scan the QR code with your iPhone camera → it opens in Expo Go.
   (Phone and computer must be on the same Wi-Fi. If it doesn't connect, try `npx expo start --tunnel`.)

## What's inside

| File | What it does |
|---|---|
| `App.tsx` | App shell: onboarding → paywall → tabs, goal celebration |
| `src/Cloud.tsx` | Bulud character — water level, waves, bubbles, 5 moods, blinking, rainbow + rain |
| `src/Drinks.tsx` | 6 drinks with icons (water, armudu tea, coffee, juice, milk, ayran) |
| `src/store.ts` | Data saved on the phone, goal formula, streaks, hydration factors |
| `src/i18n.ts` | English + Azerbaijani texts, language list, auto-detect |
| `src/locales/` | The other 11 languages |
| `src/screens/` | Onboarding, Home, Stats, Settings, Paywall, Wardrobe |
| `src/Outfits.tsx` | All wardrobe items (drawn in code) |
| `src/badges.ts` | Badges, progress and rewards |
| `src/billing.ts` | Subscriptions: test store + RevenueCat |
| `src/reminders.native.ts` | Water reminder notifications |

## Premium subscription

**Custom drinks:** Add → *＋ New drink*: name, glass shape, color, topping, how much counts as water (50–100%), usual size —
drawn in the same style as the built-in drinks. ✎ on the tile edits it, ✕ deletes it (with a confirm). 1 custom drink is free (`FREE_CUSTOM_DRINKS` in `src/store.ts`), unlimited with Premium.

**Wardrobe:** 40 items in 4 slots (head / face / neck / extras), many animated. 28 are Premium;
3 can be *earned for free* with badges (Halo, Gold medal, Sunny buddy). Try-on before buying.

**Stats:** week view (glasses that fill with water, tap a day), month view (calendar of water drops),
"What you drink" mix, and 10 badges (5 free, 5 Premium) that are awarded automatically with a celebration.

**Reminders:** local notifications (work in Expo Go too). Choose how often (1 h / 90 min / 2 h / 3 h), only while awake
(wake & sleep time), and they go quiet for the rest of the day once the goal is reached (rolling schedule, fits iOS's 64 limit).
Settings shows reminders per day, the next queued time and a *Send a test reminder* button (arrives in 5 s).

**7-day challenges:** 2.5 L Club (free), Caffeine detox and Sugar detox (Premium). Banned drinks are locked while a
challenge runs, a strip on Home shows the 7 days, motivational reminder lines, *Invite a friend*, and a share card at the end.

**Share cards:** goal reached, new badge, challenge finished, "my week" (📤 in Stats) — an image of Bulud + stats,
shared through the phone's share sheet (react-native-view-shot + expo-sharing).

**Drinks:** water, tea, coffee, juice, milk, ayran, green tea, sparkling water, smoothie, soda + your own.

Premium unlocks: unlimited custom drinks, 28 premium wardrobe items, custom drink amounts, and 5 extra badges.

**Test mode (now):** `src/config.ts` has empty RevenueCat keys, so the app uses its built-in test store.
Buy Monthly $3.99 or Yearly (7-day trial) → a confirm sheet → Premium unlocks. No money is charged.
In Settings you can cancel/resume, restore, and *Test: jump to renewal date* to see renewal or expiry.

**Real payments (later):**
1. In App Store Connect create an auto-renewable subscription group with `bulud_premium_monthly` ($3.99) and `bulud_premium_yearly` ($19.99, 7-day free trial).
2. In RevenueCat: add the app, import both products, create entitlement `premium` and an offering with Monthly + Annual packages.
3. Paste the RevenueCat public iOS key into `src/config.ts`.
4. Make a development build (`npx eas-cli build -p ios --profile development`) — real purchases do not work in Expo Go.
5. Test with an Apple Sandbox account (App Store Connect → Users and Access → Sandbox).

## Google Play: connecting real subscriptions

**Safety:** a release build (Play Store / App Store) never uses the test store. Without a RevenueCat key,
Premium simply can't be bought — it is never free. The test store only runs in Expo Go, debug builds and the web preview.

**How the check works:** app → Google Play billing → purchase token → RevenueCat's server verifies it with Google
(using your service account) → entitlement `premium` active → app unlocks. Renewals, cancellations and refunds
come from Google to RevenueCat (Real-time developer notifications) and the app updates live and on every app open.
Nothing is trusted from the phone alone.

1. **Play Console:** create the app, upload a first build (AAB) to *Internal testing*
   (`npx eas-cli build -p android --profile production`). Google only lets you create subscriptions after a build with billing exists.
2. **Play Console → Monetize → Subscriptions:** create `bulud_premium` with two base plans:
   `monthly` ($3.99, auto-renew 1 month) and `yearly` ($19.99, 1 year) + a 7-day free-trial offer on yearly.
3. **Google Cloud:** enable *Google Play Android Developer API*, create a service account, download its JSON key.
4. **Play Console → Users and permissions:** invite the service account (financial data + manage orders/subscriptions).
5. **RevenueCat:** add a Play Store app (package `com.yourname.bulud`), upload the JSON key, import the products,
   entitlement `premium`, offering *default* with a Monthly and an Annual package.
   Credentials can take up to 36 hours to start working.
6. **Real-time developer notifications:** follow RevenueCat's guide (Pub/Sub topic → paste into Play Console → Monetization setup).
7. Paste the **Android public SDK key** into `src/config.ts` → `REVENUECAT_ANDROID_KEY`, build again.
8. **Test for free:** Play Console → Settings → *License testing* → add your Gmail. Install from the Internal testing link,
   buy Monthly — you'll see "Test card, always approves", and test subscriptions renew every few minutes.

## Before App Store submission (next steps)

- [x] Real reminders with `expo-notifications` (every 2 h, 9:00–21:00)
- [ ] Connect real subscriptions (see above) — code is ready, needs your keys
- [ ] Terms of Use + Privacy Policy links on the paywall (Apple requires them)
- [ ] App icon + splash with Bulud (replace files in `assets/`)
- [ ] Change `com.yourname.bulud` in `app.json` to your own bundle ID
- [ ] Build & upload: `npx eas-cli build -p ios` then `npx eas-cli submit -p ios` (needs your Apple Developer account)
