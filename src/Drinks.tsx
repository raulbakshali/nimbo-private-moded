import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { DrinkId } from './store';

export const DRINKS: { id: DrinkId; color: string; tint: string; sizes: number[] }[] = [
  { id: 'water', color: '#4DA8FF', tint: '#E3F2FF', sizes: [150, 250, 330, 500] },
  { id: 'tea', color: '#C8641E', tint: '#FFF0E2', sizes: [100, 150, 200, 300] },
  { id: 'coffee', color: '#7A4A2E', tint: '#F4EAE3', sizes: [60, 120, 200, 350] },
  { id: 'juice', color: '#FF9F1C', tint: '#FFF3DF', sizes: [150, 200, 250, 330] },
  { id: 'milk', color: '#8FA8C8', tint: '#EEF3FA', sizes: [100, 200, 250, 330] },
  { id: 'ayran', color: '#9BC9B4', tint: '#EAF6F0', sizes: [150, 200, 250, 330] },
  { id: 'greentea', color: '#7DBE5A', tint: '#EEF8E6', sizes: [100, 150, 200, 300] },
  { id: 'sparkling', color: '#5FC6E8', tint: '#E4F6FC', sizes: [200, 250, 330, 500] },
  { id: 'smoothie', color: '#F06292', tint: '#FDE8F0', sizes: [200, 250, 330, 400] },
  { id: 'soda', color: '#E04F5F', tint: '#FDE7E9', sizes: [200, 250, 330, 500] },
];

export const drinkMeta = (id: DrinkId) => DRINKS.find((d) => d.id === id)!;

