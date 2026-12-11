import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from './theme';

export type TabIconName = 'home' | 'stats' | 'wardrobe' | 'settings';

/** One consistent icon set for the tab bar: outlined when idle, filled when active. */
export default function TabIcon({ name, active, size = 26 }: { name: TabIconName; active: boolean; size?: number }) {
  const col = active ? C.waterDeep : '#93A7BD';
  const fill = active ? C.water : 'none';
  const sw = 2;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path d="M12 2.8C12 2.8 5.2 10.4 5.2 14.6a6.8 6.8 0 0 0 13.6 0C18.8 10.4 12 2.8 12 2.8Z" fill={fill} stroke={col} strokeWidth={sw} strokeLinejoin="round" />
          {active && <Path d="M9 15.2a3 3 0 0 0 2.6 2.7" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" fill="none" />}
        </>
      )}
      {name === 'stats' && (
        <>
          <Rect x={3.5} y={12} width={4.2} height={8.5} rx={1.6} fill={fill} stroke={col} strokeWidth={sw} />
          <Rect x={9.9} y={6} width={4.2} height={14.5} rx={1.6} fill={active ? C.waterDeep : 'none'} stroke={col} strokeWidth={sw} />
          <Rect x={16.3} y={9.5} width={4.2} height={11} rx={1.6} fill={fill} stroke={col} strokeWidth={sw} />
        </>
      )}
      {name === 'wardrobe' && (
        <>
          <Path d="M12 7.2V6.4a1.9 1.9 0 1 1 1.9-1.9" stroke={col} strokeWidth={sw} strokeLinecap="round" fill="none" />
          <Path d="M12 7.2 3.2 14.6c-.9.8-.4 2.2.8 2.2h16c1.2 0 1.7-1.4.8-2.2L12 7.2Z" fill={fill} stroke={col} strokeWidth={sw} strokeLinejoin="round" />
        </>
      )}
      {name === 'settings' && (
        <>
          <Path
            d="M12 2.9l1.6 1.9 2.4-.5.9 2.3 2.3.9-.5 2.4 1.9 1.6-1.9 1.6.5 2.4-2.3.9-.9 2.3-2.4-.5L12 21.1l-1.6-1.9-2.4.5-.9-2.3-2.3-.9.5-2.4L3.4 12l1.9-1.6-.5-2.4 2.3-.9.9-2.3 2.4.5Z"
            fill={fill}
            stroke={col}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Circle cx={12} cy={12} r={3} fill={active ? '#fff' : 'none'} stroke={active ? '#fff' : col} strokeWidth={sw} />
        </>
      )}
    </Svg>
  );
}
