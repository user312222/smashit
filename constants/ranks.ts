export interface Rank {
  id: string;
  name: string;
  xpRequired: number;
  icon: string;
  color: string;
  subtitle: string;
}

export const RANKS: Rank[] = [
  { id: 'intern',   name: 'Stajyer',        xpRequired: 0,     icon: '😰', color: '#6B7280', subtitle: 'Yeni başladın, cesarla!' },
  { id: 'clerk',    name: 'Memur',          xpRequired: 500,   icon: '📋', color: '#3B82F6', subtitle: 'İşte biraz güç kazandın!' },
  { id: 'ranger',   name: 'Park Görevlisi', xpRequired: 2000,  icon: '🌲', color: '#10B981', subtitle: 'Açık hava seni güçlendiriyor!' },
  { id: 'manager',  name: 'Müdür',          xpRequired: 5000,  icon: '💼', color: '#F59E0B', subtitle: 'Patron olmak yakın!' },
  { id: 'boss',     name: 'Patron',         xpRequired: 10000, icon: '👑', color: '#EF4444', subtitle: 'Zirveye ulaştın!' },
];

export const getRankFromXP = (xp: number): number => {
  let total = 0;
  let rank = 0;
  for (let i = 1; i < RANKS.length; i++) {
    total += RANKS[i].xpRequired;
    if (xp >= total) rank = i;
    else break;
  }
  return rank;
};

export const getXPForNextRank = (rankIndex: number): number => {
  if (rankIndex >= RANKS.length - 1) return Infinity;
  let total = 0;
  for (let i = 1; i <= rankIndex + 1; i++) total += RANKS[i].xpRequired;
  return total;
};

export const getXPForCurrentRank = (rankIndex: number): number => {
  if (rankIndex === 0) return 0;
  let total = 0;
  for (let i = 1; i <= rankIndex; i++) total += RANKS[i].xpRequired;
  return total;
};