/** Small hand-drawn icons, one per drink. */
export function DrinkIcon({ id, size = 40 }: { id: DrinkId; size?: number }) {
  const s = { width: size, height: size, viewBox: '0 0 48 48' };
  const ink = '#16324F';
  switch (id) {
    case 'water':
      return (
        <Svg {...s}>
          <Path d="M12 8 H36 L33 42 H15 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M13.6 20 H34.4 L33 40 H15 Z" fill="#4DA8FF" />
          <Path d="M13.6 20 Q19 17 24 20 T34.4 20" fill="#7CC4FF" />
          <Circle cx={20} cy={30} r={2} fill="#fff" opacity={0.7} />
        </Svg>
      );
    case 'tea':
      // teacup on a saucer with a tea-bag tag and steam
      return (
        <Svg {...s}>
          <Path d="M17 4 Q14 7 17 10 Q20 13 17 16 M24 3 Q21 6 24 9 Q27 12 24 15" stroke="#E0B28A" strokeWidth={2} strokeLinecap="round" fill="none" />
          <Ellipse cx={22} cy={42} rx={17} ry={3.6} fill="#FFE3C4" stroke={ink} strokeWidth={2.2} />
          <Path d="M34 22 Q42 22 42 28 Q42 34 34 33" stroke={ink} strokeWidth={2.5} fill="none" />
          <Path d="M8 18 H36 V27 Q36 39 22 39 Q8 39 8 27 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M9.4 22 H34.6 V27 Q34.6 37.6 22 37.6 Q9.4 37.6 9.4 27 Z" fill="#C8641E" />
          <Ellipse cx={22} cy={22} rx={12.6} ry={2.4} fill="#E08A45" />
          <Path d="M28 18 L31 9" stroke={ink} strokeWidth={1.4} />
          <Rect x={28.5} y={4} width={7} height={6} rx={1.5} fill="#FFD166" stroke={ink} strokeWidth={1.6} transform="rotate(15 32 7)" />
          <Path d="M12 30 Q14 34 18 35" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.5} />
        </Svg>
      );
    case 'coffee':
      return (
        <Svg {...s}>
          <Path d="M18 6 Q15 9 18 12 M24 5 Q21 8 24 11" stroke="#B7A08F" strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d="M9 16 H35 V30 Q35 40 22 40 Q9 40 9 30 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M35 20 Q42 20 42 26 Q42 32 35 31" stroke={ink} strokeWidth={2.5} fill="none" />
          <Ellipse cx={22} cy={18} rx={11.5} ry={2.4} fill="#7A4A2E" />
          <Path d="M17 26 Q22 22 27 26 Q22 30 17 26 Z" fill="#E7D3C2" opacity={0.8} />
        </Svg>
      );
    case 'juice':
      return (
        <Svg {...s}>
          <Path d="M28 4 L24 20" stroke="#FF6B6B" strokeWidth={3} strokeLinecap="round" />
          <Path d="M12 12 H36 L33 42 H15 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M13.2 18 H34.8 L33 40 H15 Z" fill="#FF9F1C" />
          <Circle cx={36} cy={13} r={6} fill="#FFD166" stroke={ink} strokeWidth={2} />
          <Path d="M36 7.5 V18.5 M30.5 13 H41.5" stroke="#F2A541" strokeWidth={1.2} />
        </Svg>
      );
    case 'milk':
      return (
        <Svg {...s}>
          <Path d="M14 16 L18 8 H30 L34 16 V42 H14 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Rect x={18} y={4} width={12} height={4} rx={1} fill="#8FA8C8" stroke={ink} strokeWidth={2} />
          <Path d="M14 26 H34 V42 H14 Z" fill="#8FA8C8" />
          <Circle cx={24} cy={33} r={4} fill="#fff" />
        </Svg>
      );
    case 'ayran':
      return (
        <Svg {...s}>
          <Path d="M13 10 H35 L32.5 42 H15.5 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M14 16 H34 L32.5 40 H15.5 Z" fill="#F4FBF7" />
          <Path d="M14 16 Q17 12 20 16 Q23 12 26 16 Q29 12 32 16 Q33.5 14 34 16" fill="#fff" stroke="#9BC9B4" strokeWidth={1.5} />
          <G fill="#6FAE8E">
            <Path d="M20 24 q3 -4 6 0 q-3 3 -6 0 Z" />
            <Path d="M24 31 q3 -4 6 0 q-3 3 -6 0 Z" />
          </G>
        </Svg>
      );
    case 'greentea':
      // handleless cup with a tea leaf
      return (
        <Svg {...s}>
          <Path d="M8 16 H38 Q38 40 23 40 Q8 40 8 16 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M10.2 20 H35.8 Q34.6 37.6 23 37.6 Q11.4 37.6 10.2 20 Z" fill="#7DBE5A" />
          <Ellipse cx={23} cy={20} rx={12.8} ry={2.2} fill="#A8D88A" />
          <Path d="M30 4 Q42 4 40 14 Q30 14 30 4 Z" fill="#56B886" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M31 5 Q35 9 39 13" stroke={ink} strokeWidth={1.2} fill="none" />
          <Path d="M14 6 Q12 9 14 12 M20 5 Q18 8 20 11" stroke="#B7C9A8" strokeWidth={2} strokeLinecap="round" fill="none" />
        </Svg>
      );
    case 'sparkling':
      // bottle with bubbles
      return (
        <Svg {...s}>
          <Path d="M20 10 H28 V15 Q35 18 35 25 V41 Q35 44 32 44 H16 Q13 44 13 41 V25 Q13 18 20 15 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Rect x={19} y={4} width={10} height={6} rx={2} fill="#3BA6CC" stroke={ink} strokeWidth={2.2} />
          <Path d="M14.3 23 H33.7 V41 Q33.7 42.7 32 42.7 H16 Q14.3 42.7 14.3 41 Z" fill="#5FC6E8" />
          <G fill="#fff" opacity={0.9}>
            <Circle cx={19} cy={36} r={2} />
            <Circle cx={25} cy={31} r={1.6} />
            <Circle cx={29} cy={37} r={2.3} />
            <Circle cx={22} cy={27} r={1.3} />
            <Circle cx={28} cy={26} r={1.1} />
          </G>
        </Svg>
      );
    case 'smoothie':
      return (
        <Svg {...s}>
          <Path d="M30 2 L26 18" stroke="#FFD166" strokeWidth={3.2} strokeLinecap="round" />
          <Path d="M14 12 H34 L31.5 44 H16.5 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M14.8 17 H33.2 L31 42 H17 Z" fill="#F06292" />
          <Path d="M14.8 17 Q17.5 13 20.5 17 Q23.5 13 26.5 17 Q29.5 13 33.2 17 Z" fill="#F8A5C2" />
          <Circle cx={15} cy={11} r={4.2} fill="#E04F5F" stroke={ink} strokeWidth={1.6} />
          <Path d="M14 7.5 Q15 6 16.5 7" stroke="#56B886" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Circle cx={21} cy={29} r={1.4} fill="#C2185B" opacity={0.6} />
          <Circle cx={27} cy={34} r={1.4} fill="#C2185B" opacity={0.6} />
        </Svg>
      );
    case 'soda':
      // can
      return (
        <Svg {...s}>
          <Path d="M13 9 Q13 6 16 6 H32 Q35 6 35 9 V40 Q35 44 31 44 H17 Q13 44 13 40 Z" fill="#E04F5F" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Ellipse cx={24} cy={8} rx={9.5} ry={2.5} fill="#D6DEE6" stroke={ink} strokeWidth={1.8} />
          <Path d="M21 7.5 H27" stroke={ink} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M13.5 26 Q19 20 24 26 T34.5 26 V32 Q29 38 24 32 T13.5 32 Z" fill="#fff" />
          <Path d="M17 14 V22" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        </Svg>
      );
  }
}

