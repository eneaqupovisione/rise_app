import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DungeonStat = 'power' | 'intelligence' | 'wealth' | 'peace';
export type DungeonStatus = 'locked' | 'available' | 'in_progress' | 'completed';
export type DungeonType = 'floors' | 'simple';

export interface DungeonStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface Dungeon {
  id: string;
  name: string;
  stat: DungeonStat;
  type: DungeonType;
  status: DungeonStatus;
  progress: number;     // 0–100
  steps: DungeonStep[];
  dependsOn: string[];  // dungeon IDs
  position: { x: number; y: number }; // map position
  icon: string;
}

interface DungeonState {
  dungeons: Dungeon[];
  setDungeons: (dungeons: Dungeon[]) => void;
  updateDungeon: (id: string, partial: Partial<Dungeon>) => void;
}

const MOCK_DUNGEONS: Dungeon[] = [
  {
    id: 'd1',
    name: 'Iron Foundation',
    stat: 'power',
    type: 'floors',
    status: 'in_progress',
    progress: 45,
    steps: [
      { id: 's1', label: '100 push-ups in a day', completed: true },
      { id: 's2', label: 'First pull-up', completed: true },
      { id: 's3', label: '10 consecutive pull-ups', completed: false },
      { id: 's4', label: 'Ring muscle-up', completed: false },
    ],
    dependsOn: [],
    position: { x: 60, y: 120 },
    icon: '🏋️',
  },
  {
    id: 'd2',
    name: 'Scholar Path',
    stat: 'intelligence',
    type: 'floors',
    status: 'available',
    progress: 0,
    steps: [
      { id: 's1', label: 'Read 12 books', completed: false },
      { id: 's2', label: 'Complete online course', completed: false },
      { id: 's3', label: 'Build a project', completed: false },
    ],
    dependsOn: [],
    position: { x: 200, y: 80 },
    icon: '📚',
  },
  {
    id: 'd3',
    name: 'Stillness',
    stat: 'peace',
    type: 'simple',
    status: 'in_progress',
    progress: 70,
    steps: [
      { id: 's1', label: '30-day meditation streak', completed: true },
      { id: 's2', label: '60-day streak', completed: false },
    ],
    dependsOn: [],
    position: { x: 140, y: 220 },
    icon: '🧘',
  },
  {
    id: 'd4',
    name: 'Capital Builder',
    stat: 'wealth',
    type: 'floors',
    status: 'locked',
    progress: 0,
    steps: [
      { id: 's1', label: 'Save first €1000', completed: false },
      { id: 's2', label: 'First investment', completed: false },
      { id: 's3', label: '€10k portfolio', completed: false },
    ],
    dependsOn: ['d1'],
    position: { x: 300, y: 180 },
    icon: '💰',
  },
  {
    id: 'd5',
    name: 'Apex Physique',
    stat: 'power',
    type: 'floors',
    status: 'locked',
    progress: 0,
    steps: [
      { id: 's1', label: 'Competition-ready physique', completed: false },
      { id: 's2', label: 'Win amateur event', completed: false },
    ],
    dependsOn: ['d1'],
    position: { x: 80, y: 300 },
    icon: '🏆',
  },
];

export const useDungeonStore = create<DungeonState>()(
  persist(
    (set) => ({
      dungeons: MOCK_DUNGEONS,
      setDungeons: (dungeons) => set({ dungeons }),
      updateDungeon: (id, partial) =>
        set((s) => ({
          dungeons: s.dungeons.map((d) => (d.id === id ? { ...d, ...partial } : d)),
        })),
    }),
    {
      name: 'rise-dungeons',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
