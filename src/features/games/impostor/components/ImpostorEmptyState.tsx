import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from '@/src/features/games/impostor/styles/impostorStyles';
import { useTheme } from '@/src/theme';
import { Button, Card } from '@/src/ui/atoms';
import { triggerGameFeedback } from '@/src/ui/feedback';

type ImpostorEmptyStateProps = {
  title: string;
  subtitle: string;
  newRoundLabel: string;
  backLabel: string;
  accentColor: string;
  showNewRound: boolean;
  onNewRound: () => void;
  onBack: () => void;
};

export function ImpostorEmptyState({
  title,
  subtitle,
  newRoundLabel,
  backLabel,
  accentColor,
  showNewRound,
  onNewRound,
  onBack,
}: ImpostorEmptyStateProps) {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.semantic.bg.app }]}>
      <View style={styles.emptyWrap}>
        <Card title={title} subtitle={subtitle}>
          <View style={styles.emptyActions}>
            {showNewRound ? (
              <Button
                label={newRoundLabel}
                color={accentColor}
                onPress={() => {
                  triggerGameFeedback('confirm');
                  onNewRound();
                }}
              />
            ) : null}
            <Button
              label={backLabel}
              variant="secondary"
              onPress={() => {
                triggerGameFeedback('warning');
                onBack();
              }}
            />
          </View>
        </Card>
      </View>
    </SafeAreaView>
  );
}
