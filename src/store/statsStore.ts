import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MasterTrend = 'rising' | 'stable' | 'declining';
export type Archetype = 'warrior' | 'scholar' | 'merchant' | 'monk';

interface StatsState {
  // Primaries (lifetime, open-ended)
  power: number;
  intelligence: number;
  wealth: number;
  peace: number;

  // Specials
  health: number;      // 0–5
  gold: number;
  liquidity: number;   // daily delta
  bravery: number;     // 0–5
  danger: number;      // 0–100
  luck: null;

  // Derived
  stamina: number;     // 0–5
  discipline: number;  // 0–14
  focus: number;       // 0–100
  dopamine: number;    // 0–100 (goal: low)
  culture: number;
  technology: number;
  agency: number;      // 0–100
  charisma: number;    // 0–5

  // Meta
  master: number;
  archetype: Archetype;
  startDate: string;

  // Actions
  setStats: (partial: Partial<Omit<StatsState, 'setStats'>>) => void;
}

export const useStatsStore = create<StatsState>()(
  persist(
    (set) => ({
      power: 840,
      intelligence: 620,
      wealth: 310,
      peace: 490,

      health: 4,
      gold: 1240,
      liquidity: 240,
      bravery: 3,
      danger: 35,
      luck: null,

      stamina: 3,
      discipline: 7,
      focus: 78,
      dopamine: 18,
      culture: 280,
      technology: 190,
      agency: 82,
      charisma: 4,

      master: 12,
      archetype: 'warrior',
      startDate: '2025-01-01',

      setStats: (partial) => set((state) => ({ ...state, ...partial })),
    }),
    {
      name: 'rise-stats',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function getMasterTrend(master: number): MasterTrend {
  // Simplified: in production would compare to history
  if (master > 10) return 'rising';
  if (master > 5) return 'stable';
  return 'declining';
}

export function getMoodEmoji(focus: number, dopamine: number): string {
  const highFocus = focus > 70;
  const medFocus = focus >= 40;
  const highDopamine = dopamine > 60;
  const lowDopamine = dopamine < 30;

  if (highFocus && lowDopamine) return '🧘';
  if (highFocus && highDopamine) return '🤯';
  if (medFocus && lowDopamine) return '😐';
  if (medFocus && highDopamine) return '😵';
  if (!medFocus && lowDopamine) return '😴';
  return '😵‍💫';
}

export function getFatePercent(bravery: number, danger: number): number {
  const braveryNorm = (bravery / 5) * 100;
  return Math.round((braveryNorm / (braveryNorm + danger)) * 100);
}
