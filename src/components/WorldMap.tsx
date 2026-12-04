import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { LAND_PATH, MAP_H, MAP_W } from '../data/landPath';
import { colors, font } from '../theme';

export type MapFocus = { lat: number; lng: number; zoom: number; token: number };

export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  kind: 'country' | 'been' | 'want' | 'visited' | 'favourite' | 'discover' | 'you' | 'cluster';
  label?: string;
  count?: number;
};

type ScreenPin = MapPin & { x: number; y: number };

function project(lat: number, lng: number) {
  return {
    x: ((lng + 180) / 360) * MAP_W,
    y: ((90 - lat) / 180) * MAP_H,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function WorldMap({
  focus,
  pins,
  selectedId,
  cluster = false,
  height,
  onPressPin,
}: {
  focus: MapFocus;
  pins: MapPin[];
  selectedId?: string | null;
  cluster?: boolean;
  height?: number;
  onPressPin?: (id: string) => void;
}) {
  const [box, setBox] = useState({ width: 0, height: height ?? 0 });
  const [view, setView] = useState(focus);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef({ x: 0, y: 0 });
  const grantRef = useRef({ x: 0, y: 0 });
  const viewRef = useRef(view);
  const pinsRef = useRef<ScreenPin[]>([]);
  const pressRef = useRef(onPressPin);
  viewRef.current = view;
  pressRef.current = onPressPin;

  useEffect(() => {
    panRef.current = { x: 0, y: 0 };
    setPan({ x: 0, y: 0 });
    setView(focus);
    // Only recenter when the caller asks, so pinch-free zoom stays put.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus.token]);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 2 || Math.abs(gesture.dy) > 2,
      onPanResponderGrant: () => {
        grantRef.current = { ...panRef.current };
      },
      onPanResponderMove: (_, gesture) => {
        panRef.current = { x: grantRef.current.x + gesture.dx, y: grantRef.current.y + gesture.dy };
        setPan({ ...panRef.current });
      },
      onPanResponderRelease: (event, gesture) => {
        if (Math.hypot(gesture.dx, gesture.dy) > 8) return;
        const { locationX, locationY } = event.nativeEvent;
        let best: ScreenPin | null = null;
        let bestDistance = 26;
        for (const pin of pinsRef.current) {
          const distance = Math.hypot(pin.x - locationX, pin.y - locationY);
          const slop = pin.kind === 'cluster' ? 30 : pin.kind === 'you' ? 18 : 22;
          if (distance < slop && distance < bestDistance) {
            best = pin;
            bestDistance = distance;
          }
        }
        if (!best) return;
        if (best.kind === 'cluster') {
          const current = viewRef.current;
          panRef.current = { x: 0, y: 0 };
          setPan({ x: 0, y: 0 });
          setView({ ...current, lat: best.lat, lng: best.lng, zoom: Math.min(current.zoom * 2.6, 2400) });
          return;
        }
        pressRef.current?.(best.id);
      },
    }),
  ).current;

  const frame = useMemo(() => {
    if (!box.width || !box.height) return null;
    const vbW = box.width / view.zoom;
    const vbH = box.height / view.zoom;
    const origin = project(view.lat, view.lng);
    const vbX = origin.x - vbW / 2 - pan.x / view.zoom;
    const vbY = origin.y - vbH / 2 - pan.y / view.zoom;
    return { vbW, vbH, vbX, vbY };
  }, [box.height, box.width, pan.x, pan.y, view.lat, view.lng, view.zoom]);

  const screenPins = useMemo(() => {
    if (!frame) return [];
    const placed = pins.map((pin) => {
      const point = project(pin.lat, pin.lng);
      return {
        ...pin,
        x: ((point.x - frame.vbX) / frame.vbW) * box.width,
        y: ((point.y - frame.vbY) / frame.vbH) * box.height,
      };
    });
    const visible = placed.filter((pin) => pin.x > -40 && pin.x < box.width + 40 && pin.y > -40 && pin.y < box.height + 40);
    if (!cluster) return visible;
    const you = visible.filter((pin) => pin.kind === 'you');
    const rest = visible.filter((pin) => pin.kind !== 'you');
    const used = new Set<string>();
    const grouped: ScreenPin[] = [];
    for (const pin of rest) {
      if (used.has(pin.id)) continue;
      const group = [pin];
      used.add(pin.id);
      for (const other of rest) {
        if (used.has(other.id)) continue;
        if (Math.hypot(pin.x - other.x, pin.y - other.y) < 30) {
          group.push(other);
          used.add(other.id);
        }
      }
      if (group.length === 1) grouped.push(pin);
      else {
        grouped.push({
          id: `cluster:${group.map((item) => item.id).join(',')}`,
          lat: group.reduce((sum, item) => sum + item.lat, 0) / group.length,
          lng: group.reduce((sum, item) => sum + item.lng, 0) / group.length,
          kind: 'cluster',
          count: group.length,
          x: group.reduce((sum, item) => sum + item.x, 0) / group.length,
          y: group.reduce((sum, item) => sum + item.y, 0) / group.length,
        });
      }
    }
    return [...grouped, ...you];
  }, [box.height, box.width, cluster, frame, pins]);

  pinsRef.current = screenPins;
  const showNames = screenPins.filter((pin) => pin.kind !== 'cluster' && pin.kind !== 'country').length <= 12 && view.zoom > 120;

  function zoomBy(factor: number) {
    const current = viewRef.current;
    const shift = panRef.current;
    const origin = project(current.lat, current.lng);
    const centerX = origin.x - shift.x / current.zoom;
    const centerY = origin.y - shift.y / current.zoom;
    panRef.current = { x: 0, y: 0 };
    setPan({ x: 0, y: 0 });
    setView({
      ...current,
      lat: clamp(90 - (centerY / MAP_H) * 180, -70, 78),
      lng: clamp((centerX / MAP_W) * 360 - 180, -180, 180),
      zoom: clamp(current.zoom * factor, 1, 2400),
    });
  }

  return (
    <View
      style={[{ backgroundColor: colors.sea, overflow: 'hidden' }, height ? { height } : { flex: 1 }]}
      onLayout={(event) => {
        const { width, height: nextHeight } = event.nativeEvent.layout;
        setBox({ width, height: nextHeight });
      }}
    >
      <View style={{ flex: 1 }} {...responder.panHandlers}>
        {frame && box.width > 0 ? (
          <Svg width={box.width} height={box.height} viewBox={`${frame.vbX} ${frame.vbY} ${frame.vbW} ${frame.vbH}`}>
            <Rect x={-500} y={-300} width={MAP_W + 1000} height={MAP_H + 600} fill={colors.sea} />
            <Path d={LAND_PATH} fill={colors.land} stroke="#DDD3C6" strokeWidth={1.1 / view.zoom} />
          </Svg>
        ) : null}
        {screenPins.map((pin) => (
          <View
            key={pin.id}
            pointerEvents="none"
            style={{ position: 'absolute', left: pin.x - 54, top: pin.y - 16, width: 108, alignItems: 'center' }}
          >
            <PinVisual pin={pin} active={pin.id === selectedId} />
            {(pin.id === selectedId || pin.kind === 'you' || (showNames && pin.label)) && pin.kind !== 'cluster' ? (
              <View style={{ marginTop: 4, backgroundColor: 'rgba(251,248,244,0.92)', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 }}>
                <Text numberOfLines={1} style={{ fontSize: 10, color: colors.ink, fontFamily: pin.kind === 'country' || pin.kind === 'been' ? font.serif : undefined }}>
                  {pin.kind === 'you' ? 'You' : pin.label}
                </Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
      <View style={{ position: 'absolute', right: 12, bottom: 12, gap: 8 }}>
        <ZoomButton label="+" onPress={() => zoomBy(1.55)} />
        <ZoomButton label="−" onPress={() => zoomBy(1 / 1.55)} />
      </View>
    </View>
  );
}

function ZoomButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}
    >
      <Text style={{ fontSize: 20, color: colors.ink, marginTop: -2 }}>{label}</Text>
    </Pressable>
  );
}

function PinVisual({ pin, active }: { pin: ScreenPin; active: boolean }) {
  if (pin.kind === 'cluster') {
    return (
      <View style={{ minWidth: 28, height: 28, borderRadius: 14, paddingHorizontal: 7, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.ivory, fontSize: 12 }}>{pin.count}</Text>
      </View>
    );
  }
  if (pin.kind === 'you') {
    return (
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.ivory, borderWidth: 2, borderColor: colors.oxblood, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.oxblood }} />
      </View>
    );
  }
  if (pin.kind === 'favourite') {
    return <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: colors.ink, transform: [{ rotate: '45deg' }] }} />;
  }
  if (pin.kind === 'visited' || pin.kind === 'been' || (pin.kind === 'country' && active)) {
    return <View style={{ width: active ? 12 : 10, height: active ? 12 : 10, borderRadius: 6, backgroundColor: pin.kind === 'been' ? colors.oxblood : colors.ink }} />;
  }
  if (pin.kind === 'want') {
    return <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.ink }} />;
  }
  if (pin.kind === 'discover') {
    return <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.oxblood }} />;
  }
  return <View style={{ width: active ? 9 : 6, height: active ? 9 : 6, borderRadius: 5, backgroundColor: active ? colors.ink : colors.inkSoft }} />;
}
