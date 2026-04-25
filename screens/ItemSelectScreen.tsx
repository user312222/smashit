import React from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { ITEMS } from '../constants/items';
import { RANKS } from '../constants/ranks';

interface ItemSelectScreenProps {
  onBack: () => void;
}

export const ItemSelectScreen: React.FC<ItemSelectScreenProps> = ({ onBack }) => {
  const { rankIndex, currentItemId, selectItem, xp } = useGameStore();

  const handleSelect = (itemId: string, isLocked: boolean) => {
    if (isLocked) return;
    selectItem(itemId);
    onBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Geri</Text>
        </Pressable>
        <Text style={styles.title}>Hedef Seç</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {ITEMS.map(item => {
          const isLocked = item.requiredRank > rankIndex;
          const isSelected = item.id === currentItemId;
          const requiredRank = RANKS[item.requiredRank];

          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item.id, isLocked)}
              style={[
                styles.card,
                isSelected && styles.cardSelected,
                isLocked && styles.cardLocked,
              ]}
            >
              {/* Left: emoji + name */}
              <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
                <Text style={[styles.emoji, isLocked && styles.emojiLocked]}>
                  {isLocked ? '🔒' : item.emoji}
                </Text>
              </View>

              {/* Center: info */}
              <View style={styles.info}>
                <Text style={[styles.itemName, isLocked && styles.textLocked]}>
                  {item.name}
                </Text>
                <Text style={[styles.description, isLocked && styles.textLocked]} numberOfLines={1}>
                  {item.description}
                </Text>
                <View style={styles.stats}>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>❤️</Text>
                    <Text style={styles.statValue}>{item.hp}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>⚡</Text>
                    <Text style={styles.statValue}>{item.damagePerTap}/tap</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>✨</Text>
                    <Text style={[styles.statValue, { color: '#FFD700' }]}>+{item.xpReward} XP</Text>
                  </View>
                </View>
              </View>

              {/* Right: lock / selected badge */}
              <View style={styles.badge}>
                {isSelected && !isLocked && (
                  <View style={[styles.selectedBadge, { backgroundColor: item.accentColor }]}>
                    <Text style={styles.selectedBadgeText}>AKTİF</Text>
                  </View>
                )}
                {isLocked && (
                  <View style={styles.lockBadge}>
                    <Text style={styles.lockBadgeIcon}>{requiredRank.icon}</Text>
                    <Text style={styles.lockBadgeText}>{requiredRank.name}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F2A',
  },
  backBtn: {
    width: 70,
  },
  backText: {
    color: '#FF6B35',
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16161E',
    borderRadius: 16,
    padding: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: '#2A2A35',
  },
  cardSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#1E1610',
  },
  cardLocked: {
    opacity: 0.5,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 32,
  },
  emojiLocked: {
    fontSize: 28,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    color: '#F3F4F6',
    fontSize: 15,
    fontWeight: '700',
  },
  description: {
    color: '#6B7280',
    fontSize: 12,
  },
  textLocked: {
    color: '#4B5563',
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statIcon: {
    fontSize: 11,
  },
  statValue: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  selectedBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  lockBadge: {
    alignItems: 'center',
    gap: 2,
  },
  lockBadgeIcon: {
    fontSize: 18,
  },
  lockBadgeText: {
    color: '#6B7280',
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
  },
});
