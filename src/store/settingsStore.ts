import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  vacationMode: boolean;
  hardcoreMode: boolean;
  silentMode: boolean;
  weights: {
    power: number;
    intelligence: number;
    wealth: number;
    peace: number;
  };
  anthropicApiKey: string;

  setSettings: (partial: Partial<Omit<SettingsState, 'setSettings'>>) => void;
  toggleVacation: () => void;
  toggleHardcore: () => void;
  toggleSilent: () => void;
  setWeight: (key: keyof SettingsState['weights'], value: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      vacationMode: false,
      hardcoreMode: false,
      silentMode: false,
      weights: {
        power: 1.0,
        intelligence: 1.0,
        wealth: 1.0,
        peace: 1.0,
      },
      anthropicApiKey: '',

      setSettings: (partial) => set((state) => ({ ...state, ...partial })),
      toggleVacation: () => set((s) => ({ vacationMode: !s.vacationMode })),
      toggleHardcore: () => set((s) => ({ hardcoreMode: !s.hardcoreMode })),
      toggleSilent: () => set((s) => ({ silentMode: !s.silentMode })),
      setWeight: (key, value) =>
        set((s) => ({ weights: { ...s.weights, [key]: value } })),
    }),
    {
      name: 'rise-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
