import React, { useRef } from 'react';
import { Animated, Platform, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, R } from './theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export function Bouncy({ onPress, onLongPress, style, children, disabled, grow, outer }: { outer?: StyleProp<ViewStyle>; onPress?: () => void; onLongPress?: () => void; style?: StyleProp<ViewStyle>; children: React.ReactNode; disabled?: boolean; grow?: boolean }) {
  const s = useRef(new Animated.Value(1)).current;
  const nd = Platform.OS !== 'web';
  return (
    <Pressable
      style={outer ? outer : grow ? { flex: 1 } : (StyleSheet.flatten(style) as ViewStyle)?.alignSelf === 'stretch' ? { alignSelf: 'stretch' } : undefined}
      disabled={disabled}
      onLongPress={onLongPress}
      delayLongPress={400}
      onPressIn={() => Animated.spring(s, { toValue: 0.94, useNativeDriver: nd, speed: 40 }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, useNativeDriver: nd, friction: 4 }).start()}
      onPress={() => {
        tap();
        onPress?.();
      }}
    >
      <Animated.View style={[style as any, { transform: [{ scale: s }], opacity: disabled ? 0.5 : 1 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({ title, onPress, kind = 'primary', style }: { title: string; onPress?: () => void; kind?: 'primary' | 'ghost' | 'sun'; style?: ViewStyle }) {
  const bg = kind === 'primary' ? C.water : kind === 'sun' ? C.sun : 'transparent';
  const fg = kind === 'ghost' ? C.sub : '#fff';
  return (
    <Bouncy onPress={onPress} style={[st.btn, { backgroundColor: bg, shadowOpacity: kind === 'ghost' ? 0 : 0.25 }, style as ViewStyle]}>
      <Text style={[st.btnText, { color: fg }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {title}
      </Text>
    </Bouncy>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[st.card, style as any]}>{children}</View>;
}

export function Chip({ label, active, onPress, style }: { label: string; active?: boolean; onPress?: () => void; style?: ViewStyle }) {
  return (
    <Bouncy onPress={onPress} style={[st.chip, active && st.chipOn, style as ViewStyle]}>
      <Text style={[st.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Bouncy>
  );
}

export const T = ({ children, style, ...p }: { children: React.ReactNode; style?: TextStyle | TextStyle[]; numberOfLines?: number }) => (
  <Text style={[{ color: C.ink, fontSize: 16 }, style as any]} {...p}>
    {children}
  </Text>
);

export const st = StyleSheet.create({
  btn: {
    height: 58,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    shadowColor: C.waterDeep,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
  },
  btnText: { fontSize: 18, fontWeight: '800', letterSpacing: 0.3, textAlign: 'center', maxWidth: '100%' },
  card: {
    backgroundColor: C.card,
    borderRadius: R.lg,
    padding: 18,
    shadowColor: '#5A8DBF',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: R.pill,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: C.line,
  },
  chipOn: { backgroundColor: C.water, borderColor: C.water },
  chipText: { fontSize: 16, fontWeight: '700', color: C.ink },
  h1: { fontSize: 30, fontWeight: '900', color: C.ink, textAlign: 'center' },
  h2: { fontSize: 22, fontWeight: '800', color: C.ink },
  sub: { fontSize: 16, color: C.sub, textAlign: 'center', lineHeight: 23 },
});
