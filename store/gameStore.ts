import { create } from 'zustand';
import { ITEMS, Item } from '../constants/items';
import { RANKS, Rank, getRankFromXP, getXPForCurrentRank, getXPForNextRank } from '../constants/ranks';

interface GameStore {
  xp: number;
  rankIndex: number;
  currentItemId: string;
  targetHP: number;
  smashCount: number;
  showRankUp: boolean;
  newRankIndex: number;

  getCurrentItem: () => Item;
  getCurrentRank: () => Rank;
  getRankProgress: () => { current: number; needed: number; percent: number };
  getUnlockedItems: () => Item[];

  smash: () => { damage: number; destroyed: boolean; rankUp: boolean };
  selectItem: (itemId: string) => void;
  resetTarget: () => void;
  dismissRankUp: () => void;
}

export const useGameStore = create<GameStore>()((set, get) => ({
  xp: 0,
  rankIndex: 0,
  currentItemId: 'phone',
  targetHP: ITEMS[0].hp,
  smashCount: 0,
  showRankUp: false,
  newRankIndex: 0,

  getCurrentItem: () => {
    const { currentItemId } = get();
    return ITEMS.find(i => i.id === currentItemId)!;
  },

  getCurrentRank: () => RANKS[get().rankIndex],

  getRankProgress: () => {
    const { xp, rankIndex } = get();
    if (rankIndex >= RANKS.length - 1) {
      return { current: xp, needed: xp, percent: 1 };
    }
    const currentFloor = getXPForCurrentRank(rankIndex);
    const nextCeiling  = getXPForNextRank(rankIndex);
    const progress     = xp - currentFloor;
    const needed       = nextCeiling - currentFloor;
    return { current: progress, needed, percent: Math.min(1, progress / needed) };
  },

  getUnlockedItems: () => ITEMS.filter(i => i.requiredRank <= get().rankIndex),

  smash: () => {
    const state  = get();
    const item   = ITEMS.find(i => i.id === state.currentItemId)!;
    const damage = item.damagePerTap;
    const newHP  = Math.max(0, state.targetHP - damage);
    const destroyed = newHP === 0;

    let rankUp        = false;
    let updatedXP     = state.xp;
    let updatedRank   = state.rankIndex;
    let modalRankIdx  = state.newRankIndex;
    let showModal     = state.showRankUp;

    if (destroyed) {
      updatedXP   = state.xp + item.xpReward;
      updatedRank = getRankFromXP(updatedXP);
      rankUp      = updatedRank > state.rankIndex;
      if (rankUp) {
        modalRankIdx = updatedRank;
        showModal    = true;
      }
    }

    set({
      targetHP:     newHP,
      smashCount:   state.smashCount + 1,
      xp:           updatedXP,
      rankIndex:    updatedRank,
      showRankUp:   showModal,
      newRankIndex: modalRankIdx,
    });

    return { damage, destroyed, rankUp };
  },

  selectItem: (itemId: string) => {
    const item = ITEMS.find(i => i.id === itemId)!;
    set({ currentItemId: itemId, targetHP: item.hp });
  },

  resetTarget: () => {
    const item = get().getCurrentItem();
    set({ targetHP: item.hp });
  },

  dismissRankUp: () => set({ showRankUp: false }),
}));
