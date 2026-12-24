import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { LobbyRoomCodeBar } from '@/src/features/lobby/components/LobbyRoomCodeBar';
import { styles } from '@/src/features/lobby/styles/lobbyStyles';
import { type GameAccentPalette, useTheme } from '@/src/theme';
import { Badge, IconCircleButton } from '@/src/ui/atoms';

type LobbyHeaderPanelProps = {
  lobbyTitle: string;
  gameAccent: GameAccentPalette;
  backLabel: string;
  onPressBack: () => void;
  settingsLabel: string;
  onOpenSettings: () => void;
  isRemoteLobby: boolean;
  allowLocalPlayers: boolean;
  onlineOnlyBadgeLabel: string;
  roomCode: string;
  roomCodeLabel: string;
  isRoomCodeHidden: boolean;
  onCopyRoomCode: () => void;
  onToggleRoomCodeHidden: () => void;
  copied: boolean;
  copyCodeLabel: string;
  showRoomCodeLabel: string;
  hideRoomCodeLabel: string;
  codeCopiedLabel: string;
  readyCount: number;
  totalPlayers: number;
  readyLabel: string;
  isImpostorLobby: boolean;
  impostorLobbyBadgeLabel: string;
  impostorContentModeLabel: string | null;
  clueTimerBadgeLabel: string | null;
  canSwitchGame?: boolean;
  switchGameLabel?: string;
  onOpenGamePicker?: () => void;
};

export function LobbyHeaderPanel({
  lobbyTitle,
  gameAccent,
  backLabel,
  onPressBack,
  settingsLabel,
  onOpenSettings,
  isRemoteLobby,
  allowLocalPlayers,
  onlineOnlyBadgeLabel,
  roomCode,
  roomCodeLabel,
  isRoomCodeHidden,
  onCopyRoomCode,
  onToggleRoomCodeHidden,
  copied,
  copyCodeLabel,
  showRoomCodeLabel,
  hideRoomCodeLabel,
  codeCopiedLabel,
  readyCount,
  totalPlayers,
  readyLabel,
  isImpostorLobby,
  impostorLobbyBadgeLabel,
  impostorContentModeLabel,
  clueTimerBadgeLabel,
  canSwitchGame = false,
  switchGameLabel,
  onOpenGamePicker,
}: LobbyHeaderPanelProps) {
  const { theme } = useTheme();
  const allReady = totalPlayers > 0 && readyCount === totalPlayers;
  const readyBadgeBg = allReady ? theme.semantic.badge.successBg : theme.semantic.badge.infoBg;
  const readyBadgeText = allReady
    ? theme.semantic.badge.successText
    : theme.semantic.badge.infoText;
  const hasExtraBadges =
    !allowLocalPlayers ||
    isImpostorLobby ||
    Boolean(impostorContentModeLabel) ||
    Boolean(clueTimerBadgeLabel);

  return (
    <View style={styles.headerRoot}>
      <View style={styles.topBarRow}>
        <IconCircleButton
          icon="arrow-back"
          accessibilityLabel={backLabel}
          onPress={onPressBack}
        />

        {canSwitchGame && onOpenGamePicker ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={switchGameLabel ?? lobbyTitle}
            onPress={onOpenGamePicker}
            style={({ pressed }) => [
              styles.titleSwitchOpen,
              {
                opacity: pressed ? 0.72 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}>
            <View style={styles.titleRow}>
              <Text
                numberOfLines={1}
                style={[
                  styles.sessionTitle,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {lobbyTitle}
              </Text>
              <View style={[styles.titleChevronCircle, { backgroundColor: gameAccent.tint }]}>
                <Ionicons name="chevron-down" size={14} color={gameAccent.primary} />
              </View>
            </View>
            <View style={[styles.titleAccentBar, { backgroundColor: gameAccent.primary }]} />
          </Pressable>
        ) : (
          <View style={styles.titleSwitchOpen}>
            <Text
              numberOfLines={1}
              style={[
                styles.sessionTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {lobbyTitle}
            </Text>
            <View style={[styles.titleAccentBar, { backgroundColor: gameAccent.primary }]} />
          </View>
        )}

        <IconCircleButton
          icon="settings-outline"
          accessibilityLabel={settingsLabel}
          onPress={onOpenSettings}
        />
      </View>

      {isRemoteLobby ? (
        <LobbyRoomCodeBar
          gameAccent={gameAccent}
          roomCode={roomCode}
          roomCodeLabel={roomCodeLabel}
          isRoomCodeHidden={isRoomCodeHidden}
          onCopyRoomCode={onCopyRoomCode}
          onToggleRoomCodeHidden={onToggleRoomCodeHidden}
          copied={copied}
          copyCodeLabel={copyCodeLabel}
          showRoomCodeLabel={showRoomCodeLabel}
          hideRoomCodeLabel={hideRoomCodeLabel}
          codeCopiedLabel={codeCopiedLabel}
          readyCount={readyCount}
          totalPlayers={totalPlayers}
          readyLabel={readyLabel}
        />
      ) : (
        <View style={styles.localMetaRow}>
          <View style={[styles.readyInlinePill, { backgroundColor: readyBadgeBg }]}>
            <Text
              numberOfLines={1}
              style={[
                styles.readyInlineText,
                {
                  color: readyBadgeText,
                  fontFamily: theme.semantic.typography.numberFamily,
                },
              ]}>
              {`${readyCount}/${totalPlayers} ${readyLabel.toLowerCase()}`}
            </Text>
          </View>
        </View>
      )}

      {hasExtraBadges ? (
        <View style={styles.headerBadges}>
          {!allowLocalPlayers ? <Badge label={onlineOnlyBadgeLabel} variant="info" /> : null}
          {isImpostorLobby ? <Badge label={impostorLobbyBadgeLabel} variant="error" /> : null}
          {impostorContentModeLabel ? (
            <Badge label={impostorContentModeLabel} variant="neutral" />
          ) : null}
          {clueTimerBadgeLabel ? <Badge label={clueTimerBadgeLabel} variant="neutral" /> : null}
        </View>
      ) : null}
    </View>
  );
}
