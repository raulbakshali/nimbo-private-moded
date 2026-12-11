import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Cloud from '../Cloud';
import * as Billing from '../billing';
import type { Sub } from '../billing';
import { SUPPORT_EMAIL } from '../config';
import { openSupport, useLegal } from '../Legal';
import { Strings } from '../i18n';
import * as Reminders from '../reminders';
import LanguagePicker from '../LanguagePicker';
import { fmt, Profile } from '../store';
import { C, R } from '../theme';
import { Bouncy, Card, Chip, st } from '../ui';

type Props = {
  s: Strings;
  profile: Profile;
  sub: Sub;
  note: string;
  onChange: (p: Partial<Profile>) => void;
  onReset: () => void;
  onPremium: () => void;
  onManage: () => void;
  onRestore: () => void;
  onFastForward: () => void;
  onWardrobe: () => void;
};

/** Reminders: switch, how often, awake hours, quiet after goal, + proof they are queued and a test button. */
function RemindersCard({ s, profile, onChange }: { s: Strings; profile: Profile; onChange: (p: Partial<Profile>) => void }) {
  const on = profile.reminders;
  const every = profile.remindEvery ?? 120;
  const wake = profile.wakeHour ?? 9;
  const sleep = profile.sleepHour ?? 21;
  const quiet = profile.quietAfterGoal ?? true;
  const [next, setNext] = useState<Date | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    // read back what the phone has really queued (after the scheduler had a moment)
    const id = setTimeout(() => Reminders.nextQueued().then(setNext), 900);
    return () => clearTimeout(id);
  }, [on, every, wake, sleep, quiet]);
  const perDay = Reminders.slotsFor(every, wake, sleep).length;
  const hh = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;
  const label = (m: number) => (m % 60 === 0 ? `${m / 60} ${s.hShort}` : `${m} ${s.minShort}`);
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: C.ink }}>🔔 {s.reminders}</Text>
        <Switch value={on} onValueChange={(v) => onChange({ reminders: v })} trackColor={{ true: C.water, false: C.line }} thumbColor="#fff" />
      </View>
      {on && (
        <>
          <Text style={[z.label, { marginTop: 14 }]}>{s.remindEvery}</Text>
          <View style={z.row}>
            {[60, 90, 120, 180].map((m) => (
              <Chip key={m} label={label(m)} active={every === m} onPress={() => onChange({ remindEvery: m })} />
            ))}
          </View>
          <Text style={[z.label, { marginTop: 14 }]}>{s.remindHours}</Text>
          <View style={z.hours}>
            <HourStep icon="🌅" value={wake} min={5} max={Math.min(12, sleep - 2)} onChange={(v) => onChange({ wakeHour: v })} fmt={hh} />
            <Text style={{ color: C.sub, fontWeight: '900' }}>→</Text>
            <HourStep icon="🌙" value={sleep} min={Math.max(17, wake + 2)} max={24} onChange={(v) => onChange({ sleepHour: v })} fmt={hh} />
          </View>
          <Pressable onPress={() => onChange({ quietAfterGoal: !quiet })} style={z.quiet}>
            <View style={[z.box, quiet && { backgroundColor: C.water, borderColor: C.water }]}>{quiet && <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>}</View>
            <Text style={{ flex: 1, fontSize: 15, color: C.ink, fontWeight: '600' }}>🤫 {s.quietAfterGoal}</Text>
          </Pressable>
          <Text style={z.remInfo}>
            {fill(s.remindPerDay, { n: perDay })}
            {Reminders.supported && next ? ` · ${s.remindNext} ${next.getHours().toString().padStart(2, '0')}:${next.getMinutes().toString().padStart(2, '0')} ✓` : ''}
          </Text>
        </>
      )}
      {Reminders.supported ? (
        <Bouncy
          onPress={async () => {
            const ok = await Reminders.sendTest(profile.lang);
            setMsg(ok ? s.remindTestSent : s.remindDenied);
          }}
          style={z.remBtn}
        >
          <Text style={z.remBtnT}>🔔 {s.remindTest}</Text>
        </Bouncy>
      ) : (
        <Text style={z.remInfo}>📱 {s.remindPhoneOnly}</Text>
      )}
      {!!msg && <Text style={[z.remInfo, { color: C.green, fontWeight: '800' }]}>{msg}</Text>}
    </Card>
  );
}

