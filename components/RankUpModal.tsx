import React, { useEffect } from 'react';
import {
  Modal, Pressable, StyleSheet, Text, View,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withSpring, withTiming, withSequence, withDelay,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { RANKS } from '../constants/ranks';
import { ITEMS } from '../constants/items';

interface RankUpModalProps {
  visible: boolean;
  newRankIndex: number;
  onDismiss: () => void;
}

export const RankUpModal: React.FC<RankUpModalProps> = ({
  visible, newRankIndex, onDismiss,
}) => {
  const scale   = useSharedValue(0.3);
  const opacity = useSharedValue(0);

  const rank = RANKS[newRankIndex];
  const newlyUnlocked = ITEMS.filter(i => i.requiredRank === newRankIndex);

  useEffect(() => {
    if (visible) {
      scale.value   = withSpring(1.0, { damping: 8, stiffness: 120 });
      opacity.value = withTiming(1, { duration: 250 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      scale.value   = withTiming(0.3, { duration: 200 });
      opacity.value = withTiming(0,   { duration: 200 });
    }
  }, [visible]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Stars decoration */}
          <Text style={styles.stars}>✨ ✨ ✨</Text>

          <Text style={styles.rankIcon}>{rank.icon}</Text>
          <Text style={styles.rankUpText}>RÜTBE ATLADI!</Text>
          <Text style={[styles.rankName, { color: rank.color }]}>{rank.name}</Text>
          <Text style={styles.subtitle}>{rank.subtitle}</Text>

          {newlyUnlocked.length > 0 && (
            <View style={styles.unlockBox}>
              <Text style={styles.unlockTitle}>🔓 YENİ HEDEFLER AÇILDI!</Text>
              {newlyUnlocked.map(item => (
                <View key={item.id} style={styles.unlockRow}>
                  <Text style={styles.unlockEmoji}>{item.emoji}</Text>
                  <Text style={styles.unlockName}>{item.name}</Text>
                </View>
              ))}
            </View>
          )}

          <Pressable
            style={[styles.button, { backgroundColor: rank.color }]}
            onPress={onDismiss}
          >
            <Text style={styles.buttonText}>DEVAM ET!</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#1C1C2E',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '80%',
    gap: 12,
    borderWidth: 1,
    borderColor: '#2A2A3E',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  stars: {
    fontSize: 24,
    letterSpacing: 8,
  },
  rankIcon: {
    fontSize: 64,
  },
  rankUpText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '700',
    letterSpacing: 3,
  },
  rankName: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
  },
  unlockBox: {
    backgroundColor: '#0F0F1A',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  unlockTitle: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  unlockEmoji: {
    fontSize: 24,
  },
  unlockName: {
    color: '#E5E7EB',
    fontSize: 15,
    fontWeight: '600',
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 50,
    marginTop: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
});
