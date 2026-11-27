import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { Badge, BADGES, BadgeId, progress } from '../badges';
import type { ChallengeId } from '../challenges';
import ChallengesCard from './ChallengesCard';
import Cloud from '../Cloud';
import { AnyDrinkIcon, resolveDrink } from '../Drinks';
import { Strings } from '../i18n';
import { NO_LOOK } from '../Outfits';
import { dayKey, dayTotal, Entry, fmt, goalFor, HYDRATION, State, streaks } from '../store';
import { C, R } from '../theme';
import { Bouncy, Button, Card, st, tap } from '../ui';

type Props = {
  s: Strings;
  state: State;
  premium: boolean;
  onLocked: () => void;
  onTryReward: (slot: string, item: string) => void;
  onStartChallenge: (id: ChallengeId) => void;
  onStopChallenge: () => void;
  onInvite: (id: ChallengeId) => void;
  onShareWeek: (totalMl: number, avgMl: number, goalsHit: number) => void;
};
type Range = 'week' | 'month';

const fill = (t: string, vars: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

function daysBack(n: number, offset = 0) {
  return Array.from({ length: n }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - offset - (n - 1 - i));
    return d;
  });
}

export default function Stats({ s, state, premium, onLocked, onTryReward, onStartChallenge, onStopChallenge, onInvite, onShareWeek }: Props) {
  const [range, setRange] = useState<Range>('week');
  const [sel, setSel] = useState<string | null>(null);
  const [badge, setBadge] = useState<Badge | null>(null);
  const unit = state.profile.unit;

  // ----- period data
  const week = daysBack(7);
  const monthDays = useMemo(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const n = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: n }).map((_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1));
  }, []);
  const period = range === 'week' ? week : monthDays.filter((d) => d <= new Date());
  const prev = range === 'week' ? daysBack(7, 7) : (() => {
    const now = new Date();
    const n = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    return Array.from({ length: Math.min(n, now.getDate()) }).map((_, i) => new Date(now.getFullYear(), now.getMonth() - 1, i + 1));
  })();
  const sum = (ds: Date[]) => ds.reduce((a, d) => a + dayTotal(state.logs[dayKey(d)]), 0);
  const total = sum(period);
  const prevTotal = sum(prev);
  const change = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null;
  const logged = period.filter((d) => dayTotal(state.logs[dayKey(d)]) > 0);
  const avg = logged.length ? Math.round(total / logged.length) : 0;
  const { cur, best, goalsHit } = streaks(state);

  // ----- drink mix
  const entries: Entry[] = period.flatMap((d) => state.logs[dayKey(d)] ?? []);
  const mixMap: Record<string, number> = {};
  for (const e of entries) mixMap[e.drink] = (mixMap[e.drink] ?? 0) + e.ml * (e.h ?? HYDRATION[e.drink as keyof typeof HYDRATION] ?? 1);
  const mix = Object.entries(mixMap)
    .map(([id, ml]) => ({ id, ml, v: resolveDrink(id, s, state.customDrinks) }))
    .sort((a, b) => b.ml - a.ml);
  const mixTotal = mix.reduce((a, m) => a + m.ml, 0);

  // ----- selected day detail
  const selDate = sel ? period.concat(monthDays).find((d) => dayKey(d) === sel) : null;
  const selTotal = sel ? dayTotal(state.logs[sel]) : 0;
  const selGoal = sel ? goalFor(state, sel) : 1;

  const prog = progress(state);
  const earnedCount = BADGES.filter((b) => state.badges[b.id]).length;

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 40 }}>
      <View style={x.head}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={st.h2}>{s.stats}</Text>
          <Pressable onPress={() => onShareWeek(total, avg, goalsHit)} hitSlop={8} style={x.shareBtn} accessibilityLabel={s.share}>
            <Text style={{ fontSize: 15 }}>📤</Text>
          </Pressable>
        </View>
        <View style={x.seg}>
          {(['week', 'month'] as Range[]).map((r) => (
            <Pressable
              key={r}
              onPress={() => {
                tap();
                setRange(r);
                setSel(null);
              }}
              style={[x.segBtn, range === r && x.segOn]}
            >
              <Text style={[x.segT, range === r && { color: C.ink }]}>{r === 'week' ? s.weekTab : s.monthTab}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* summary */}
      <Card style={[x.hero]}>
        <Text style={x.label}>{range === 'week' ? s.totalWeek : s.totalMonth}</Text>
        <Text style={x.big}>{(total / 1000).toFixed(1)} L</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
          <Text style={x.sub}>🥛 {fill(s.glassesEq, { n: Math.round(total / 250) })}</Text>
          {change !== null && (
            <View style={[x.pill, { backgroundColor: change >= 0 ? '#E3F7EE' : '#FFECEC' }]}>
              <Text style={[x.pillT, { color: change >= 0 ? '#1E9E6A' : C.danger }]}>
                {change >= 0 ? '▲' : '▼'} {fill(range === 'week' ? s.vsLastWeek : s.vsLastMonth, { p: `${Math.abs(change)}%` })}
              </Text>
            </View>
          )}
        </View>
      </Card>

      {/* chart */}
      <Card style={{ marginTop: 12 }}>
        {range === 'week' ? (
          <WeekGlasses s={s} days={week} state={state} sel={sel} onSel={setSel} />
        ) : (
          <MonthDrops s={s} days={monthDays} state={state} sel={sel} onSel={setSel} />
        )}
        <View style={x.detail}>
          {selDate ? (
            <Text style={x.detailT}>
              {selDate.toLocaleDateString(state.profile.lang, { weekday: 'short', day: 'numeric', month: 'short' })} · {fmt(selTotal, unit)} ·{' '}
              <Text style={{ color: selTotal >= selGoal ? C.green : C.waterDeep }}>{Math.round((selTotal / selGoal) * 100)}%</Text>
              {selTotal >= selGoal ? ' ⭐' : ''}
            </Text>
          ) : (
            <Text style={[x.detailT, { color: C.sub, fontWeight: '600' }]}>👆 {s.tapDay}</Text>
          )}
        </View>
      </Card>

      {/* tiles */}
      <View style={x.grid}>
        <Tile icon="📈" value={unit === 'ml' ? `${(avg / 1000).toFixed(1)} L` : fmt(avg, unit)} label={s.avg} />
        <Tile icon="🔥" value={`${cur}`} label={s.streak} />
        <Tile icon="🏆" value={`${best}`} label={s.best} />
        <Tile icon="🎯" value={`${goalsHit}`} label={s.goalsHit} />
      </View>

      {/* drink mix */}
      <Card style={{ marginTop: 12 }}>
        <Text style={[x.cardTitle]}>🥤 {s.drinkMix}</Text>
        {mixTotal === 0 ? (
          <Text style={[x.sub, { marginTop: 6 }]}>{s.noDrinksYet}</Text>
        ) : (
          <>
            <View style={x.stack}>
              {mix.map((m) => (
                <View key={m.id} style={{ flex: m.ml, backgroundColor: m.v.color }} />
              ))}
            </View>
            {mix.slice(0, 6).map((m) => (
              <View key={m.id} style={x.mixRow}>
                <View style={[x.mixIcon, { backgroundColor: m.v.tint }]}>
                  <AnyDrinkIcon id={m.id} customs={state.customDrinks} size={26} />
                </View>
                <Text style={x.mixName} numberOfLines={1}>
                  {m.v.name}
                </Text>
                <Text style={x.mixMl}>{fmt(m.ml, unit)}</Text>
                <Text style={[x.mixPct, { color: m.v.color }]}>{Math.round((m.ml / mixTotal) * 100)}%</Text>
              </View>
            ))}
          </>
        )}
      </Card>

      <ChallengesCard
        s={s}
        state={state}
        premium={premium}
        onStart={onStartChallenge}
        onStop={onStopChallenge}
        onInvite={onInvite}
        onLocked={onLocked}
      />

      {/* badges */}
      <View style={x.badgeHead}>
        <Text style={[st.h2, { fontSize: 20 }]}>🏅 {s.badges}</Text>
        <Text style={x.badgeCount}>
          {earnedCount}/{BADGES.length}
        </Text>
      </View>
      <View style={x.badgeGrid}>
        {BADGES.map((b) => (
          <Pressable key={b.id} onPress={() => setBadge(b)} style={x.badgeCell} accessibilityLabel={s.ch[b.id][0]}>
            <BadgeMedal b={b} value={prog[b.id]} earned={!!state.badges[b.id]} locked={b.premium && !premium} />
            <Text style={x.badgeName} numberOfLines={1}>
              {s.ch[b.id][0]}
            </Text>
          </Pressable>
        ))}
      </View>

      <BadgeSheet
        s={s}
        b={badge}
        value={badge ? prog[badge.id] : 0}
        earnedAt={badge ? state.badges[badge.id] : undefined}
        locked={!!badge && badge.premium && !premium}
        lang={state.profile.lang}
        onClose={() => setBadge(null)}
        onLocked={() => {
          setBadge(null);
          onLocked();
        }}
        onTry={(slot, item) => {
          setBadge(null);
          onTryReward(slot, item);
        }}
      />
    </ScrollView>
  );
}

