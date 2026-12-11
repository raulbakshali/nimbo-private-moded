import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIVACY_URL, SUPPORT_EMAIL, TERMS_URL } from './config';
import { Strings } from './i18n';
import { C } from './theme';

export const openPrivacy = () => Linking.openURL(PRIVACY_URL).catch(() => {});
export const openTerms = () => Linking.openURL(TERMS_URL).catch(() => {});
export const openSupport = () =>
  SUPPORT_EMAIL ? Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Nimbo support')}`).catch(() => {}) : undefined;

/** "By continuing, you agree to our Terms of Use and Privacy Policy" — first onboarding screen. */
export function LegalAgree({ s }: { s: Strings }) {
  return (
    <Text style={l.agree}>
      {s.agreeLegal}{' '}
      <Text style={l.link} onPress={openTerms} accessibilityRole="link">
        {s.termsOfUse}
      </Text>{' '}
      {s.and}{' '}
      <Text style={l.link} onPress={openPrivacy} accessibilityRole="link">
        {s.privacyPolicy}
      </Text>
    </Text>
  );
}

/** "Terms of Use · Privacy Policy" — under the paywall buttons, like other subscription apps. */
export function LegalLinks({ s }: { s: Strings }) {
  return (
    <View style={l.row}>
      <Pressable onPress={openTerms} hitSlop={8} accessibilityRole="link">
        <Text style={l.small}>{s.termsOfUse}</Text>
      </Pressable>
      <Text style={[l.small, { textDecorationLine: 'none' }]}>·</Text>
      <Pressable onPress={openPrivacy} hitSlop={8} accessibilityRole="link">
        <Text style={l.small}>{s.privacyPolicy}</Text>
      </Pressable>
    </View>
  );
}

const l = StyleSheet.create({
  agree: { fontSize: 12, lineHeight: 17, color: C.sub, textAlign: 'center', paddingHorizontal: 12, marginTop: 6 },
  link: { color: C.waterDeep, fontWeight: '700', textDecorationLine: 'underline' },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 8 },
  small: { fontSize: 12, color: C.sub, fontWeight: '600', textDecorationLine: 'underline' },
});
