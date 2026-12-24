import { DrawCategoryId } from '@/src/features/games/draw-pass/content';

export type Point = {
  x: number;
  y: number;
};

export type Stroke = {
  color: string;
  size: number;
  points: Point[];
};

export type DrawPassPlayer = {
  id: string;
  name: string;
  avatarId: number;
  deviceId?: string;
  isHost?: boolean;
};

export type ChainEntry =
  | {
      type: 'prompt';
      authorId?: string;
      authorName: string;
      authorAvatarId: number;
      text: string;
    }
  | {
      type: 'drawing';
      authorId?: string;
      authorName: string;
      authorAvatarId: number;
      strokes: Stroke[];
    };

export type DrawPassChain = {
  id: string;
  ownerPlayerId: string;
  ownerName: string;
  ownerAvatarId: number;
  entries: ChainEntry[];
};

export type DrawPassRemotePhase = 'prompt' | 'playing' | 'gallery';

export type DrawPassRemoteState = {
  roundId: string;
  category: DrawCategoryId;
  players: DrawPassPlayer[];
  step: number;
  totalSteps: number;
  phase: DrawPassRemotePhase;
  chains: Record<string, DrawPassChain>;
  submittedByPlayerIds: string[];
  updatedAt: number;
};

export type DrawPassCategory = DrawCategoryId;
