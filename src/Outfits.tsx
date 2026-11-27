import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/**
 * Bulud's wardrobe — three slots that mix & match.
 * All drawings use Bulud's 260x230 coordinate space:
 * head top ≈ (134, 34) · eyes (112,116) & (158,116) · mouth ≈ y 136 · body bottom y 172.
 */
export type Slot = 'head' | 'face' | 'neck' | 'extra';
export type HeadId = 'none' | 'party' | 'beanie' | 'cat' | 'headphones' | 'papaq' | 'kelagayi' | 'flowers' | 'crown' | 'wizard' | 'straw' | 'viking' | 'chef' | 'unicorn' | 'halo' | 'cowboy' | 'grad' | 'santa';
export type FaceId = 'none' | 'freckles' | 'shades' | 'nose' | 'hearts' | 'stars' | 'gent' | 'patch' | 'glasses3d' | 'mask';
export type NeckId = 'none' | 'bow' | 'tie' | 'scarf' | 'medal' | 'cape' | 'pearls' | 'lei' | 'bandana';
export type ExtraId = 'none' | 'balloon' | 'umbrella' | 'sun' | 'butterfly' | 'orbit' | 'snow';
export type Look = { head: HeadId; face: FaceId; neck: NeckId; extra?: ExtraId };
export type ItemId = HeadId | FaceId | NeckId | ExtraId;

export const NO_LOOK: Look = { head: 'none', face: 'none', neck: 'none', extra: 'none' };
export const SLOTS: Slot[] = ['head', 'face', 'neck', 'extra'];

/** earn: a badge id — completing that badge unlocks the item for free users too. */
type Item = { id: string; premium: boolean; bg: string; earn?: string };
export const ITEMS: Record<Slot, Item[]> = {
  head: [
    { id: 'none', premium: false, bg: '#F1F6FB' },
    { id: 'party', premium: false, bg: '#F1EBFF' },
    { id: 'beanie', premium: false, bg: '#FFE9EC' },
    { id: 'cat', premium: false, bg: '#FFF1DE' },
    { id: 'halo', premium: true, bg: '#FFF8DC', earn: 'glasses' },
    { id: 'crown', premium: true, bg: '#FFF6D9' },
    { id: 'papaq', premium: true, bg: '#F3ECE8' },
    { id: 'kelagayi', premium: true, bg: '#FFE3E5' },
    { id: 'unicorn', premium: true, bg: '#FCEBFF' },
    { id: 'wizard', premium: true, bg: '#ECE6FF' },
    { id: 'viking', premium: true, bg: '#EAF0F5' },
    { id: 'headphones', premium: true, bg: '#EEE7FF' },
    { id: 'flowers', premium: true, bg: '#FFF0F4' },
    { id: 'cowboy', premium: true, bg: '#FBEBDD' },
    { id: 'chef', premium: true, bg: '#F2F6FA' },
    { id: 'grad', premium: true, bg: '#E8EDF6' },
    { id: 'santa', premium: true, bg: '#FFE6E6' },
    { id: 'straw', premium: true, bg: '#FFF4DC' },
  ],
  face: [
    { id: 'none', premium: false, bg: '#F1F6FB' },
    { id: 'freckles', premium: false, bg: '#FFEFE8' },
    { id: 'shades', premium: false, bg: '#E7F0FA' },
    { id: 'nose', premium: false, bg: '#FFE6E8' },
    { id: 'hearts', premium: true, bg: '#FFE6EE' },
    { id: 'stars', premium: true, bg: '#FFF6D9' },
    { id: 'mask', premium: true, bg: '#E4EEFF' },
    { id: 'glasses3d', premium: true, bg: '#EFF7FF' },
    { id: 'gent', premium: true, bg: '#F3ECE8' },
    { id: 'patch', premium: true, bg: '#E9EEF3' },
  ],
  neck: [
    { id: 'none', premium: false, bg: '#F1F6FB' },
    { id: 'bow', premium: false, bg: '#FFE9EC' },
    { id: 'tie', premium: false, bg: '#E4F1FF' },
    { id: 'medal', premium: true, bg: '#FFF6D9', earn: 'streak3' },
    { id: 'cape', premium: true, bg: '#FFE6E6' },
    { id: 'scarf', premium: true, bg: '#E3F7EE' },
    { id: 'pearls', premium: true, bg: '#F6F3FB' },
    { id: 'lei', premium: true, bg: '#FFEFF4' },
    { id: 'bandana', premium: true, bg: '#FFE9E6' },
  ],
  extra: [
    { id: 'none', premium: false, bg: '#F1F6FB' },
    { id: 'balloon', premium: false, bg: '#FFEAF0' },
    { id: 'sun', premium: true, bg: '#FFF6D9', earn: 'early' },
    { id: 'umbrella', premium: true, bg: '#E8F3FF' },
    { id: 'butterfly', premium: true, bg: '#F4ECFF' },
    { id: 'orbit', premium: true, bg: '#FFF8E0' },
    { id: 'snow', premium: true, bg: '#EAF6FF' },
  ],
};

/** Items a free user can wear right now: free ones + those unlocked by earned badges. */
export const isUnlocked = (slot: Slot, id: string, premium: boolean, badges: string[]) => {
  const it = ITEMS[slot].find((i) => i.id === id);
  if (!it || !it.premium || premium) return true;
  return !!it.earn && badges.includes(it.earn);
};

export const isPremiumItem = (slot: Slot, id: string) => !!ITEMS[slot].find((i) => i.id === id)?.premium;

