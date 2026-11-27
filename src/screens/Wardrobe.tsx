import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Cloud from '../Cloud';
import { Strings } from '../i18n';
import { allowedLook, isUnlocked, ITEMS, Look, randomLook, Slot, SLOTS } from '../Outfits';
import { C, R } from '../theme';
import { Bouncy, Button, st, tap } from '../ui';

type Props = {
  s: Strings;
  visible: boolean;
  current: Look;
  premium: boolean;
  badges: string[];
  progress: number;
  onSave: (look: Look) => void;
  onLocked: (wanted?: Look) => void;
  onClose: () => void;
};

const SLOT_ICON: Record<Slot, string> = { head: '🎩', face: '😎', neck: '🎀', extra: '🎈' };

export default function Wardrobe({ s, visible, current, premium, badges, progress, onSave, onLocked, onClose }: Props) {
  const [draft, setDraft] = useState<Look>(current);
  const [slot, setSlot] = useState<Slot>('head');

  useEffect(() => {
    if (visible) setDraft(current);
  }, [visible]);

  const slotId = (k: Slot) => ((draft as any)[k] ?? 'none') as string;
  const notOwned = SLOTS.filter((k) => !isUnlocked(k, slotId(k), premium, badges));
  const trying = notOwned.length > 0;
  const onlyEarnable = trying && notOwned.every((k) => !!ITEMS[k].find((i) => i.id === slotId(k))?.earn);
  const wearing = SLOTS.map(slotId)
    .filter((id) => id !== 'none')
    .map((id) => s.items[id]);

  const done = () => {
    onSave(allowedLook(draft, premium, badges)); // keep only what the user owns
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={done}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(22,50,79,0.35)' }} onPress={done} />
      <View style={w.sheet}>
        <View style={w.grab} />
        <Text style={[st.h2, { textAlign: 'center' }]}>👕 {s.wardrobe}</Text>

        {/* stage */}
        <View style={w.stage}>
          <View style={w.spot} />
          <Cloud progress={Math.max(progress, 0.55)} size={0.62} look={draft} />
          <Text style={w.wearing} numberOfLines={1}>
            {wearing.length ? wearing.join(' · ') : s.natural}
          </Text>
          <Bouncy
            onPress={() => setDraft(randomLook(premium, badges))}
            style={w.dice}
          >
            <Text style={w.diceT}>🎲 {s.surprise}</Text>
          </Bouncy>
        </View>

        {/* slot tabs */}
        <View style={w.tabs}>
          {SLOTS.map((k) => (
            <Pressable
              key={k}
              onPress={() => {
                tap();
                setSlot(k);
              }}
              style={[w.tab, slot === k && w.tabOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: slot === k }}
            >
              <Text style={[w.tabT, slot === k && { color: C.ink }]} numberOfLines={1}>
                {SLOT_ICON[k]} {s.slots[k]}
              </Text>
              {slotId(k) !== 'none' && <View style={w.dot} />}
            </Pressable>
          ))}
        </View>

        <ScrollView style={{ maxHeight: 268 }} contentContainerStyle={w.grid}>
          {ITEMS[slot].map((it) => {
            const locked = !isUnlocked(slot, it.id, premium, badges);
            const earnable = locked && !!it.earn;
            const on = slotId(slot) === it.id;
            return (
              <Bouncy
                key={it.id}
                outer={w.cellBox}
                onPress={() => setDraft({ ...draft, [slot]: it.id } as Look)}
                style={[w.cell, { backgroundColor: it.bg }, on && w.cellOn]}
              >
                <View style={w.thumb}>
                  <View style={{ marginTop: slot === 'head' ? 0 : slot === 'extra' ? 2 : -58 }}>
                    <Cloud
                      progress={0.45}
                      size={slot === 'head' ? 0.5 : slot === 'extra' ? 0.36 : 0.58}
                      look={{ head: 'none', face: 'none', neck: 'none', extra: 'none', [slot]: it.id } as Look}
                      still={slot !== 'extra'}
                    />
                  </View>
                </View>
                <Text style={w.cellT} numberOfLines={1}>
                  {it.id === 'none' ? s.items.none : s.items[it.id]}
                </Text>
                {locked && (
                  <View style={[w.pro, earnable && { backgroundColor: '#E0A800' }]}>
                    <Text style={w.proT}>{earnable ? '🏅' : '🔒 PRO'}</Text>
                  </View>
                )}
                {on && (
                  <View style={w.check}>
                    <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>✓</Text>
                  </View>
                )}
              </Bouncy>
            );
          })}
          {Array.from({ length: (3 - (ITEMS[slot].length % 3)) % 3 }).map((_, i) => (
            <View key={'f' + i} style={w.cellBox} />
          ))}
        </ScrollView>

        {trying ? (
          <>
            <Text style={w.tryT}>{onlyEarnable ? s.earnOrPremium : s.tryingPremium}</Text>
            <Button
              title={`🔓 ${s.unlockLook}`}
              kind="sun"
              style={{ marginTop: 6 }}
              onPress={() => {
                onSave(allowedLook(draft, premium, badges));
                onLocked(draft); // remember the look — it's put on right after purchase
              }}
            />
          </>
        ) : (
          <Button title={s.done} style={{ marginTop: 14 }} onPress={done} />
        )}
      </View>
    </Modal>
  );
}

const w = StyleSheet.create({
  sheet: { backgroundColor: C.bg, padding: 18, paddingBottom: 30, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  grab: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 10 },
  stage: { alignItems: 'center', marginTop: 4 },
  spot: { position: 'absolute', top: 14, width: 190, height: 150, borderRadius: 95, backgroundColor: '#fff', opacity: 0.8 },
  wearing: { fontSize: 14, fontWeight: '800', color: C.ink, marginTop: -6, maxWidth: 300 },
  dice: { marginTop: 8, backgroundColor: '#fff', borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1.5, borderColor: C.line },
  diceT: { fontSize: 14, fontWeight: '800', color: C.waterDeep },
  tabs: { flexDirection: 'row', backgroundColor: '#DDEBF7', borderRadius: R.pill, padding: 4, marginTop: 12, marginBottom: 10 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 9, paddingHorizontal: 2, borderRadius: R.pill, flexDirection: 'row', justifyContent: 'center', gap: 4 },
  tabOn: { backgroundColor: '#fff', shadowColor: '#5A8DBF', shadowOpacity: 0.15, shadowRadius: 6, elevation: 2 },
  tabT: { fontSize: 13, fontWeight: '800', color: C.sub, flexShrink: 1 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.water },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  cellBox: { width: '31.5%' },
  cell: { width: '100%', alignItems: 'center', borderRadius: R.md, paddingTop: 4, paddingBottom: 8, borderWidth: 3, borderColor: 'transparent' },
  cellOn: { borderColor: C.water },
  thumb: { height: 96, width: '100%', alignItems: 'center', overflow: 'hidden' },
  cellT: { fontSize: 12.5, fontWeight: '800', color: C.ink, paddingHorizontal: 4 },
  pro: { position: 'absolute', top: 6, left: 6, backgroundColor: C.ink, borderRadius: R.pill, paddingHorizontal: 6, paddingVertical: 2 },
  proT: { color: '#fff', fontSize: 9.5, fontWeight: '900', letterSpacing: 0.5 },
  check: { position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: C.water, alignItems: 'center', justifyContent: 'center' },
  tryT: { textAlign: 'center', color: '#B97A1E', fontWeight: '800', marginTop: 12 },
});
