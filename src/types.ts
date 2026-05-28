export interface HabitState {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string; // YYYY-MM-DD
  history: string[]; // YYYY-MM-DD
}

export interface UserProfile {
  uid: string;
  totalXP: number;
  currentCash: number;
  lastActiveDate: string;
  perfectDays: number;
  bestStreak: number; // Max of all best streaks? Or just overall highest
  purchasedCosmetics: string[];
  activeCosmetics: string[];
  activeBoosts: {
    xpBoostDate: string;
    doubleCashDate: string;
    shieldDate: string;
  };
  habits: {
    stretch: HabitState;
    study: HabitState;
    sleep: HabitState;
  };
  createdAt: number;
  updatedAt: number;
}

export type HabitId = 'stretch' | 'study' | 'sleep';

export interface HabitDef {
  id: HabitId;
  name: string;
  category: string;
  xpReward: number;
  cashConditionDays: number;
  cashReward: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const HABITS: Record<HabitId, HabitDef> = {
  stretch: {
    id: 'stretch',
    name: 'Stretch',
    category: 'Health',
    difficulty: 'Easy',
    xpReward: 5,
    cashConditionDays: 7,
    cashReward: 1,
  },
  study: {
    id: 'study',
    name: 'Study 30 min',
    category: 'Academic',
    difficulty: 'Medium',
    xpReward: 10,
    cashConditionDays: 7,
    cashReward: 5,
  },
  sleep: {
    id: 'sleep',
    name: 'Sleep 8 hrs',
    category: 'Discipline',
    difficulty: 'Hard',
    xpReward: 15,
    cashConditionDays: 7,
    cashReward: 20,
  }
};
