import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

interface HealthBarProps {
  hp: number;
  maxHP: number;
}

const getBarColor = (percent: number): string => {
  if (percent > 0.6) return '#22C55E';
  if (percent > 0.3) return '#F59E0B';
  return '#EF4444';
};

export const HealthBar: React.FC<HealthBarProps> = ({ hp, maxHP }) => {
  const widthPercent = useSharedValue(1);
  const percent = maxHP > 0 ? hp / maxHP : 0;

  useEffect(() => {
    widthPercent.value = withTiming(percent, { duration: 150 });
  }, [percent]);

  const barColor = getBarColor(percent);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${widthPercent.value * 100}%` as any,
    backgroundColor: barColor,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, animatedBarStyle]} />
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>{hp} HP</Text>
        <Text style={[styles.label, { color: barColor }]}>
          {Math.round(percent * 100)}%
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  track: {
    height: 12,
    backgroundColor: '#2A2A35',
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 6,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
  },
});
