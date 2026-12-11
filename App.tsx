import React, { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Cloud from './src/Cloud';
import { allowedLook, Look } from './src/Outfits';
import * as Billing from './src/billing';
import { FREE, Sub } from './src/billing';
import { STRINGS } from './src/i18n';
import { CHALLENGES, ChallengeId, isBanned, status as challengeStatus } from './src/challenges';
import ShareSheet, { ShareData } from './src/screens/ShareSheet';
import { ChallengeStrip } from './src/screens/ChallengesCard';
import { shareText } from './src/share';

const fillT = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
import * as Reminders from './src/reminders';
import Home from './src/screens/Home';
import Onboarding from './src/screens/Onboarding';
import Paywall from './src/screens/Paywall';
import Settings from './src/screens/Settings';
import Stats, { BadgeMedal } from './src/screens/Stats';
import { Badge, BADGES, earnedIds, newlyEarned } from './src/badges';
import Wardrobe from './src/screens/Wardrobe';
import { CustomDrink, dayKey, dayTotal, defaultState, goalFor, load, Profile, save, State, streaks, wipe } from './src/store';
import { C, R } from './src/theme';
import { Bouncy, Button, st } from './src/ui';
import TabIcon, { TabIconName } from './src/TabIcons';

type Tab = 'home' | 'stats' | 'settings';

export default function App() {
  const [state, setState] = useState<State | null>(null);
  const [sub, setSub] = useState<Sub>(FREE);
  const [tab, setTab] = useState<Tab>('home');
  const [paywall, setPaywallOpen] = useState(false);
  const [paySource, setPaySource] = useState<'onboarding' | 'feature' | 'banner'>('feature');
  const setPaywall = (open: boolean, src: 'onboarding' | 'feature' | 'banner' = 'feature') => {
    if (open) setPaySource(src);
    setPaywallOpen(open);
  };
  const [wardrobe, setWardrobe] = useState(false);
  const [party, setParty] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [note, setNote] = useState('');
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const pendingLook = useRef<Look | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<Badge[]>([]);
  const newBadge = badgeQueue[0] ?? null;
  const setNewBadge = (_: null) => setBadgeQueue([]); // one celebration for everything earned at once
  const loaded = useRef(false);

  useEffect(() => {
    load().then((s) => {
      setState(s);
      loaded.current = true;
    });
    Billing.refresh().then(setSub);
    // store pushes renewals / cancellations / refunds; also re-check whenever the app is reopened
    const stop = Billing.listen(setSub);
    const app = AppState.addEventListener('change', (st) => {
      if (st === 'active') Billing.refresh().then(setSub);
    });
    return () => {
      stop();
      app.remove();
    };
  }, []);

  useEffect(() => {
    if (state && loaded.current) save(state);
  }, [state]);

  // keep the phone's reminder queue in sync: settings, language, goal reached today, running challenge
  const plan: Reminders.RemindPlan | null = (() => {
    if (!state) return null;
    const pr = state.profile;
    const k = dayKey();
    const reached = dayTotal(state.logs[k]) >= goalFor(state, k);
    const ch = challengeStatus(state);
    const L = STRINGS[pr.lang];
    const challengeLine =
      ch && !ch.failed && !ch.complete ? fillT(L.chDayPush, { name: L.chl[ch.def.id][0], n: ch.dayNumber, d: 7 }) : undefined;
    return {
      on: pr.reminders,
      lang: pr.lang,
      every: pr.remindEvery ?? 120,
      wake: pr.wakeHour ?? 9,
      sleep: pr.sleepHour ?? 21,
      quietToday: (pr.quietAfterGoal ?? true) && reached,
      challengeLine,
    };
  })();
  const planKey = JSON.stringify(plan);
  useEffect(() => {
    if (!loaded.current || !plan) return;
    Reminders.schedule(plan);
  }, [planKey]);

  // award badges as soon as they are completed (once, forever)
  useEffect(() => {
    if (!state || !loaded.current || !state.profile.onboarded) return;
    const ids = newlyEarned(state, sub.active);
    if (!ids.length) return;
    const now = Date.now();
    setState((prev) => (prev ? { ...prev, badges: { ...prev.badges, ...Object.fromEntries(ids.map((id) => [id, now])) } } : prev));
    const found = ids.map((id) => BADGES.find((x) => x.id === id)).filter(Boolean) as Badge[];
    setTimeout(() => setBadgeQueue((q) => [...q, ...found]), 1300);
  }, [state?.logs, sub.active]);

  // 7-day challenge finished or missed a day
  useEffect(() => {
    if (!state || !loaded.current || !state.challenge || state.challenge.doneAt) return;
    const st = challengeStatus(state);
    if (!st) return;
    if (st.complete) {
      const id = state.challenge.id;
      setState((prev) =>
        prev && prev.challenge
          ? { ...prev, challenge: { ...prev.challenge, doneAt: Date.now() }, challengesDone: Array.from(new Set([...(prev.challengesDone ?? []), id])) }
          : prev,
      );
      setTimeout(() => setShareData(challengeShare(id)), 1200);
    } else if (st.failed && !state.challenge.failedAt) {
      setState((prev) => (prev && prev.challenge ? { ...prev, challenge: { ...prev.challenge, failedAt: Date.now() } } : prev));
    }
  }, [state?.logs, state?.challenge?.id, state?.challenge?.start]);

  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(''), 4000);
    return () => clearTimeout(id);
  }, [note]);

  if (!state) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const s = STRINGS[state.profile.lang];
  const premium = sub.active;
  const key = dayKey();
  const entries = state.logs[key] ?? [];
  const goal = goalFor(state, key);
  const total = dayTotal(entries);
  const { cur } = streaks(state);
  // premium items come off when the subscription ends
  const badgesEarned = earnedIds(state);
  const look: Look = allowedLook(state.profile.look, premium, badgesEarned);

  // ----- share cards
  const L = (ml: number) => `${(ml / 1000).toFixed(1)} L`;
  const goalShare = (): ShareData => ({
    emoji: '🎉',
    title: s.shareGoalTitle,
    subtitle: new Date().toLocaleDateString(state.profile.lang, { weekday: 'long', day: 'numeric', month: 'long' }),
    stats: [
      { label: s.today, value: L(total) },
      { label: s.streak, value: `🔥 ${cur}` },
      { label: s.badges, value: `🏅 ${badgesEarned.length}` },
    ],
    look: { ...look, neck: look.neck === 'none' ? 'medal' : look.neck },
    color: '#2E86E8',
    text: fillT(s.shareGoalText, { amount: L(total), streak: cur }),
  });
  const badgeShare = (b: Badge): ShareData => ({
    emoji: b.emoji,
    title: fillT(s.shareBadgeTitle, { name: s.ch[b.id][0] }),
    subtitle: s.ch[b.id][1],
    stats: [
      { label: s.badges, value: `🏅 ${Math.max(1, badgesEarned.length)}/${BADGES.length}` },
      { label: s.streak, value: `🔥 ${cur}` },
    ],
    look,
    color: b.color,
    text: fillT(s.shareBadgeText, { name: s.ch[b.id][0] }),
  });
  const challengeShare = (id: ChallengeId): ShareData => {
    const def = CHALLENGES.find((c) => c.id === id)!;
    return {
      emoji: def.emoji,
      title: fillT(s.shareChTitle, { name: s.chl[id][0] }),
      subtitle: s.chl[id][1],
      stats: [
        { label: s.chDaysDone, value: '✓ 7/7' },
        { label: s.streak, value: `🔥 ${cur}` },
      ],
      look: { ...look, neck: 'medal' },
      color: def.color === '#8B5A3C' ? '#A0673F' : def.color,
      text: fillT(s.shareChText, { name: s.chl[id][0] }),
    };
  };
  const weekShare = (tot: number, avg: number, hits: number): ShareData => ({
    emoji: '📊',
    title: s.shareWeekTitle,
    subtitle: fillT(s.glassesEq, { n: Math.round(tot / 250) }),
    stats: [
      { label: s.totalWeek, value: L(tot) },
      { label: s.avg, value: L(avg) },
      { label: s.goalsHit, value: `🎯 ${hits}` },
    ],
    look,
    color: '#3D8FE0',
    text: fillT(s.shareWeekText, { amount: L(tot) }),
  });

  // ----- 7-day challenges
  const startChallenge = (id: ChallengeId) => update((st) => ({ ...st, challenge: { id, start: key } }));
  const stopChallenge = () => update((st) => ({ ...st, challenge: undefined }));
  const bannedNow = ['coffee', 'tea', 'greentea', 'soda', 'juice', 'smoothie'].filter((d) => isBanned(state, d));

  // gentle Premium banner on Home: not on the first day, and hidden for 4 days after the user closes it
  const firstDay = Object.keys(state.logs).sort()[0];
  const showPromo = !premium && !!firstDay && firstDay < key && (!state.promoHiddenAt || Date.now() - state.promoHiddenAt > 4 * 86400000);

  const update = (fn: (s: State) => State) => setState((prev) => (prev ? fn(prev) : prev));

  const addDrink = (drink: string, ml: number, h: number) => {
    const before = total;
    update((st) => {
      const list = [...(st.logs[key] ?? []), { id: Math.random().toString(36).slice(2), drink, ml, t: Date.now(), h }];
      return { ...st, logs: { ...st.logs, [key]: list }, goals: { ...st.goals, [key]: st.goals[key] ?? st.profile.goalMl } };
    });
    const after = dayTotal([...entries, { id: 'x', drink, ml, t: 0, h }]);
    if (before < goal && after >= goal) setTimeout(() => setParty(true), 900);
  };

  const saveCustom = (cd: CustomDrink) =>
    update((st) => {
      const exists = st.customDrinks.some((c) => c.id === cd.id);
      return { ...st, customDrinks: exists ? st.customDrinks.map((c) => (c.id === cd.id ? cd : c)) : [...st.customDrinks, cd] };
    });
  // keep it (hidden) so past log entries still show its name and icon
  const deleteCustom = (id: string) => update((st) => ({ ...st, customDrinks: st.customDrinks.map((c) => (c.id === id ? { ...c, hidden: true } : c)) }));

  const removeDrink = (id: string) => update((st) => ({ ...st, logs: { ...st.logs, [key]: (st.logs[key] ?? []).filter((e) => e.id !== id) } }));

  const changeProfile = async (patch: Partial<Profile>) => {
    if (patch.reminders) {
      const ok = await Reminders.requestPermission();
      if (!ok) {
        patch = { ...patch, reminders: false };
        setNote(s.remindDenied);
      }
    }
    update((st) => {
      const profile = { ...st.profile, ...patch };
      const goals = patch.goalMl ? { ...st.goals, [key]: patch.goalMl } : st.goals;
      return { ...st, profile, goals };
    });
  };

  const onSub = (next: Sub, how: 'bought' | 'restored') => {
    setSub(next);
    if (next.active && next.trial && next.renewsAt) Reminders.scheduleTrialEnd(next.renewsAt, state.profile.lang);
    setPaywall(false);
    if (next.active && pendingLook.current) {
      const l = pendingLook.current;
      update((st) => ({ ...st, profile: { ...st.profile, look: l } }));
    }
    pendingLook.current = null;
    if (how === 'bought') setTimeout(() => setWelcome(true), 450);
    else setNote(s.restored);
  };

  const openLocked = (wanted?: Look) => {
    pendingLook.current = wanted ?? null;
    setWardrobe(false);
    setTimeout(() => setPaywall(true), 250);
  };

  const sheets = (
    <>
      <Paywall
        s={s}
        visible={paywall}
        source={paySource}
        onClose={() => {
          pendingLook.current = null;
          setPaywall(false);
        }}
        onSub={onSub}
      />
      <Wardrobe
        s={s}
        visible={wardrobe}
        current={look}
        premium={premium}
        badges={badgesEarned}
        progress={total / goal}
        onSave={(l) => changeProfile({ look: l })}
        onLocked={openLocked}
        onClose={() => setWardrobe(false)}
      />
      <Modal visible={welcome} transparent animationType="fade" onRequestClose={() => setWelcome(false)}>
        <View style={a.partyScrim}>
          <View style={a.party}>
            <Cloud progress={1} celebrate size={0.9} look={{ head: 'crown', face: 'stars', neck: 'cape', extra: 'orbit' }} />
            <Text style={[st.h1, { marginTop: 6 }]}>✨ {s.welcomePremium}</Text>
            <Text style={[st.sub, { marginTop: 8 }]}>{s.welcomePremiumSub}</Text>
            <Button
              title={s.tryOutfit}
              kind="sun"
              style={{ alignSelf: 'stretch', marginTop: 18 }}
              onPress={() => {
                setWelcome(false);
                setTimeout(() => setWardrobe(true), 300);
              }}
            />
            <Button title={s.yay} kind="ghost" onPress={() => setWelcome(false)} />
          </View>
        </View>
      </Modal>
    </>
  );

  if (!state.profile.onboarded) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <StatusBar style="dark" />
          <Onboarding
            profile={state.profile}
            askPermission={Reminders.requestPermission}
            onDone={async (p) => {
              update((st) => ({ ...st, profile: p }));
              // one offer right after the 'your plan is ready' moment — then never pops up on its own again
              if (!premium) setTimeout(() => setPaywall(true, 'onboarding'), 400);
            }}
          />
          {sheets}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          {tab === 'home' && (
            <Home
              s={s}
              unit={state.profile.unit}
              total={total}
              goal={goal}
              streak={cur}
              entries={entries}
              onAdd={addDrink}
              onRemove={removeDrink}
              look={look}
              premium={premium}
              onWardrobe={() => setWardrobe(true)}
              onLocked={() => openLocked()}
              promo={showPromo}
              banned={bannedNow}
              onBlocked={() => setNote(fillT(s.chLocked, { name: state.challenge ? s.chl[state.challenge.id][0] : '' }))}
              strip={<ChallengeStrip s={s} state={state} onPress={() => setTab('stats')} />}
              onPromo={() => setPaywall(true, 'banner')}
              onHidePromo={() => update((st) => ({ ...st, promoHiddenAt: Date.now() }))}
              customs={state.customDrinks}
              onSaveCustom={saveCustom}
              onDeleteCustom={deleteCustom}
            />
          )}
          {tab === 'stats' && (
            <Stats
              s={s}
              state={state}
              premium={premium}
              onLocked={() => setPaywall(true)}
              onTryReward={(slot, item) => {
                changeProfile({ look: { ...state.profile.look, [slot]: item } as Look });
                setTimeout(() => setWardrobe(true), 250);
              }}
              onStartChallenge={startChallenge}
              onStopChallenge={stopChallenge}
              onInvite={async (id) => {
                const r = await shareText(fillT(s.chInviteText, { name: s.chl[id][0] }));
                if (r === 'copied') setNote(`✓ ${s.shareCopied}`);
                else if (r === 'failed') setNote(s.shareFailed);
              }}
              onShareWeek={(t, a, h) => setShareData(weekShare(t, a, h))}
            />
          )}
          {tab === 'settings' && (
            <Settings
              s={s}
              profile={{ ...state.profile, look }}
              sub={sub}
              note={note}
              onChange={changeProfile}
              onPremium={() => setPaywall(true)}
              onManage={async () => {
                const next = await Billing.manage(sub);
                setSub(next);
                if (!next.willRenew) Reminders.cancelTrialEnd();
                else if (next.trial && next.renewsAt) Reminders.scheduleTrialEnd(next.renewsAt, state.profile.lang);
              }}
              onRestore={async () => {
                const r = await Billing.restore();
                setSub(r);
                setNote(r.active ? s.restored : s.nothingToRestore);
              }}
              onFastForward={async () => setSub(await Billing.testFastForward(sub))}
              onWardrobe={() => setWardrobe(true)}
              onReset={async () => {
                await wipe();
                setTab('home');
                setState(defaultState());
              }}
            />
          )}
        </View>

        {!!note && tab !== 'settings' && (
          <View style={a.toast}>
            <Text style={a.toastT}>{note}</Text>
          </View>
        )}

        <SafeAreaView edges={['bottom']} style={a.tabs}>
          {(
            [
              ['home', s.home],
              ['stats', s.stats],
              ['wardrobe', s.wardrobeShort],
              ['settings', s.settings],
            ] as [TabIconName, string][]
          ).map(([id, label]) => {
            const on = id === 'wardrobe' ? wardrobe : tab === id && !wardrobe;
            return (
              <Bouncy
                grow
                key={id}
                onPress={() => (id === 'wardrobe' ? setWardrobe(true) : setTab(id))}
                style={a.tab}
              >
                <View style={[a.tabIcon, on && a.tabIconOn]}>
                  <TabIcon name={id} active={on} />
                </View>
                <Text style={[a.tabT, on && a.tabTOn]} numberOfLines={1}>
                  {label}
                </Text>
              </Bouncy>
            );
          })}
        </SafeAreaView>

        {sheets}
        <ShareSheet s={s} data={party ? null : shareData} onClose={() => setShareData(null)} />

        <Modal visible={!!newBadge && !party && !shareData} transparent animationType="fade" onRequestClose={() => setNewBadge(null)}>
          <View style={a.partyScrim}>
            {newBadge && (
              <View style={a.party}>
                <Text style={{ fontSize: 15, fontWeight: '900', color: '#B97A1E', letterSpacing: 1 }}>🏅 {s.newBadge.toUpperCase()}</Text>
                <View style={{ marginTop: 10 }}>
                  <BadgeMedal b={newBadge} value={newBadge.target} earned locked={false} size={120} />
                </View>
                <Text style={[st.h1, { marginTop: 8 }]}>{s.ch[newBadge.id][0]}</Text>
                <Text style={[st.sub, { marginTop: 4 }]}>{s.ch[newBadge.id][1]}</Text>
                {badgeQueue.length > 1 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {badgeQueue.slice(1).map((b) => (
                      <BadgeMedal key={b.id} b={b} value={b.target} earned locked={false} size={40} />
                    ))}
                    <Text style={{ fontSize: 15, fontWeight: '900', color: C.sub }}> +{badgeQueue.length - 1}</Text>
                  </View>
                )}
                {newBadge.reward && (
                  <View style={{ marginTop: 12, alignItems: 'center', backgroundColor: '#FFF7EA', borderRadius: 18, padding: 10, alignSelf: 'stretch' }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#B97A1E' }}>🎁 {s.unlocksItem}</Text>
                    <Cloud progress={0.7} size={0.5} look={{ ...look, [newBadge.reward.slot]: newBadge.reward.item } as Look} />
                    <Text style={{ fontSize: 16, fontWeight: '900', color: C.ink }}>{s.items[newBadge.reward.item]}</Text>
                  </View>
                )}
                {newBadge.reward ? (
                  <Button
                    title={`👕 ${s.tryReward}`}
                    style={{ alignSelf: 'stretch', marginTop: 16 }}
                    onPress={() => {
                      const r = newBadge.reward!;
                      setNewBadge(null);
                      changeProfile({ look: { ...state.profile.look, [r.slot]: r.item } as Look });
                    }}
                  />
                ) : null}
                <Pressable
                  onPress={() => {
                    const b = newBadge;
                    setNewBadge(null);
                    setTimeout(() => setShareData(badgeShare(b)), 300);
                  }}
                  style={{ paddingVertical: 10 }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '800', color: C.waterDeep }}>📤 {s.share}</Text>
                </Pressable>
                <Button title={s.yay} kind={newBadge.reward ? 'ghost' : 'primary'} style={{ alignSelf: 'stretch', marginTop: 0 }} onPress={() => setNewBadge(null)} />
              </View>
            )}
          </View>
        </Modal>

        <Modal visible={party} transparent animationType="fade" onRequestClose={() => setParty(false)}>
          <View style={a.partyScrim}>
            <View style={a.party}>
              <Cloud progress={1} celebrate size={1} look={{ ...look, neck: look.neck === 'none' ? 'medal' : look.neck }} />
              <Text style={[st.h1, { marginTop: 6 }]}>🎉 {s.goalHit}</Text>
              <Text style={[st.sub, { marginTop: 8 }]}>{s.goalHitSub}</Text>
              <Text style={{ fontSize: 18, fontWeight: '900', color: '#E08600', marginTop: 12 }}>
                🔥 {cur} {s.streak}
              </Text>
              <Button
                title={`📤 ${s.share}`}
                style={{ alignSelf: 'stretch', marginTop: 18 }}
                onPress={() => {
                  setParty(false);
                  setTimeout(() => setShareData(goalShare()), 300);
                }}
              />
              <Button title={s.yay} kind="ghost" onPress={() => setParty(false)} />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const a = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingTop: 8,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    shadowColor: '#2E86E8',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  tab: { flex: 1, alignItems: 'center', paddingTop: 2, paddingBottom: 8 },
  tabIcon: { width: 54, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tabIconOn: { backgroundColor: '#E3F2FF' },
  tabT: { fontSize: 11.5, fontWeight: '700', color: '#93A7BD', marginTop: 3 },
  tabTOn: { color: C.waterDeep, fontWeight: '800' },
  partyScrim: { flex: 1, backgroundColor: 'rgba(22,50,79,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  party: { backgroundColor: '#fff', borderRadius: 30, padding: 24, alignItems: 'center', width: '100%', maxWidth: 380 },
  toast: { position: 'absolute', bottom: 96, left: 20, right: 20, backgroundColor: C.ink, borderRadius: R.md, padding: 14 },
  toastT: { color: '#fff', fontWeight: '700', textAlign: 'center' },
});
