import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CUSTOM_COLORS, CustomDrinkIcon, lookOf, Shape, SHAPES, Topping, TOPPINGS } from '../Drinks';
import { Strings } from '../i18n';
import { CustomDrink, fmt, Unit } from '../store';
import { C, R } from '../theme';
import { Bouncy, Button, Chip, st, tap } from '../ui';

type Props = { s: Strings; unit: Unit; initial?: CustomDrink; onSave: (d: CustomDrink) => void; onDelete?: (id: string) => void; onCancel: () => void };

const HYD = [0.5, 0.7, 0.8, 0.9, 1];
const LIGHT = ['#FFD54F', '#A3D977', '#FF9EAA']; // light swatches get a dark tick
const SIZES = [100, 200, 250, 330, 500];

export default function CustomDrinkForm({ s, unit, initial, onSave, onDelete, onCancel }: Props) {
  const start = initial ? lookOf(initial) : { shape: 'glass' as Shape, topping: 'lemon' as Topping };
  const [name, setName] = useState(initial?.name ?? '');
  const [shape, setShape] = useState<Shape>(start.shape);
  const [topping, setTopping] = useState<Topping>(start.topping);
  const [color, setColor] = useState(initial?.color ?? '#FFA94D');
  const [hyd, setHyd] = useState(initial?.hydration ?? 1);
  const [size, setSize] = useState(initial?.size ?? 250);
  const [confirmDel, setConfirmDel] = useState(false);
  const ok = name.trim().length > 0;
  const tint = color + '26';

  return (
    <ScrollView style={{ maxHeight: 600 }} keyboardShouldPersistTaps="handled">
      <Text style={[st.h2, { textAlign: 'center' }]}>{s.createDrink}</Text>

      {/* live preview — the same tile the drink will have in the list */}
      <View style={f.previewRow}>
        <View style={[f.previewTile, { backgroundColor: tint, borderColor: color }]}>
          <CustomDrinkIcon shape={shape} topping={topping} color={color} size={58} />
          <Text style={f.previewT} numberOfLines={1}>
            {name.trim() || s.namePh}
          </Text>
        </View>
        <Text style={f.previewS}>
          {fmt(size, unit)} → 💧 {fmt(size * hyd, unit)}
        </Text>
      </View>

      <Text style={f.label}>{s.drinkName}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={s.namePh}
        placeholderTextColor="#A7B6C6"
        maxLength={18}
        style={f.input}
        returnKeyType="done"
        accessibilityLabel={s.drinkName}
      />

      <Text style={f.label}>{s.shape}</Text>
      <View style={f.row}>
        {SHAPES.map((sh) => (
          <Pressable
            key={sh}
            onPress={() => {
              tap();
              setShape(sh);
            }}
            style={[f.opt, { backgroundColor: shape === sh ? tint : '#fff', borderColor: shape === sh ? color : 'transparent' }]}
            accessibilityLabel={sh}
          >
            <CustomDrinkIcon shape={sh} topping={topping} color={color} size={33} />
          </Pressable>
        ))}
      </View>

      <Text style={f.label}>{s.color}</Text>
      <View style={f.colors}>
        {CUSTOM_COLORS.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              tap();
              setColor(c);
            }}
            style={[f.ring, { borderColor: color === c ? c : 'transparent' }]}
            accessibilityLabel={c}
            accessibilityState={{ selected: color === c }}
          >
            <View style={[f.swatch, { backgroundColor: c }]}>
              <View style={f.shine} />
              {color === c && <Text style={[f.check, LIGHT.includes(c) && { color: C.ink, textShadowRadius: 0 }]}>✓</Text>}
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={f.label}>{s.topping}</Text>
      <View style={f.row}>
        {TOPPINGS.map((tp) => (
          <Pressable
            key={tp}
            onPress={() => {
              tap();
              setTopping(tp);
            }}
            style={[f.opt, { backgroundColor: topping === tp ? tint : '#fff', borderColor: topping === tp ? color : 'transparent' }]}
            accessibilityLabel={tp}
          >
            <CustomDrinkIcon shape={shape} topping={tp} color={color} size={33} />
          </Pressable>
        ))}
      </View>

      <Text style={f.label}>{s.waterIn}</Text>
      <View style={f.row}>
        {HYD.map((h) => (
          <Chip key={h} label={`${Math.round(h * 100)}%`} active={hyd === h} onPress={() => setHyd(h)} />
        ))}
      </View>
      <Text style={f.hint}>{s.waterHint}</Text>

      <Text style={f.label}>{s.usualSize}</Text>
      <View style={f.row}>
        {SIZES.map((v) => (
          <Chip key={v} label={fmt(v, unit)} active={size === v} onPress={() => setSize(v)} />
        ))}
      </View>

      <Button
        title={s.saveDrink}
        style={{ marginTop: 18, opacity: ok ? 1 : 0.45 }}
        onPress={
          ok
            ? () =>
                onSave({
                  id: initial?.id ?? 'c_' + Math.random().toString(36).slice(2, 9),
                  name: name.trim(),
                  color,
                  shape,
                  topping,
                  hydration: hyd,
                  size,
                })
            : undefined
        }
      />
      {initial && onDelete && (
        <Bouncy onPress={() => (confirmDel ? onDelete(initial.id) : setConfirmDel(true))} style={[f.del, confirmDel && { backgroundColor: C.danger }]}>
          <Text style={{ color: confirmDel ? '#fff' : C.danger, fontWeight: '800', fontSize: 15 }}>{confirmDel ? `🗑 ${s.deleteQ}` : `🗑 ${s.deleteDrink}`}</Text>
        </Bouncy>
      )}
      <Button title={s.cancel} kind="ghost" onPress={onCancel} />
    </ScrollView>
  );
}

const f = StyleSheet.create({
  previewRow: { alignItems: 'center', marginTop: 12, marginBottom: 2 },
  previewTile: { width: 130, alignItems: 'center', paddingVertical: 12, borderRadius: R.md, borderWidth: 3 },
  previewT: { fontSize: 15, fontWeight: '800', color: C.ink, marginTop: 4, maxWidth: 116 },
  previewS: { fontSize: 13, color: C.sub, fontWeight: '700', marginTop: 6 },
  label: { fontSize: 13, fontWeight: '800', color: C.sub, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 14, marginBottom: 8 },
  input: { backgroundColor: '#fff', borderRadius: R.md, borderWidth: 2, borderColor: C.line, paddingHorizontal: 16, height: 52, fontSize: 17, color: C.ink, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between' },
  opt: { width: 43, height: 43, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5 },
  ring: { width: 40, height: 40, borderRadius: 20, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', shadowColor: '#16324F', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  shine: { position: 'absolute', top: 5, left: 7, width: 9, height: 5, borderRadius: 3, backgroundColor: '#fff', opacity: 0.55, transform: [{ rotate: '-25deg' }] },
  check: { color: '#fff', fontSize: 15, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.18)', textShadowRadius: 2 },
  hint: { fontSize: 12, color: C.sub, marginTop: 6 },
  del: { alignItems: 'center', padding: 14, borderRadius: R.md, backgroundColor: '#FFF6F6', marginTop: 10 },
});