/** Drop items the user doesn't own (premium items without a subscription, unearned rewards). */
export function allowedLook(look: Look, premium: boolean, badges: string[] = []): Look {
  const out: any = { ...NO_LOOK };
  for (const k of SLOTS) {
    const id = (look as any)[k] ?? 'none';
    out[k] = isUnlocked(k, id, premium, badges) ? id : 'none';
  }
  return out;
}

export function randomLook(premium: boolean, badges: string[] = []): Look {
  const out: any = {};
  for (const slot of SLOTS) {
    const wearing = ITEMS[slot].filter((i) => i.id !== 'none' && isUnlocked(slot, i.id, premium, badges));
    // usually wear something, sometimes nothing (extras a bit less often)
    const chance = slot === 'extra' ? 0.55 : 0.8;
    out[slot] = Math.random() < chance && wearing.length ? wearing[Math.floor(Math.random() * wearing.length)].id : 'none';
  }
  return out as Look;
}

const INK = '#16324F';

const star = (cx: number, cy: number, r: number, inner = 0.45) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * inner : r;
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + 'Z';
};
const sparkle = (cx: number, cy: number, r: number) => `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
const heart = (cx: number, cy: number, k = 1) =>
  `M ${cx} ${cy + 11 * k} C ${cx - 20 * k} ${cy - 1 * k} ${cx - 11 * k} ${cy - 17 * k} ${cx} ${cy - 7 * k} C ${cx + 11 * k} ${cy - 17 * k} ${cx + 20 * k} ${cy - 1 * k} ${cx} ${cy + 11 * k} Z`;
const buta = (x: number, y: number, s = 1, rot = 0) => (
  <Path
    d={`M ${x} ${y} q ${7 * s} ${-3 * s} ${6 * s} ${-10 * s} q ${-1 * s} ${-5 * s} ${-6 * s} ${-4 * s} q ${4 * s} ${3 * s} ${0} ${6 * s} q ${-5 * s} ${2 * s} ${0} ${8 * s} Z`}
    fill="#FFD166"
    stroke="#8C0E18"
    strokeWidth={1}
    transform={`rotate(${rot} ${x} ${y})`}
  />
);

/** Things that hang BEHIND Bulud (drawn before the body). */
export function LookBack({ look, t }: { look: Look; t: number }) {
  if (look.neck !== 'cape') return null;
  const w = (k: number) => Math.sin(t * 3 + k) * 4;
  return (
    <G>
      <Path
        d={`M 64 112 Q 38 160 ${44 + w(0)} 214 Q 68 ${204 + w(1)} 90 214 Q 112 ${204 + w(2)} 134 214 Q 156 ${204 + w(3)} 178 214 Q 200 ${204 + w(4)} ${224 + w(5)} 214 Q 230 160 206 112 Z`}
        fill="#E04F5F"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path d="M 70 130 Q 56 170 60 204" stroke="#FF8A8A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
    </G>
  );
}

/** Things drawn ON Bulud (after the face): neck, then face, then head. */
export function LookFront({ look, t }: { look: Look; t: number }) {
  return (
    <G>
      <Neck id={look.neck} t={t} />
      <Face id={look.face} t={t} />
      <Head id={look.head} t={t} />
      <Extra id={look.extra ?? 'none'} t={t} />
    </G>
  );
}

function Neck({ id, t }: { id: NeckId; t: number }) {
  switch (id) {
    case 'bow':
      return (
        <G>
          <Path d="M 135 160 L 110 147 Q 105 160 110 173 Z" fill="#FF6B6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 135 160 L 160 147 Q 165 160 160 173 Z" fill="#FF6B6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Circle cx={118} cy={156} r={2} fill="#fff" />
          <Circle cx={116} cy={165} r={2} fill="#fff" />
          <Circle cx={152} cy={156} r={2} fill="#fff" />
          <Circle cx={154} cy={165} r={2} fill="#fff" />
          <Rect x={128} y={153} width={14} height={14} rx={5} fill="#E04F5F" stroke={INK} strokeWidth={3} />
        </G>
      );
    case 'scarf': {
      const sway = Math.sin(t * 2) * 4;
      return (
        <G>
          <Path d={`M 168 166 L 188 162 L ${196 + sway} 206 L ${176 + sway} 210 Z`} fill="#2FAE7F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <Path key={i} d={`M ${178 + sway + i * 5} 209 l ${0.5} 7`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          ))}
          <Path d={`M 171 178 L ${190 + sway * 0.4} 175 M 173 190 L ${193 + sway * 0.7} 187`} stroke="#FFD166" strokeWidth={4} />
          <Path d="M 56 146 Q 134 172 214 146 L 216 166 Q 134 192 54 166 Z" fill="#34C38F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 60 156 Q 134 182 210 156" stroke="#FFD166" strokeWidth={4} fill="none" />
          {[76, 100, 124, 148, 172, 196].map((x) => (
            <Path key={x} d={`M ${x} ${150 + Math.abs(134 - x) * -0.12 + 8} l 4 10`} stroke="#2A9D70" strokeWidth={3} strokeLinecap="round" />
          ))}
        </G>
      );
    }
    case 'medal': {
      const r = Math.sin(t * 2.2) * 6;
      return (
        <G transform={`rotate(${r} 135 140)`}>
          <Path d="M 110 136 L 128 174 L 140 174 L 123 136 Z" fill="#4DA8FF" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M 160 136 L 142 174 L 130 174 L 147 136 Z" fill="#FF6B6B" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Circle cx={135} cy={184} r={15} fill="#FFD166" stroke={INK} strokeWidth={3} />
          <Circle cx={135} cy={184} r={10} fill="none" stroke="#E0A800" strokeWidth={2} />
          <Path d={star(135, 184, 7)} fill="#E0A800" />
          <Path d="M 126 177 Q 128 174 131 173" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" />
        </G>
      );
    }
    case 'cape':
      // ties + golden clasp in front; the cape itself is in LookBack
      return (
        <G>
          <Path d="M 74 128 Q 104 156 134 158 Q 164 156 196 128" stroke="#E04F5F" strokeWidth={7} fill="none" strokeLinecap="round" />
          <Path d="M 74 128 Q 104 156 134 158 Q 164 156 196 128" stroke={INK} strokeWidth={1.5} fill="none" opacity={0.25} />
          <Circle cx={134} cy={158} r={9} fill="#FFD166" stroke={INK} strokeWidth={3} />
          <Path d={star(134, 158, 5)} fill="#E0A800" />
        </G>
      );
    case 'tie':
      return (
        <G>
          <Path d="M 127 150 L 143 150 L 140 161 L 130 161 Z" fill="#2E86E8" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M 130 161 L 140 161 L 148 188 L 135 200 L 122 188 Z" fill="#4DA8FF" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M 128 170 L 143 176 M 126 181 L 146 189" stroke="#2E86E8" strokeWidth={3} />
        </G>
      );
    case 'pearls': {
      const pts: React.ReactNode[] = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const x = (1 - u) * (1 - u) * 82 + 2 * u * (1 - u) * 135 + u * u * 188;
        const y = (1 - u) * (1 - u) * 138 + 2 * u * (1 - u) * 178 + u * u * 138;
        pts.push(<Circle key={i} cx={x} cy={y} r={5} fill="#FFFDF8" stroke="#C9D6E3" strokeWidth={1.5} />);
      }
      return (
        <G>
          {pts}
          <Circle cx={135} cy={170} r={7} fill="#FFD3DD" stroke={INK} strokeWidth={2} />
          <Ellipse cx={133} cy={168} rx={2} ry={1.4} fill="#fff" />
        </G>
      );
    }
    case 'lei': {
      const cols = ['#FF8FA8', '#FFD166', '#B39DFF', '#FF6B6B', '#7ED9A6'];
      const fl: React.ReactNode[] = [];
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        const x = (1 - u) * (1 - u) * 80 + 2 * u * (1 - u) * 135 + u * u * 190;
        const y = (1 - u) * (1 - u) * 138 + 2 * u * (1 - u) * 182 + u * u * 138;
        const c = cols[i % cols.length];
        fl.push(
          <G key={i}>
            {[0, 1, 2, 3, 4].map((k) => (
              <Circle key={k} cx={x + Math.cos((k * 2 * Math.PI) / 5 + i) * 4.5} cy={y + Math.sin((k * 2 * Math.PI) / 5 + i) * 4.5} r={4.2} fill={c} stroke={INK} strokeWidth={1} />
            ))}
            <Circle cx={x} cy={y} r={2.4} fill="#fff" />
          </G>,
        );
      }
      return <G>{fl}</G>;
    }
    case 'bandana':
      return (
        <G>
          <Path d="M 68 140 Q 135 160 202 140 L 140 198 Q 135 202 130 198 Z" fill="#E04F5F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          {[
            [100, 152],
            [124, 158],
            [148, 158],
            [172, 152],
            [118, 172],
            [152, 172],
            [135, 186],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={2.6} fill="#fff" />
          ))}
          <Path d="M 120 165 q 3 -3 6 0 M 144 165 q 3 -3 6 0" stroke="#fff" strokeWidth={1.5} fill="none" />
        </G>
      );
    default:
      return null;
  }
}

function Face({ id, t }: { id: FaceId; t: number }) {
  switch (id) {
    case 'freckles':
      return (
        <G fill="#E58B6B" opacity={0.85}>
          {[
            [88, 126],
            [95, 131],
            [100, 125],
            [94, 122],
            [170, 125],
            [176, 130],
            [182, 125],
            [176, 121],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.8} />
          ))}
        </G>
      );
    case 'shades':
      return (
        <G>
          <Path d="M 92 110 L 178 110" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <Path d="M 94 108 L 130 108 Q 130 130 112 130 Q 94 130 94 108 Z" fill="#16324F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 140 108 L 176 108 Q 176 130 158 130 Q 140 130 140 108 Z" fill="#16324F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 100 113 L 110 113 M 146 113 L 156 113" stroke="#7CC4FF" strokeWidth={3} strokeLinecap="round" />
          <Path d={`M ${102 + ((t * 30) % 60)} 112 l 6 10`} stroke="#fff" strokeWidth={2} opacity={0.5} />
        </G>
      );
    case 'hearts': {
      const k = 1 + Math.sin(t * 5) * 0.05; // heart-beat
      return (
        <G>
          <Path d="M 128 112 Q 135 108 142 112" stroke={INK} strokeWidth={3} fill="none" />
          <Path d={heart(112, 117, k)} fill="#FF5C8A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d={heart(158, 117, k)} fill="#FF5C8A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Ellipse cx={106} cy={112} rx={3} ry={2} fill="#fff" opacity={0.8} />
          <Ellipse cx={152} cy={112} rx={3} ry={2} fill="#fff" opacity={0.8} />
        </G>
      );
    }
    case 'stars':
      return (
        <G>
          <Path d="M 127 113 Q 135 109 143 113" stroke={INK} strokeWidth={3} fill="none" />
          <Path d={star(112, 117, 17, 0.5)} fill="#FFD166" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d={star(158, 117, 17, 0.5)} fill="#FFD166" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Circle cx={112} cy={118} r={4} fill={INK} />
          <Circle cx={158} cy={118} r={4} fill={INK} />
          <Path d={sparkle(186, 96, 5 + Math.sin(t * 4) * 2)} fill="#FFD166" />
        </G>
      );
    case 'gent':
      return (
        <G>
          <Circle cx={158} cy={116} r={14} fill="#fff" fillOpacity={0.25} stroke="#C9A227" strokeWidth={3.5} />
          <Path d="M 171 122 Q 186 146 176 168" stroke="#C9A227" strokeWidth={2} fill="none" strokeDasharray="3 3" />
          <Path
            d="M 135 131 Q 124 122 113 130 Q 106 135 101 128 Q 103 141 116 139 Q 128 137 135 133 Q 142 137 154 139 Q 167 141 169 128 Q 164 135 157 130 Q 146 122 135 131 Z"
            fill="#4A3427"
            stroke={INK}
            strokeWidth={1.5}
          />
        </G>
      );
    case 'patch':
      return (
        <G>
          <Path d="M 80 94 Q 134 104 190 126" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Ellipse cx={112} cy={117} rx={14} ry={12} fill="#16324F" stroke={INK} strokeWidth={2} />
          <Path d={star(112, 117, 5)} fill="#fff" opacity={0.9} />
        </G>
      );
    case 'nose':
      return (
        <G>
          <Circle cx={135} cy={127} r={8.5} fill="#FF4D5E" stroke={INK} strokeWidth={2.5} />
          <Ellipse cx={132} cy={124} rx={2.6} ry={1.8} fill="#fff" opacity={0.8} />
        </G>
      );
    case 'glasses3d':
      return (
        <G>
          <Path d="M 90 108 L 180 108 L 178 128 L 140 128 L 135 121 L 130 128 L 92 128 Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Rect x={97} y={112} width={30} height={12} rx={3} fill="#FF5C5C" opacity={0.85} />
          <Rect x={143} y={112} width={30} height={12} rx={3} fill="#3CC8F0" opacity={0.85} />
          <Path d="M 100 114 L 108 114" stroke="#fff" strokeWidth={2} opacity={0.7} />
        </G>
      );
    case 'mask': {
      const f = Math.sin(t * 6) * 4;
      return (
        <G>
          <Path d={`M 90 110 Q 78 104 ${68} ${100 + f} M 90 114 Q 80 114 ${70} ${116 + f}`} stroke="#2B6BE0" strokeWidth={4} fill="none" strokeLinecap="round" />
          <Path d="M 88 110 Q 112 96 135 108 Q 158 96 182 110 Q 178 132 158 130 Q 146 128 135 121 Q 124 128 112 130 Q 92 132 88 110 Z" fill="#2B6BE0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Ellipse cx={112} cy={116} rx={8} ry={5.5} fill="#fff" />
          <Ellipse cx={158} cy={116} rx={8} ry={5.5} fill="#fff" />
          <Circle cx={113} cy={116} r={3.4} fill={INK} />
          <Circle cx={159} cy={116} r={3.4} fill={INK} />
        </G>
      );
    }
    default:
      return null;
  }
}

function Head({ id, t }: { id: HeadId; t: number }) {
  switch (id) {
    case 'party': {
      const bob = Math.sin(t * 4) * 2;
      return (
        <G transform="rotate(12 150 40)">
          <Path d="M 122 48 L 150 -16 L 178 48 Z" fill="#B39DFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Circle cx={144} cy={28} r={4} fill="#FFD166" />
          <Circle cx={158} cy={14} r={3.5} fill="#7ED9A6" />
          <Circle cx={162} cy={36} r={4} fill="#FF8FA8" />
          <Circle cx={150} cy={2} r={3} fill="#FFD166" />
          <Path d="M 122 48 Q 150 56 178 48" stroke="#FF8FA8" strokeWidth={6} fill="none" strokeLinecap="round" />
          <Circle cx={150} cy={-20 + bob} r={8} fill="#FF8FA8" stroke={INK} strokeWidth={2.5} />
          <Path d={sparkle(176, -10, 4 + Math.sin(t * 5) * 1.5)} fill="#FFD166" />
        </G>
      );
    }
    case 'beanie': {
      const bob = Math.sin(t * 3) * 1.5;
      return (
        <G>
          <Path d="M 94 46 Q 96 -2 134 -4 Q 172 -2 174 46 Z" fill="#FF6B6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 99 22 Q 134 10 169 22" stroke="#fff" strokeWidth={6} fill="none" />
          <Path d="M 112 4 L 112 40 M 134 -2 L 134 40 M 156 4 L 156 40" stroke="#E04F5F" strokeWidth={2} opacity={0.6} />
          <Rect x={89} y={40} width={90} height={19} rx={9.5} fill="#E04F5F" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 10 }).map((_, i) => (
            <Path key={i} d={`M ${98 + i * 8} 45 l 0 9`} stroke="#B83445" strokeWidth={2} strokeLinecap="round" />
          ))}
          <Circle cx={134} cy={-12 + bob} r={12} fill="#fff" stroke={INK} strokeWidth={3} />
          <Path d={`M 128 ${-16 + bob} q 3 -3 6 0 M 133 ${-9 + bob} q 3 -3 6 0`} stroke="#D6E6F5" strokeWidth={2} fill="none" />
        </G>
      );
    }
    case 'headphones': {
      const ny = (k: number) => 70 - ((t * 22 + k * 25) % 50);
      const no = (k: number) => 1 - ((t * 22 + k * 25) % 50) / 50;
      return (
        <G>
          <Path d="M 74 112 Q 70 20 134 18 Q 198 20 194 112" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <Path d="M 74 112 Q 70 20 134 18 Q 198 20 194 112" stroke="#8E6CEF" strokeWidth={8} fill="none" strokeLinecap="round" />
          <Rect x={58} y={94} width={30} height={44} rx={14} fill="#8E6CEF" stroke={INK} strokeWidth={3} />
          <Rect x={180} y={96} width={30} height={44} rx={14} fill="#8E6CEF" stroke={INK} strokeWidth={3} />
          <Rect x={64} y={102} width={8} height={28} rx={4} fill="#B39DFF" />
          <Rect x={196} y={104} width={8} height={28} rx={4} fill="#B39DFF" />
          {[0, 1].map((k) => (
            <G key={k} opacity={no(k)}>
              <Circle cx={218 + k * 10} cy={ny(k) + 8} r={4.5} fill={INK} />
              <Path d={`M ${222 + k * 10} ${ny(k) + 8} L ${222 + k * 10} ${ny(k) - 8} L ${230 + k * 10} ${ny(k) - 5}`} stroke={INK} strokeWidth={2.5} fill="none" />
            </G>
          ))}
        </G>
      );
    }
    case 'papaq': {
      // fluffy sheepskin: bumpy outline (stroked bumps underneath, filled bumps on top)
      const bumps: [number, number, number][] = [];
      for (let x = 98; x <= 170; x += 12) bumps.push([x, -10 + Math.abs(134 - x) * 0.06, 9]); // top
      for (let y = 4; y <= 46; y += 11) {
        bumps.push([92 - (y - 4) * 0.05, y, 8.5]); // left
        bumps.push([176 + (y - 4) * 0.05, y, 8.5]); // right
      }
      const curls: React.ReactNode[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const x = 100 + c * 13 + (r % 2) * 6.5;
          const y = 2 + r * 13;
          if (x > 166) continue;
          curls.push(<Path key={`${r}-${c}`} d={`M ${x} ${y} q 5 -7 10 -1 q 1 6 -5 6 q -4 -1 -2 -4`} stroke="#7A6155" strokeWidth={2.6} fill="none" strokeLinecap="round" />);
        }
      }
      return (
        <G>
          {bumps.map(([x, y, r], i) => (
            <Circle key={'o' + i} cx={x} cy={y} r={r} fill="#2E2421" stroke={INK} strokeWidth={5} />
          ))}
          <Path d="M 88 56 Q 134 70 180 56 L 180 48 Q 134 60 88 48 Z" fill="#2E2421" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {bumps.map(([x, y, r], i) => (
            <Circle key={'i' + i} cx={x} cy={y} r={r} fill="#2E2421" />
          ))}
          <Path d="M 92 -8 L 176 -8 L 180 54 Q 134 66 88 54 Z" fill="#2E2421" />
          {curls}
          <Path d="M 98 4 Q 96 26 99 46" stroke="#5A4740" strokeWidth={4} fill="none" strokeLinecap="round" />
          <Path d="M 90 52 Q 134 64 178 52" stroke="#55433C" strokeWidth={3} fill="none" />
        </G>
      );
    }
    case 'kelagayi':
      // Azerbaijani silk headscarf with buta (paisley) pattern
      return (
        <G>
          <Path d="M 198 116 L 214 150 L 202 152 Z" fill="#C1121F" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M 196 118 L 200 156 L 190 150 Z" fill="#A50E1A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path
            d="M 66 122 Q 56 34 134 22 Q 212 34 202 124 Q 196 130 188 124 Q 192 54 134 44 Q 76 54 80 124 Q 72 130 66 122 Z"
            fill="#C1121F"
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {buta(88, 70, 1, -40)}
          {buta(108, 44, 1, -15)}
          {buta(134, 36, 1, 0)}
          {buta(160, 44, 1, 15)}
          {buta(180, 70, 1, 40)}
          {buta(73, 104, 0.9, -70)}
          {buta(195, 104, 0.9, 70)}
          <Path d="M 82 120 Q 76 56 134 46 Q 192 56 186 120" stroke="#FFD166" strokeWidth={2} strokeDasharray="2 5" fill="none" strokeLinecap="round" />
          <Circle cx={198} cy={118} r={6} fill="#A50E1A" stroke={INK} strokeWidth={2.5} />
        </G>
      );
    case 'flowers': {
      const cols = ['#FF8FA8', '#FFD166', '#FFFFFF', '#B39DFF', '#FF8FA8', '#FFD166', '#FFFFFF', '#B39DFF', '#FF8FA8'];
      const sw = Math.sin(t * 1.5) * 0.02;
      const at = (i: number, rr = 52) => {
        const a = Math.PI * (1.1 + i * 0.1 + sw);
        return [134 + Math.cos(a) * rr, 86 + Math.sin(a) * rr];
      };
      let vine = '';
      for (let i = 0; i <= 8; i += 0.5) {
        const [x, y] = at(i, 53);
        vine += `${i ? 'L' : 'M'} ${x} ${y} `;
      }
      return (
        <G>
          <Path d={vine} stroke="#56B886" strokeWidth={4} fill="none" strokeLinecap="round" />
          {cols.map((_, i) => {
            if (i === 8) return null;
            const [x, y] = at(i + 0.5, 54);
            return <Ellipse key={'l' + i} cx={x} cy={y - 4} rx={6} ry={3} fill="#7ED9A6" stroke={INK} strokeWidth={1} transform={`rotate(${-60 + i * 18} ${x} ${y - 4})`} />;
          })}
          {cols.map((c, i) => {
            const [x, y] = at(i);
            const big = i % 2 === 0 ? 1.15 : 0.9;
            return (
              <G key={i}>
                {[0, 1, 2, 3, 4].map((k) => (
                  <Circle key={k} cx={x + Math.cos((k * 2 * Math.PI) / 5 + i) * 6 * big} cy={y + Math.sin((k * 2 * Math.PI) / 5 + i) * 6 * big} r={5 * big} fill={c} stroke={INK} strokeWidth={1.5} />
                ))}
                <Circle cx={x} cy={y} r={3.8 * big} fill="#F2A541" stroke={INK} strokeWidth={1} />
              </G>
            );
          })}
          <Path d={sparkle(80, 40, 4 + Math.sin(t * 3) * 1.5)} fill="#FFD166" />
        </G>
      );
    }
    case 'crown': {
      const tw = (k: number) => 0.4 + Math.abs(Math.sin(t * 2.5 + k)) * 0.6;
      return (
        <G transform="rotate(-8 134 30)">
          <Path d="M 100 38 L 104 -2 L 119 20 L 134 -10 L 149 20 L 164 -2 L 168 38 Z" fill="#FFD166" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 100 34 L 168 34 L 166 52 Q 134 58 102 52 Z" fill="#F5B82E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Circle cx={104} cy={-3} r={5} fill="#FFD166" stroke={INK} strokeWidth={2.5} />
          <Circle cx={134} cy={-12} r={5.5} fill="#FFD166" stroke={INK} strokeWidth={2.5} />
          <Circle cx={164} cy={-3} r={5} fill="#FFD166" stroke={INK} strokeWidth={2.5} />
          <Ellipse cx={134} cy={44} rx={6} ry={5} fill="#E04F5F" stroke={INK} strokeWidth={2} />
          <Circle cx={114} cy={44} r={4} fill="#4DA8FF" stroke={INK} strokeWidth={2} />
          <Circle cx={154} cy={44} r={4} fill="#34C38F" stroke={INK} strokeWidth={2} />
          <Path d="M 110 26 L 114 14" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          <Path d={sparkle(176, -6, 6)} fill="#FFF3B0" opacity={tw(0)} />
          <Path d={sparkle(94, 12, 4)} fill="#FFF3B0" opacity={tw(1.7)} />
        </G>
      );
    }
    case 'wizard': {
      const tw = (k: number) => 0.3 + Math.abs(Math.sin(t * 2 + k)) * 0.7;
      return (
        <G>
          <Ellipse cx={134} cy={46} rx={54} ry={11} fill="#5B3FC4" stroke={INK} strokeWidth={3} />
          <Path d="M 100 46 Q 116 10 132 -18 Q 142 -36 160 -32 Q 150 -20 150 0 Q 154 24 168 46 Z" fill="#6C4FD8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 104 38 Q 134 47 165 38" stroke="#FFD166" strokeWidth={6} fill="none" />
          <Path d={star(126, 16, 6)} fill="#FFD166" opacity={tw(0)} />
          <Path d={star(145, 2, 4.5)} fill="#FFD166" opacity={tw(1.3)} />
          <Path d={star(148, 26, 5)} fill="#FFD166" opacity={tw(2.4)} />
          {/* little magic raindrops falling from the tip */}
          {[0, 1, 2].map((k) => {
            const p = (t * 0.8 + k / 3) % 1;
            return <Path key={k} d={`M ${166 + k * 8} ${-30 + p * 40} q 3 5 0 7 q -3 -2 0 -7 Z`} fill="#7CC4FF" opacity={1 - p} />;
          })}
        </G>
      );
    }
    case 'straw':
      return (
        <G transform="rotate(-6 134 40)">
          <Ellipse cx={134} cy={42} rx={76} ry={15} fill="#F2D08A" stroke={INK} strokeWidth={3} />
          <Path d="M 70 44 Q 134 60 198 44 M 80 36 Q 134 30 188 36" stroke="#D9B36A" strokeWidth={2} fill="none" />
          <Path d="M 104 42 Q 102 2 134 0 Q 166 2 164 42 Z" fill="#EBC26E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 110 30 L 116 4 M 124 32 L 126 1 M 144 32 L 142 1 M 158 30 L 152 4" stroke="#D9B36A" strokeWidth={1.5} />
          <Path d="M 104 28 Q 134 35 164 28 L 164 40 Q 134 47 104 40 Z" fill="#4DA8FF" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4].map((k) => (
            <Circle key={k} cx={156 + Math.cos((k * 2 * Math.PI) / 5) * 5} cy={34 + Math.sin((k * 2 * Math.PI) / 5) * 5} r={4} fill="#fff" stroke={INK} strokeWidth={1.2} />
          ))}
          <Circle cx={156} cy={34} r={3} fill="#FFD166" />
        </G>
      );
    case 'cat': {
      const tw = Math.sin(t * 3) > 0.92 ? 6 : 0; // an ear twitches now and then
      return (
        <G>
          <Path d="M 90 64 Q 134 24 178 64" stroke="#E89A3C" strokeWidth={7} fill="none" strokeLinecap="round" />
          <G transform={`rotate(${-tw} 108 46)`}>
            <Path d="M 94 56 L 98 10 L 128 40 Z" fill="#FFB547" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <Path d="M 101 46 L 103 24 L 117 38 Z" fill="#FF8FA8" />
          </G>
          <G>
            <Path d="M 174 56 L 170 10 L 140 40 Z" fill="#FFB547" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <Path d="M 167 46 L 165 24 L 151 38 Z" fill="#FF8FA8" />
          </G>
        </G>
      );
    }
    case 'halo': {
      const bob = Math.sin(t * 2) * 3;
      return (
        <G transform={`translate(0 ${bob})`}>
          <Ellipse cx={134} cy={6} rx={38} ry={10} stroke="#FFE9A8" strokeWidth={14} fill="none" opacity={0.5} />
          <Ellipse cx={134} cy={6} rx={38} ry={10} stroke="#FFD166" strokeWidth={6} fill="none" />
          <Path d={sparkle(176, -6, 4 + Math.sin(t * 4) * 1.5)} fill="#FFD166" />
          <Path d={sparkle(92, 16, 3 + Math.cos(t * 4) * 1.2)} fill="#FFD166" />
        </G>
      );
    }
    case 'viking':
      return (
        <G>
          <Path d="M 98 30 Q 64 22 68 -14 Q 80 12 102 16 Z" fill="#FFF4D6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 170 30 Q 204 22 200 -14 Q 188 12 166 16 Z" fill="#FFF4D6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 92 52 Q 94 0 134 -2 Q 174 0 176 52 Z" fill="#B8C4D0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 112 8 Q 106 26 106 46" stroke="#fff" strokeWidth={4} opacity={0.6} fill="none" strokeLinecap="round" />
          <Path d="M 134 -2 L 134 44" stroke="#8796A6" strokeWidth={4} />
          <Rect x={88} y={42} width={92} height={15} rx={7} fill="#9C7442" stroke={INK} strokeWidth={3} />
          {[100, 117, 134, 151, 168].map((x) => (
            <Circle key={x} cx={x} cy={49.5} r={2.6} fill="#FFD166" />
          ))}
        </G>
      );
    case 'chef': {
      const puffs: [number, number, number][] = [
        [108, 16, 17],
        [134, 4, 21],
        [160, 16, 17],
        [121, 24, 14],
        [147, 24, 14],
      ];
      return (
        <G>
          {puffs.map(([x, y, r], i) => (
            <Circle key={'o' + i} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={6} />
          ))}
          {puffs.map(([x, y, r], i) => (
            <Circle key={'i' + i} cx={x} cy={y} r={r} fill="#fff" />
          ))}
          <Rect x={104} y={26} width={60} height={28} rx={6} fill="#fff" stroke={INK} strokeWidth={3} />
          <Path d="M 118 30 L 118 50 M 134 30 L 134 50 M 150 30 L 150 50" stroke="#D6E6F5" strokeWidth={2.5} />
        </G>
      );
    }
    case 'unicorn': {
      const tw = 0.4 + Math.abs(Math.sin(t * 2.5)) * 0.6;
      return (
        <G>
          <Path d="M 122 44 L 134 -26 L 146 44 Z" fill="#FFE27A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 125 30 L 143 24 M 127 16 L 141 10 M 130 2 L 138 -2" stroke="#FF8FA8" strokeWidth={3} strokeLinecap="round" />
          <Path d="M 124 37 L 144 32 M 126 23 L 142 17 M 129 9 L 139 5" stroke="#B39DFF" strokeWidth={2} strokeLinecap="round" />
          <Path d="M 98 52 L 104 28 L 118 44 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M 170 52 L 164 28 L 150 44 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <Circle cx={112} cy={50} r={6} fill="#FF8FA8" stroke={INK} strokeWidth={1.5} />
          <Circle cx={158} cy={50} r={6} fill="#B39DFF" stroke={INK} strokeWidth={1.5} />
          <Path d={sparkle(160, -14, 5)} fill="#FFD166" opacity={tw} />
          <Path d={sparkle(108, 4, 4)} fill="#FF8FA8" opacity={1.2 - tw} />
        </G>
      );
    }
    case 'cowboy':
      return (
        <G transform="rotate(-5 134 40)">
          <Path d="M 62 40 Q 70 58 134 60 Q 198 58 206 40 Q 196 50 134 50 Q 72 50 62 40 Z" fill="#B87333" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 100 48 Q 94 0 118 2 Q 134 14 150 2 Q 174 0 168 48 Q 134 54 100 48 Z" fill="#D18A45" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 101 38 Q 134 46 167 38 L 168 46 Q 134 54 100 46 Z" fill="#6B3E1F" />
          <Path d={star(134, 42, 5)} fill="#FFD166" stroke={INK} strokeWidth={1} />
        </G>
      );
    case 'grad': {
      const sw = Math.sin(t * 2) * 3;
      return (
        <G>
          <Path d="M 106 28 L 106 48 Q 134 58 162 48 L 162 28 Z" fill="#2B3A55" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 72 18 L 134 -2 L 196 18 L 134 38 Z" fill="#33466A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d={`M 134 18 L 186 24 L ${188 + sw} 50`} stroke="#FFD166" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d={`M ${184 + sw} 50 L ${192 + sw} 50 L ${194 + sw} 62 L ${182 + sw} 62 Z`} fill="#FFD166" stroke={INK} strokeWidth={1.5} />
          <Circle cx={134} cy={18} r={4} fill="#FFD166" stroke={INK} strokeWidth={1.5} />
        </G>
      );
    }
    case 'santa': {
      const sw = Math.sin(t * 2) * 2;
      return (
        <G>
          <Path d={`M 94 48 Q 108 -8 166 -6 Q 192 2 ${198 + sw} 32 Q 182 12 164 16 Q 176 32 176 48 Z`} fill="#E04F5F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M 112 10 Q 104 26 102 42" stroke="#FF8A8A" strokeWidth={4} fill="none" strokeLinecap="round" />
          <Rect x={86} y={40} width={96} height={20} rx={10} fill="#fff" stroke={INK} strokeWidth={3} />
          {[98, 112, 126, 140, 154, 168].map((x) => (
            <Circle key={x} cx={x} cy={50} r={3} fill="#EAF2FA" />
          ))}
          <Circle cx={198 + sw} cy={36} r={10} fill="#fff" stroke={INK} strokeWidth={3} />
        </G>
      );
    }
    default:
      return null;
  }
}

/** Extras: things floating around Bulud. */
function Extra({ id, t }: { id: ExtraId; t: number }) {
  switch (id) {
    case 'balloon': {
      const bob = Math.sin(t * 1.6) * 5;
      const sway = Math.sin(t * 1.1) * 4;
      return (
        <G>
          <Path d={`M 208 150 Q ${222 + sway} 110 ${226 + sway} ${66 + bob}`} stroke={INK} strokeWidth={2} fill="none" />
          <Ellipse cx={226 + sway} cy={42 + bob} rx={19} ry={23} fill="#FF8FA8" stroke={INK} strokeWidth={3} />
          <Path d={`M ${222 + sway} ${64 + bob} L ${230 + sway} ${64 + bob} L ${226 + sway} ${70 + bob} Z`} fill="#FF8FA8" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <Ellipse cx={219 + sway} cy={32 + bob} rx={5} ry={8} fill="#fff" opacity={0.6} transform={`rotate(20 ${219 + sway} ${32 + bob})`} />
        </G>
      );
    }
    case 'umbrella': {
      const drops = [0, 1, 2, 3].map((k) => {
        const p = (t * 0.9 + k / 4) % 1;
        return <Path key={k} d={`M ${-2 + k * 22} ${-10 + p * 60} q 3 5 0 7 q -3 -2 0 -7 Z`} fill="#7CC4FF" opacity={p < 0.6 ? 0.9 : 0} />;
      });
      const tilt = Math.sin(t * 1.2) * 3;
      return (
        <G>
          {drops}
          <G transform={`rotate(${-12 + tilt} 40 150)`}>
            <Path d="M 40 30 L 40 150 Q 40 162 50 162 Q 58 162 58 154" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <Path d="M 0 52 Q 40 -4 80 52 Q 70 44 60 52 Q 50 44 40 52 Q 30 44 20 52 Q 10 44 0 52 Z" fill="#B39DFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <Path d="M 40 26 Q 30 34 20 52 M 40 26 Q 50 34 60 52" stroke="#8E6CEF" strokeWidth={2.5} fill="none" />
            <Circle cx={40} cy={24} r={3.5} fill={INK} />
          </G>
        </G>
      );
    }
    case 'sun': {
      const rot = (t * 25) % 360;
      return (
        <G>
          <G transform={`rotate(${rot} 224 26)`}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Path key={i} d="M 224 2 L 224 8" stroke="#FFB547" strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 45} 224 26)`} />
            ))}
          </G>
          <Circle cx={224} cy={26} r={14} fill="#FFD54F" stroke={INK} strokeWidth={2.5} />
          <Circle cx={219} cy={24} r={1.8} fill={INK} />
          <Circle cx={229} cy={24} r={1.8} fill={INK} />
          <Path d="M 219 30 Q 224 34 229 30" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Ellipse cx={215} cy={29} rx={2.5} ry={1.5} fill="#FF8FA8" opacity={0.8} />
          <Ellipse cx={233} cy={29} rx={2.5} ry={1.5} fill="#FF8FA8" opacity={0.8} />
        </G>
      );
    }
    case 'butterfly': {
      const x = 134 + Math.cos(t * 0.7) * 108;
      const y = 70 + Math.sin(t * 1.4) * 34;
      const flap = 0.35 + Math.abs(Math.sin(t * 9)) * 0.65;
      return (
        <G transform={`translate(${x} ${y})`}>
          <G transform={`scale(${flap} 1)`}>
            <Ellipse cx={-7} cy={-5} rx={8} ry={7} fill="#B39DFF" stroke={INK} strokeWidth={1.8} />
            <Ellipse cx={7} cy={-5} rx={8} ry={7} fill="#B39DFF" stroke={INK} strokeWidth={1.8} />
            <Ellipse cx={-5} cy={6} rx={5.5} ry={5} fill="#FF8FA8" stroke={INK} strokeWidth={1.8} />
            <Ellipse cx={5} cy={6} rx={5.5} ry={5} fill="#FF8FA8" stroke={INK} strokeWidth={1.8} />
          </G>
          <Ellipse cx={0} cy={0} rx={2} ry={9} fill={INK} />
          <Path d="M -1 -8 Q -4 -14 -6 -15 M 1 -8 Q 4 -14 6 -15" stroke={INK} strokeWidth={1.3} fill="none" />
        </G>
      );
    }
    case 'orbit': {
      const items = [0, 1, 2].map((k) => {
        const a = t * 1.3 + (k * Math.PI * 2) / 3;
        const x = 134 + Math.cos(a) * 118;
        const y = 112 + Math.sin(a) * 26;
        const sc = 0.75 + (Math.sin(a) + 1) * 0.25; // nearer = bigger
        const col = ['#FFD166', '#FF8FA8', '#7CC4FF'][k];
        return <Path key={k} d={star(x, y, 9 * sc)} fill={col} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />;
      });
      return <G>{items}</G>;
    }
    case 'snow': {
      const flakes = [12, 44, 70, 196, 222, 250, 30, 236].map((x, k) => {
        const p = (t * 0.25 + k * 0.137) % 1;
        const y = -30 + p * 250;
        const xx = x + Math.sin(t * 1.5 + k) * 6;
        const r = k % 3 === 0 ? 6 : 4.5;
        return (
          <G key={k} opacity={p > 0.9 ? (1 - p) * 10 : 1} transform={`rotate(${(t * 40 + k * 30) % 360} ${xx} ${y})`}>
            <Path d={`M ${xx - r} ${y} L ${xx + r} ${y} M ${xx} ${y - r} L ${xx} ${y + r} M ${xx - r * 0.7} ${y - r * 0.7} L ${xx + r * 0.7} ${y + r * 0.7} M ${xx - r * 0.7} ${y + r * 0.7} L ${xx + r * 0.7} ${y - r * 0.7}`} stroke="#9FD3FF" strokeWidth={2.2} strokeLinecap="round" />
          </G>
        );
      });
      return <G>{flakes}</G>;
    }
    default:
      return null;
  }
}
