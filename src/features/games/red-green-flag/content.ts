import { extraGreenFlags, extraRedFlags } from '@/src/features/games/red-green-flag/deck/extraFlags';
import { greenFlagsOne, greenFlagsTwo } from '@/src/features/games/red-green-flag/deck/greenFlags';
import { redFlagsOne, redFlagsTwo } from '@/src/features/games/red-green-flag/deck/redFlags';
import {
  FLAG_CATEGORIES,
  FlagCardItem,
  FlagCategoryId,
  FlagCategoryTag,
} from '@/src/features/games/red-green-flag/deck/types';
import { Locale } from '@/src/i18n';

export { FLAG_CATEGORIES };
export type { FlagCardItem, FlagCategoryId, FlagCategoryTag };

export const greenFlagsCatalog: readonly FlagCardItem[] = [
  ...greenFlagsOne,
  ...greenFlagsTwo,
  ...extraGreenFlags,
];
export const redFlagsCatalog: readonly FlagCardItem[] = [
  ...redFlagsOne,
  ...redFlagsTwo,
  ...extraRedFlags,
];

export const getFlagsDeckSize = (): { green: number; red: number; total: number } => ({
  green: greenFlagsCatalog.length,
  red: redFlagsCatalog.length,
  total: greenFlagsCatalog.length + redFlagsCatalog.length,
});

export const getFilteredFlags = (
  catalog: readonly FlagCardItem[],
  locale: Locale,
  category: FlagCategoryId = 'all'
): string[] => {
  const filtered =
    category === 'all'
      ? catalog
      : catalog.filter((item) => item.categories.includes(category));
  const pool = filtered.length > 0 ? filtered : catalog;
  return pool.map((item) => item.text[locale]);
};
