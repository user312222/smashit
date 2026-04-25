export interface Item {
  id: string;
  name: string;
  emoji: string;
  hp: number;
  xpReward: number;
  requiredRank: number;
  bgColor: string;
  accentColor: string;
  description: string;
  damagePerTap: number;
}

export const ITEMS: Item[] = [
  {
    id: 'phone',
    name: 'Eski Telefon',
    emoji: '📱',
    hp: 100,
    xpReward: 50,
    requiredRank: 0,
    bgColor: '#1C1C1E',
    accentColor: '#6B7280',
    description: 'Ekranı çatlak, bataryası şişmiş. Tam zamanı!',
    damagePerTap: 5,
  },
  {
    id: 'keyboard',
    name: 'Mekanik Klavye',
    emoji: '⌨️',
    hp: 300,
    xpReward: 150,
    requiredRank: 1,
    bgColor: '#1E3A5F',
    accentColor: '#3B82F6',
    description: 'Q tuşu takılı, temizlenmemiş ofis klavyesi.',
    damagePerTap: 15,
  },
  {
    id: 'monitor',
    name: 'Eski Monitör',
    emoji: '🖥️',
    hp: 700,
    xpReward: 400,
    requiredRank: 2,
    bgColor: '#1A1A2E',
    accentColor: '#8B5CF6',
    description: 'Titreyen ekran, düşük çözünürlük. Berbat.',
    damagePerTap: 35,
  },
  {
    id: 'laptop',
    name: 'İş Laptopu',
    emoji: '💻',
    hp: 1200,
    xpReward: 700,
    requiredRank: 3,
    bgColor: '#2D1B69',
    accentColor: '#F59E0B',
    description: 'Fan sesi çıldırtıcı, her 5 dakikada güncelleme.',
    damagePerTap: 65,
  },
  {
    id: 'printer',
    name: 'Lazer Yazıcı',
    emoji: '🖨️',
    hp: 2000,
    xpReward: 1200,
    requiredRank: 4,
    bgColor: '#7C2D12',
    accentColor: '#EF4444',
    description: 'Kağıt sıkıştıran, mürekkep yutan kabus.',
    damagePerTap: 100,
  },
];
