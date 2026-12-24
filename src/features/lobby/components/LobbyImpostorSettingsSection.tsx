import { Text, View } from 'react-native';

import type { LobbyPanelCopy } from '@/src/features/lobby/lobby.types';
import { styles } from '@/src/features/lobby/styles/lobbyStyles';
import { useI18n } from '@/src/i18n';
import { type GameAccentPalette, useTheme } from '@/src/theme';
import { IconCircleButton, SegmentedPillControl } from '@/src/ui/atoms';

type LobbyImpostorSettingsSectionProps = {
  panelCopy: LobbyPanelCopy;
  gameAccent: GameAccentPalette;
  isSettingsEditable: boolean;
  impostorContentMode: 'words' | 'questions';
  onSetImpostorContentMode: (mode: 'words' | 'questions') => void;
  impostorTargetPlayers: number;
  minimumPlayers: number;
  maximumPlayers: number;
  onSetImpostorTargetPlayers: (value: number) => void;
  impostorCount: number;
  impostorClueTurnSeconds: 10 | 20 | 30;
  totalPlayers: number;
  onSetImpostorCount: (value: 1 | 2) => void;
  onSetImpostorClueTurnSeconds: (value: 10 | 20 | 30) => void;
};

export function LobbyImpostorSettingsSection({
  panelCopy,
  gameAccent,
  isSettingsEditable,
  impostorContentMode,
  onSetImpostorContentMode,
  impostorTargetPlayers,
  minimumPlayers,
  maximumPlayers,
  onSetImpostorTargetPlayers,
  impostorCount,
  impostorClueTurnSeconds,
  totalPlayers,
  onSetImpostorCount,
  onSetImpostorClueTurnSeconds,
}: LobbyImpostorSettingsSectionProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const decreaseLabelPrefix = t('common.decrease');
  const increaseLabelPrefix = t('common.increase');

  const labelStyle = [
    styles.settingsLabel,
    {
      color: theme.semantic.text.secondary,
      fontFamily: theme.semantic.typography.bodyFamily,
      fontWeight: theme.semantic.typography.bodyWeight,
    },
  ];

  return (
    <>
      <View
        style={[styles.settingsDivider, { backgroundColor: theme.semantic.border.hairline }]}
      />

      <View style={styles.settingsSection}>
        <Text style={labelStyle}>{panelCopy.impostorMode}</Text>
        <SegmentedPillControl
          accentColor={gameAccent.primary}
          accentTextColor={gameAccent.textOnPrimary}
          options={[
            {
              key: 'words',
              label: panelCopy.words,
              selected: impostorContentMode === 'words',
              disabled: !isSettingsEditable,
            },
            {
              key: 'questions',
              label: panelCopy.questions,
              selected: impostorContentMode === 'questions',
              disabled: !isSettingsEditable,
            },
          ]}
          onSelect={(key) => onSetImpostorContentMode(key === 'words' ? 'words' : 'questions')}
        />
      </View>

      <View style={styles.settingsStepperRow}>
        <Text style={labelStyle}>{panelCopy.roundPlayers}</Text>
        <View style={styles.stepperControls}>
          <IconCircleButton
            icon="remove"
            accessibilityLabel={`${decreaseLabelPrefix} ${panelCopy.roundPlayers}`}
            disabled={!isSettingsEditable || impostorTargetPlayers <= minimumPlayers}
            onPress={() => onSetImpostorTargetPlayers(impostorTargetPlayers - 1)}
            size={44}
            iconSize={20}
          />
          <Text
            style={[
              styles.stepperValue,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.numberFamily,
                fontWeight: theme.semantic.typography.numberWeight,
              },
            ]}>
            {impostorTargetPlayers}
          </Text>
          <IconCircleButton
            icon="add"
            accessibilityLabel={`${increaseLabelPrefix} ${panelCopy.roundPlayers}`}
            disabled={!isSettingsEditable || impostorTargetPlayers >= maximumPlayers}
            onPress={() => onSetImpostorTargetPlayers(impostorTargetPlayers + 1)}
            size={44}
            iconSize={20}
          />
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={labelStyle}>{panelCopy.impostors}</Text>
        <SegmentedPillControl
          accentColor={gameAccent.primary}
          accentTextColor={gameAccent.textOnPrimary}
          options={([1, 2] as const).map((optionValue) => ({
            key: String(optionValue),
            label: `${optionValue}`,
            accessibilityLabel: `${optionValue} ${panelCopy.impostors}`,
            selected: impostorCount === optionValue,
            disabled: !isSettingsEditable || (optionValue === 2 && totalPlayers < 7),
          }))}
          onSelect={(key) => onSetImpostorCount(key === '2' ? 2 : 1)}
        />
      </View>

      <View style={styles.settingsSection}>
        <Text style={labelStyle}>{panelCopy.clueTimer}</Text>
        <SegmentedPillControl
          accentColor={gameAccent.primary}
          accentTextColor={gameAccent.textOnPrimary}
          options={([10, 20, 30] as const).map((optionValue) => ({
            key: String(optionValue),
            label: `${optionValue}${panelCopy.secondsShort}`,
            accessibilityLabel: `${optionValue}${panelCopy.secondsShort} ${panelCopy.clueTimer}`,
            selected: impostorClueTurnSeconds === optionValue,
            disabled: !isSettingsEditable,
          }))}
          onSelect={(key) => {
            const parsed = Number(key);
            if (parsed === 10 || parsed === 20 || parsed === 30) {
              onSetImpostorClueTurnSeconds(parsed);
            }
          }}
        />
      </View>
    </>
  );
}
