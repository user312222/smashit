import React, { useState, useCallback, useRef } from 'react';
import {
  StyleSheet, Text, View, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { SmashTarget } from '../components/SmashTarget';
import { HealthBar } from '../components/HealthBar';
import { XPBar } from '../components/XPBar';
import { DamageNumber, DmgNumData } from '../components/DamageNumber';
import { RankUpModal } from '../components/RankUpModal';

interface GameScreenProps {
  onOpenItemSelect: () => void;
}

let dmgIdCounter = 0;

export const GameScreen: React.FC<GameScreenProps> = ({ onOpenItemSelect }) => {
  const {
    xp, rankIndex, targetHP, smashCount, showRankUp, newRankIndex,
    getCurrentItem, getCurrentRank, getRankProgress,
    smash, resetTarget, dismissRankUp,
  } = useGameStore();

  const item       = getCurrentItem();
  const rank       = getCurrentRank();
  const progress   = getRankProgress();

  const [isDestroying, setIsDestroying]   = useState(false);
  const [targetKey, setTargetKey]         = useState(0);
  const [damageNumbers, setDamageNumbers] = useState<DmgNumData[]>([]);
  const [totalDamage, setTotalDamage]     = useState(0);
  const destroyHandled                    = useRef(false);

  const handleTap = useCallback((x: number, y: number) => {
    if (isDestroying) return;

    const result = smash();
    const isCritical = Math.random() < 0.08;
    const displayDamage = isCritical ? result.damage * 2 : result.damage;

    setTotalDamage(d => d + displayDamage);

    const num: DmgNumData = {
      id: `dmg-${dmgIdCounter++}`,
      value: displayDamage,
      x: x + Math.round((Math.random() - 0.5) * 40),
      y: y + Math.round((Math.random() - 0.5) * 20),
      isCritical,
    };
    setDamageNumbers(prev => [...prev, num]);

    if (result.destroyed && !destroyHandled.current) {
      destroyHandled.current = true;
      setIsDestroying(true);
    }
  }, [isDestroying, smash]);

  const handleDestroyComplete = useCallback(() => {
    resetTarget();
    setIsDestroying(false);
    destroyHandled.current = false;
    setTargetKey(k => k + 1);
  }, [resetTarget]);

  const removeDmgNum = useCallback((id: string) => {
    setDamageNumbers(prev => prev.filter(n => n.id !== id));
  }, []);

  const motivationalTexts = [
    'KIRR!', 'PARÇALA!', 'YOK ET!', 'PATLA!', 'SMASH IT!',
  ];
  const motivational = motivationalTexts[smashCount % motivationalTexts.length];

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar: XP */}
      <View style={styles.topBar}>
        <XPBar
          current={progress.current}
          needed={progress.needed}
          percent={progress.percent}
          rankName={rank.name}
          rankIcon={rank.icon}
          rankColor={rank.color}
        />
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statChip}>
          <Text style={styles.statLabel}>TOPLAM XP</Text>
          <Text style={styles.statValue}>⚡ {xp}</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statLabel}>VURUŞ</Text>
          <Text style={styles.statValue}>💥 {smashCount}</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statLabel}>HASAR</Text>
          <Text style={styles.statValue}>🔥 {totalDamage}</Text>
        </View>
      </View>

      {/* Main game area */}
      <View style={styles.gameArea}>
        <SmashTarget
          key={targetKey}
          item={item}
          hp={targetHP}
          maxHP={item.hp}
          isDestroying={isDestroying}
          onTap={handleTap}
          onDestroyComplete={handleDestroyComplete}
        />

        {/* Motivational flash */}
        {smashCount > 0 && (
          <Text style={styles.motivational}>{motivational}</Text>
        )}
      </View>

      {/* Health bar */}
      <View style={styles.hpSection}>
        <HealthBar hp={targetHP} maxHP={item.hp} />
      </View>

      {/* Item info + change button */}
      <View style={styles.bottomBar}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemInfoEmoji}>{item.emoji}</Text>
          <View>
            <Text style={styles.itemInfoName}>{item.name}</Text>
            <Text style={styles.itemInfoDesc}>+{item.xpReward} XP ödülü</Text>
          </View>
        </View>
        <Pressable
          style={styles.changeBtn}
          onPress={onOpenItemSelect}
        >
          <Text style={styles.changeBtnText}>Hedef Değiştir</Text>
        </Pressable>
      </View>

      {/* Full-screen overlay for floating damage numbers */}
      <View style={styles.dmgOverlay} pointerEvents="none">
        {damageNumbers.map(n => (
          <DamageNumber
            key={n.id}
            {...n}
            onFinished={removeDmgNum}
          />
        ))}
      </View>

      <RankUpModal
        visible={showRankUp}
        newRankIndex={newRankIndex}
        onDismiss={dismissRankUp}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F2A',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 10,
  },
  statChip: {
    flex: 1,
    backgroundColor: '#16161E',
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: '#2A2A35',
  },
  statLabel: {
    color: '#6B7280',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statValue: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '800',
  },
  gameArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  motivational: {
    position: 'absolute',
    bottom: 16,
    color: '#FF6B35',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
    opacity: 0.7,
  },
  dmgOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  hpSection: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1F1F2A',
    gap: 12,
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  itemInfoEmoji: {
    fontSize: 32,
  },
  itemInfoName: {
    color: '#F3F4F6',
    fontSize: 14,
    fontWeight: '700',
  },
  itemInfoDesc: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  changeBtn: {
    backgroundColor: '#1F1F2A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  changeBtnText: {
    color: '#FF6B35',
    fontWeight: '700',
    fontSize: 13,
  },
});
