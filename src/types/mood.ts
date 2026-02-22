export interface AIAnalysis {
  sentiment: string; // 情绪关键词
  analysis: string; // 情感共鸣分析
  suggestions: string[]; // 改善建议
  trendNote?: string; // 情绪趋势观察 (Phase 3)
}

export interface MoodEntry {
  id: string;
  content: string;
  createdAt: string; // ISO date string
  aiAnalysis?: AIAnalysis;
}

// Pet growth system types
export type PetLevel = "egg" | "young" | "adult";

export interface PetData {
  exp: number;
  level: PetLevel;
  lastSentiment?: string;
}

// Experience thresholds for levels
export const PET_LEVEL_THRESHOLDS = {
  egg: 0,
  young: 5,   // 5 entries to hatch
  adult: 15,  // 15 entries to grow up
};