function HourStep({ icon, value, min, max, onChange, fmt: f }: { icon: string; value: number; min: number; max: number; onChange: (v: number) => void; fmt: (h: number) => string }) {
  return (
    <View style={z.hourBox}>
      <Pressable onPress={() => value > min && onChange(value - 1)} hitSlop={8} style={z.hBtn}>
        <Text style={z.hBtnT}>−</Text>
      </Pressable>
      <Text style={z.hourT}>
        {icon} {f(value)}
      </Text>
      <Pressable onPress={() => value < max && onChange(value + 1)} hitSlop={8} style={z.hBtn}>
        <Text style={z.hBtnT}>+</Text>
      </Pressable>
    </View>
  );
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const fmtDate = (ms: number | undefined, lang: string) => {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return new Date(ms).toLocaleDateString();
  }
};

export default function Settings({ s, profile, sub, note, onChange, onReset, onPremium, onManage, onRestore, onFastForward, onWardrobe }: Props) {
  const [arm, setArm] = useState(false);
  const price = Billing.usePrices();
  const legal = useLegal(s);
  const step = profile.unit === 'ml' ? 50 : 59.15; // 2 oz
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 12 }}>
      <Text style={st.h2}>{s.settings}</Text>

      {sub.active ? (
        <Card style={{ borderWidth: 3, borderColor: C.sun }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={z.proT}>✨ {s.premiumActive}</Text>
              <Text style={z.proS}>
                {sub.plan === 'monthly' ? s.monthly : s.yearly} · {sub.plan === 'yearly' ? price.yearly : price.monthly} {sub.plan === 'yearly' ? s.perYear : s.perMonth}
              </Text>
              <Text style={z.proS}>
                {sub.trial ? s.trialUntil : sub.willRenew ? s.renewsOn : s.endsOn}: {fmtDate(sub.renewsAt, profile.lang)}
              </Text>
            </View>
            <Cloud progress={1} size={0.3} look={profile.look} still />
          </View>
          <View style={z.proBtns}>
            <Bouncy onPress={onManage} style={z.proBtn}>
              <Text style={[z.proBtnT, sub.willRenew && Billing.mode === 'test' && { color: C.danger }]}>
                {Billing.mode === 'store' ? s.manageSub : sub.willRenew ? s.cancelSub : s.resumeSub}
              </Text>
            </Bouncy>
            {Billing.mode === 'test' && (
              <Bouncy onPress={onFastForward} style={z.proBtn}>
                <Text style={[z.proBtnT, { color: '#8E6CEF' }]}>⏩ {s.skipRenewal}</Text>
              </Bouncy>
            )}
          </View>
        </Card>
      ) : (
        <Bouncy onPress={onPremium} style={z.premium}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900' }}>✨ {s.premium}</Text>
            <Text style={{ color: '#FFF6E5', marginTop: 4, fontWeight: '600' }}>{s.premiumSub}</Text>
          </View>
          <Cloud progress={1} size={0.32} look={{ head: 'crown', face: 'none', neck: 'none' }} still />
        </Bouncy>
      )}
      {!!note && <Text style={z.note}>{note}</Text>}

      <Bouncy onPress={onWardrobe}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: C.ink }}>👕 {s.wardrobe}</Text>
          <Text style={{ fontSize: 15, fontWeight: '700', color: C.sub, maxWidth: 170 }} numberOfLines={1}>
            {[profile.look.head, profile.look.face, profile.look.neck].filter((x) => x !== 'none').map((x) => s.items[x]).join(' · ') || s.natural} ›
          </Text>
        </Card>
      </Bouncy>

      <Card>
        <Text style={z.label}>{s.dailyGoal}</Text>
        <View style={z.stepper}>
          <Bouncy onPress={() => onChange({ goalMl: Math.max(800, Math.round(profile.goalMl - step)) })} style={z.round}>
            <Text style={z.roundT}>−</Text>
          </Bouncy>
          <Text style={z.big}>{fmt(profile.goalMl, profile.unit)}</Text>
          <Bouncy onPress={() => onChange({ goalMl: Math.min(6000, Math.round(profile.goalMl + step)) })} style={z.round}>
            <Text style={z.roundT}>+</Text>
          </Bouncy>
        </View>
      </Card>

      <Card>
        <Text style={z.label}>{s.language}</Text>
        <View style={z.row}>
          <LanguagePicker s={s} lang={profile.lang} onChange={(l) => onChange({ lang: l })} />
        </View>
        <Text style={[z.label, { marginTop: 16 }]}>{s.unit}</Text>
        <View style={z.row}>
          <Chip label="ml" active={profile.unit === 'ml'} onPress={() => onChange({ unit: 'ml' })} />
          <Chip label="oz" active={profile.unit === 'oz'} onPress={() => onChange({ unit: 'oz' })} />
        </View>
      </Card>

      <RemindersCard s={s} profile={profile} onChange={onChange} />

      <Card style={{ paddingVertical: 6 }}>
        <Text style={[z.label, { marginTop: 10, marginBottom: 2 }]}>{s.legalTitle}</Text>
        {(
          [
            ['🔒', s.privacyPolicy, () => legal.open('privacy')],
            ['📄', s.termsOfUse, () => legal.open('terms')],
            ...(SUPPORT_EMAIL ? [['✉️', s.contactSupport, openSupport]] : []),
          ] as [string, string, () => void][]
        ).map(([icon, label, go], i) => (
          <Pressable key={label} onPress={go} style={[z.legalRow, i > 0 && z.legalLine]} accessibilityRole="link">
            <Text style={{ fontSize: 17 }}>{icon}</Text>
            <Text style={z.legalT}>{label}</Text>
            <Text style={z.legalArrow}>›</Text>
          </Pressable>
        ))}
        {legal.sheet}
      </Card>

      <Pressable
        onPress={() => {
          if (arm) {
            setArm(false);
            onReset();
          } else setArm(true);
        }}
        style={z.reset}
      >
        <Text style={{ color: C.danger, fontWeight: '800', fontSize: 16 }}>{arm ? s.resetConfirm : s.reset}</Text>
      </Pressable>
      <Pressable onPress={onRestore} style={{ alignItems: 'center', padding: 6 }}>
        <Text style={{ color: C.waterDeep, fontWeight: '700' }}>{s.restore}</Text>
      </Pressable>
      <Text style={{ textAlign: 'center', color: C.sub, fontSize: 12, paddingHorizontal: 12 }}>{s.notMedical}</Text>
      <Text style={{ textAlign: 'center', color: C.sub, fontSize: 12 }}>
        Nimbo v2.3 · {Billing.mode === 'test' ? s.testMode : Billing.mode === 'store' ? 'Store' : 'Store off'} · 💧
      </Text>
    </ScrollView>
  );
}

