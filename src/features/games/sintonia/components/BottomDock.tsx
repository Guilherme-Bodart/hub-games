import { getGameAccent } from '@/src/theme';
import { BottomActionDock } from '@/src/ui/atoms';

type SintoniaBottomDockProps = {
  helperText?: string;
  primaryAction: {
    label: string;
    onPress: () => void;
    disabled: boolean;
  };
  showBackAction?: boolean;
  backLabel: string;
  onBack: () => void;
};

export function SintoniaBottomDock({
  helperText,
  primaryAction,
  showBackAction = false,
  backLabel,
  onBack,
}: SintoniaBottomDockProps) {
  const accent = getGameAccent('sintonia');

  return (
    <BottomActionDock
      layout={showBackAction ? 'row' : 'stacked'}
      helperText={helperText}
      primaryAction={{
        label: primaryAction.label,
        onPress: primaryAction.onPress,
        disabled: primaryAction.disabled,
        leftIcon: showBackAction ? 'refresh-outline' : undefined,
        color: accent.primary,
        textColor: accent.textOnPrimary,
      }}
      secondaryAction={
        showBackAction
          ? {
              label: backLabel,
              onPress: onBack,
              leftIcon: 'home-outline',
              variant: 'secondary',
            }
          : undefined
      }
    />
  );
}
