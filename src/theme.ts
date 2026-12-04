import { Platform, StyleSheet } from 'react-native';

export const colors = {
  bg: '#F3EEE7',
  bgDeep: '#E8E0D4',
  paper: '#FBF8F4',
  ink: '#1C1917',
  inkSoft: '#5C564E',
  mute: '#8A8178',
  line: '#E4DACE',
  lineStrong: '#D3C6B6',
  sea: '#E3DBD0',
  land: '#F7F2EA',
  oxblood: '#7A3E36',
  chip: '#E9E1D6',
  scrim: 'rgba(22, 18, 14, 0.72)',
  overlay: 'rgba(28, 25, 23, 0.4)',
  ivory: '#FBF8F4',
  frame: '#241E1A',
};

export const font = {
  serif: 'Newsreader_500Medium',
  serifReg: 'Newsreader_400Regular',
  serifIt: 'Newsreader_400Regular_Italic',
  serifSem: 'Newsreader_600SemiBold',
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
};

export const type = StyleSheet.create({
  kicker: {
    fontSize: 11,
    letterSpacing: 1.7,
    color: colors.mute,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: font.serif,
    fontSize: 32,
    lineHeight: 36,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  heading: {
    fontFamily: font.serif,
    fontSize: 26,
    lineHeight: 30,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  name: {
    fontFamily: font.serif,
    fontSize: 17,
    lineHeight: 21,
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.mute,
  },
  button: {
    fontSize: 15,
    color: colors.ivory,
    letterSpacing: 0.2,
  },
});

export function pressedStyle(pressed: boolean) {
  return { opacity: pressed ? 0.68 : 1 };
}
