export type CompetitionMode = "teams" | "members";

export type CompetitionQuestionType = "missingWord" | "guessSurah";

export type CompetitionParticipant = {
  id: string;
  name: string;
  color: string;
};

export type CompetitionConfig = {
  mode: CompetitionMode;
  participants: CompetitionParticipant[];
  questionCount: number;
  questionDurationSec: number;
  /** One or both; if both, each round picks randomly. */
  questionKinds: CompetitionQuestionType[];
};

export const COMPETITION_DEFAULT_QUESTION_COUNT = 5;

export const COMPETITION_DEFAULT_DURATION_SEC = 45;

export const COMPETITION_MEMBERS_MIN = 2;

export const COMPETITION_MEMBERS_MAX = 8;

export const COMPETITION_TEAMS_MIN = 2;

export const COMPETITION_TEAMS_MAX = 8;

export const COMPETITION_DEFAULT_TEAMS_COUNT = 2;

export const COMPETITION_DEFAULT_MEMBERS_COUNT = 4;