// ---------- custom drinks ----------
import type { Strings } from './i18n';
import { CustomDrink, HYDRATION } from './store';

export type Shape = 'glass' | 'tall' | 'mug' | 'bottle' | 'jar' | 'cocktail';
export type Topping = 'none' | 'lemon' | 'straw' | 'ice' | 'mint' | 'bubbles' | 'boba';
export const SHAPES: Shape[] = ['glass', 'tall', 'mug', 'bottle', 'jar', 'cocktail'];
export const TOPPINGS: Topping[] = ['none', 'lemon', 'straw', 'ice', 'mint', 'bubbles', 'boba'];
/** Soft "drink" colors that sit well next to the built-in drinks:
 *  lemonade, orange juice, peach, berry, grape, mint, matcha, sky water. */
export const CUSTOM_COLORS = ['#FFD54F', '#FFA94D', '#FF9EAA', '#F06292', '#A78BFA', '#4DD4A0', '#A3D977', '#5BB8FF'];

/** Older custom drinks used an emoji — pick the closest look. */
export function lookOf(c: CustomDrink): { shape: Shape; topping: Topping } {
  if (c.shape) return { shape: c.shape as Shape, topping: (c.topping as Topping) ?? 'none' };
  const e = c.emoji ?? '';
  const map: Record<string, [Shape, Topping]> = {
    '🍋': ['glass', 'lemon'], '🥤': ['tall', 'straw'], '🧃': ['bottle', 'none'], '🍵': ['mug', 'none'], '🥥': ['glass', 'straw'], '🧋': ['tall', 'boba'],
    '🍉': ['glass', 'ice'], '🍓': ['jar', 'none'], '🌿': ['glass', 'mint'], '⚡': ['bottle', 'bubbles'], '🍯': ['mug', 'none'], '🥣': ['mug', 'none'],
  };
  const [shape, topping] = map[e] ?? ['glass', 'none'];
  return { shape, topping };
}

const lighten = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v: number) => Math.round(v + (255 - v) * 0.45);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
};

