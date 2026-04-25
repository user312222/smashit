import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface XPBarProps {
  current: number;
  needed: number;
  percent: number;
  rankName: string;
  rankIcon: string;
  rankColor: string;
}

export const XPBar: React.FC<XPBarProps> = ({
  current, needed, percent, rankName, rankIcon, rankColor,
}) => {
  const widthPercent = useSharedValue(0);

  useEffect(() => {
    widthPercent.value = withSpring(percent, { damping: 14, stiffness: 120 });
  }, [percent]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${widthPercent.value * 100}%` as any,
  }));

  const isMaxRank = needed === current && current > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.rankInfo}>
          <Text style={styles.rankIcon}>{rankIcon}</Text>
          <Text style={[styles.rankName, { color: rankColor }]}>{rankName}</Text>
        </View>
        <Text style={styles.xpText}>
          {isMaxRank ? 'MAX' : `${current} / ${needed} XP`}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, animatedBarStyle, { backgroundColor: rankColor }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rankIcon: {
    fontSize: 18,
  },
  rankName: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  xpText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  track: {
    height: 8,
    backgroundColor: '#2A2A35',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
