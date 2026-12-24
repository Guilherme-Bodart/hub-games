import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LobbyPlayer } from '@/src/features/lobby';
import { styles } from '@/src/features/lobby/styles/lobbyStyles';
import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, type GameAccentPalette, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type LobbyPlayerCardProps = {
  player: LobbyPlayer;
  isLocalDevice: boolean;
  gameAccent: GameAccentPalette;
  hostLabel: string;
  readyPillLabel: string;
  tapReadyPillLabel: string;
  waitingPillLabel: string;
  onToggleReady: () => void;
  onRemove: () => void;
};

export const LobbyPlayerCard = memo(
  function LobbyPlayerCard({
    player,
    isLocalDevice,
    hostLabel,
    readyPillLabel,
    tapReadyPillLabel,
    waitingPillLabel,
    onToggleReady,
    onRemove,
  }: LobbyPlayerCardProps) {
    const { t } = useI18n();
    const { theme } = useTheme();
    const statusLabel = player.isReady
      ? readyPillLabel
      : isLocalDevice
        ? tapReadyPillLabel
        : waitingPillLabel;

    const borderColor = player.isReady
      ? theme.semantic.status.success
      : theme.semantic.border.hairline;
    const avatarBorderColor = player.isReady
      ? theme.semantic.status.success
      : theme.semantic.border.strong;
    const statusBg = player.isReady
      ? theme.semantic.badge.successBg
      : theme.semantic.badge.neutralBg;
    const statusColor = player.isReady
      ? theme.semantic.badge.successText
      : theme.semantic.badge.neutralText;

    return (
      <View
        style={[
          styles.playerCardOuter,
          ELEVATION_STYLES.card,
          { backgroundColor: theme.semantic.bg.surface },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            player.isReady
              ? t('lobby.markPendingA11y', { name: player.name })
              : t('lobby.markReadyA11y', { name: player.name })
          }
          accessibilityState={{ disabled: !isLocalDevice, selected: player.isReady }}
          disabled={!isLocalDevice}
          onPress={onToggleReady}
          style={({ pressed }) => [
            styles.playerCardInner,
            {
              borderColor,
              opacity: pressed && isLocalDevice ? theme.semantic.motion.feedback.pressedOpacity : 1,
              transform: [{ scale: pressed && isLocalDevice ? 0.98 : 1 }],
            },
          ]}>
          <LinearGradient
            pointerEvents="none"
            colors={['#FFFFFF', '#F3F7FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {!player.isHost && isLocalDevice ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('lobby.removePlayerA11y', { name: player.name })}
              onPress={onRemove}
              hitSlop={10}
              style={({ pressed }) => [
                styles.removeFloatingButton,
                {
                  backgroundColor: theme.semantic.badge.errorBg,
                  opacity: pressed ? 0.72 : 1,
                  transform: [{ scale: pressed ? 0.92 : 1 }],
                },
              ]}>
              <Ionicons name="close" size={13} color={theme.semantic.badge.errorText} />
            </Pressable>
          ) : null}

          <View style={styles.avatarAnchorWrap}>
            <View
              style={[
                styles.avatarShell,
                {
                  backgroundColor: theme.semantic.bg.subtle,
                  borderColor: avatarBorderColor,
                },
              ]}>
              <AvatarSprite avatarId={player.avatarId} size={48} />
            </View>

            {player.isHost ? (
              <View style={styles.hostAvatarBadge}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.hostAvatarBadgeText,
                    { fontFamily: theme.semantic.typography.numberFamily },
                  ]}>
                  {hostLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            numberOfLines={1}
            style={[
              styles.playerName,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {player.name}
          </Text>

          <View style={[styles.playerStatusPill, { backgroundColor: statusBg }]}>
            <Ionicons
              name={player.isReady ? 'checkmark-circle-outline' : 'time-outline'}
              size={14}
              color={statusColor}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.playerStatusText,
                {
                  color: statusColor,
                  fontFamily: theme.semantic.typography.bodyFamily,
                },
              ]}>
              {statusLabel}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.isLocalDevice === nextProps.isLocalDevice &&
    prevProps.gameAccent.id === nextProps.gameAccent.id &&
    prevProps.hostLabel === nextProps.hostLabel &&
    prevProps.readyPillLabel === nextProps.readyPillLabel &&
    prevProps.tapReadyPillLabel === nextProps.tapReadyPillLabel &&
    prevProps.waitingPillLabel === nextProps.waitingPillLabel &&
    prevProps.player.id === nextProps.player.id &&
    prevProps.player.name === nextProps.player.name &&
    prevProps.player.avatarId === nextProps.player.avatarId &&
    prevProps.player.isHost === nextProps.player.isHost &&
    prevProps.player.isReady === nextProps.player.isReady
);
