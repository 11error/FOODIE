import { Image, type ImageProps } from 'expo-image';
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, pressedStyle, type as textType } from '../theme';
import { Icon } from './Icon';

export function Photo({ uri, style }: { uri: string; style?: ImageProps['style'] }) {
  return <Image source={{ uri }} style={style} contentFit="cover" transition={180} recyclingKey={uri} />;
}

export function Avatar({ uri, size = 36, style }: { uri: string; size?: number; style?: ImageProps['style'] }) {
  return <Photo uri={uri} style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.bgDeep }, style]} />;
}

export function Stars({ value, size = 14, onChange }: { value: number; size?: number; onChange?: (value: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${star} ${star === 1 ? 'star' : 'stars'}`} disabled={!onChange} onPress={() => onChange?.(star)} hitSlop={6}>
          <Icon name="star" size={size} filled={value >= star} color={value >= star ? colors.ink : colors.lineStrong} />
        </Pressable>
      ))}
    </View>
  );
}

export function BackButton({ light = false }: { light?: boolean }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityLabel="Go back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ pressed }) => [
        {
          width: 38,
          height: 38,
          borderRadius: 19,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: light ? 'rgba(251,248,244,0.94)' : colors.paper,
          borderWidth: light ? 0 : StyleSheet.hairlineWidth,
          borderColor: colors.lineStrong,
        },
        pressedStyle(pressed),
      ]}
    >
      <Icon name="chevron" dir="left" size={18} />
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'solid',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'ghost';
  disabled?: boolean;
}) {
  const solid = variant === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: solid ? colors.ink : 'transparent',
          borderRadius: 999,
          paddingVertical: 14,
          paddingHorizontal: 18,
          alignItems: 'center',
          borderWidth: solid ? 0 : StyleSheet.hairlineWidth,
          borderColor: colors.ink,
          opacity: disabled ? 0.4 : 1,
        },
        pressedStyle(pressed),
      ]}
    >
      <Text style={{ color: solid ? colors.ivory : colors.ink, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Segmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line }}>
      {options.map((option) => {
        const active = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            onPress={() => onChange(option.id)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1.5, borderBottomColor: active ? colors.ink : 'transparent' }}
          >
            <Text style={{ fontSize: 14, color: active ? colors.ink : colors.mute }}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          paddingHorizontal: 12,
          paddingVertical: 7,
          borderRadius: 999,
          backgroundColor: active ? colors.ink : 'transparent',
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: active ? colors.ink : colors.lineStrong,
        },
        pressedStyle(pressed),
      ]}
    >
      <Text style={{ fontSize: 13, color: active ? colors.ivory : colors.inkSoft }}>{label}</Text>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
  autoFocus = false,
  onSubmit,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
}) {
  return (
    <View style={styles.search}>
      <Icon name="search" size={16} color={colors.mute} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mute}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        style={[styles.input, noOutline]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Icon name="close" size={16} color={colors.mute} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ScreenHeader({
  title,
  kicker,
  right,
  light = false,
}: {
  title?: string;
  kicker?: string;
  right?: ReactNode;
  light?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <BackButton light={light} />
      <View style={{ flex: 1 }}>
        {kicker ? <Text style={textType.kicker}>{kicker}</Text> : null}
        {title ? <Text style={[textType.heading, { fontSize: 22 }]} numberOfLines={1}>{title}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({ kicker, title, action, onAction }: { kicker?: string; title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ paddingHorizontal: 20, marginBottom: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
      <View style={{ flex: 1 }}>
        {kicker ? <Text style={textType.kicker}>{kicker}</Text> : null}
        <Text style={[textType.heading, { marginTop: kicker ? 3 : 0 }]}>{title}</Text>
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ fontSize: 13, color: colors.inkSoft }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({ title, body, action, onAction }: { title: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ paddingHorizontal: 28, paddingVertical: 36 }}>
      <Text style={[textType.heading, { fontSize: 28 }]}>{title}</Text>
      <Text style={[textType.body, { marginTop: 8 }]}>{body}</Text>
      {action && onAction ? (
        <View style={{ marginTop: 18, alignSelf: 'flex-start' }}>
          <Button label={action} onPress={onAction} variant="ghost" />
        </View>
      ) : null}
    </View>
  );
}

export function MetaLine({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return <Text style={[textType.meta, style]}>{children}</Text>;
}

export function useTopInset() {
  return useSafeAreaInsets().top;
}

export const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : undefined;

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.paper,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    padding: 0,
    fontFamily: font.sans,
  },
});
