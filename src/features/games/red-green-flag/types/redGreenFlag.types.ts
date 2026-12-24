import { FlagCategoryId } from '@/src/features/games/red-green-flag/content';

export type FlagPlayer = {
  id: string;
  name: string;
  avatarId: number;
  deviceId?: string;
  isHost?: boolean;
};

export type CandidateSubmission = {
  cupidId: string;
  cupidName: string;
  cupidAvatarId: number;
  greenFlag: string;
  redFlag: string;
};

export type RedGreenFlagPhase = 'building' | 'pitching' | 'result';

export type RedGreenFlagRemoteState = {
  roundId: string;
  category: FlagCategoryId;
  players: FlagPlayer[];
  singleIndex: number;
  phase: RedGreenFlagPhase;
  submissions: CandidateSubmission[];
  winningCupidId: string | null;
  updatedAt: number;
};
