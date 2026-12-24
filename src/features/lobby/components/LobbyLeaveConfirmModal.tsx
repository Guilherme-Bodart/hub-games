import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/src/i18n';
import { useTheme } from '@/src/theme';
import { Button, Modal } from '@/src/ui/atoms';

type LobbyLeaveConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirmLeave: () => void;
};

export function LobbyLeaveConfirmModal({
  visible,
  onClose,
  onConfirmLeave,
}: LobbyLeaveConfirmModalProps) {
  const { t } = useI18n();
  const { theme } = useTheme();

  return (
    <Modal visible={visible} title={t('lobby.leaveConfirmTitle')} onClose={onClose}>
      <Text
        style={[
          styles.message,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {t('lobby.leaveConfirmMessage')}
      </Text>
      <View style={styles.actionsRow}>
        <Button
          label={t('common.cancel')}
          onPress={onClose}
          variant="secondary"
          size="md"
          style={styles.actionButton}
        />
        <Button
          label={t('common.leave')}
          onPress={onConfirmLeave}
          variant="destructive"
          size="md"
          style={styles.actionButton}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
