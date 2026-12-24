import { z } from 'zod';

import {
  SintoniaPhase,
  SintoniaRevealFeedback,
  SintoniaRound,
  SintoniaRoundResult,
} from '@/src/features/games/sintonia/types';

export type RemoteSintoniaPlayer = {
  id: string;
  name: string;
  avatarId: number;
  deviceId: string;
  isHost: boolean;
  secretNumber: number;
};

export type SintoniaRealtimeState = {
  round: SintoniaRound;
  phase: SintoniaPhase;
  roundResult: SintoniaRoundResult;
  orderedPlayerIds: string[];
  revealedById: Record<string, SintoniaRevealFeedback>;
  revealedCount: number;
  devicesReadyById: Record<string, boolean>;
  streak: number;
  updatedByDeviceId?: string;
};

export const remotePlayerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  avatarId: z.number().int().min(0),
  deviceId: z.string().min(1),
  isHost: z.boolean(),
  secretNumber: z.number().int().min(1).max(100),
});

export const sessionSchema = z.object({
  roundId: z.string().min(1),
  theme: z.string().min(1),
  themeScaleLow: z.string().min(1).optional(),
  themeScaleHigh: z.string().min(1).optional(),
  mode: z.literal('remote'),
  players: z.array(remotePlayerSchema).min(2).max(10),
  initialOrder: z.array(z.string().min(1)).min(2),
});

export const liveSchema = z.object({
  roundId: z.string().min(1),
  phase: z.enum(['secrets', 'ordering', 'revealing', 'finished']),
  roundResult: z.enum(['pending', 'success', 'failure']),
  orderedPlayerIds: z.array(z.string().min(1)).min(2),
  revealedById: z.record(z.string(), z.enum(['hidden', 'correct', 'incorrect'])),
  revealedCount: z.number().int().min(0),
  devicesReadyById: z.record(z.string(), z.boolean()).default({}),
  streak: z.number().int().min(0).default(0),
  updatedAt: z.number().optional(),
  updatedByDeviceId: z.string().optional(),
});

export const mapRoundToSession = (round: SintoniaRound) => ({
  roundId: round.id,
  theme: round.theme,
  themeScaleLow: round.themeScaleLow,
  themeScaleHigh: round.themeScaleHigh,
  mode: 'remote' as const,
  players: round.players.map<RemoteSintoniaPlayer>((player) => ({
    id: player.id,
    name: player.name,
    avatarId: player.avatarId,
    deviceId: player.deviceId,
    isHost: player.isHost,
    secretNumber: player.secretNumber,
  })),
  initialOrder: round.initialOrder,
});

export const mapSessionToRound = (
  session: z.infer<typeof sessionSchema>,
  localDeviceId: string
): SintoniaRound => ({
  id: session.roundId,
  theme: session.theme,
  themeScaleLow: session.themeScaleLow || 'menos',
  themeScaleHigh: session.themeScaleHigh || 'mais',
  mode: 'remote',
  initialOrder: session.initialOrder,
  players: session.players.map((player) => ({
    ...player,
    isLocalDevice: player.deviceId === localDeviceId,
  })),
});
