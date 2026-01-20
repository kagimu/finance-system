import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateCurrency: (currency: string) => void;
  logout: () => void;
  clearError: () => void;
}

// Mock authentication - replace with actual API calls
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));

          // Mock successful login
          const user: User = {
            id: '1',
            email,
            name: email.split('@')[0],
            currency: 'USD',
            createdAt: new Date().toISOString()
          };

          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ error: 'Invalid credentials', isLoading: false });
        }
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));

          // Mock successful registration
          const user: User = {
            id: '1',
            email,
            name,
            currency: 'USD',
            createdAt: new Date().toISOString()
          };

          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ error: 'Registration failed', isLoading: false });
        }
      },

      updateCurrency: (currency: string) => {
        set(state => ({
          user: state.user ? { ...state.user, currency } : null
        }));
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, error: null });
      },

      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);