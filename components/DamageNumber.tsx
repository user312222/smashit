import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withSequence, runOnJS, Easing,
} from 'react-native-reanimated';

export interface DmgNumData {
  id: string;
  value: number;
  x: number;
  y: number;
  isCritical?: boolean;
}

interface DamageNumberProps extends DmgNumData {
  onFinished: (id: string) => void;
}

export const DamageNumber: React.FC<DamageNumberProps> = ({
  id, value, x, y, isCritical = false, onFinished,
}) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(isCritical ? 1.4 : 1.0);

  useEffect(() => {
    const done = () => onFinished(id);
    translateY.value = withTiming(-80, { duration: 900, easing: Easing.out(Easing.quad) });
    opacity.value = withSequence(
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 700 }, (finished) => {
        if (finished) runOnJS(done)();
      }),
    );
    if (isCritical) {
      scale.value = withSequence(
        withTiming(1.8, { duration: 150 }),
        withTiming(1.4, { duration: 100 }),
      );
    }
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, { left: x - 20, top: y - 20 }, animStyle]}>
      <Text style={[styles.text, isCritical && styles.criticalText]}>
        -{value}
      </Text>
      {isCritical && <Text style={styles.critLabel}>CRITICAL!</Text>}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  text: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FF6B35',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  criticalText: {
    fontSize: 28,
    color: '#FFD700',
  },
  critLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFD700',
    letterSpacing: 1,
  },
});