function Tile({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <Card style={x.tile}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={x.tileV} numberOfLines={1}>
        {value}
      </Text>
      <Text style={x.tileL} numberOfLines={2}>
        {label}
      </Text>
    </Card>
  );
}

/** Week chart: every day is a glass that fills with water. */
function WeekGlasses({ s, days, state, sel, onSel }: { s: Strings; days: Date[]; state: State; sel: string | null; onSel: (k: string) => void }) {
  const H = 150;
  const data = days.map((d) => {
    const k = dayKey(d);
    return { k, d, total: dayTotal(state.logs[k]), goal: goalFor(state, k) };
  });
  const max = Math.max(...data.map((x) => Math.max(x.total, x.goal * 1.15)), 1);
  const goalY = (state.profile.goalMl / max) * H;
  const today = dayKey();
  return (
    <View>
      <View style={{ height: H + 22, justifyContent: 'flex-end' }}>
        <View style={[x.goalLine, { bottom: goalY }]} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' }}>
          {data.map((it) => {
            const h = Math.max(4, (it.total / max) * H);
            const hit = it.total >= it.goal;
            const on = sel === it.k;
            return (
              <Pressable key={it.k} onPress={() => onSel(it.k)} style={{ alignItems: 'center', width: 38 }} hitSlop={4}>
                <Text style={{ fontSize: 13, height: 18 }}>{hit ? '⭐' : ''}</Text>
                <View style={[x.glass, { height: H }, on && { borderColor: C.waterDeep }]}>
                  <View style={[x.water, { height: it.total ? h : 0, backgroundColor: hit ? C.water : '#9CD0FF' }]}>
                    <View style={x.waterTop} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 6 }}>
        {data.map((it) => (
          <Text key={it.k} style={[x.dayL, it.k === today && { color: C.ink, fontWeight: '900' }]}>
            {s.days[it.d.getDay()]}
          </Text>
        ))}
      </View>
    </View>
  );
}

const DROP = 'M 16 2 C 16 2 4 15 4 23 A 12 12 0 0 0 28 23 C 28 15 16 2 16 2 Z';

/** Month view: a calendar of water drops, each filled by how much you drank that day. */
function MonthDrops({ s, days, state, sel, onSel }: { s: Strings; days: Date[]; state: State; sel: string | null; onSel: (k: string) => void }) {
  const lead = days[0].getDay(); // Sunday-first, matching s.days
  const today = new Date();
  const cells: (Date | null)[] = [...Array.from({ length: lead }).map(() => null), ...days];
  return (
    <View>
      <View style={x.calRow}>
        {s.days.map((d, i) => (
          <Text key={i} style={x.calHead}>
            {d}
          </Text>
        ))}
      </View>
      <View style={x.calGrid}>
        {cells.map((d, i) => {
          if (!d) return <View key={'e' + i} style={x.calCell} />;
          const k = dayKey(d);
          const future = d > today;
          const pct = future ? 0 : Math.min(1, dayTotal(state.logs[k]) / goalFor(state, k));
          const hit = pct >= 1;
          const isToday = k === dayKey(today);
          return (
            <Pressable key={k} onPress={() => !future && onSel(k)} style={[x.calCell, sel === k && x.calSel]}>
              <Svg width={26} height={30} viewBox="0 0 32 36" opacity={future ? 0.35 : 1}>
                <Defs>
                  <ClipPath id={`dc${k}`}>
                    <Path d={DROP} />
                  </ClipPath>
                </Defs>
                <Path d={DROP} fill="#EEF5FC" />
                <Rect x={0} y={36 - pct * 34} width={32} height={36} fill={hit ? C.water : '#9CD0FF'} clipPath={`url(#dc${k})`} />
                <Path d={DROP} fill="none" stroke={isToday ? C.ink : hit ? C.waterDeep : '#C9DDF0'} strokeWidth={isToday ? 2.4 : 1.6} />
              </Svg>
              <Text style={[x.calNum, isToday && { color: C.ink, fontWeight: '900' }]}>{d.getDate()}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function BadgeMedal({ b, value, earned, locked, size = 64 }: { b: Badge; value: number; earned: boolean; locked: boolean; size?: number }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const p = earned ? 1 : Math.min(1, value / b.target);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 64 64" style={{ position: 'absolute' }}>
        <Circle cx={32} cy={32} r={r} stroke="#E6EEF6" strokeWidth={6} fill="none" />
        {p > 0 && !locked && (
          <Circle cx={32} cy={32} r={r} stroke={b.color} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${circ * p} ${circ}`} transform="rotate(-90 32 32)" />
        )}
        <Circle cx={32} cy={32} r={20} fill={earned ? b.color + '33' : '#F4F7FA'} />
      </Svg>
      <Text style={{ fontSize: size * 0.34, opacity: earned ? 1 : locked ? 0.25 : 0.45 }}>{b.emoji}</Text>
      {earned && (
        <View style={[x.medalCheck, { backgroundColor: b.color }]}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>✓</Text>
        </View>
      )}
      {locked && (
        <View style={x.medalPro}>
          <Text style={{ color: '#fff', fontSize: 8.5, fontWeight: '900' }}>🔒 PRO</Text>
        </View>
      )}
      {!locked && !earned && b.reward && (
        <View style={x.medalGift}>
          <Text style={{ fontSize: 10 }}>🎁</Text>
        </View>
      )}
    </View>
  );
}

function BadgeSheet(p: {
  s: Strings;
  b: Badge | null;
  value: number;
  earnedAt?: number;
  locked: boolean;
  lang: string;
  onClose: () => void;
  onLocked: () => void;
  onTry: (slot: string, item: string) => void;
}) {
  const { s, b } = p;
  return (
    <Modal visible={!!b} transparent animationType="fade" onRequestClose={p.onClose}>
      <Pressable style={x.scrim} onPress={p.onClose}>
        {b && (
          <Pressable style={x.sheet} onPress={() => {}}>
            <BadgeMedal b={b} value={p.value} earned={!!p.earnedAt} locked={p.locked} size={110} />
            <Text style={[st.h1, { fontSize: 26, marginTop: 8 }]}>{s.ch[b.id][0]}</Text>
            <Text style={[st.sub, { marginTop: 4 }]}>{s.ch[b.id][1]}</Text>
            {!p.locked && (
              <Text style={x.sheetProg}>
                {p.earnedAt
                  ? `✓ ${s.earned} · ${new Date(p.earnedAt).toLocaleDateString(p.lang, { day: 'numeric', month: 'short' })}`
                  : fill(s.badgeProgress, { a: Math.min(p.value, b.target), b: b.target })}
              </Text>
            )}
            {b.reward && (
              <View style={x.reward}>
                <Text style={x.rewardT}>🎁 {s.unlocksItem}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Cloud progress={0.6} size={0.34} look={{ ...NO_LOOK, [b.reward.slot]: b.reward.item } as any} still />
                  <Text style={x.rewardName}>{s.items[b.reward.item]}</Text>
                </View>
              </View>
            )}
            {p.locked ? (
              <Button title={`🔓 ${s.premium}`} kind="sun" style={{ alignSelf: 'stretch', marginTop: 14 }} onPress={p.onLocked} />
            ) : p.earnedAt && b.reward ? (
              <Button title={`👕 ${s.tryReward}`} style={{ alignSelf: 'stretch', marginTop: 14 }} onPress={() => p.onTry(b.reward!.slot, b.reward!.item)} />
            ) : null}
            <Button title={s.done} kind="ghost" onPress={p.onClose} />
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}

const x = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seg: { flexDirection: 'row', backgroundColor: '#DDEBF7', borderRadius: R.pill, padding: 3 },
  segBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: R.pill },
  segOn: { backgroundColor: '#fff' },
  shareBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  segT: { fontSize: 14, fontWeight: '800', color: C.sub },
  hero: { marginTop: 14, backgroundColor: '#fff' },
  label: { fontSize: 13, fontWeight: '800', color: C.sub, textTransform: 'uppercase', letterSpacing: 0.8 },
  big: { fontSize: 40, fontWeight: '900', color: C.waterDeep, marginTop: 2 },
  sub: { fontSize: 14, color: C.sub, fontWeight: '700' },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill },
  pillT: { fontSize: 12.5, fontWeight: '800' },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 2, borderColor: C.sun, borderStyle: 'dashed' },
  goalTag: { position: 'absolute', right: -2, fontSize: 12 },
  glass: { width: 30, borderWidth: 2, borderColor: '#D6E6F5', borderTopWidth: 0, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, backgroundColor: '#F6FAFE', justifyContent: 'flex-end', overflow: 'hidden' },
  water: { width: '100%', borderBottomLeftRadius: 9, borderBottomRightRadius: 9 },
  waterTop: { height: 5, backgroundColor: 'rgba(255,255,255,0.45)' },
  dayL: { width: 38, textAlign: 'center', fontSize: 12, fontWeight: '700', color: C.sub },
  detail: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#EEF4FA', minHeight: 30 },
  detailT: { fontSize: 14.5, fontWeight: '800', color: C.ink, textAlign: 'center' },
  calRow: { flexDirection: 'row' },
  calHead: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 11.5, fontWeight: '800', color: C.sub, marginBottom: 4 },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3, borderRadius: 10 },
  calSel: { backgroundColor: '#E3F2FF' },
  calNum: { fontSize: 10.5, color: C.sub, fontWeight: '700', marginTop: 1 },
  grid: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tile: { flex: 1, padding: 10, alignItems: 'center' },
  tileV: { fontSize: 17, fontWeight: '900', color: C.ink, marginTop: 4 },
  tileL: { fontSize: 11, fontWeight: '700', color: C.sub, textAlign: 'center', marginTop: 2 },
  cardTitle: { fontSize: 17, fontWeight: '900', color: C.ink },
  stack: { flexDirection: 'row', height: 16, borderRadius: 8, overflow: 'hidden', marginTop: 12, marginBottom: 6, gap: 2 },
  mixRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  mixIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  mixName: { flex: 1, fontSize: 15, fontWeight: '700', color: C.ink },
  mixMl: { fontSize: 13, fontWeight: '700', color: C.sub },
  mixPct: { width: 44, textAlign: 'right', fontSize: 15, fontWeight: '900' },
  badgeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 },
  badgeCount: { fontSize: 15, fontWeight: '900', color: C.sub, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 5, borderRadius: R.pill, overflow: 'hidden' },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#fff', borderRadius: R.lg, paddingVertical: 10 },
  badgeCell: { width: '33.33%', alignItems: 'center', paddingVertical: 8 },
  badgeName: { fontSize: 12.5, fontWeight: '800', color: C.ink, marginTop: 4, paddingHorizontal: 4 },
  medalCheck: { position: 'absolute', right: 4, bottom: 4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  medalPro: { position: 'absolute', bottom: -2, backgroundColor: C.ink, borderRadius: R.pill, paddingHorizontal: 5, paddingVertical: 1.5 },
  medalGift: { position: 'absolute', right: 2, top: 2, width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFE1A8' },
  scrim: { flex: 1, backgroundColor: 'rgba(22,50,79,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: '#fff', borderRadius: 30, padding: 22, alignItems: 'center', width: '100%', maxWidth: 380 },
  sheetProg: { marginTop: 10, fontSize: 15, fontWeight: '900', color: C.waterDeep },
  reward: { marginTop: 12, alignSelf: 'stretch', backgroundColor: '#FFF7EA', borderRadius: R.md, padding: 12, alignItems: 'center' },
  rewardT: { fontSize: 13, fontWeight: '800', color: '#B97A1E' },
  rewardName: { fontSize: 16, fontWeight: '900', color: C.ink },
});
