import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  language: 'hi' | 'en' | 'mr' | 'pa' | 'ta';
  theme: 'light' | 'dark';
  notificationsCount: number;
  isGlobalLoading: boolean;
  setLanguage: (lang: 'hi' | 'en' | 'mr' | 'pa' | 'ta') => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setNotificationsCount: (count: number) => void;
  incrementNotificationsCount: () => void;
  decrementNotificationsCount: () => void;
  setGlobalLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'hi',
      theme: 'light',
      notificationsCount: 0,
      isGlobalLoading: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setNotificationsCount: (notificationsCount) => set({ notificationsCount }),
      incrementNotificationsCount: () =>
        set((state) => ({ notificationsCount: state.notificationsCount + 1 })),
      decrementNotificationsCount: () =>
        set((state) => ({
          notificationsCount: Math.max(0, state.notificationsCount - 1),
        })),
      setGlobalLoading: (isGlobalLoading) => set({ isGlobalLoading }),
    }),
    {
      name: 'krishimitra-app',
      // Persist only language and theme, other values should reset on refresh
      partialize: (state) => ({
        language: state.language,
        theme: state.theme,
      }),
    }
  )
);
