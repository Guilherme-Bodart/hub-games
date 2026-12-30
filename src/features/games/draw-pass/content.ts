import {
  DRAW_CATEGORIES,
  DrawCategoryId,
  DrawCategoryTag,
  DrawPromptItem,
  animalsPrompts,
  chaosPrompts,
} from '@/src/features/games/draw-pass/deck/partOne';
import { dailyPrompts, partyPrompts } from '@/src/features/games/draw-pass/deck/partTwo';
import {
  animalsPromptsExtra,
  chaosPromptsExtra,
} from '@/src/features/games/draw-pass/deck/partThree';
import {
  dailyPromptsExtra,
  partyPromptsExtra,
} from '@/src/features/games/draw-pass/deck/partFour';
import {
  animalsPromptsPartFive,
  chaosPromptsPartFive,
  dailyPromptsPartFive,
  partyPromptsPartFive,
} from '@/src/features/games/draw-pass/deck/partFive';
import { Locale } from '@/src/i18n';

export { DRAW_CATEGORIES };
export type { DrawCategoryId, DrawCategoryTag, DrawPromptItem };

export const drawPromptsCatalog: readonly DrawPromptItem[] = [
  ...animalsPrompts,
  ...animalsPromptsExtra,
  ...animalsPromptsPartFive,
  ...chaosPrompts,
  ...chaosPromptsExtra,
  ...chaosPromptsPartFive,
  ...partyPrompts,
  ...partyPromptsExtra,
  ...partyPromptsPartFive,
  ...dailyPrompts,
  ...dailyPromptsExtra,
  ...dailyPromptsPartFive,
];

export const getDrawDeckSize = (): number => drawPromptsCatalog.length;

export const pickDrawPrompt = (
  locale: Locale,
  category: DrawCategoryId = 'all',
  excludePrompts?: string | string[]
): string => {
  const filtered =
    category === 'all'
      ? drawPromptsCatalog
      : drawPromptsCatalog.filter((item) => item.categories.includes(category));
  const pool = filtered.length > 0 ? filtered : drawPromptsCatalog;
  const excludeSet = new Set(
    Array.isArray(excludePrompts)
      ? excludePrompts
      : excludePrompts
        ? [excludePrompts]
        : []
  );
  const candidates = pool
    .map((item) => item.text[locale])
    .filter((text) => !excludeSet.has(text));
  const source = candidates.length > 0 ? candidates : pool.map((item) => item.text[locale]);
  return source[Math.floor(Math.random() * source.length)];
};
