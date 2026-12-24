import { z } from 'zod';

import { ImpostorRound } from '@/src/features/games/impostor/types';

const remoteImpostorPlayerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  avatarId: z.number().int().min(0),
  isHost: z.boolean(),
  isLocalDevice: z.boolean(),
  deviceId: z.string().min(1),
  isImpostor: z.boolean(),
});

const coerceToArray = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.preprocess(
    (value) => {
      if (Array.isArray(value)) {
        return value;
      }
      if (value && typeof value === 'object') {
        return Object.values(value as Record<string, unknown>);
      }
      return [];
    },
    z.array(itemSchema)
  );

const remoteImpostorRoundSchema = z.object({
  id: z.string().min(1),
  promptId: z.string().min(1).optional(),
  mode: z.union([z.literal('words'), z.literal('questions')]),
  theme: z.string().min(1),
  civilPrompt: z.string().min(1),
  impostorPrompt: z.string().min(1),
  players: coerceToArray(remoteImpostorPlayerSchema),
  impostorCount: z.number().int().min(1).max(2),
  clueTurnSeconds: z.union([z.literal(10), z.literal(20), z.literal(30)]).default(20),
  phase: z.union([
    z.literal('reveal'),
    z.literal('clues'),
    z.literal('roundDecision'),
    z.literal('voting'),
    z.literal('guessing'),
    z.literal('result'),
  ]),
  activeTurnIndex: z.number().int().min(0),
  activeTurnStartedAt: z.number().int().min(0).default(0),
  clues: z.record(z.string(), z.string()).default({}),
  submittedCluePlayerIds: coerceToArray(z.string()).default([]),
  clueHistoryByPlayer: z.record(z.string(), coerceToArray(z.string())).default({}),
  usedClueTokens: coerceToArray(z.string()).default([]),
  clueCycle: z.number().int().min(1).default(1),
  decisionVotes: z
    .record(z.string(), z.union([z.literal('continue-clues'), z.literal('vote-suspect')]))
    .default({}),
  votingSelectionsByPlayer: z.record(z.string(), coerceToArray(z.string())).default({}),
  votingSubmittedPlayerIds: coerceToArray(z.string()).default([]),
  votingTallies: z.record(z.string(), z.number().int().min(0)).default({}),
  selectedSuspectIds: coerceToArray(z.string()).default([]),
  caughtImpostorIds: coerceToArray(z.string()).default([]),
  impostorGuesses: z.record(z.string(), z.string()).default({}),
  result: z
    .object({
      winner: z.union([z.literal('civilians'), z.literal('impostors')]),
      reason: z.string().min(1),
    })
    .nullable()
    .default(null),
});

const remoteImpostorStateSchema = z.object({
  round: remoteImpostorRoundSchema,
  updatedByDeviceId: z.string().min(1),
  updatedAt: z.number().int().min(0),
});

const toRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export const parseRemoteImpostorRound = (
  rawValue: unknown,
  previousRound: ImpostorRound | null
): ImpostorRound | null => {
  const parsed = remoteImpostorStateSchema.safeParse(rawValue);
  if (parsed.success) {
    return parsed.data.round;
  }

  if (!previousRound) {
    return null;
  }

  const rawState = toRecord(rawValue);
  const rawRound = toRecord(rawState.round);

  const mergedRoundPayload = {
    ...previousRound,
    ...rawRound,
    id: typeof rawRound.id === 'string' && rawRound.id.trim() ? rawRound.id.trim() : previousRound.id,
    mode:
      rawRound.mode === 'words' || rawRound.mode === 'questions' ? rawRound.mode : previousRound.mode,
    theme:
      typeof rawRound.theme === 'string' && rawRound.theme.trim() ? rawRound.theme : previousRound.theme,
    civilPrompt:
      typeof rawRound.civilPrompt === 'string' && rawRound.civilPrompt.trim()
        ? rawRound.civilPrompt
        : previousRound.civilPrompt,
    impostorPrompt:
      typeof rawRound.impostorPrompt === 'string' && rawRound.impostorPrompt.trim()
        ? rawRound.impostorPrompt
        : previousRound.impostorPrompt,
    players: rawRound.players ?? previousRound.players,
    impostorCount:
      typeof rawRound.impostorCount === 'number' ? rawRound.impostorCount : previousRound.impostorCount,
    clueTurnSeconds:
      rawRound.clueTurnSeconds === 10 || rawRound.clueTurnSeconds === 20 || rawRound.clueTurnSeconds === 30
        ? rawRound.clueTurnSeconds
        : previousRound.clueTurnSeconds,
    phase: typeof rawRound.phase === 'string' ? rawRound.phase : previousRound.phase,
    activeTurnIndex:
      typeof rawRound.activeTurnIndex === 'number'
        ? rawRound.activeTurnIndex
        : previousRound.activeTurnIndex,
    activeTurnStartedAt:
      typeof rawRound.activeTurnStartedAt === 'number'
        ? rawRound.activeTurnStartedAt
        : previousRound.activeTurnStartedAt,
  };

  const mergedStatePayload = {
    ...rawState,
    round: mergedRoundPayload,
    updatedByDeviceId:
      typeof rawState.updatedByDeviceId === 'string' && rawState.updatedByDeviceId.trim()
        ? rawState.updatedByDeviceId
        : 'unknown-device',
    updatedAt:
      typeof rawState.updatedAt === 'number' && Number.isFinite(rawState.updatedAt)
        ? rawState.updatedAt
        : Date.now(),
  };

  const reparsed = remoteImpostorStateSchema.safeParse(mergedStatePayload);
  return reparsed.success ? reparsed.data.round : null;
};
