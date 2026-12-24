import { Locale } from '@/src/i18n';

export type LocalizedText = Record<Locale, string>;

export type BasePromptDeckEntry = {
  id: string;
  theme: LocalizedText;
  civilPrompt: LocalizedText;
};

export type WordPromptDeckEntry = BasePromptDeckEntry & {
  impostorHint: LocalizedText;
  tags: string[];
};

export type QuestionPromptDeckEntry = BasePromptDeckEntry & {
  impostorPrompt: LocalizedText;
};