/** A user-made drink, drawn in the same hand-drawn style as the built-in drinks. */
export function CustomDrinkIcon({ shape, color, topping, size = 40 }: { shape: Shape; color: string; topping: Topping; size?: number }) {
  const ink = '#16324F';
  const light = lighten(color);
  let vessel: React.ReactNode;
  let liquid: React.ReactNode;
  let surfaceY = 20; // where toppings sit
  switch (shape) {
    case 'tall':
      vessel = <Path d="M15 4 H33 L31.5 44 H16.5 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />;
      liquid = (
        <>
          <Path d="M15.6 15 H32.4 L31.2 42 H16.8 Z" fill={color} />
          <Path d="M15.6 15 Q20 12.5 24 15 T32.4 15" fill={light} />
        </>
      );
      surfaceY = 15;
      break;
    case 'mug':
      vessel = (
        <>
          <Path d="M35 19 Q42 19 42 26 Q42 33 35 32" stroke={ink} strokeWidth={2.5} fill="none" />
          <Path d="M9 13 H35 V32 Q35 41 22 41 Q9 41 9 32 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        </>
      );
      liquid = (
        <>
          <Path d="M10.3 17 H33.7 V32 Q33.7 39.6 22 39.6 Q10.3 39.6 10.3 32 Z" fill={color} />
          <Ellipse cx={22} cy={17} rx={11.7} ry={2.4} fill={light} />
        </>
      );
      surfaceY = 17;
      break;
    case 'bottle':
      vessel = (
        <>
          <Path d="M20 10 H28 V15 Q35 18 35 25 V41 Q35 44 32 44 H16 Q13 44 13 41 V25 Q13 18 20 15 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Rect x={19} y={4} width={10} height={6} rx={2} fill={color} stroke={ink} strokeWidth={2.2} />
        </>
      );
      liquid = (
        <>
          <Path d="M14.3 24 H33.7 V41 Q33.7 42.7 32 42.7 H16 Q14.3 42.7 14.3 41 Z" fill={color} />
          <Rect x={14.3} y={22.5} width={19.4} height={3} fill={light} />
          <Rect x={17} y={30} width={14} height={7} rx={2} fill="#fff" opacity={0.75} />
        </>
      );
      surfaceY = 23;
      break;
    case 'jar':
      vessel = (
        <>
          <Path d="M12 13 H36 V39 Q36 44 31 44 H17 Q12 44 12 39 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Rect x={11} y={6} width={26} height={7} rx={2.5} fill="#C9D6E3" stroke={ink} strokeWidth={2.2} />
        </>
      );
      liquid = (
        <>
          <Path d="M13.3 19 H34.7 V39 Q34.7 42.7 31 42.7 H17 Q13.3 42.7 13.3 39 Z" fill={color} />
          <Path d="M13.3 19 Q18 16.5 24 19 T34.7 19" fill={light} />
          <Circle cx={19} cy={31} r={2.6} fill={light} />
          <Circle cx={28} cy={35} r={2.2} fill={light} />
        </>
      );
      surfaceY = 19;
      break;
    case 'cocktail':
      vessel = (
        <>
          <Path d="M24 27 V41" stroke={ink} strokeWidth={2.5} />
          <Ellipse cx={24} cy={42} rx={9} ry={2.6} fill="#fff" stroke={ink} strokeWidth={2.2} />
          <Path d="M7 9 H41 L24 28 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        </>
      );
      liquid = (
        <>
          <Path d="M11.5 13 H36.5 L24 26.5 Z" fill={color} />
          <Path d="M11.5 13 H36.5" stroke={light} strokeWidth={2.4} />
        </>
      );
      surfaceY = 13;
      break;
    default: // glass
      vessel = <Path d="M12 8 H36 L33 42 H15 Z" fill="#fff" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />;
      liquid = (
        <>
          <Path d="M13.6 20 H34.4 L33 40 H15 Z" fill={color} />
          <Path d="M13.6 20 Q19 17 24 20 T34.4 20" fill={light} />
        </>
      );
      surfaceY = 20;
  }

  const y = surfaceY;
  let top: React.ReactNode = null;
  let inside: React.ReactNode = null;
  switch (topping) {
    case 'lemon':
      top = (
        <G>
          <Circle cx={36} cy={y - 8} r={6.5} fill="#FFE27A" stroke={ink} strokeWidth={2} />
          <Circle cx={36} cy={y - 8} r={3.8} fill="#FFF3B8" />
          <Path d={`M36 ${y - 12} V${y - 4} M32 ${y - 8} H40`} stroke="#F2C14E" strokeWidth={1.2} />
        </G>
      );
      break;
    case 'straw':
      top = <Path d={`M31 ${Math.max(1, y - 17)} L25.5 ${y + 6}`} stroke="#FF6B6B" strokeWidth={3.2} strokeLinecap="round" />;
      break;
    case 'mint':
      top = (
        <G>
          <Ellipse cx={15} cy={y - 4} rx={5} ry={2.8} fill="#56B886" stroke={ink} strokeWidth={1.5} transform={`rotate(-35 15 ${y - 4})`} />
          <Ellipse cx={20} cy={y - 6} rx={5} ry={2.8} fill="#7ED9A6" stroke={ink} strokeWidth={1.5} transform={`rotate(25 20 ${y - 6})`} />
        </G>
      );
      break;
    case 'ice':
      inside = (
        <G>
          <Rect x={17} y={y + 1} width={7} height={7} rx={2} fill="#fff" opacity={0.85} stroke="#BFE3FF" strokeWidth={1} transform={`rotate(-12 20 ${y + 4})`} />
          <Rect x={25} y={y + 3} width={6.5} height={6.5} rx={2} fill="#fff" opacity={0.8} stroke="#BFE3FF" strokeWidth={1} transform={`rotate(15 28 ${y + 6})`} />
        </G>
      );
      break;
    case 'bubbles':
      inside = (
        <G fill="#fff" opacity={0.8}>
          <Circle cx={19} cy={y + 9} r={1.8} />
          <Circle cx={26} cy={y + 5} r={1.4} />
          <Circle cx={29} cy={y + 12} r={2} />
          <Circle cx={22} cy={y + 15} r={1.2} />
        </G>
      );
      break;
    case 'boba':
      inside = (
        <G fill="#3B2A22">
          {[17, 21.5, 26, 30.5, 19.5, 24, 28.5].map((x, i) => (
            <Circle key={i} cx={x} cy={i < 4 ? 38.5 : 35} r={2} />
          ))}
        </G>
      );
      top = <Path d={`M31 ${Math.max(1, y - 17)} L25.5 ${y + 6}`} stroke="#FF8FA8" strokeWidth={4.5} strokeLinecap="round" />;
      break;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {vessel}
      {liquid}
      {inside}
      {top}
    </Svg>
  );
}

