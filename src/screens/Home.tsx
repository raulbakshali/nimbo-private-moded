import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Cloud from '../Cloud';
import { Look } from '../Outfits';
import { AnyDrinkIcon, DRINKS, DrinkIcon, drinkMeta, resolveDrink } from '../Drinks';
import CustomDrinkForm from './CustomDrinkForm';
import { Strings } from '../i18n';
import { CustomDrink, DrinkId, Entry, fmt, FREE_CUSTOM_DRINKS, Unit } from '../store';
import { C, R } from '../theme';
import { Bouncy, Button, Card, Chip, st } from '../ui';

type Props = {
  s: Strings;
  unit: Unit;
  total: number;
  goal: number;
  streak: number;
  entries: Entry[];
  onAdd: (d: string, ml: number, h: number) => void;
  onRemove: (id: string) => void;
  look: Look;
  premium: boolean;
  onWardrobe: () => void;
  onLocked: () => void;
  customs: CustomDrink[];
  promo: boolean;
  banned: string[];
  onBlocked: (drink: string) => void;
  strip?: React.ReactNode;
  onPromo: () => void;
  onHidePromo: () => void;
  onSaveCustom: (d: CustomDrink) => void;
  onDeleteCustom: (id: string) => void;
};

export default function Home({ s, unit, total, goal, streak, entries, onAdd, onRemove, look, premium, onWardrobe, onLocked, customs, onSaveCustom, onDeleteCustom, promo, onPromo, onHidePromo, banned, onBlocked, strip }: Props) {
  const [form, setForm] = useState<null | { edit?: CustomDrink }>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const visibleCustoms = customs.filter((c) => !c.hidden);
  const canCreate = premium || visibleCustoms.length < FREE_CUSTOM_DRINKS;
  const [custom, setCustom] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [drink, setDrink] = useState<string>('water');
  const dv = resolveDrink(drink, s, customs);
  const [ml, setMl] = useState(250);
  const p = total / goal;
  const mood = p >= 1 ? 4 : p >= 0.75 ? 3 : p >= 0.45 ? 2 : p >= 0.2 ? 1 : 0;
  const pct = Math.min(100, Math.round(p * 100));

  const quick: [DrinkId, number][] = [
    ['water', 250],
    ['tea', 150],
    ['coffee', 120],
  ];

  const open = (d: DrinkId) => {
    setDrink(d);
    setMl(drinkMeta(d).sizes[1]);
    setCustom(false);
    setForm(null);
    setDelId(null);
    setSheet(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={h.wrap}>
        <View style={h.top}>
          <View>
            <Text style={h.today}>{s.today}</Text>
            <Text style={st.h2}>{s.appName}</Text>
          </View>
          <View style={h.streak}>
            <Text style={{ fontSize: 18 }}>🔥</Text>
            <Text style={h.streakN}>{streak}</Text>
            <Text style={h.streakT}>{s.streak}</Text>
          </View>
        </View>

        <View style={h.bubble}>
          <Text style={h.bubbleT}>{s.moods[mood]}</Text>
        </View>

        <Pressable onPress={onWardrobe} style={{ alignItems: 'center', marginTop: -4 }} accessibilityLabel={s.wardrobe}>
          <Cloud progress={p} size={1.12} look={look} />
          <View style={h.wardrobe}>
            <Text style={h.wardrobeT}>👕 {s.wardrobe}</Text>
          </View>
        </Pressable>

        <View style={{ alignItems: 'center', marginTop: 4 }}>
          <Text style={h.pct}>{pct}%</Text>
          <Text style={h.amt}>
            {fmt(total, unit)} {s.ofGoal} {fmt(goal, unit)}
          </Text>
          <View style={h.bar}>
            <View style={[h.barFill, { width: `${pct}%` }]} />
          </View>
        </View>

        <View style={h.quickRow}>
          {quick.map(([d, v]) => (
            <Bouncy
              grow
              key={d}
              onPress={() => (banned.includes(d) ? onBlocked(d) : onAdd(d, v, resolveDrink(d, s, customs).hydration))}
              style={[h.quick, { backgroundColor: drinkMeta(d).tint, opacity: banned.includes(d) ? 0.45 : 1 }]}
            >
              <DrinkIcon id={d} size={38} />
              {banned.includes(d) && <Text style={h.ban}>🚫</Text>}
              <Text style={h.quickT}>+{fmt(v, unit)}</Text>
            </Bouncy>
          ))}
          <Bouncy grow onPress={() => open('water')} style={[h.quick, { backgroundColor: C.water }]}>
            <Text style={{ fontSize: 30, color: '#fff', fontWeight: '900', lineHeight: 38 }}>+</Text>
            <Text style={[h.quickT, { color: '#fff' }]}>{s.add}</Text>
          </Bouncy>
        </View>

        {strip}

        {promo && (
          <Bouncy onPress={onPromo} style={h.promo}>
            <Text style={{ fontSize: 22 }}>🎁</Text>
            <Text style={h.promoT}>{s.promoBanner}</Text>
            <Pressable onPress={onHidePromo} hitSlop={10} style={h.promoX} accessibilityLabel={s.cancel}>
              <Text style={{ color: '#B97A1E', fontWeight: '900' }}>✕</Text>
            </Pressable>
          </Bouncy>
        )}

        <Card style={{ marginTop: 18 }}>
          <Text style={[st.h2, { fontSize: 18, marginBottom: 6 }]}>{s.log}</Text>
          {entries.length === 0 && <Text style={{ color: C.sub, paddingVertical: 10 }}>{s.empty}</Text>}
          {[...entries].reverse().map((e) => {
            const d = new Date(e.t);
            const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            const ev = resolveDrink(e.drink, s, customs);
            const hf = e.h ?? ev.hydration;
            return (
              <View key={e.id} style={h.entry}>
                <View style={[h.entryIcon, { backgroundColor: ev.tint }]}>
                  <AnyDrinkIcon id={e.drink} customs={customs} size={30} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={h.entryT}>{ev.name}</Text>
                  <Text style={h.entrySub}>
                    {time} · {fmt(e.ml, unit)}
                    {hf < 1 ? ` → ${fmt(e.ml * hf, unit)}` : ''}
                  </Text>
                </View>
                <Pressable onPress={() => onRemove(e.id)} hitSlop={10}>
                  <Text style={h.remove}>{s.undo}</Text>
                </Pressable>
              </View>
            );
          })}
        </Card>
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={h.scrim} onPress={() => setSheet(false)} />
        <View style={h.sheet}>
          <View style={h.grab} />
          {form ? (
            <CustomDrinkForm
              s={s}
              unit={unit}
              initial={form.edit}
              onCancel={() => setForm(null)}
              onSave={(cd) => {
                onSaveCustom(cd);
                setDrink(cd.id);
                setMl(cd.size);
                setCustom(false);
                setForm(null);
              }}
              onDelete={(id) => {
                onDeleteCustom(id);
                setDrink('water');
                setMl(250);
                setForm(null);
              }}
            />
          ) : (
            <>
              <Text style={[st.h2, { textAlign: 'center' }]}>{s.addDrink}</Text>
              <ScrollView style={{ maxHeight: 292, marginTop: 12 }} contentContainerStyle={h.grid}>
                {DRINKS.map((d) => (
                  <Bouncy
                    key={d.id}
                    outer={h.cellBox}
                    onPress={() => {
                      if (banned.includes(d.id)) return onBlocked(d.id);
                      setDrink(d.id);
                      setMl(d.sizes[1]);
                      setCustom(false);
                    }}
                    style={[h.cell, { backgroundColor: d.tint, borderColor: drink === d.id ? d.color : 'transparent', opacity: banned.includes(d.id) ? 0.4 : 1 }]}
                  >
                    <DrinkIcon id={d.id} size={36} />
                    <Text style={h.cellT} numberOfLines={1}>
                      {s.drinks[d.id]}
                    </Text>
                    {banned.includes(d.id) && <Text style={h.ban}>🚫</Text>}
                  </Bouncy>
                ))}
                {visibleCustoms.map((c) =>
                  delId === c.id ? (
                    // inline "are you sure?" right on the tile
                    <View key={c.id} style={h.cellBox}>
                      <View style={[h.cell, h.delCell]}>
                        <Text style={h.delQ} numberOfLines={2}>
                          {c.name}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                          <Pressable
                            onPress={() => {
                              onDeleteCustom(c.id);
                              if (drink === c.id) {
                                setDrink('water');
                                setMl(250);
                              }
                              setDelId(null);
                            }}
                            style={[h.delBtn, { backgroundColor: C.danger }]}
                            accessibilityLabel={s.deleteDrink}
                          >
                            <Text style={h.delBtnT}>🗑</Text>
                          </Pressable>
                          <Pressable onPress={() => setDelId(null)} style={[h.delBtn, { backgroundColor: '#E3EBF3' }]} accessibilityLabel={s.cancel}>
                            <Text style={[h.delBtnT, { color: C.ink }]}>↩</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View key={c.id} style={h.cellBox}>
                      <Bouncy
                        onPress={() => {
                          setDrink(c.id);
                          setMl(c.size);
                          setCustom(false);
                        }}
                        onLongPress={() => setForm({ edit: c })}
                        style={[h.cell, { backgroundColor: c.color + '26', borderColor: drink === c.id ? c.color : 'transparent' }]}
                      >
                        <AnyDrinkIcon id={c.id} customs={customs} size={36} />
                        <Text style={h.cellT} numberOfLines={1}>
                          {c.name}
                        </Text>
                      </Bouncy>
                      <Pressable onPress={() => setForm({ edit: c })} style={[h.badge, { left: 5 }]} hitSlop={6} accessibilityLabel={s.edit}>
                        <Text style={h.badgeT}>✎</Text>
                      </Pressable>
                      <Pressable onPress={() => setDelId(c.id)} style={[h.badge, { right: 5 }]} hitSlop={6} accessibilityLabel={s.deleteDrink}>
                        <Text style={[h.badgeT, { color: C.danger }]}>✕</Text>
                      </Pressable>
                    </View>
                  ),
                )}
                <Bouncy
                  outer={h.cellBox}
                  onPress={() => {
                    if (canCreate) setForm({});
                    else {
                      setSheet(false);
                      onLocked();
                    }
                  }}
                  style={[h.cell, h.newCell]}
                >
                  <View style={h.plus}>
                    <Text style={{ fontSize: canCreate ? 24 : 16, color: C.waterDeep, fontWeight: '900', lineHeight: 28 }}>{canCreate ? '+' : '🔒'}</Text>
                  </View>
                  <Text style={[h.cellT, { color: C.waterDeep }]}>{s.newDrink}</Text>
                </Bouncy>
                {/* keep the last row aligned left */}
                {Array.from({ length: (3 - ((DRINKS.length + visibleCustoms.length + 1) % 3)) % 3 }).map((_, i) => (
                  <View key={'f' + i} style={h.cellBox} />
                ))}
              </ScrollView>
              <Text style={h.hint}>{!premium ? s.customLimit : ''}</Text>

              <Text style={[h.today, { marginTop: 10 }]}>{s.amount}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {dv.sizes.map((v) => (
                  <Chip key={v} label={fmt(v, unit)} active={!custom && ml === v} onPress={() => { setMl(v); setCustom(false); }} />
                ))}
                <Chip
                  label={premium ? `✨ ${s.custom}` : `🔒 ${s.custom}`}
                  active={custom}
                  onPress={() => {
                    if (!premium) {
                      setSheet(false);
                      onLocked();
                    } else setCustom(true);
                  }}
                />
              </View>
              {custom && (
                <View style={h.stepper}>
                  <Bouncy onPress={() => setMl(Math.max(10, ml - (unit === 'ml' ? 10 : 29.57)))} style={h.round}>
                    <Text style={h.roundT}>−</Text>
                  </Bouncy>
                  <Text style={h.stepT}>{fmt(ml, unit)}</Text>
                  <Bouncy onPress={() => setMl(Math.min(2000, ml + (unit === 'ml' ? 10 : 29.57)))} style={h.round}>
                    <Text style={h.roundT}>+</Text>
                  </Bouncy>
                </View>
              )}
              {dv.hydration < 1 && (
                <Text style={{ color: C.sub, marginTop: 10 }}>
                  💧 {dv.name} {fmt(ml, unit)} → {fmt(ml * dv.hydration, unit)} ({Math.round(dv.hydration * 100)}%)
                </Text>
              )}
              <Button
                title={`${s.add} ${fmt(ml, unit)}`}
                style={{ marginTop: 16 }}
                onPress={() => {
                  onAdd(drink, ml, dv.hydration);
                  setSheet(false);
                }}
              />
              <Button title={s.cancel} kind="ghost" onPress={() => setSheet(false)} />
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const h = StyleSheet.create({
  wrap: { padding: 20, paddingTop: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  today: { fontSize: 13, fontWeight: '800', color: C.sub, textTransform: 'uppercase', letterSpacing: 1 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF3DF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill },
  streakN: { fontSize: 18, fontWeight: '900', color: '#E08600' },
  streakT: { fontSize: 13, fontWeight: '700', color: '#B97A1E' },
  bubble: { alignSelf: 'center', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: R.md, marginTop: 14, shadowColor: '#5A8DBF', shadowOpacity: 0.12, shadowRadius: 10, elevation: 2 },
  bubbleT: { fontSize: 16, fontWeight: '700', color: C.ink },
  pct: { fontSize: 44, fontWeight: '900', color: C.waterDeep },
  amt: { fontSize: 16, color: C.sub, fontWeight: '600' },
  bar: { height: 10, width: '70%', backgroundColor: C.line, borderRadius: 5, marginTop: 10, overflow: 'hidden' },
  barFill: { height: 10, backgroundColor: C.water, borderRadius: 5 },
  quickRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  quick: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: R.md },
  quickT: { fontSize: 13, fontWeight: '800', color: C.ink, marginTop: 4 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderTopWidth: 1, borderTopColor: '#EEF4FA' },
  entryIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  entryT: { fontSize: 16, fontWeight: '700', color: C.ink },
  entrySub: { fontSize: 13, color: C.sub, marginTop: 2 },
  remove: { color: C.danger, fontWeight: '700', fontSize: 14 },
  wardrobe: { marginTop: -6, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill, borderWidth: 1.5, borderColor: C.line },
  wardrobeT: { fontSize: 13, fontWeight: '800', color: C.sub },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, backgroundColor: '#fff', borderRadius: R.md, padding: 8 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E3F2FF', alignItems: 'center', justifyContent: 'center' },
  roundT: { fontSize: 26, fontWeight: '800', color: C.waterDeep, marginTop: -2 },
  stepT: { fontSize: 26, fontWeight: '900', color: C.ink },
  scrim: { flex: 1, backgroundColor: 'rgba(22,50,79,0.35)' },
  sheet: { backgroundColor: C.bg, padding: 22, paddingBottom: 34, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  grab: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, justifyContent: 'space-between' },
  newCell: { backgroundColor: '#fff', borderColor: C.line, borderStyle: 'dashed' },
  plus: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E3F2FF', alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 12, color: C.sub, textAlign: 'center', marginTop: 8, minHeight: 16 },
  cellBox: { width: '31.5%' },
  ban: { position: 'absolute', top: 4, right: 6, fontSize: 14 },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, backgroundColor: '#FFF3DF', borderRadius: R.md, paddingVertical: 12, paddingLeft: 14, paddingRight: 8, borderWidth: 1.5, borderColor: '#FFE1A8' },
  promoT: { flex: 1, fontSize: 14.5, fontWeight: '800', color: '#8A5A12' },
  promoX: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 5, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#16324F', shadowOpacity: 0.15, shadowRadius: 3, elevation: 2 },
  badgeT: { fontSize: 13, fontWeight: '900', color: C.sub, lineHeight: 16 },
  delCell: { backgroundColor: '#FFF1F1', borderColor: '#FFC9C9', justifyContent: 'center', minHeight: 79 },
  delQ: { fontSize: 12.5, fontWeight: '800', color: C.danger, textAlign: 'center', paddingHorizontal: 4 },
  delBtn: { width: 34, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  delBtnT: { fontSize: 15, color: '#fff', fontWeight: '900' },
  cell: { width: '100%', alignItems: 'center', paddingVertical: 9, borderRadius: R.md, borderWidth: 3 },
  cellT: { fontSize: 14, fontWeight: '800', color: C.ink, marginTop: 4 },
});
