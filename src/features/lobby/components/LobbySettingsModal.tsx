import { ScrollView, Text, View } from 'react-native';

import { LobbyImpostorSettingsSection } from '@/src/features/lobby/components/LobbyImpostorSettingsSection';
import type { LobbyPanelCopy } from '@/src/features/lobby/lobby.types';
import { styles } from '@/src/features/lobby/styles/lobbyStyles';
import { type GameAccentPalette, useTheme } from '@/src/theme';
import { Badge, Modal, SegmentedPillControl } from '@/src/ui/atoms';

type LobbySettingsModalProps = {
  visible: boolean;
  onClose: () => void;
  panelCopy: LobbyPanelCopy;
  gameAccent: GameAccentPalette;
  isSettingsEditable: boolean;
  supportsOnlineSync: boolean;
  allowLocalPlayers: boolean;
  hasAnyMultiPlayerDevice: boolean;
  onSetAllowLocalPlayers: (allow: boolean) => void;
  actionAuthorityMode: 'host-only' | 'collaborative';
  onSetActionAuthorityMode: (mode: 'host-only' | 'collaborative') => void;
  isImpostorLobby: boolean;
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

export function LobbySettingsModal({
  visible,
  onClose,
  panelCopy,
  gameAccent,
  isSettingsEditable,
  supportsOnlineSync,
  allowLocalPlayers,
  hasAnyMultiPlayerDevice,
  onSetAllowLocalPlayers,
  actionAuthorityMode,
  onSetActionAuthorityMode,
  isImpostorLobby,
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
}: LobbySettingsModalProps) {
  const { theme } = useTheme();
  const isOnlineOnlyBlocked = hasAnyMultiPlayerDevice && allowLocalPlayers;
  const isOnlineOnlyDisabled = !isSettingsEditable || isOnlineOnlyBlocked;

  const labelStyle = [
    styles.settingsLabel,
    {
      color: theme.semantic.text.secondary,
      fontFamily: theme.semantic.typography.bodyFamily,
      fontWeight: theme.semantic.typography.bodyWeight,
    },
  ];

  return (
    <Modal visible={visible} title={panelCopy.settingsTitle} onClose={onClose}>
      <ScrollView
        style={styles.settingsScroll}
        contentContainerStyle={styles.settingsScrollContent}
        showsVerticalScrollIndicator>
        {!isSettingsEditable ? (
          <Text
            style={[
              styles.settingsHint,
              {
                color: theme.semantic.text.muted,
                fontFamily: theme.semantic.typography.bodyFamily,
                fontWeight: theme.semantic.typography.bodyWeight,
              },
            ]}>
            {panelCopy.hostOnlyHint}
          </Text>
        ) : null}

        <View style={styles.settingsSection}>
          <Text style={labelStyle}>{panelCopy.roomMode}</Text>
          {supportsOnlineSync ? (
            <>
              <SegmentedPillControl
                layout="stack"
                accentColor={gameAccent.primary}
                accentTextColor={gameAccent.textOnPrimary}
                options={[
                  {
                    key: 'hybrid',
                    label: panelCopy.hybridMode,
                    selected: allowLocalPlayers,
                    disabled: !isSettingsEditable,
                  },
                  {
                    key: 'online-only',
                    label: panelCopy.onlineOnlyMode,
                    selected: !allowLocalPlayers,
                    disabled: isOnlineOnlyDisabled,
                  },
                ]}
                onSelect={(key) => onSetAllowLocalPlayers(key === 'hybrid')}
              />

              {isOnlineOnlyBlocked ? (
                <Text
                  style={[
                    styles.settingsHint,
                    {
                      color: theme.semantic.status.warning,
                      fontFamily: theme.semantic.typography.bodyFamily,
                      fontWeight: theme.semantic.typography.bodyWeight,
                    },
                  ]}>
                  {panelCopy.onlineOnlyBlockedHint}
                </Text>
              ) : null}
            </>
          ) : (
            <Badge label={panelCopy.localPassPhoneBadge} variant="info" />
          )}
        </View>

        <View
          style={[styles.settingsDivider, { backgroundColor: theme.semantic.border.hairline }]}
        />

        <View style={styles.settingsSection}>
          <Text style={labelStyle}>{panelCopy.controlMode}</Text>
          <SegmentedPillControl
            accentColor={gameAccent.primary}
            accentTextColor={gameAccent.textOnPrimary}
            options={[
              {
                key: 'host-only',
                label: panelCopy.hostOnly,
                selected: actionAuthorityMode === 'host-only',
                disabled: !isSettingsEditable,
              },
              {
                key: 'collaborative',
                label: panelCopy.collaborative,
                selected: actionAuthorityMode === 'collaborative',
                disabled: !isSettingsEditable,
              },
            ]}
            onSelect={(key) =>
              onSetActionAuthorityMode(key === 'host-only' ? 'host-only' : 'collaborative')
            }
          />
        </View>

        {isImpostorLobby ? (
          <LobbyImpostorSettingsSection
            panelCopy={panelCopy}
            gameAccent={gameAccent}
            isSettingsEditable={isSettingsEditable}
            impostorContentMode={impostorContentMode}
            onSetImpostorContentMode={onSetImpostorContentMode}
            impostorTargetPlayers={impostorTargetPlayers}
            minimumPlayers={minimumPlayers}
            maximumPlayers={maximumPlayers}
            onSetImpostorTargetPlayers={onSetImpostorTargetPlayers}
            impostorCount={impostorCount}
            impostorClueTurnSeconds={impostorClueTurnSeconds}
            totalPlayers={totalPlayers}
            onSetImpostorCount={onSetImpostorCount}
            onSetImpostorClueTurnSeconds={onSetImpostorClueTurnSeconds}
          />
        ) : null}
      </ScrollView>
    </Modal>
  );
}
