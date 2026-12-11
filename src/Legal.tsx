import React, { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SUPPORT_EMAIL } from './config';
import { Strings } from './i18n';
import { LegalDoc, privacyPolicy, termsOfUse } from './legalText';
import { C, R } from './theme';

export type LegalKind = 'privacy' | 'terms';

export const openSupport = () =>
  SUPPORT_EMAIL ? Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Nimbo support')}`).catch(() => {}) : undefined;

/** Full-screen reader for the Privacy Policy / Terms of Use, shown inside the app. */
function LegalSheet({ kind, onClose, s }: { kind: LegalKind | null; onClose: () => void; s: Strings }) {
  const doc: LegalDoc | null = kind === 'privacy' ? privacyPolicy(SUPPORT_EMAIL) : kind === 'terms' ? termsOfUse(SUPPORT_EMAIL) : null;
  return (
    <Modal visible={!!doc} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={l.sheet} edges={['top', 'bottom']}>
        <View style={l.head}>
          <Text style={l.headIcon}>{kind === 'privacy' ? '🔒' : '📄'}</Text>
          <Text style={l.headT} numberOfLines={1}>
            {kind === 'privacy' ? s.privacyPolicy : s.termsOfUse}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} style={l.close} accessibilityRole="button" accessibilityLabel={s.done}>
            <Text style={l.closeT}>✕</Text>
          </Pressable>
        </View>
        {doc && (
          <ScrollView contentContainerStyle={l.body}>
            <Text style={l.title}>{doc.title}</Text>
            <Text style={l.updated}>Last updated: {doc.updated}</Text>
            {doc.blocks.map((b, i) =>
              'h' in b ? (
                <Text key={i} style={l.h}>
                  {b.h}
                </Text>
              ) : 'li' in b ? (
                <View key={i} style={l.li}>
                  <Text style={l.dot}>•</Text>
                  <Text style={[l.p, { flex: 1, marginTop: 0 }]}>{b.li}</Text>
                </View>
              ) : (
                <Text key={i} style={l.p}>
                  {b.p}
                </Text>
              )
            )}
            <Pressable onPress={onClose} style={l.doneBtn}>
              <Text style={l.doneT}>{s.done}</Text>
            </Pressable>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

/** Local state + sheet, so the reader also opens on top of other modals (paywall, onboarding). */
export function useLegal(s: Strings) {
  const [kind, setKind] = useState<LegalKind | null>(null);
  const sheet = <LegalSheet kind={kind} onClose={() => setKind(null)} s={s} />;
  return { sheet, open: setKind };
}

/** "By continuing, you agree to our Terms of Use and Privacy Policy" — first onboarding screen. */
export function LegalAgree({ s }: { s: Strings }) {
  const { sheet, open } = useLegal(s);
  return (
    <>
      <Text style={l.agree}>
        {s.agreeLegal}{' '}
        <Text style={l.link} onPress={() => open('terms')} accessibilityRole="link">
          {s.termsOfUse}
        </Text>{' '}
        {s.and}{' '}
        <Text style={l.link} onPress={() => open('privacy')} accessibilityRole="link">
          {s.privacyPolicy}
        </Text>
      </Text>
      {sheet}
    </>
  );
}

/** "Terms of Use · Privacy Policy" — under the paywall buttons, like other subscription apps. */
export function LegalLinks({ s }: { s: Strings }) {
  const { sheet, open } = useLegal(s);
  return (
    <View style={l.row}>
      <Pressable onPress={() => open('terms')} hitSlop={8} accessibilityRole="link">
        <Text style={l.small}>{s.termsOfUse}</Text>
      </Pressable>
      <Text style={[l.small, { textDecorationLine: 'none' }]}>·</Text>
      <Pressable onPress={() => open('privacy')} hitSlop={8} accessibilityRole="link">
        <Text style={l.small}>{s.privacyPolicy}</Text>
      </Pressable>
      {sheet}
    </View>
  );
}

const l = StyleSheet.create({
  agree: { fontSize: 12, lineHeight: 17, color: C.sub, textAlign: 'center', paddingHorizontal: 12, marginTop: 6 },
  link: { color: C.waterDeep, fontWeight: '700', textDecorationLine: 'underline' },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 8 },
  small: { fontSize: 12, color: C.sub, fontWeight: '600', textDecorationLine: 'underline' },
  sheet: { flex: 1, backgroundColor: '#fff' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  headIcon: { fontSize: 20 },
  headT: { flex: 1, fontSize: 17, fontWeight: '800', color: C.ink },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EEF4FA', alignItems: 'center', justifyContent: 'center' },
  closeT: { fontSize: 16, fontWeight: '800', color: C.sub },
  body: { padding: 22, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '900', color: C.ink },
  updated: { fontSize: 13, color: C.sub, marginTop: 4, marginBottom: 6 },
  h: { fontSize: 17, fontWeight: '800', color: C.ink, marginTop: 22 },
  p: { fontSize: 15, lineHeight: 22, color: '#3A4E63', marginTop: 8 },
  li: { flexDirection: 'row', gap: 8, marginTop: 8, paddingLeft: 4 },
  dot: { fontSize: 15, lineHeight: 22, color: C.waterDeep, fontWeight: '900' },
  doneBtn: { marginTop: 30, backgroundColor: C.water, borderRadius: R.lg, paddingVertical: 15, alignItems: 'center' },
  doneT: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
