import { funnyStories, mysteryStories } from '@/src/features/games/historinhas/deck/partOne';
import { extraStoriesPartFive } from '@/src/features/games/historinhas/deck/partFive';
import { extraStoriesPartFour } from '@/src/features/games/historinhas/deck/partFour';
import { extraStories } from '@/src/features/games/historinhas/deck/partThree';
import { dailyStories, spookyStories } from '@/src/features/games/historinhas/deck/partTwo';
import {
  STORY_CATEGORIES,
  StoryCardItem,
  StoryCategoryId,
  StoryCategoryTag,
} from '@/src/features/games/historinhas/deck/types';

export { STORY_CATEGORIES };
export type { StoryCardItem, StoryCategoryId, StoryCategoryTag };

export const storiesCatalog: readonly StoryCardItem[] = [
  ...mysteryStories,
  ...funnyStories,
  ...dailyStories,
  ...spookyStories,
  ...extraStories,
  ...extraStoriesPartFour,
  ...extraStoriesPartFive,
];

export const getStoriesDeckSize = (): number => storiesCatalog.length;

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const getStoriesDeck = (
  category: StoryCategoryId = 'all',
  shouldShuffle = false
): StoryCardItem[] => {
  const filtered =
    category === 'all'
      ? storiesCatalog
      : storiesCatalog.filter((item) => item.category === category);
  const pool = [...(filtered.length > 0 ? filtered : storiesCatalog)];
  return shouldShuffle ? shuffle(pool) : pool;
};
