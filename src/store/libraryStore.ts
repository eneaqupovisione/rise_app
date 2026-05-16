import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CalendarItemInput, ObjectType } from './calendarStore';

export interface LibraryTemplate {
  id:       string;
  name:     string;
  type:     ObjectType;
  lastUsed: string;    // YYYY-MM-DD
  data:     CalendarItemInput;
}

interface LibraryState {
  templates:      LibraryTemplate[];
  saveTemplate:   (name: string, data: CalendarItemInput) => void;
  updateTemplate: (id: string, patch: { name?: string; data?: CalendarItemInput; lastUsed?: string }) => void;
  deleteTemplate: (id: string) => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      templates: [],
      saveTemplate: (name, data) =>
        set((s) => ({
          templates: [
            ...s.templates,
            {
              id:       Date.now().toString(),
              name,
              type:     data.type,
              lastUsed: new Date().toISOString().split('T')[0],
              data,
            },
          ],
        })),
      updateTemplate: (id, patch) =>
        set((s) => ({
          templates: s.templates.map((t) => t.id === id ? { ...t, ...patch } : t),
        })),
      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
    }),
    { name: 'rise-library-v1', storage: createJSONStorage(() => AsyncStorage) }
  )
);
