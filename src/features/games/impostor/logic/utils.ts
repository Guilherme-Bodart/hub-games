import { ImpostorPromptMode, ImpostorRoundDecision, ImpostorRoundPlayer } from '@/src/features/games/impostor/types';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const normalizeToken = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const LEADING_ARTICLES = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'the', 'an']);

const cleanForGuessComparison = (value: string): string => {
  const normalized = normalizeToken(value)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = normalized.split(' ').filter(Boolean);
  if (words.length > 1 && LEADING_ARTICLES.has(words[0])) {
    return words.slice(1).join(' ');
  }
  return normalized;
};

const levenshteinDistance = (a: string, b: string): number => {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j += 1) {
    let prev = dp[0];
    dp[0] = j;
    for (let i = 1; i <= a.length; i += 1) {
      const temp = dp[i];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[a.length];
};

export const isGuessCloseMatch = (guess: string, target: string): boolean => {
  const cleanGuess = cleanForGuessComparison(guess);
  const cleanTarget = cleanForGuessComparison(target);
  if (!cleanGuess || !cleanTarget) {
    return false;
  }
  if (cleanGuess === cleanTarget) {
    return true;
  }
  const maxLen = Math.max(cleanGuess.length, cleanTarget.length);
  const distance = levenshteinDistance(cleanGuess, cleanTarget);
  if (maxLen >= 9) return distance <= 2;
  if (maxLen >= 5) return distance <= 1;
  return false;
};

export const toClueToken = (value: string, mode: ImpostorPromptMode): string | null => {
  const normalized = normalizeToken(value).replace(/\s+/g, ' ');
  if (!normalized) {
    return null;
  }

  if (mode === 'questions') {
    const words = normalized.split(' ').filter(Boolean);
    if (words.length > 3 || normalized.length > 28) {
      return null;
    }
    return normalized;
  }

  if (normalized.includes(' ') || normalized.length > 20) {
    return null;
  }

  return normalized;
};

export const shuffle = <T>(list: T[], random: () => number): T[] => {
  const copy = [...list];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
};

export const hasSameOrder = (left: string[], right: string[]): boolean =>
  left.length === right.length && left.every((item, index) => item === right[index]);

export const rotatePlayersForNextCycle = (
  players: ImpostorRoundPlayer[],
  clueCycle: number
): ImpostorRoundPlayer[] => {
  if (players.length <= 1) {
    return players;
  }

  const normalizedShift = clueCycle % players.length;
  const shift = normalizedShift === 0 ? 1 : normalizedShift;

  return [...players.slice(shift), ...players.slice(0, shift)];
};

export const resolveRoundDecision = (
  votes: Record<string, ImpostorRoundDecision>
): ImpostorRoundDecision => {
  const voteValues = Object.values(votes);
  const continueVotes = voteValues.filter((vote) => vote === 'continue-clues').length;
  const suspectVotes = voteValues.length - continueVotes;

  // Tie-breaker favors another clue cycle to avoid forcing early suspect voting.
  return continueVotes >= suspectVotes ? 'continue-clues' : 'vote-suspect';
};
