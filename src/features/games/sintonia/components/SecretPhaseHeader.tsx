import { GameTopBar } from '@/src/ui/atoms';

type SecretPhaseHeaderProps = {
  title: string;
  roundLabel: string;
  readyStatusLabel?: string;
  onPressInfo: () => void;
  infoLabel: string;
  onPressBack?: () => void;
  backLabel?: string;
  statusTone?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
};

export function SecretPhaseHeader({
  title,
  roundLabel,
  readyStatusLabel,
  onPressInfo,
  infoLabel,
  onPressBack,
  backLabel,
  statusTone = 'success',
}: SecretPhaseHeaderProps) {
  return (
    <GameTopBar
      title={title}
      subtitle={roundLabel}
      statusTone={statusTone}
      statusLabel={readyStatusLabel}
      onPressLeft={onPressBack}
      leftAccessibilityLabel={backLabel}
      onPressRight={onPressInfo}
      rightIcon="help"
      rightAccessibilityLabel={infoLabel}
    />
  );
}
