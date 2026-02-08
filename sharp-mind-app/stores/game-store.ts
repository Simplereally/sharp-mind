import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface GameState {
  // Current game session
  currentGameId: string | null;
  score: number;
  startTime: number | null;
  endTime: number | null;
  isComplete: boolean;
  
  // Daily progress tracking (local storage)
  completedGames: Record<string, string[]>; // { "2026-01-15": ["game-id-1", "game-id-2"] }
  
  // Streak tracking (local storage, syncs with server if logged in)
  localStreak: number;
  lastPlayedDate: string | null;
  
  // Actions
  startGame: (gameId: string) => void;
  addScore: (points: number) => void;
  completeGame: (gameId: string) => void;
  resetGame: () => void;
  getTimeElapsed: () => number;
  isGameCompleted: (date: string, gameId: string) => boolean;
  getTodaysCompletedCount: () => number;
  updateStreak: () => void;
}

const getDateKey = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentGameId: null,
      score: 0,
      startTime: null,
      endTime: null,
      isComplete: false,
      completedGames: {},
      localStreak: 0,
      lastPlayedDate: null,
      
      startGame: (gameId: string) => {
        set({
          currentGameId: gameId,
          score: 0,
          startTime: Date.now(),
          endTime: null,
          isComplete: false,
        });
      },
      
      addScore: (points: number) => {
        set((state) => ({
          score: state.score + points,
        }));
      },
      
      completeGame: (gameId: string) => {
        const dateKey = getDateKey();
        
        set((state) => {
          const todaysGames = state.completedGames[dateKey] || [];
          
          // Don't add if already completed
          if (todaysGames.includes(gameId)) {
            return {
              endTime: Date.now(),
              isComplete: true,
            };
          }
          
          return {
            endTime: Date.now(),
            isComplete: true,
            completedGames: {
              ...state.completedGames,
              [dateKey]: [...todaysGames, gameId],
            },
          };
        });
        
        // Update streak after completing a game
        get().updateStreak();
      },
      
      resetGame: () => {
        set({
          currentGameId: null,
          score: 0,
          startTime: null,
          endTime: null,
          isComplete: false,
        });
      },
      
      getTimeElapsed: () => {
        const state = get();
        if (!state.startTime) return 0;
        const endTime = state.endTime || Date.now();
        return Math.floor((endTime - state.startTime) / 1000);
      },
      
      isGameCompleted: (date: string, gameId: string) => {
        const state = get();
        const gamesForDate = state.completedGames[date] || [];
        return gamesForDate.includes(gameId);
      },
      
      getTodaysCompletedCount: () => {
        const state = get();
        const dateKey = getDateKey();
        return (state.completedGames[dateKey] || []).length;
      },
      
      updateStreak: () => {
        const dateKey = getDateKey();
        
        set((state) => {
          // If already played today, don't update
          if (state.lastPlayedDate === dateKey) {
            return state;
          }
          
          // Check if played yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = yesterday.toISOString().split('T')[0];
          
          if (state.lastPlayedDate === yesterdayKey) {
            // Continuing streak
            return {
              localStreak: state.localStreak + 1,
              lastPlayedDate: dateKey,
            };
          } else if (state.lastPlayedDate === null) {
            // First time playing
            return {
              localStreak: 1,
              lastPlayedDate: dateKey,
            };
          } else {
            // Streak broken, start fresh
            return {
              localStreak: 1,
              lastPlayedDate: dateKey,
            };
          }
        });
      },
    }),
    {
      name: 'sharp-mind-game-storage',
      partialize: (state) => ({
        completedGames: state.completedGames,
        localStreak: state.localStreak,
        lastPlayedDate: state.lastPlayedDate,
      }),
    }
  )
);
