import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Server } from '../types';

const COLORS = ['#0A84FF', '#30D158', '#FF9F0A', '#FF453A', '#BF5AF2', '#FF375F'];

interface ServerStore {
  servers: Server[];
  addServer: (server: Omit<Server, 'id' | 'color'>) => void;
  updateServer: (id: string, updates: Partial<Server>) => void;
  removeServer: (id: string) => void;
}

export const useServerStore = create<ServerStore>()(
  persist(
    (set) => ({
      servers: [],
      addServer: (server) =>
        set((state) => ({
          servers: [
            ...state.servers,
            {
              ...server,
              id: Date.now().toString(),
              color: COLORS[state.servers.length % COLORS.length],
            },
          ],
        })),
      updateServer: (id, updates) =>
        set((state) => ({
          servers: state.servers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),
      removeServer: (id) =>
        set((state) => ({ servers: state.servers.filter((s) => s.id !== id) })),
    }),
    {
      name: 'serverbox-servers',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
