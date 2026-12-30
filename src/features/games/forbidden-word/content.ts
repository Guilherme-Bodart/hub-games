import { dailyCards, partyCards } from '@/src/features/games/forbidden-word/deck/partOne';
import { extraForbiddenCards } from '@/src/features/games/forbidden-word/deck/partThree';
import { foodCards, popCards } from '@/src/features/games/forbidden-word/deck/partTwo';
import {
  FORBIDDEN_CATEGORIES,
  ForbiddenCardItem,
  ForbiddenCategoryId,
  ForbiddenCategoryTag,
} from '@/src/features/games/forbidden-word/deck/types';

export { FORBIDDEN_CATEGORIES };
export type { ForbiddenCardItem, ForbiddenCategoryId, ForbiddenCategoryTag };

export const forbiddenCardsCatalog: readonly ForbiddenCardItem[] = [
  ...partyCards,
  ...dailyCards,
  ...popCards,
  ...foodCards,
  ...extraForbiddenCards,
];

export const getForbiddenDeckSize = (): number => forbiddenCardsCatalog.length;

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const getForbiddenDeck = (
  category: ForbiddenCategoryId = 'all',
  shouldShuffle = false
): ForbiddenCardItem[] => {
  const filtered =
    category === 'all'
      ? forbiddenCardsCatalog
      : forbiddenCardsCatalog.filter((card) => card.categories.includes(category));
  const pool = [...(filtered.length > 0 ? filtered : forbiddenCardsCatalog)];
  return shouldShuffle ? shuffle(pool) : pool;
};