const z = StyleSheet.create({
  legalRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  legalLine: { borderTopWidth: 1, borderTopColor: C.line },
  legalT: { flex: 1, fontSize: 16, fontWeight: '700', color: C.ink },
  legalArrow: { fontSize: 22, color: C.sub, fontWeight: '700' },
  premium: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.sun, borderRadius: R.lg, padding: 18, paddingRight: 8 },
  hours: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  hourBox: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F4F8FC', borderRadius: R.md, paddingHorizontal: 6, height: 46 },
  hBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  hBtnT: { fontSize: 18, fontWeight: '900', color: C.waterDeep, marginTop: -1 },
  hourT: { fontSize: 15, fontWeight: '800', color: C.ink },
  quiet: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  remInfo: { fontSize: 13.5, color: C.sub, fontWeight: '600', marginTop: 8 },
  remBtn: { marginTop: 10, backgroundColor: '#F4F8FC', borderRadius: R.md, paddingVertical: 11, alignItems: 'center' },
  remBtnT: { fontSize: 15, fontWeight: '800', color: C.waterDeep },
  proT: { fontSize: 19, fontWeight: '900', color: C.ink },
  proS: { fontSize: 14, color: C.sub, fontWeight: '600', marginTop: 3 },
  proBtns: { gap: 8, marginTop: 12 },
  proBtn: { backgroundColor: '#F4F8FC', borderRadius: R.md, paddingVertical: 12, alignItems: 'center' },
  proBtnT: { fontSize: 15, fontWeight: '800', color: C.waterDeep },
  note: { textAlign: 'center', color: '#B97A1E', fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '800', color: C.sub, textTransform: 'uppercase', letterSpacing: 0.8 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  round: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E3F2FF', alignItems: 'center', justifyContent: 'center' },
  roundT: { fontSize: 26, fontWeight: '800', color: C.waterDeep, marginTop: -2 },
  big: { fontSize: 26, fontWeight: '900', color: C.ink },
  reset: { alignItems: 'center', padding: 16, borderRadius: R.lg, borderWidth: 2, borderColor: '#FFD9D9', backgroundColor: '#FFF6F6', marginTop: 8 },
});
