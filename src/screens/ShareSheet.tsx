import React, { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Cloud from '../Cloud';
import { Strings } from '../i18n';
import { Look } from '../Outfits';
import { shareCard } from '../share';
import { C, R } from '../theme';
import { Button } from '../ui';

export type ShareData = {
  emoji: string;
  title: string; // big line on the card
  subtitle: string;
  stats: { label: string; value: string }[];
  look: Look;
  color: string; // card accent
  text: string; // message that goes with the image
};

/** Preview of the image that will be shared + the share button. */
export default function ShareSheet({ s, data, onClose }: { s: Strings; data: ShareData | null; onClose: () => void }) {
  const ref = useRef<any>(null);
  const [msg, setMsg] = useState('');
  return (
    <Modal visible={!!data} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={x.scrim} onPress={onClose}>
        {data && (
          <Pressable style={x.wrap} onPress={() => {}}>
            {/* the card — this exact view becomes the PNG */}
            <View ref={ref} collapsable={false} style={[x.card, { backgroundColor: data.color }]}>
              <View style={x.bubble1} />
              <View style={x.bubble2} />
              <Text style={x.emoji}>{data.emoji}</Text>
              <Text style={x.title}>{data.title}</Text>
              <Text style={x.sub}>{data.subtitle}</Text>
              <View style={{ marginVertical: 2 }}>
                <Cloud progress={1} celebrate size={0.72} look={data.look} still />
              </View>
              <View style={x.stats}>
                {data.stats.map((st) => (
                  <View key={st.label} style={x.stat}>
                    <Text style={x.statV} numberOfLines={1}>
                      {st.value}
                    </Text>
                    <Text style={x.statL} numberOfLines={1}>
                      {st.label}
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={x.brand}>☁️ Bulud · {s.tagline}</Text>
            </View>
            <Button
              title={`📤 ${s.share}`}
              style={{ alignSelf: 'stretch', marginTop: 14 }}
              onPress={async () => {
                const ok = await shareCard(ref, data.text);
                setMsg(ok ? '' : s.shareFailed);
              }}
            />
            {!!msg && <Text style={x.msg}>{msg}</Text>}
            <Pressable onPress={onClose} style={{ paddingVertical: 14 }}>
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{s.done}</Text>
            </Pressable>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}

const x = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(14,32,52,0.78)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  wrap: { width: '100%', maxWidth: 360, alignItems: 'center' },
  card: { width: '100%', borderRadius: 28, padding: 20, alignItems: 'center', overflow: 'hidden' },
  bubble1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: '#fff', opacity: 0.12, top: -60, right: -50 },
  bubble2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', opacity: 0.1, bottom: 40, left: -40 },
  emoji: { fontSize: 30 },
  title: { fontSize: 25, fontWeight: '900', color: '#fff', textAlign: 'center', marginTop: 4, lineHeight: 30 },
  sub: { fontSize: 14.5, fontWeight: '700', color: 'rgba(255,255,255,0.88)', textAlign: 'center', marginTop: 4 },
  stats: { flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 4 },
  stat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: R.md, paddingVertical: 10, alignItems: 'center' },
  statV: { fontSize: 18, fontWeight: '900', color: '#fff' },
  statL: { fontSize: 11.5, fontWeight: '700', color: 'rgba(255,255,255,0.85)', marginTop: 2, paddingHorizontal: 4 },
  brand: { marginTop: 12, fontSize: 12.5, fontWeight: '800', color: 'rgba(255,255,255,0.9)' },
  msg: { color: '#fff', fontWeight: '700', marginTop: 8, textAlign: 'center' },
});
