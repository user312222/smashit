import React, { useEffect, useCallback } from 'react';
import {
  GestureResponderEvent, Pressable, StyleSheet, Text, View,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withSpring, withSequence,
  runOnJS, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Item } from '../constants/items';

interface SmashTargetProps {
  item: Item;
  hp: number;
  maxHP: number;
  isDestroying: boolean;
  onTap: (x: number, y: number) => void;
  onDestroyComplete: () => void;
}

const CRACKS = [
  { left: '42%', top: '30%', angle: 35,  width: 55, stage: 1 },
  { left: '58%', top: '58%', angle: -42, width: 40, stage: 1 },
  { left: '28%', top: '55%', angle: 65,  width: 50, stage: 2 },
  { left: '55%', top: '22%', angle: -18, width: 48, stage: 2 },
  { left: '38%', top: '68%', angle: 50,  width: 38, stage: 2 },
  { left: '22%', top: '38%', angle: -72, width: 62, stage: 3 },
  { left: '68%', top: '62%', angle: 20,  width: 52, stage: 3 },
  { left: '48%', top: '48%', angle: -38, width: 70, stage: 3 },
];

const getDamageStage = (hpPercent: number): number => {
  if (hpPercent > 0.75) return 0;
  if (hpPercent > 0.50) return 1;
  if (hpPercent > 0.25) return 2;
  return 3;
};

export const SmashTarget: React.FC<SmashTargetProps> = ({
  item, hp, maxHP, isDestroying, onTap, onDestroyComplete,
}) => {
  const shakeX     = useSharedValue(0);
  const shakeY     = useSharedValue(0);
  const scale      = useSharedValue(0.5);
  const opacity    = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  const hpPercent  = maxHP > 0 ? hp / maxHP : 0;
  const stage      = getDamageStage(hpPercent);
  const tintAlpha  = Math.max(0, (1 - hpPercent) * 0.55);

  // Spawn animation on mount
  useEffect(() => {
    scale.value   = withSpring(1.0, { damping: 8, stiffness: 120 });
    opacity.value = withTiming(1, { duration: 300 });
  }, []);

  // Destruction animation
  useEffect(() => {
    if (!isDestroying) return;

    const done = () => onDestroyComplete();

    shakeX.value = withSequence(
      withTiming(-22, { duration: 45 }),
      withTiming(22,  { duration: 45 }),
      withTiming(-18, { duration: 45 }),
      withTiming(18,  { duration: 45 }),
      withTiming(-12, { duration: 45 }),
      withTiming(12,  { duration: 45 }),
      withTiming(0,   { duration: 45 }),
    );
    glowOpacity.value = withSequence(
      withTiming(1, { duration: 150 }),
      withTiming(0, { duration: 200 }),
    );
    scale.value = withSequence(
      withTiming(1.25, { duration: 250 }),
      withTiming(0,    { duration: 350, easing: Easing.in(Easing.quad) }, (finished) => {
        if (finished) runOnJS(done)();
      }),
    );
    opacity.value = withSequence(
      withTiming(1,   { duration: 250 }),
      withTiming(0,   { duration: 350 }),
    );
  }, [isDestroying]);

  const handleTap = useCallback((evt: GestureResponderEvent) => {
    if (isDestroying) return;
    const { pageX: locationX, pageY: locationY } = evt.nativeEvent;

    const intensity = 1 + (1 - hpPercent) * 0.8;
    shakeX.value = withSequence(
      withTiming(-14 * intensity, { duration: 45 }),
      withTiming(11 * intensity,  { duration: 45 }),
      withTiming(-7 * intensity,  { duration: 45 }),
      withTiming(5 * intensity,   { duration: 45 }),
      withTiming(0,               { duration: 40 }),
    );
    scale.value = withSequence(
      withTiming(0.93, { duration: 55 }),
      withSpring(1.0,  { damping: 7, stiffness: 200 }),
    );

    Haptics.impactAsync(
      hpPercent < 0.3
        ? Haptics.ImpactFeedbackStyle.Heavy
        : Haptics.ImpactFeedbackStyle.Medium,
    );

    onTap(locationX, locationY);
  }, [isDestroying, hpPercent, onTap]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shakeX.value },
      { translateY: shakeY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <Animated.View style={[styles.wrapper, containerStyle]}>
      <Pressable
        onPress={handleTap}
        style={styles.pressable}
        android_ripple={{ color: 'rgba(255,100,0,0.3)', borderless: true, radius: 130 }}
      >
        {/* Background card */}
        <View style={[styles.card, { backgroundColor: item.bgColor }]}>
          {/* Damage tint overlay */}
          {tintAlpha > 0 && (
            <View
              style={[
                styles.tintOverlay,
                { backgroundColor: `rgba(239,68,68,${tintAlpha})` },
              ]}
            />
          )}

          {/* Crack lines */}
          {CRACKS.filter(c => c.stage <= stage).map((crack, i) => (
            <View
              key={i}
              style={[
                styles.crack,
                {
                  left: crack.left as any,
                  top: crack.top as any,
                  width: crack.width,
                  transform: [{ rotate: `${crack.angle}deg` }],
                },
              ]}
            />
          ))}

          {/* Item emoji */}
          <Text style={styles.emoji}>{item.emoji}</Text>

          {/* Low HP warning pulse ring */}
          {hpPercent < 0.25 && (
            <View style={[styles.dangerRing, { borderColor: item.accentColor }]} />
          )}
        </View>

        {/* Destruction glow */}
        <Animated.View style={[styles.glow, { backgroundColor: item.accentColor }, glowStyle]} />
      </Pressable>

      {/* Item name */}
      <Text style={styles.itemName}>{item.name}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 14,
  },
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 220,
    height: 220,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  tintOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
  },
  crack: {
    position: 'absolute',
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 2,
  },
  emoji: {
    fontSize: 100,
    lineHeight: 110,
  },
  dangerRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderStyle: 'dashed',
    opacity: 0.8,
  },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.35,
  },
  itemName: {
    color: '#E5E7EB',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
