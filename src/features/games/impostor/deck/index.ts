import { Locale } from '@/src/i18n';

import { questionsExtra } from '@/src/features/games/impostor/deck/questionsExtra';
import { questionsExtraTwo } from '@/src/features/games/impostor/deck/questionsExtraTwo';
import { questionsRoutineAndHealth } from '@/src/features/games/impostor/deck/questionsRoutineAndHealth';
import { questionsSocialAndFun } from '@/src/features/games/impostor/deck/questionsSocialAndFun';
import { BasePromptDeckEntry, QuestionPromptDeckEntry, WordPromptDeckEntry } from '@/src/features/games/impostor/deck/types';
import { wordsExtra } from '@/src/features/games/impostor/deck/wordsExtra';
import { wordsFoodAndHome } from '@/src/features/games/impostor/deck/wordsFoodAndHome';
import { wordsLeisureAndSports } from '@/src/features/games/impostor/deck/wordsLeisureAndSports';
import { wordsPlacesAndTravel } from '@/src/features/games/impostor/deck/wordsPlacesAndTravel';
import { wordsWorkAndCulture } from '@/src/features/games/impostor/deck/wordsWorkAndCulture';
import { ImpostorPromptMode } from '@/src/features/games/impostor/types';

export const wordsDeck: WordPromptDeckEntry[] = [
  ...wordsFoodAndHome,
  ...wordsPlacesAndTravel,
  ...wordsLeisureAndSports,
  ...wordsWorkAndCulture,
  ...wordsExtra,
];

export const questionsDeck: QuestionPromptDeckEntry[] = [
  ...questionsRoutineAndHealth,
  ...questionsSocialAndFun,
  ...questionsExtra,
  ...questionsExtraTwo,
];

const pickEntry = <T extends BasePromptDeckEntry>(
  entries: T[],
  random: () => number = Math.random,
  excludeIds?: string[]
): T => {
  const excludedSet = excludeIds && excludeIds.length > 0 ? new Set(excludeIds) : null;
  const available = excludedSet
    ? entries.filter((entry) => !excludedSet.has(entry.id))
    : entries;
  const pool = available.length > 0 ? available : entries;
  const selectedIndex = Math.floor(random() * pool.length);
  return pool[selectedIndex] ?? pool[0];
};

export const getPromptDeckSize = (mode: ImpostorPromptMode): number =>
  mode === 'questions' ? questionsDeck.length : wordsDeck.length;

export const pickImpostorPromptEntry = (
  mode: ImpostorPromptMode,
  locale: Locale,
  random: () => number = Math.random,
  excludeIds?: string[]
): {
  id: string;
  theme: string;
  civilPrompt: string;
  impostorPrompt: string;
} => {
  if (mode === 'questions') {
    const entry = pickEntry(questionsDeck, random, excludeIds);
    return {
      id: entry.id,
      theme: entry.theme[locale],
      civilPrompt: entry.civilPrompt[locale],
      impostorPrompt: entry.impostorPrompt[locale],
    };
  }

  const entry = pickEntry(wordsDeck, random, excludeIds);
  return {
    id: entry.id,
    theme: entry.theme[locale],
    civilPrompt: entry.civilPrompt[locale],
    impostorPrompt: entry.impostorHint[locale],
  };
};
