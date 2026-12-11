import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Cloud from '../Cloud';
import * as Billing from '../billing';
import type { Plan, Sub } from '../billing';
import { PRIVACY_URL } from '../config';
import { Strings } from '../i18n';
import { C, R } from '../theme';
import { Bouncy, Button, st } from '../ui';

type Props = { s: Strings; visible: boolean; source?: 'onboarding' | 'feature' | 'banner'; onClose: () => void; onSub: (sub: Sub, how: 'bought' | 'restored') => void };

export default function Paywall({ s, visible, source = 'feature', onClose, onSub }: Props) {
  const [plan, setPlan] = useState<Plan>('monthly');
  const [sheet, setSheet] = useState(false); // test-store confirm sheet
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const price = Billing.usePrices();
  const trialThen = s.trialThen.replace('{price}', price.yearly);

  useEffect(() => {
    if (!visible) return;
    setMsg('');
    // after onboarding / from the banner lead with the free week; from a locked item lead with monthly
    setPlan(source === 'feature' ? 'monthly' : 'yearly');
  }, [visible]);

  const buy = async () => {
    setMsg('');
    if (Billing.mode === 'test') return setSheet(true);
    try {
      setBusy(true);
      const sub = await Billing.purchase(plan);
      if (sub.active) onSub(sub, 'bought');
    } catch (e: any) {
      if (e instanceof Billing.StoreUnavailable) setMsg(s.storeOff);
      else if (!e?.userCancelled) setMsg(s.purchaseFailed);
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    setBusy(true);
    const sub = await Billing.restore();
    setBusy(false);
    if (sub.active) onSub(sub, 'restored');
    else setMsg(s.nothingToRestore);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: '#FFF7EA' }} contentContainerStyle={{ padding: 24, paddingTop: 50, alignItems: 'center' }}>
        <Pressable onPress={onClose} style={p.x} hitSlop={12} accessibilityLabel="Close">
          <Text style={{ fontSize: 20, color: C.sub, fontWeight: '800' }}>✕</Text>
        </Pressable>
        <Cloud progress={1} celebrate size={0.8} look={{ head: 'crown', face: 'shades', neck: 'cape', extra: 'orbit' }} />
        <Text style={[st.h1, { marginTop: 4 }]}>✨ {s.premium}</Text>
        <Text style={[st.sub, { marginTop: 6 }]}>{s.premiumSub}</Text>

        <View style={{ alignSelf: 'stretch', marginTop: 20, gap: 12 }}>
          {[s.pf1, s.pf2, s.pf3, s.pf4].map((f) => (
            <View key={f} style={p.feat}>
              <View style={p.tick}>
                <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>
              </View>
              <Text style={{ fontSize: 16, color: C.ink, fontWeight: '600', flex: 1 }}>{f}</Text>
            </View>
          ))}
        </View>

        <View style={{ alignSelf: 'stretch', marginTop: 22, gap: 10 }}>
          <Bouncy onPress={() => setPlan('monthly')} style={[p.plan, plan === 'monthly' && p.planOn]}>
            <View style={[p.radio, plan === 'monthly' && p.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={p.planT}>{s.monthly}</Text>
              <Text style={p.planSub}>
                {price.monthly} {s.perMonth}
              </Text>
            </View>
          </Bouncy>
          <Bouncy onPress={() => setPlan('yearly')} style={[p.plan, plan === 'yearly' && p.planOn]}>
            <View style={[p.radio, plan === 'yearly' && p.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={p.planT}>{s.yearly}</Text>
              <Text style={p.planSub}>
                {s.trial} · {price.yearly} {s.perYear}
              </Text>
            </View>
            <View style={p.badge}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>{s.bestValue}</Text>
            </View>
          </Bouncy>
        </View>

        <Button
          title={busy ? s.processing : plan === 'yearly' ? s.startTrial : `${s.subscribe} · ${price.monthly}`}
          kind="sun"
          style={{ alignSelf: 'stretch', marginTop: 22 }}
          onPress={busy ? undefined : buy}
        />
        {plan === 'yearly' && (
          <View style={p.timeline}>
            {[
              ['🔓', s.trialToday, s.trialTodaySub, C.green],
              ['🔔', s.trialDay5, s.trialDay5Sub, C.sun],
              ['⭐', s.trialDay7, s.trialDay7Sub, C.water],
            ].map(([icon, t, sub, col], i) => (
              <View key={i} style={p.tlRow}>
                <View style={{ alignItems: 'center' }}>
                  <View style={[p.tlDot, { backgroundColor: col as string }]}>
                    <Text style={{ fontSize: 13 }}>{icon}</Text>
                  </View>
                  {i < 2 && <View style={p.tlLine} />}
                </View>
                <View style={{ flex: 1, paddingBottom: i < 2 ? 10 : 0 }}>
                  <Text style={p.tlT}>{t}</Text>
                  <Text style={p.tlS}>{sub}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
        <Text style={p.small}>{plan === 'yearly' ? trialThen : s.startsToday}</Text>
        {!!msg && <Text style={p.msg}>{msg}</Text>}
        <Button title={s.continueFree} kind="ghost" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 4 }} />
        <Pressable onPress={restore} hitSlop={8} style={p.restore} accessibilityRole="button">
          <Text style={p.restoreT}>{s.restore}</Text>
        </Pressable>
        <Text style={[p.small, { fontSize: 11, marginTop: 4 }]}>{s.legal.replace('{store}', Billing.storeName)}</Text>
        {!!PRIVACY_URL && (
          <Pressable onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} hitSlop={8} accessibilityRole="link">
            <Text style={[p.restoreT, { fontSize: 12, marginTop: 6 }]}>{s.privacyPolicy}</Text>
          </Pressable>
        )}
        {Billing.mode === 'test' && <Text style={p.testTag}>{s.testMode}</Text>}
      </ScrollView>

      <TestStoreSheet
        s={s}
        plan={plan}
        visible={sheet}
        onCancel={() => setSheet(false)}
        onDone={(sub) => {
          setSheet(false);
          onSub(sub, 'bought');
        }}
      />
    </Modal>
  );
}

/** Looks and behaves like the App Store purchase sheet, but charges nothing. */
function TestStoreSheet({ s, plan, visible, onCancel, onDone }: { s: Strings; plan: Plan; visible: boolean; onCancel: () => void; onDone: (sub: Sub) => void }) {
  const [stage, setStage] = useState<'confirm' | 'busy' | 'done'>('confirm');
  useEffect(() => {
    if (visible) setStage('confirm');
  }, [visible]);
  const prices = Billing.usePrices();
  const price = { label: plan === 'monthly' ? prices.monthly : prices.yearly };

  const confirm = async () => {
    setStage('busy');
    await new Promise((r) => setTimeout(r, 1100));
    const sub = await Billing.purchase(plan);
    setStage('done');
    await new Promise((r) => setTimeout(r, 900));
    onDone(sub);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={stage === 'confirm' ? onCancel : undefined} />
      <View style={t.sheet}>
        <View style={t.head}>
          <Text style={t.store}>{s.subscribe}</Text>
          {stage === 'confirm' && (
            <Pressable onPress={onCancel} hitSlop={10}>
              <Text style={t.cancel}>{s.cancel}</Text>
            </Pressable>
          )}
        </View>
        <View style={t.banner}>
          <Text style={t.bannerT}>🧪 {s.testBanner}</Text>
        </View>
        <View style={t.row}>
          <View style={t.icon}>
            <Cloud progress={0.7} size={0.2} still />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={t.name}>
              {s.premium} — {plan === 'monthly' ? s.monthly : s.yearly}
            </Text>
            <Text style={t.dev}>Nimbo</Text>
            <Text style={t.sub}>{plan === 'yearly' ? s.trial : s.startsToday.split('.')[0]}</Text>
          </View>
        </View>
        <View style={t.priceRow}>
          <Text style={t.priceL}>{plan === 'monthly' ? s.perMonth : s.perYear}</Text>
          <Text style={t.price}>{price.label}</Text>
        </View>
        <Text style={t.fine}>{plan === 'yearly' ? s.trialThen.replace('{price}', prices.yearly) : s.startsToday}</Text>

        {stage === 'confirm' && <Button title={s.subscribe} onPress={confirm} style={{ marginTop: 14, backgroundColor: '#0A84FF' }} />}
        {stage === 'busy' && (
          <View style={t.state}>
            <ActivityIndicator color="#0A84FF" />
            <Text style={t.stateT}>{s.processing}</Text>
          </View>
        )}
        {stage === 'done' && (
          <View style={t.state}>
            <Text style={{ fontSize: 28 }}>✅</Text>
            <Text style={t.stateT}>{s.allSet}</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const p = StyleSheet.create({
  x: { position: 'absolute', top: 16, right: 18, width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  feat: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tick: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.md, padding: 16, borderWidth: 3, borderColor: 'transparent' },
  planOn: { borderColor: C.sun },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line },
  radioOn: { borderColor: C.sun, borderWidth: 7 },
  planT: { fontSize: 18, fontWeight: '900', color: C.ink },
  planSub: { fontSize: 14, color: C.sub, marginTop: 2, fontWeight: '600' },
  badge: { backgroundColor: C.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: R.pill },
  restore: { paddingVertical: 6, paddingHorizontal: 12 },
  timeline: { alignSelf: 'stretch', backgroundColor: '#fff', borderRadius: R.md, padding: 14, marginTop: 14 },
  tlRow: { flexDirection: 'row', gap: 12 },
  tlDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tlLine: { width: 3, flex: 1, minHeight: 14, backgroundColor: '#E6EEF6', marginVertical: 2, borderRadius: 2 },
  tlT: { fontSize: 15, fontWeight: '900', color: C.ink },
  tlS: { fontSize: 13, fontWeight: '600', color: C.sub, marginTop: 1 },
  restoreT: { fontSize: 14, fontWeight: '700', color: C.sub, textDecorationLine: 'underline', textAlign: 'center' },
  small: { color: C.sub, fontSize: 13, textAlign: 'center', marginTop: 10, lineHeight: 18 },
  msg: { color: '#B97A1E', marginTop: 10, textAlign: 'center', fontWeight: '700' },
  testTag: { marginTop: 10, fontSize: 11, fontWeight: '900', color: '#fff', backgroundColor: '#8E6CEF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', letterSpacing: 1 },
});

const t = StyleSheet.create({
  sheet: { backgroundColor: '#F2F2F7', padding: 20, paddingBottom: 36, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  store: { fontSize: 20, fontWeight: '800', color: '#000' },
  cancel: { fontSize: 17, color: '#0A84FF', fontWeight: '600' },
  banner: { backgroundColor: '#EEE7FF', borderRadius: 10, padding: 10, marginTop: 12 },
  bannerT: { color: '#5B3FC4', fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 14, backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  icon: { width: 60, height: 60, borderRadius: 14, backgroundColor: '#EAF5FF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontSize: 16, fontWeight: '700', color: '#000' },
  dev: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  sub: { fontSize: 13, color: '#3C3C43', marginTop: 2 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 10 },
  priceL: { fontSize: 16, color: '#3C3C43' },
  price: { fontSize: 16, fontWeight: '800', color: '#000' },
  fine: { fontSize: 12, color: '#8E8E93', marginTop: 10, lineHeight: 16 },
  state: { height: 58, marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  stateT: { fontSize: 17, fontWeight: '700', color: '#000' },
});
