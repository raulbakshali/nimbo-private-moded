import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Cloud from '../Cloud';
import { STRINGS } from '../i18n';
import LanguagePicker from '../LanguagePicker';
import { LegalAgree } from '../Legal';
import { calcGoal, fmt, Profile } from '../store';
import { C, R } from '../theme';
import { Bouncy, Button, Card, Chip, st } from '../ui';

export default function Onboarding({ profile, onDone, askPermission }: { profile: Profile; onDone: (p: Profile) => void; askPermission: () => Promise<boolean> }) {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(profile);
  const s = STRINGS[p.lang];
  const goal = calcGoal(p.weightKg, p.activity, p.hot);
  const set = (patch: Partial<Profile>) => setP((o) => ({ ...o, ...patch }));
  const steps = 6;
  // Nimbo fills a little more at each step — the onboarding itself "waters" him
  const fill = [0.12, 0.3, 0.5, 0.7, 0.85, 1][step];

  const next = () => (step < steps - 1 ? setStep(step + 1) : onDone({ ...p, goalMl: goal, onboarded: true }));

  return (
    <ScrollView contentContainerStyle={o.wrap} bounces={false}>
      <View style={o.dots}>
        {Array.from({ length: steps }).map((_, i) => (
          <View key={i} style={[o.dot, i <= step && { backgroundColor: C.water, width: i === step ? 26 : 10 }]} />
        ))}
      </View>

      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <Cloud progress={fill} size={step === 0 ? 1.1 : 0.8} />
      </View>

      {step === 0 && (
        <View style={o.block}>
          <Text style={st.h1}>{s.hi}</Text>
          <Text style={[st.sub, { marginTop: 10 }]}>{s.hiSub}</Text>
          <View style={o.row}>
            <LanguagePicker s={s} lang={p.lang} onChange={(l) => set({ lang: l })} />
          </View>
        </View>
      )}

      {step === 1 && (
        <View style={o.block}>
          <Text style={st.h1}>{s.unitQ}</Text>
          <View style={o.row}>
            <Chip label="ml" active={p.unit === 'ml'} onPress={() => set({ unit: 'ml' })} style={{ minWidth: 100, alignItems: 'center' }} />
            <Chip label="oz" active={p.unit === 'oz'} onPress={() => set({ unit: 'oz' })} style={{ minWidth: 100, alignItems: 'center' }} />
          </View>
        </View>
      )}

      {step === 2 && (
        <View style={o.block}>
          <Text style={st.h1}>{s.aboutYou}</Text>
          <Text style={[st.sub, { marginTop: 6 }]}>{s.aboutSub}</Text>
          <Card style={{ marginTop: 18, width: '100%' }}>
            <Text style={o.label}>{s.weight}</Text>
            <View style={o.stepper}>
              <Bouncy onPress={() => set({ weightKg: Math.max(30, p.weightKg - 1) })} style={o.round}>
                <Text style={o.roundT}>−</Text>
              </Bouncy>
              <Text style={o.big}>{p.weightKg} kg</Text>
              <Bouncy onPress={() => set({ weightKg: Math.min(200, p.weightKg + 1) })} style={o.round}>
                <Text style={o.roundT}>+</Text>
              </Bouncy>
            </View>
            <Text style={[o.label, { marginTop: 16 }]}>{s.activity}</Text>
            {[s.actLow, s.actMid, s.actHigh].map((a, i) => (
              <Chip key={i} label={a} active={p.activity === i} onPress={() => set({ activity: i as 0 | 1 | 2 })} style={{ marginTop: 8 }} />
            ))}
            <Pressable onPress={() => set({ hot: !p.hot })} style={o.check}>
              <View style={[o.box, p.hot && { backgroundColor: C.sun, borderColor: C.sun }]}>{p.hot && <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>}</View>
              <Text style={{ fontSize: 16, color: C.ink, fontWeight: '600' }}>☀️ {s.climateHot}</Text>
            </Pressable>
          </Card>
        </View>
      )}

      {step === 3 && (
        <View style={o.block}>
          <Text style={st.h1}>{s.goalTitle}</Text>
          <Text style={o.goal}>{fmt(goal, p.unit)}</Text>
          <Text style={st.sub}>{s.goalSub}</Text>
        </View>
      )}

      {step === 4 && (
        <View style={o.block}>
          <Text style={st.h1}>🔔 {s.remindTitle}</Text>
          <Text style={[st.sub, { marginTop: 10 }]}>{s.remindSub}</Text>
        </View>
      )}

      {step === 5 && (
        <View style={o.block}>
          <Text style={st.h1}>🎉 {s.planReady}</Text>
          <Card style={{ marginTop: 16, width: '100%', gap: 12 }}>
            {[
              ['💧', fill2(s.planGoal, { g: fmt(goal, p.unit) })],
              ['🔔', p.reminders ? s.planRemind : s.planRemindOff],
              ['☁️', s.planBulud],
              ['🏅', s.planBadges],
            ].map(([icon, text]) => (
              <View key={icon} style={o.planRow}>
                <View style={o.planIcon}>
                  <Text style={{ fontSize: 18 }}>{icon}</Text>
                </View>
                <Text style={o.planT}>{text}</Text>
                <Text style={o.planTick}>✓</Text>
              </View>
            ))}
          </Card>
          <Text style={{ color: C.sub, fontSize: 12, textAlign: 'center', marginTop: 12, paddingHorizontal: 8 }}>{s.notMedical}</Text>
        </View>
      )}

      <View style={{ flex: 1 }} />
      <View style={{ width: '100%', gap: 6 }}>
        {step === 4 ? (
          <>
            <Button
              title={s.remindOn}
              onPress={async () => {
                const ok = await askPermission();
                set({ reminders: ok });
                setStep(5);
              }}
            />
            <Button
              title={s.remindLater}
              kind="ghost"
              onPress={() => {
                set({ reminders: false });
                setStep(5);
              }}
            />
          </>
        ) : step === 5 ? (
          <Button title={s.letsGo} onPress={() => onDone({ ...p, goalMl: goal, onboarded: true })} />
        ) : (
          <>
            <Button title={step === 0 ? s.start : s.next} onPress={next} />
            {step === 0 && <LegalAgree s={s} />}
            {step > 0 && <Button title={s.back} kind="ghost" onPress={() => setStep(step - 1)} />}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const fill2 = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

const o = StyleSheet.create({
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#E3F2FF', alignItems: 'center', justifyContent: 'center' },
  planT: { flex: 1, fontSize: 15.5, fontWeight: '700', color: C.ink },
  planTick: { fontSize: 17, fontWeight: '900', color: C.green },
  wrap: { flexGrow: 1, padding: 24, paddingTop: 20, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center', marginBottom: 4 },
  dot: { height: 10, width: 10, borderRadius: 5, backgroundColor: C.line },
  block: { width: '100%', alignItems: 'center' },
  row: { flexDirection: 'row', gap: 10, marginTop: 22, justifyContent: 'center', flexWrap: 'wrap' },
  label: { fontSize: 14, fontWeight: '800', color: C.sub, textTransform: 'uppercase', letterSpacing: 0.8 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#E3F2FF', alignItems: 'center', justifyContent: 'center' },
  roundT: { fontSize: 28, fontWeight: '800', color: C.waterDeep, marginTop: -2 },
  big: { fontSize: 30, fontWeight: '900', color: C.ink },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  goal: { fontSize: 54, fontWeight: '900', color: C.waterDeep, marginVertical: 12 },
});
