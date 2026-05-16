import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Pillar      = 'corpo' | 'mente' | 'portafoglio' | 'anima';
export type CardStatus  = 'todo' | 'done' | 'urgent';
export type DayPhase    = 'mattina' | 'pomeriggio' | 'sera';
export type CardFilter  = 'present' | 'future' | 'past';
export type TaskWeight  = 'leggera' | 'media' | 'intensa';
export type TaskType    = 'ancorata' | 'fluttuante' | 'side_quest' | 'diretta';

export interface SpaceCard {
  id:             string;
  pillar:         Pillar;
  name:           string;
  duration:       string;
  weight:         TaskWeight;
  taskType:       TaskType;
  phase?:         DayPhase;
  anchoredTime?:  string;   // 'HH:MM' — solo per task ancorate
  scheduledDate?: string;   // 'YYYY-MM-DD' — se > oggi → Future
  status:         CardStatus;
  reward?:        string;   // testo milestone/premio
}

export interface InstantActivity {
  id: string;
  name: string;
  done: boolean;
  pillar: Pillar;
}

interface ActivitiesState {
  cards: SpaceCard[];
  instants: InstantActivity[];
  filter: CardFilter;

  setFilter:   (f: CardFilter) => void;
  markCardDone:(id: string) => void;
  postponeCard:(id: string) => void;
  toggleInstant:(id: string) => void;
  addCard:     (card: Omit<SpaceCard, 'id' | 'status'>) => void;
}

const MOCK_CARDS: SpaceCard[] = [
  // oggi
  {
    id: 'c1', pillar: 'mente', name: 'Esame di Microeconomia',
    duration: '90 min', weight: 'intensa', taskType: 'ancorata',
    anchoredTime: '09:00', scheduledDate: '2026-05-16', status: 'urgent',
  },
  {
    id: 'c2', pillar: 'corpo', name: 'Scheda A',
    duration: '60 min', weight: 'media', taskType: 'fluttuante',
    phase: 'mattina', status: 'done',
  },
  {
    id: 'c3', pillar: 'mente', name: 'Sessione di studio',
    duration: '90 min', weight: 'media', taskType: 'fluttuante',
    phase: 'pomeriggio', status: 'todo',
  },
  // future
  {
    id: 'c4', pillar: 'corpo', name: 'Scheda B',
    duration: '60 min', weight: 'media', taskType: 'fluttuante',
    phase: 'mattina', status: 'todo', scheduledDate: '2026-05-17',
  },
  {
    id: 'c5', pillar: 'anima', name: 'Meditazione guidata',
    duration: '20 min', weight: 'leggera', taskType: 'fluttuante',
    phase: 'sera', status: 'todo', scheduledDate: '2026-05-17',
  },
  {
    id: 'c6', pillar: 'portafoglio', name: 'Review finanze mensili',
    duration: '45 min', weight: 'leggera', taskType: 'ancorata',
    anchoredTime: '15:00', scheduledDate: '2026-05-19', status: 'todo',
  },
];

const MOCK_INSTANTS: InstantActivity[] = [
  { id: 'i1', name: 'Doccia fredda', done: true, pillar: 'corpo' },
  { id: 'i2', name: '2L acqua', done: true, pillar: 'corpo' },
  { id: 'i3', name: 'Lavoro in bici', done: false, pillar: 'corpo' },
];

export const useActivitiesStore = create<ActivitiesState>()(
  persist(
    (set) => ({
      cards: MOCK_CARDS,
      instants: MOCK_INSTANTS,
      filter: 'present',

      setFilter: (filter) => set({ filter }),
      markCardDone: (id) =>
        set((s) => ({
          cards: s.cards.map((c) =>
            c.id === id ? { ...c, status: 'done' } : c
          ),
        })),
      postponeCard: (id) =>
        set((s) => ({
          cards: s.cards.map((c) =>
            c.id === id ? { ...c, status: 'todo' } : c
          ),
        })),
      toggleInstant: (id) =>
        set((s) => ({
          instants: s.instants.map((i) =>
            i.id === id ? { ...i, done: !i.done } : i
          ),
        })),
      addCard: (card) =>
        set((s) => ({
          cards: [...s.cards, { ...card, id: Date.now().toString(), status: 'todo' }],
        })),
    }),
    {
      name: 'rise-activities-v4',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const PILLAR_COLORS: Record<Pillar, string> = {
  corpo:       '#5cb87a',
  mente:       '#5c8fe0',
  portafoglio: '#c8a96e',
  anima:       '#a87fc9',
};

export const PILLAR_GRADIENTS: Record<Pillar, [string, string]> = {
  corpo:       ['#1a2e1f', '#0e1a10'],
  mente:       ['#1a1e2e', '#0e1014'],
  portafoglio: ['#2a2010', '#1a1408'],
  anima:       ['#221a2e', '#140e1a'],
};

export const PILLAR_LABEL: Record<Pillar, string> = {
  corpo:       '💪 Corpo',
  mente:       '🧠 Mente',
  portafoglio: '💼 Portafoglio',
  anima:       '🌿 Anima',
};
