import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/domain';

export type SkinIdentity = 'Dry' | 'Oily' | 'Sensitive' | 'Acne-Prone' | 'Normal' | null;

interface ScanHistoryItem {
    id: string; // Unique scan ID
    product: Product;
    healthScore: number;
    toxicityAvoided: number; // e.g., points from 1-10 scaled
    moneySaved: number; // From PPI
    date: string;
}

interface AppState {
    // Profile
    skinIdentity: SkinIdentity;
    setSkinIdentity: (identity: SkinIdentity) => void;

    // History & Metrics
    scanHistory: ScanHistoryItem[];
    addScan: (item: ScanHistoryItem) => void;

    // Computed (get getters)
    totalToxicityAvoided: () => number;
    totalMoneySaved: () => number;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            skinIdentity: null,
            setSkinIdentity: (identity) => set({ skinIdentity: identity }),

            scanHistory: [],
            addScan: (item) => set((state) => {
                const newHistory = [item, ...state.scanHistory].slice(0, 5); // Keep last 5
                return { scanHistory: newHistory };
            }),

            totalToxicityAvoided: () => {
                return get().scanHistory.reduce((total, item) => total + item.toxicityAvoided, 0);
            },

            totalMoneySaved: () => {
                return get().scanHistory.reduce((total, item) => total + item.moneySaved, 0);
            },
        }),
        {
            name: 'glowcheck-storage', // unique name
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