export type DrinkView = { id: string; name: string; color: string; tint: string; sizes: number[]; hydration: number; custom?: CustomDrink };

/** One view of any drink — built-in or user-created. */
export function resolveDrink(id: string, s: Strings, customs: CustomDrink[]): DrinkView {
  const c = customs.find((d) => d.id === id);
  if (c) {
    const sizes = Array.from(new Set([c.size, 150, 250, 330, 500]))
      .sort((a, b) => a - b)
      .slice(0, 5);
    return { id, name: c.name, color: c.color, tint: c.color + '26', sizes, hydration: c.hydration, custom: c };
  }
  const m = DRINKS.find((d) => d.id === id) ?? DRINKS[0];
  return { id: m.id, name: s.drinks[m.id], color: m.color, tint: m.tint, sizes: m.sizes, hydration: HYDRATION[m.id], custom: undefined };
}

export function AnyDrinkIcon({ id, customs, size = 40 }: { id: string; customs: CustomDrink[]; size?: number }) {
  const c = customs.find((d) => d.id === id);
  if (!c) return <DrinkIcon id={(DRINKS.some((d) => d.id === id) ? id : 'water') as DrinkId} size={size} />;
  const l = lookOf(c);
  return <CustomDrinkIcon shape={l.shape} topping={l.topping} color={c.color} size={size} />;
}
