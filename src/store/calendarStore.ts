import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Pillar, DayPhase, TaskWeight } from './activitiesStore';

export type ObjectType     = 'azione' | 'evento' | 'deadline' | 'finestra';
export type PriorityBias   = 'auto' | 'bassa' | 'media' | 'alta';
export type Urgency        = 'alta' | 'media' | 'bassa';
export type Recoverability = 'recuperabile' | 'non_recuperabile';
export type Subtype        = 'obiettivo' | 'consegna';

interface Base {
  id:     string;
  type:   ObjectType;
  pillar: Pillar;
  title:  string;
  notes?: string;
}

export interface AzioneItem extends Base {
  type:             'azione';
  weight:           TaskWeight;
  duration:         string;
  priorityBias:     PriorityBias;
  inderogabile:     boolean;
  // inderogabile branch
  date?:            string;    // YYYY-MM-DD
  time?:            string;    // HH:MM
  phase?:           DayPhase;  // derived
  // derogabile branch
  dateFrom?:        string;
  hasDateTo?:       boolean;
  dateTo?:          string;
  dayPhase?:        DayPhase;
  hasDeadline?:     boolean;
  deadlineDate?:    string;
  urgency?:         Urgency;
  recoverability?:  Recoverability;
  // periodicity
  recurring:        boolean;
  frequency?:       string;
}

export interface EventoItem extends Base {
  type:      'evento';
  weight:    TaskWeight;
  date:      string;
  time:      string;
  phase:     DayPhase;
  duration?: string;
  location?: string;
}

export interface DeadlineItem extends Base {
  type:             'deadline';
  subtype:          Subtype;
  priorityBias:     PriorityBias;
  dueDate:          string;
  urgency:          Urgency;
  recoverability:   Recoverability;
  completionMetric: string;
}

export interface FinestraItem extends Base {
  type:       'finestra';
  date:       string;
  startTime:  string;
  endTime:    string;
  phase:      DayPhase;
  recurring:  boolean;
  frequency?: string;
}

export type CalendarItem = AzioneItem | EventoItem | DeadlineItem | FinestraItem;

export type CalendarItemInput =
  | Omit<AzioneItem, 'id'>
  | Omit<EventoItem, 'id'>
  | Omit<DeadlineItem, 'id'>
  | Omit<FinestraItem, 'id'>;

interface CalendarState {
  items:      CalendarItem[];
  addItem:    (item: CalendarItemInput) => void;
  removeItem: (id: string) => void;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item: CalendarItemInput) =>
        set((s) => ({
          items: [...s.items, { ...item, id: Date.now().toString() } as CalendarItem],
        })),
      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
    }),
    { name: 'rise-calendar-v1', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export function derivePhase(time: string): DayPhase {
  const h = parseInt(time.split(':')[0], 10) || 0;
  if (h >= 5 && h < 12) return 'mattina';
  if (h >= 12 && h < 18) return 'pomeriggio';
  return 'sera';
}

export function itemDate(item: CalendarItem): string | undefined {
  switch (item.type) {
    case 'azione':   return item.inderogabile ? item.date : (item.dateFrom ?? item.date);
    case 'evento':   return item.date;
    case 'deadline': return item.dueDate;
    case 'finestra': return item.date;
  }
}

export function itemTime(item: CalendarItem): string | undefined {
  if (item.type === 'azione' && item.inderogabile) return item.time;
  if (item.type === 'evento')   return item.time;
  if (item.type === 'finestra') return item.startTime;
  return undefined;
}

export function itemDurMins(item: CalendarItem): number {
  if (item.type === 'finestra') {
    const [sh, sm] = item.startTime.split(':').map(Number);
    const [eh, em] = item.endTime.split(':').map(Number);
    return Math.max(30, (eh * 60 + em) - (sh * 60 + sm));
  }
  if (item.type === 'azione' || item.type === 'evento') {
    const m = (item.duration ?? '').match(/(\d+)/);
    return m ? parseInt(m[1]) : 60;
  }
  return 60;
}

export const OBJ_ICON: Record<ObjectType, string> = {
  azione: '⚡', evento: '📅', deadline: '🎯', finestra: '🪟',
};

export const OBJ_COLOR: Record<ObjectType, string> = {
  azione: '#5c8fe0', evento: '#c8a96e', deadline: '#e05c5c', finestra: '#a87fc9',
};

export const OBJ_LABEL: Record<ObjectType, string> = {
  azione: 'Azione', evento: 'Evento', deadline: 'Deadline', finestra: 'Finestra',
};

export const OBJ_DESC: Record<ObjectType, string> = {
  azione:   'Attività sotto il tuo controllo',
  evento:   'A cui partecipi, data fissa',
  deadline: 'Traguardo entro una data',
  finestra: 'Slot di tempo protetto',
};
