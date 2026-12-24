import { Locale } from '@/src/i18n';

export type FlagCategoryTag = 'romantic' | 'funny' | 'chaos' | 'daily';
export type FlagCategoryId = 'all' | FlagCategoryTag;

export type FlagCardItem = {
  id: string;
  categories: FlagCategoryTag[];
  text: Record<Locale, string>;
};

export const FLAG_CATEGORIES: Array<{
  id: FlagCategoryId;
  label: Record<Locale, string>;
}> = [
  { id: 'all', label: { pt: 'Todas', en: 'All' } },
  { id: 'funny', label: { pt: 'Engraçadas', en: 'Funny' } },
  { id: 'chaos', label: { pt: 'Caos', en: 'Chaos' } },
  { id: 'romantic', label: { pt: 'Românticas', en: 'Romantic' } },
  { id: 'daily', label: { pt: 'Cotidiano', en: 'Daily' } },
];
