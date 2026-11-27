import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C } from './theme';
import { Look, LookBack, LookFront, NO_LOOK } from './Outfits';

/**
 * Bulud — a chubby cloud that fills with water as the user drinks.
 * progress: 0..1+ (target), the displayed level eases toward it.
 */
const W = 260;
const H = 230;
const PAD = 38; // headroom for tall hats
const TOP = 34; // highest point of the cloud body
const BOTTOM = 172; // lowest point of the cloud body

const bodyShapes = (props: any) => (
  <>
    <Circle cx={88} cy={104} r={44} {...props} />
    <Circle cx={134} cy={86} r={52} {...props} />
    <Circle cx={182} cy={108} r={40} {...props} />
    <Rect x={44} y={104} width={180} height={68} rx={34} {...props} />
  </>
);

export type { Look } from './Outfits';

export default function Cloud({ progress, size = 1, celebrate = false, look = NO_LOOK, still = false }: { progress: number; size?: number; celebrate?: boolean; look?: Look; still?: boolean }) {
  const [t, setT] = useState(0);
  const shown = useRef(progress);
  const target = useRef(progress);
  target.current = progress;
  const [, force] = useState(0);

  useEffect(() => {
    if (still) {
      shown.current = target.current;
      force(1);
      return;
    }
    let raf: number;
    const start = Date.now();
    const loop = () => {
      const diff = target.current - shown.current;
      shown.current += diff * 0.08;
      if (Math.abs(diff) < 0.001) shown.current = target.current;
      setT((Date.now() - start) / 1000);
      force((n) => (n + 1) % 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const p = Math.max(0, Math.min(1, shown.current));
  const full = progress >= 1;
  const mood = progress >= 1 ? 4 : progress >= 0.75 ? 3 : progress >= 0.45 ? 2 : progress >= 0.2 ? 1 : 0;

  // water surface with a moving wave
  const level = BOTTOM - p * (BOTTOM - TOP + 6);
  const amp = p > 0.02 && p < 0.99 ? 4 : 1.5;
  let wave = `M 30 ${H} L 30 ${level}`;
  for (let x = 30; x <= 240; x += 6) {
    wave += ` L ${x} ${level + Math.sin(x / 18 + t * 2.4) * amp}`;
  }
  wave += ` L 240 ${H} Z`;
  let wave2 = `M 30 ${H} L 30 ${level + 4}`;
  for (let x = 30; x <= 240; x += 6) {
    wave2 += ` L ${x} ${level + 4 + Math.sin(x / 14 - t * 1.8 + 1) * amp * 0.8}`;
  }
  wave2 += ` L 240 ${H} Z`;

  const bob = Math.sin(t * 1.6) * 5;
  const squash = 1 + Math.sin(t * 1.6 + Math.PI / 2) * 0.012;
  const blink = t % 4.2 > 4.05;

  const eyeY = 116;
  const eyeL = 112;
  const eyeR = 158;

  const Eyes = () => {
    if (blink && mood < 4) {
      return (
        <G stroke={C.ink} strokeWidth={4} strokeLinecap="round">
          <Path d={`M ${eyeL - 7} ${eyeY} L ${eyeL + 7} ${eyeY}`} />
          <Path d={`M ${eyeR - 7} ${eyeY} L ${eyeR + 7} ${eyeY}`} />
        </G>
      );
    }
    if (mood === 4) {
      // happy closed eyes ^ ^
      return (
        <G stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" fill="none">
          <Path d={`M ${eyeL - 9} ${eyeY + 3} Q ${eyeL} ${eyeY - 9} ${eyeL + 9} ${eyeY + 3}`} />
          <Path d={`M ${eyeR - 9} ${eyeY + 3} Q ${eyeR} ${eyeY - 9} ${eyeR + 9} ${eyeY + 3}`} />
        </G>
      );
    }
    if (mood === 0) {
      // droopy tired eyes
      return (
        <G>
          <Ellipse cx={eyeL} cy={eyeY + 2} rx={6} ry={5} fill={C.ink} />
          <Ellipse cx={eyeR} cy={eyeY + 2} rx={6} ry={5} fill={C.ink} />
          <G stroke={C.ink} strokeWidth={3.5} strokeLinecap="round">
            <Path d={`M ${eyeL - 9} ${eyeY - 6} L ${eyeL + 6} ${eyeY - 12}`} />
            <Path d={`M ${eyeR + 9} ${eyeY - 6} L ${eyeR - 6} ${eyeY - 12}`} />
          </G>
        </G>
      );
    }
    const r = mood >= 2 ? 8 : 7;
    return (
      <G>
        <Circle cx={eyeL} cy={eyeY} r={r} fill={C.ink} />
        <Circle cx={eyeR} cy={eyeY} r={r} fill={C.ink} />
        <Circle cx={eyeL + 2.5} cy={eyeY - 3} r={2.6} fill="#fff" />
        <Circle cx={eyeR + 2.5} cy={eyeY - 3} r={2.6} fill="#fff" />
      </G>
    );
  };

  const Mouth = () => {
    const mx = (eyeL + eyeR) / 2;
    const my = 136;
    switch (mood) {
      case 0: // dry, open "ahh" with tongue
        return (
          <G>
            <Ellipse cx={mx} cy={my + 3} rx={8} ry={6} fill={C.ink} />
            <Ellipse cx={mx} cy={my + 6} rx={5} ry={3} fill={C.pink} />
          </G>
        );
      case 1:
        return <Path d={`M ${mx - 8} ${my + 2} Q ${mx} ${my + 6} ${mx + 8} ${my + 2}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />;
      case 2:
        return <Path d={`M ${mx - 11} ${my} Q ${mx} ${my + 11} ${mx + 11} ${my}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />;
      default:
        return (
          <G>
            <Path d={`M ${mx - 14} ${my - 2} Q ${mx} ${my + 20} ${mx + 14} ${my - 2} Z`} fill={C.ink} />
            <Path d={`M ${mx - 7} ${my + 7} Q ${mx} ${my + 3} ${mx + 7} ${my + 7} Q ${mx} ${my + 13} ${mx - 7} ${my + 7} Z`} fill={C.pink} />
          </G>
        );
    }
  };

  // rain drops when full
  const drops = full
    ? [0, 1, 2, 3, 4].map((i) => {
        const x = 78 + i * 28;
        const y = 178 + (((t * 60 + i * 23) % 50));
        const o = 1 - ((t * 60 + i * 23) % 50) / 50;
        return <Path key={i} d={`M ${x} ${y} q 4 7 0 10 q -4 -3 0 -10 Z`} fill={C.water} opacity={o} />;
      })
    : null;

  // sweat drop when thirsty
  const sweat = mood === 0 ? (
    <Path d={`M 196 ${80 + Math.sin(t * 3) * 2} q 6 9 0 13 q -6 -4 0 -13 Z`} fill="#9FD3FF" stroke="#6BB8F5" strokeWidth={1.5} />
  ) : null;

  return (
    <View style={{ width: W * size, height: (H + PAD) * size, transform: [{ translateY: bob }, { scaleY: squash }] }}>
      <Svg width={W * size} height={(H + PAD) * size} viewBox={`0 ${-PAD} ${W} ${H + PAD}`}>
        <Defs>
          <ClipPath id="bodyClip">{bodyShapes({})}</ClipPath>
          <LinearGradient id="waterG" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#7CC4FF" />
            <Stop offset="1" stopColor={C.waterDeep} />
          </LinearGradient>
          <LinearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#FF8FA8" />
            <Stop offset="0.5" stopColor="#FFD166" />
            <Stop offset="1" stopColor="#7ED9A6" />
          </LinearGradient>
        </Defs>

        {(full || celebrate) && (
          <G opacity={0.9}>
            <Path d="M 20 170 A 110 110 0 0 1 240 170" stroke="#FF8FA8" strokeWidth={10} fill="none" />
            <Path d="M 32 170 A 98 98 0 0 1 228 170" stroke="#FFD166" strokeWidth={10} fill="none" />
            <Path d="M 44 170 A 86 86 0 0 1 216 170" stroke="#7ED9A6" strokeWidth={10} fill="none" />
            <Path d="M 56 170 A 74 74 0 0 1 204 170" stroke="#7CC4FF" strokeWidth={10} fill="none" />
          </G>
        )}

        {/* soft shadow */}
        <Ellipse cx={134} cy={208} rx={78 - bob} ry={8} fill="#BFD9F0" opacity={0.6} />

        <LookBack look={look} t={t} />

        {/* outline (drawn thick underneath) then white body on top = clean union outline */}
        <G>{bodyShapes({ fill: '#CFE6FA', stroke: '#B5D6F3', strokeWidth: 10 })}</G>
        <G>{bodyShapes({ fill: '#FFFFFF' })}</G>

        {/* water inside */}
        <G clipPath="url(#bodyClip)">
          <Path d={wave2} fill="#A9DBFF" opacity={0.8} />
          <Path d={wave} fill="url(#waterG)" />
          {/* bubbles */}
          {p > 0.08 &&
            [0, 1, 2].map((i) => {
              const by = BOTTOM - ((t * 22 + i * 37) % Math.max(10, BOTTOM - level));
              return <Circle key={i} cx={90 + i * 40 + Math.sin(t * 2 + i) * 4} cy={by} r={3 + i} fill="#fff" opacity={0.45} />;
            })}
          {/* glossy highlight */}
          <Ellipse cx={100} cy={70} rx={22} ry={11} fill="#fff" opacity={0.7} transform="rotate(-20 100 70)" />
        </G>

        {/* cheeks */}
        <Ellipse cx={96} cy={132} rx={10} ry={6} fill={C.pink} opacity={mood >= 2 ? 0.75 : 0.35} />
        <Ellipse cx={174} cy={132} rx={10} ry={6} fill={C.pink} opacity={mood >= 2 ? 0.75 : 0.35} />

        <Eyes />
        <Mouth />
        {sweat}
        {drops}
        <LookFront look={look} t={t} />
      </Svg>
    </View>
  );
}

