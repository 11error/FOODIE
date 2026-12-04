import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

export type IconName =
  | 'explore'
  | 'map'
  | 'food'
  | 'person'
  | 'plus'
  | 'bookmark'
  | 'star'
  | 'search'
  | 'sliders'
  | 'close'
  | 'chevron'
  | 'check'
  | 'share'
  | 'more'
  | 'note'
  | 'link'
  | 'clock'
  | 'phone'
  | 'globe'
  | 'arrow';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  dir?: 'up' | 'down' | 'left' | 'right';
};

export function Icon({ name, size = 22, color = colors.ink, filled = false, dir = 'down' }: Props) {
  const stroke = color;
  const sw = 1.6;
  const common = { stroke, strokeWidth: sw, fill: 'none' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  let body = null;
  switch (name) {
    case 'explore':
      body = (
        <>
          <Circle cx="12" cy="12" r="8" {...common} />
          <Path d="M14.6 9.4L11.2 11.1 9.5 14.6 12.9 12.9 14.6 9.4z" fill={color} stroke="none" />
        </>
      );
      break;
    case 'map':
      body = (
        <>
          <Path d="M12 21s6-5.1 6-10a6 6 0 1 0-12 0c0 4.9 6 10 6 10z" {...common} />
          <Circle cx="12" cy="11" r="1.7" fill={color} stroke="none" />
        </>
      );
      break;
    case 'food':
      body = <Path d="M7 3.8h10a.5.5 0 0 1 .5.5V20l-5.5-2.4L6.5 20V4.3A.5.5 0 0 1 7 3.8z" {...common} />;
      break;
    case 'person':
      body = (
        <>
          <Circle cx="12" cy="8.5" r="3" {...common} />
          <Path d="M6.2 19.2c1.2-2.5 3.1-3.7 5.8-3.7s4.6 1.2 5.8 3.7" {...common} />
        </>
      );
      break;
    case 'plus':
      body = <Path d="M12 6.5v11M6.5 12h11" {...common} />;
      break;
    case 'bookmark':
      body = (
        <Path
          d="M7 4.5h10a.5.5 0 0 1 .5.5v14.2L12 16.2 6.5 19.2V5a.5.5 0 0 1 .5-.5z"
          stroke={stroke}
          strokeWidth={sw}
          fill={filled ? color : 'none'}
          strokeLinejoin="round"
        />
      );
      break;
    case 'star':
      body = (
        <Path
          d="M12 3.8l2.1 4.5 4.9.6-3.6 3.4.9 4.9L12 15l-4.3 2.2.9-4.9L4.9 8.9l4.9-.6L12 3.8z"
          stroke={stroke}
          strokeWidth={1.4}
          fill={filled ? color : 'none'}
          strokeLinejoin="round"
        />
      );
      break;
    case 'search':
      body = (
        <>
          <Circle cx="11" cy="11" r="6" {...common} />
          <Path d="M15.8 15.8L20 20" {...common} />
        </>
      );
      break;
    case 'sliders':
      body = (
        <>
          <Path d="M4 8h16M4 16h16" {...common} />
          <Circle cx="9" cy="8" r="2" fill={colors.paper} stroke={stroke} strokeWidth={sw} />
          <Circle cx="15" cy="16" r="2" fill={colors.paper} stroke={stroke} strokeWidth={sw} />
        </>
      );
      break;
    case 'close':
      body = <Path d="M7 7l10 10M17 7L7 17" {...common} />;
      break;
    case 'chevron':
      body = <Path d="M6.5 9.5L12 15l5.5-5.5" {...common} />;
      break;
    case 'check':
      body = <Path d="M5.5 12.5l4 4 9-9" {...common} />;
      break;
    case 'share':
      body = (
        <>
          <Circle cx="7" cy="12" r="2.2" {...common} />
          <Circle cx="17" cy="7" r="2.2" {...common} />
          <Circle cx="17" cy="17" r="2.2" {...common} />
          <Path d="M9 11.2l6-3.2M9 12.8l6 3.2" {...common} />
        </>
      );
      break;
    case 'more':
      body = (
        <>
          <Circle cx="6" cy="12" r="1.2" fill={color} />
          <Circle cx="12" cy="12" r="1.2" fill={color} />
          <Circle cx="18" cy="12" r="1.2" fill={color} />
        </>
      );
      break;
    case 'note':
      body = (
        <>
          <Path d="M7 4.5h7l4 4V19.5H7v-15z" {...common} />
          <Path d="M14 4.5V9h4.5M9 13h6M9 16h4" {...common} />
        </>
      );
      break;
    case 'link':
      body = <Path d="M10 13.5l4-4M8.2 15.2l-1.4 1.4a3 3 0 0 1-4.2-4.2l2.2-2.2a3 3 0 0 1 4.2 0M15.8 8.8l1.4-1.4a3 3 0 0 1 4.2 4.2l-2.2 2.2a3 3 0 0 1-4.2 0" {...common} />;
      break;
    case 'clock':
      body = (
        <>
          <Circle cx="12" cy="12" r="8" {...common} />
          <Path d="M12 8v4.5l3 2" {...common} />
        </>
      );
      break;
    case 'phone':
      body = <Path d="M8 4.8h2.2l1.2 3-1.6 1a11 11 0 0 0 5.4 5.4l1-1.6 3 1.2V17a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 6.5 6.4 1.5 1.5 0 0 1 8 4.8z" {...common} />;
      break;
    case 'globe':
      body = (
        <>
          <Circle cx="12" cy="12" r="8" {...common} />
          <Path d="M4 12h16M12 4c2.2 2.4 3.3 5 3.3 8s-1.1 5.6-3.3 8c-2.2-2.4-3.3-5-3.3-8s1.1-5.6 3.3-8z" {...common} />
        </>
      );
      break;
    case 'arrow':
      body = (
        <>
          <Path d="M6 12h12" {...common} />
          <Path d="M13 7l5 5-5 5" {...common} />
        </>
      );
      break;
    default:
      body = <Rect x="5" y="5" width="14" height="14" {...common} />;
  }

  const turn = dir === 'left' ? '90deg' : dir === 'right' ? '-90deg' : dir === 'up' ? '180deg' : '0deg';
  return (
    <View style={{ width: size, height: size, transform: name === 'chevron' ? [{ rotate: turn }] : undefined }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {body}
      </Svg>
    </View>
  );
}
