import { StoryCategoryId } from '@/src/features/games/historinhas/content';

export type HistorinhasPlayer = {
  id: string;
  name: string;
  avatarId: number;
  deviceId?: string;
  isHost?: boolean;
};

export type HistorinhasPhase = 'investigating' | 'revealed';

export type HistorinhasRemoteState = {
  roundId: string;
  category: StoryCategoryId;
  players: HistorinhasPlayer[];
  narratorIndex: number;
  storyId: string;
  usedStoryIds: string[];
  phase: HistorinhasPhase;
  updatedAt: number;
};
