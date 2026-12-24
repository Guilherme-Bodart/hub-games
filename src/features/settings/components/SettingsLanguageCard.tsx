import type { Locale } from '@/src/i18n';
import { HUB_DEFAULT_ACCENT } from '@/src/theme';
import { Card, SegmentedPillControl } from '@/src/ui/atoms';

type SettingsLanguageOptionView = {
  locale: Locale;
  shortLabel: string;
  label: string;
  selected: boolean;
};

type SettingsLanguageCardProps = {
  title: string;
  subtitle: string;
  options: SettingsLanguageOptionView[];
  onSelectLanguage: (locale: Locale) => void;
};

export function SettingsLanguageCard({
  title,
  subtitle,
  options,
  onSelectLanguage,
}: SettingsLanguageCardProps) {
  return (
    <Card title={title} subtitle={subtitle} variant="elevated">
      <SegmentedPillControl
        accentColor={HUB_DEFAULT_ACCENT.primary}
        accentTextColor={HUB_DEFAULT_ACCENT.textOnPrimary}
        options={options.map((option) => ({
          key: option.locale,
          label: option.label,
          shortLabel: option.shortLabel,
          selected: option.selected,
        }))}
        onSelect={(key) => onSelectLanguage(key === 'en' ? 'en' : 'pt')}
      />
    </Card>
  );
}
