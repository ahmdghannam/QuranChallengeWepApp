export type ChallengeMode = "instant" | "scheduled" | "random" | "wordRecall";

export type PracticeMode = "guessSurah" | "missingWord" | "session" | "competition";

/** Multi-round session question style (single-player sessions from home). */
export type SessionQuestionType = "guessSurah" | "missingWord";

export type ChallengeOutcome = "correct" | "incorrect" | "timeout";

export type ChallengeSessionRecord = {
  id: string;
  endedAt: string;
  mode: ChallengeMode;
  outcome: ChallengeOutcome;
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  ayahNumber: number;
  secondsRemaining: number;
};

export type AyahPayload = {
  ayahNumber: number;
  ayahTextArabic: string;
  surahNumber: number;
  surahNameArabic: string;
  surahNameEnglish: string;
};

export type ScheduledConfig = {
  enabled: boolean;
  times: string[];
};

export type RandomConfig = {
  enabled: boolean;
  windowStart: string;
  windowEnd: string;
  triggersPerDay: number;
};

export type ChallengeConfig = {
  scheduled: ScheduledConfig;
  random: RandomConfig;
};

export type UserProgress = {
  completedCount: number;
  streakDays: number;
  history: ChallengeSessionRecord[];
};
