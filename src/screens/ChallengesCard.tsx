import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CHALLENGES, ChallengeId, DAYS, status } from '../challenges';
import { DrinkIcon } from '../Drinks';
import { Strings } from '../i18n';
import { DrinkId, State } from '../store';
import { C, R } from '../theme';
import { Bouncy, Card, st } from '../ui';

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

type Props = {
  s: Strings;
  state: State;
  premium: boolean;
  onStart: (id: ChallengeId) => void;
  onStop: () => void;
  onInvite: (id: ChallengeId) => void;
  onLocked: () => void;
};

/** 7-day challenges: the running one with its 7 days, or the list to pick from. */
export default function ChallengesCard({ s, state, premium, onStart, onStop, onInvite, onLocked }: Props) {
  const [arm, setArm] = useState(false);
  const cur = status(state);
  const running = cur && !state.challenge?.doneAt;

  return (
    <View>
      <Text style={[st.h2, { fontSize: 20, marginTop: 22, marginBottom: 10 }]}>🗓️ {s.challenges7}</Text>

      {running && cur ? (
        <Card style={{ borderWidth: 2.5, borderColor: cur.def.color + '55' }}>
          <View style={x.head}>
            <View style={[x.icon, { backgroundColor: cur.def.color + '22' }]}>
              <Text style={{ fontSize: 26 }}>{cur.def.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={x.name}>{s.chl[cur.def.id][0]}</Text>
              <Text style={[x.sub, { color: cur.failed ? C.danger : cur.def.color }]}>
                {cur.failed ? s.chMissed : fill(s.chActive, { n: cur.dayNumber })}
              </Text>
            </View>
          </View>

          <View style={x.days}>
            {cur.days.map((d, i) => {
              const done = d.state === 'done' || d.state === 'todayDone';
              const missed = d.state === 'missed';
              const today = d.state === 'today' || d.state === 'todayDone';
              return (
                <View key={d.key} style={{ alignItems: 'center', gap: 4 }}>
                  <View
                    style={[
                      x.day,
                      done && { backgroundColor: cur.def.color, borderColor: cur.def.color },
                      missed && { backgroundColor: '#FFECEC', borderColor: '#FFC9C9' },
                      today && !done && { borderColor: cur.def.color, borderWidth: 2.5 },
                    ]}
                  >
                    <Text style={[x.dayT, done && { color: '#fff' }, missed && { color: C.danger }]}>{done ? '✓' : missed ? '✕' : i + 1}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          {cur.def.banned.length > 0 && !cur.failed && (
            <View style={x.banned}>
              <Text style={x.bannedT}>🚫 {s.chBanned}</Text>
              {cur.def.banned.map((b) => (
                <View key={b} style={x.bannedIcon}>
                  <DrinkIcon id={b as DrinkId} size={22} />
                </View>
              ))}
            </View>
          )}

          <View style={x.btns}>
            {cur.failed ? (
              <Bouncy onPress={() => onStart(cur.def.id)} style={[x.btn, { backgroundColor: cur.def.color }]} grow>
                <Text style={[x.btnT, { color: '#fff' }]}>↻ {s.chRestart}</Text>
              </Bouncy>
            ) : (
              <Bouncy onPress={() => onInvite(cur.def.id)} style={[x.btn, { backgroundColor: cur.def.color + '1F' }]} grow>
                <Text style={[x.btnT, { color: cur.def.color }]}>👋 {s.chInvite}</Text>
              </Bouncy>
            )}
            <Pressable
              onPress={() => {
                if (arm) {
                  setArm(false);
                  onStop();
                } else setArm(true);
              }}
              style={[x.btn, { backgroundColor: arm ? C.danger : '#F4F7FA', paddingHorizontal: 14 }]}
            >
              <Text style={[x.btnT, { color: arm ? '#fff' : C.sub }]}>{arm ? s.chGiveUpQ : s.chGiveUp}</Text>
            </Pressable>
          </View>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {CHALLENGES.map((d) => {
            const locked = d.premium && !premium;
            const done = (state.challengesDone ?? []).includes(d.id);
            return (
              <Bouncy key={d.id} onPress={() => (locked ? onLocked() : onStart(d.id))} style={x.pick}>
                <View style={[x.icon, { backgroundColor: d.color + '22' }]}>
                  <Text style={{ fontSize: 26 }}>{d.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={x.name}>
                    {s.chl[d.id][0]} {done ? '🏅' : ''}
                  </Text>
                  <Text style={x.desc}>{s.chl[d.id][1]}</Text>
                </View>
                <View style={[x.start, { backgroundColor: locked ? C.ink : d.color }]}>
                  <Text style={x.startT}>{locked ? '🔒 PRO' : s.chStart}</Text>
                </View>
              </Bouncy>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** Small strip on Home while a challenge runs. */
export function ChallengeStrip({ s, state, onPress }: { s: Strings; state: State; onPress: () => void }) {
  const cur = status(state);
  if (!cur || state.challenge?.doneAt) return null;
  return (
    <Bouncy onPress={onPress} style={[x.strip, { borderColor: cur.def.color + '55' }]}>
      <Text style={{ fontSize: 20 }}>{cur.def.emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={x.stripT} numberOfLines={1}>
          {s.chl[cur.def.id][0]}
        </Text>
        <Text style={[x.stripS, { color: cur.failed ? C.danger : cur.def.color }]}>{cur.failed ? s.chMissed : fill(s.chActive, { n: cur.dayNumber })}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {cur.days.map((d) => (
          <View
            key={d.key}
            style={[
              x.dot,
              (d.state === 'done' || d.state === 'todayDone') && { backgroundColor: cur.def.color },
              d.state === 'missed' && { backgroundColor: '#FFB3B3' },
              d.state === 'today' && { borderWidth: 2, borderColor: cur.def.color },
            ]}
          />
        ))}
      </View>
    </Bouncy>
  );
}

export { DAYS };

const x = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '900', color: C.ink },
  sub: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  desc: { fontSize: 13, fontWeight: '600', color: C.sub, marginTop: 2 },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  day: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: C.line, backgroundColor: '#F6FAFE', alignItems: 'center', justifyContent: 'center' },
  dayT: { fontSize: 14, fontWeight: '900', color: C.sub },
  banned: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, flexWrap: 'wrap' },
  bannedT: { fontSize: 13, fontWeight: '800', color: C.sub },
  bannedIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#FFF1F1', alignItems: 'center', justifyContent: 'center', opacity: 0.85 },
  btns: { flexDirection: 'row', gap: 8, marginTop: 16 },
  btn: { borderRadius: R.md, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontSize: 14.5, fontWeight: '900' },
  pick: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.lg, padding: 14 },
  start: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill },
  startT: { color: '#fff', fontSize: 13, fontWeight: '900' },
  strip: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, backgroundColor: '#fff', borderRadius: R.md, paddingVertical: 10, paddingHorizontal: 12, borderWidth: 2 },
  stripT: { fontSize: 14.5, fontWeight: '900', color: C.ink },
  stripS: { fontSize: 12.5, fontWeight: '800', marginTop: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E6EEF6' },
});
