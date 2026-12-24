import { Locale } from '@/src/i18n';

export type StoryCategoryTag = 'mystery' | 'funny' | 'daily' | 'spooky';
export type StoryCategoryId = 'all' | StoryCategoryTag;

export type StoryCardItem = {
  id: string;
  category: StoryCategoryTag;
  title: Record<Locale, string>;
  riddle: Record<Locale, string>;
  solution: Record<Locale, string>;
};

export const STORY_CATEGORIES: Array<{
  id: StoryCategoryId;
  label: Record<Locale, string>;
}> = [
  { id: 'all', label: { pt: 'Todas', en: 'All' } },
  { id: 'mystery', label: { pt: 'Mistério', en: 'Mystery' } },
  { id: 'funny', label: { pt: 'Engraçado', en: 'Funny' } },
  { id: 'daily', label: { pt: 'Cotidiano', en: 'Daily' } },
  { id: 'spooky', label: { pt: 'Sombrio', en: 'Spooky' } },
];
