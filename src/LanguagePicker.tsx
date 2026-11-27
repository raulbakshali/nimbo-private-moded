import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Lang, LANGS, Strings } from './i18n';
import { C, R } from './theme';
import { Bouncy, st, tap } from './ui';

/** A button showing the current language; tapping it opens the full list. */
export default function LanguagePicker({ s, lang, onChange }: { s: Strings; lang: Lang; onChange: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  const current = LANGS.find((l) => l.code === lang)?.name ?? 'English';
  return (
    <>
      <Bouncy onPress={() => setOpen(true)} style={p.btn}>
        <Text style={p.globe}>🌐</Text>
        <Text style={p.btnT} numberOfLines={1}>
          {current}
        </Text>
        <Text style={p.chev}>›</Text>
      </Bouncy>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(22,50,79,0.35)' }} onPress={() => setOpen(false)} />
        <View style={p.sheet}>
          <View style={p.grab} />
          <Text style={[st.h2, { textAlign: 'center', marginBottom: 10 }]}>🌐 {s.langQ}</Text>
          <ScrollView style={{ maxHeight: 460 }}>
            {LANGS.map((l) => {
              const on = l.code === lang;
              return (
                <Pressable
                  key={l.code}
                  onPress={() => {
                    tap();
                    onChange(l.code);
                    setOpen(false);
                  }}
                  style={[p.row, on && p.rowOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                >
                  <Text style={[p.rowT, on && { color: C.waterDeep }]}>{l.name}</Text>
                  {on && <Text style={p.tick}>✓</Text>}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const p = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: R.pill, borderWidth: 2, borderColor: C.line, paddingHorizontal: 18, height: 52, minWidth: 220 },
  globe: { fontSize: 20 },
  btnT: { flex: 1, fontSize: 17, fontWeight: '800', color: C.ink },
  chev: { fontSize: 24, color: C.sub, fontWeight: '700', marginTop: -2 },
  sheet: { backgroundColor: C.bg, padding: 18, paddingBottom: 34, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  grab: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: R.md, paddingHorizontal: 18, height: 54, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
  rowOn: { borderColor: C.water },
  rowT: { fontSize: 17, fontWeight: '700', color: C.ink },
  tick: { fontSize: 18, fontWeight: '900', color: C.water },
});
