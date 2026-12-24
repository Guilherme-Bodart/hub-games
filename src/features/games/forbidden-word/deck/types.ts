import { Locale } from '@/src/i18n';

export type ForbiddenCategoryTag = 'party' | 'daily' | 'pop' | 'food';
export type ForbiddenCategoryId = 'all' | ForbiddenCategoryTag;

export type ForbiddenCardItem = {
  id: string;
  categories: ForbiddenCategoryTag[];
  word: Record<Locale, string>;
  forbidden: Record<Locale, [string, string, string, string]>;
};

export const FORBIDDEN_CATEGORIES: Array<{
  id: ForbiddenCategoryId;
  label: Record<Locale, string>;
}> = [
  { id: 'all', label: { pt: 'Todas', en: 'All' } },
  { id: 'party', label: { pt: 'Festa', en: 'Party' } },
  { id: 'daily', label: { pt: 'Cotidiano', en: 'Daily' } },
  { id: 'pop', label: { pt: 'Cultura Pop', en: 'Pop' } },
  { id: 'food', label: { pt: 'Comidas', en: 'Food' } },
];
